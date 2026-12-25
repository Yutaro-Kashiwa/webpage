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
| 画面の文言（日本語と英語） | `src/i18n.ts` |
| ニュース | `src/content/news/` にMarkdownを1つ追加 |
| 研究テーマ（3つの柱）と詳細ページ | `src/content/research/` のMarkdown．本文が詳細ページになる |
| 成果の数字 | `src/data/findings.yaml` に1件追加 |
| メンバー | `src/data/members.yaml` に1人分を追加．顔写真は `src/assets/members/` に置く |
| 業績 | `src/data/publications.bib` にBibTeXを追加 |
| 色，書体 | `src/styles/global.css` の冒頭 |

項目の書き忘れや型の間違いは，`npm run check` と `npm run build` がエラーにします．入力できる項目は `src/content.config.ts` に定義してあります．

メンバーの例：

```yaml
- id: yamada
  name: 山田 太郎
  role: master            # faculty / staff / doctor / master / bachelor / alumni
  title: 博士前期課程 1年
  photo: ../assets/members/yamada.jpg
  interests: [品質検証]
  bio: 短いプロフィールを2〜3文で書く．
```

顔写真は縦長（4:5，幅600px以上）で，顔が中央やや上に来るものが合います．元の写真が大きくても，ビルド時に表示サイズへ縮小してWebPに変換します．`photo` を省略すると頭文字のアイコンになります．`sample-1.jpg` から `sample-6.jpg` は表示確認用のダミーです．

ニュースの例：

```md
---
title: ○○で論文を発表しました
date: 2027-01-15
tag: 発表        # お知らせ / 発表 / 受賞 / イベント
---

本文をここに書く．
```

## サイトの構成

### メインページ（1画面ずつ横にめくる）

トップページは，縦に長くスクロールするのではなく，1画面ずつ横にめくる作りです．ホイール，トラックパッド，← → キー，スワイプ，下部のボタン，メニューのどれでもめくれます．各ページには `#research` のようなURLが付きます．

- ページの中身と並び：`src/pages/[...lang]/index.astro`（`<section ... data-panel>` が1ページ）
- めくる動作：`src/components/DeckControls.astro`

### 別のページ（手前に浮き出るシート）

研究の詳細，メンバー一覧，メンバー個人，業績一覧，ニュースは，メインページの上に「シート」として浮き出て開きます．×ボタン，Escキー，シートの外側，ブラウザの「戻る」で閉じ，メインページの元の位置に戻ります．

- メインページから開くとき：`src/components/SheetOverlay.astro` が中身だけ読み込んで重ねる
- URLを直接開いたとき：`src/layouts/Base.astro` が同じ見た目のシートを単独で表示する（×でメインページへ移る）

### メンバー

メインページでは，写真にマウスを乗せると短いプロフィールが出て，クリックすると個人のページが開きます．個人のページには，`nameEn` と業績の著者名が一致する論文が自動で並びます．

### 日本語と英語

日本語は `/`，英語は `/en/` から始まるURLです．右上のボタンで，同じページのもう一方の言語に切り替わります．

- 画面の決まった文言：`src/i18n.ts` の `ui` に日本語と英語を並べて書く
- 研究室名，所属，住所など：`src/site.config.ts`
- 内容の英語：各データの `…En` という項目（`titleEn`，`summaryEn`，`bioEn`，`labelEn` など）
- 研究の詳細とニュースの英語の本文：`src/content/research-en/`，`src/content/news-en/` に，日本語版と同じファイル名で置く

英語が未入力の項目は，日本語がそのまま出ます．

### 配色と背景

白地に黒い文字で，色は群青の1色です．色は `src/styles/global.css` 冒頭の `:root` で変えられます．背景は動かない点のグリッドで，トップの右側に点でできた「早送り」の矢印を置いています（`src/pages/[...lang]/index.astro` の `hero-mark`）．

業績には種別のタグ（論文誌，国際会議フルペーパー，国際会議ショートペーパー，その他）が付き，業績一覧ではタグで絞り込めます．タグはBibTeXの種類から自動で決まります（`@article` は論文誌，`@inproceedings` は国際会議フルペーパー，ほかは「その他」）．ショートペーパーなどは `category = {short}` と書いて上書きします．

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
