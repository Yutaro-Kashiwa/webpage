# ソフトウェア生成学研究室（AEGIS Lab）ウェブサイト

[Astro](https://astro.build/) と Tailwind CSS で作った研究室サイトです．

## 手元で動かす

Node.js 22 以上が必要です．

```sh
npm ci
npm run dev      # http://localhost:4321 で確認
npm run check    # 型と内容（スキーマ）のチェック
npm run build    # dist/ に静的ファイルを出力
```

## 内容を更新する

| 更新したいもの | 触るファイル |
|---|---|
| 研究室名，所属，連絡先 | `src/site.config.ts` |
| ニュース | `src/content/news/` にMarkdownを1つ追加 |
| 研究テーマ（3つの柱）と詳細ページ | `src/content/research/` のMarkdown．本文が詳細ページになる |
| 成果の数字 | `src/data/findings.yaml` に1件追加 |
| メンバー | `src/data/members.yaml` に1人分を追加 |
| 業績 | `src/data/publications.bib` にBibTeXを追加 |
| 色，書体 | `src/styles/global.css` の冒頭 |

項目の書き忘れや型の間違いは，`npm run check` と `npm run build` がエラーにします．入力できる項目は `src/content.config.ts` に定義してあります．

ニュースの例：

```md
---
title: ○○で論文を発表しました
date: 2027-01-15
tag: 発表        # お知らせ / 発表 / 受賞 / イベント
---

本文をここに書く．
```

## トップページの構成

トップページは，縦に長くスクロールするのではなく，1画面ずつ横にめくる作りです．ホイール，トラックパッド，← → キー，スワイプ，下部のボタン，メニューのどれでもめくれます．各ページには `#research` のようなURLが付きます．

- ページの中身と並び：`src/pages/index.astro`（`<section ... data-panel>` が1ページ．`labels` の並びも合わせて直す）
- めくる動作：`src/components/DeckControls.astro`
- 背景のコミットグラフ：`src/components/HeroGraph.astro`

研究の詳細（`/research/<ファイル名>/`），メンバー一覧，業績一覧，ニュースの各記事は，通常の縦スクロールのページです．ページ間は横にスライドして切り替わります（`src/styles/global.css` の末尾）．

業績と成果の数字は，`keywords`（BibTeX）と `theme`（findings.yaml）に研究テーマのファイル名を書くと，そのテーマの詳細ページに出ます．

## 公開までの流れ（継続的デリバリー）

```
ブランチで編集 → プルリクエスト
                  ├─ GitHub Actions（CI）：型チェックとビルド
                  └─ Netlify：Deploy Preview（PRごとの確認用URL）
       ↓ レビューしてmainにマージ
       ├─ Netlify：常設のステージングを更新
       └─ GitHub Actions：大学VMへ配備（本番）
```

本番への配備の前に承認を挟みたい場合は，GitHubの Settings → Environments → production で Required reviewers を設定します．

### Netlify（ステージング）の設定

1. Netlifyで「Add new site → Import an existing project」からこのリポジトリを選ぶ．
2. ビルド設定は `netlify.toml` から読まれるので，そのまま進める．
3. Deploy Previews が有効になっていることを確認する．

Netlify上では，ページ上部に「ステージング環境です」の帯が出て，検索エンジンにも載らない設定になります．

### 大学VM（本番）の設定

VM側：

1. 配備用ユーザーを作り，配備先ディレクトリ（例 `/var/www/lab`）の書き込み権限を与える．
2. 配備専用のSSH鍵を作り，公開鍵をそのユーザーの `~/.ssh/authorized_keys` に入れる．
3. Webサーバのドキュメントルートを `<配備先>/current` に向ける．

nginxの例：

```nginx
server {
    listen 443 ssl;
    server_name lab.example.ac.jp;
    root /var/www/lab/current;
    index index.html;
    location / { try_files $uri $uri/ =404; }
}
```

GitHub側（Settings → Environments → production）：

| 種類 | 名前 | 内容 |
|---|---|---|
| Variable | `SITE_URL` | 本番のURL |
| Secret | `DEPLOY_HOST` | VMのホスト名 |
| Secret | `DEPLOY_USER` | 配備用ユーザー |
| Secret | `DEPLOY_PATH` | 配備先ディレクトリ |
| Secret | `DEPLOY_SSH_KEY` | 配備用の秘密鍵 |
| Secret | `DEPLOY_KNOWN_HOSTS` | `ssh-keyscan <ホスト名>` の出力 |

配備は，`releases/<コミットID>/` に新しい版を送ってから `current` のリンクを切り替える方式です．切り替えは一瞬で，直近5世代が残ります．前の版に戻すときは，VM上で `ln -sfn releases/<戻したいコミットID> current` を実行します．

### VMに学外からSSHできない場合

GitHubのランナーは学外から接続します．大学のファイアウォールでSSHが閉じている場合は，次のどちらかにします．

- VM上に[セルフホストランナー](https://docs.github.com/ja/actions/hosting-your-own-runners)を置き，`deploy.yml` の deploy ジョブを `runs-on: self-hosted` に変える．VMからGitHubへの外向き通信だけで動く．
- 大学のネットワーク管理者に，配備用の接続を許可してもらう．
