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
| 業績 | NAIST業績管理システムから取り込む（下記）．手で足すときは `src/data/publications.bib` |
| 掲載先の格付け（CORE，Q1など） | `src/data/venue-ranks.ts` |
| 色，書体 | `src/styles/global.css` の冒頭 |

項目の書き忘れや型の間違いは，`npm run check` と `npm run build` がエラーにします．入力できる項目は `src/content.config.ts` に定義してあります．

メンバーの例：

```yaml
- id: yamada
  name: 山田 太郎
  role: master            # 下の表のどれか
  photo: ../assets/members/yamada.jpg
  interests: [品質検証]
  bio: 短いプロフィールを2〜3文で書く．
```

`role` は職位です．肩書き（`title` / `titleEn`）は書かなければ `role` から決まるので，普通は書きません．学年など細かく出したいときだけ `title: 博士前期課程 1年` のように書きます．

| `role` | 肩書き | English |
|---|---|---|
| `professor` | 教授 | Professor |
| `associate` | 准教授 | Associate Professor |
| `assistant` | 助教 | Assistant Professor |
| `postdoc` | 博士研究員 | Postdoctoral Researcher |
| `staff` | 職員 | Staff |
| `doctor` | 博士後期課程 | Ph.D. student |
| `master` | 博士前期課程 | Master's student |
| `bachelor` | 学部生 | Undergraduate |
| `alumni` | 卒業生 | Alumni |

特任の教員は `appointed: true` を足します．肩書きに「特任」（英語は Specially Appointed）が付きます．

```yaml
- id: gianmario-voria
  name: Gianmario Voria
  nameEn: Gianmario Voria
  role: assistant
  appointed: true         # → 特任助教 / Specially Appointed Assistant Professor
  photo: ../assets/members/gianmario-voria.jpg
  interests: [AI for SE]
```

メンバー一覧では，`professor` から `staff` までが「教員・職員」としてまとめて並びます．並び順は上の表の順で，同じ職位なら特任でないほうが先です．

顔写真は縦長（4:5，幅600px以上）で，顔が中央やや上に来るものが合います．元の写真が大きくても，ビルド時に表示サイズへ縮小してWebPに変換します．`photo` を省略すると頭文字のアイコンになります．

ニュースの例：

```md
---
title: ○○で論文を発表しました
date: 2027-01-15
tag: 発表        # お知らせ / 発表 / 受賞 / イベント
---

本文をここに書く．
```

## 業績を更新する

業績はNAIST業績管理システム（`api-research.naist.jp`）から取り込みます．

```sh
npm run fetch:publications
```

`src/data/naist-publications.json` が書き換わるので，差分を確認してコミットします．取得する講座名と絞り込む著者名は `src/site.config.ts` の `publications` で決めます．

```ts
publications: {
  chair: 'ソフトウェア設計学',            // この講座の業績を取得する
  author: 'Yutaro Kashiwa, 柏 祐太郎',   // この名前が著者にあるものだけ残す（空なら講座の全件）
},
```

業績管理システムは講座名でしか絞り込めません．研究室が新しい講座名で登録されたら，`chair` をその名前に直して `author` を空にしてください．コマンドの引数でも一時的に変えられます（`node scripts/fetch-publications.mjs <講座名> <著者名>`）．

表彰・受賞とマスコミ報道は業績一覧に出しません（ニュースで扱います）．

### 手で書く業績

取り込みに入らないもの（プレプリントなど）や，研究テーマとの結び付け（`keywords`）を付けたいものは `src/data/publications.bib` に書きます．題名かDOIが一致すれば，手で書いたほうが使われ，取り込んだぶんは出ません．

### 掲載先の格付け

`CORE A` や `Q1`，`Top 10%` は `src/data/venue-ranks.ts` に書いた掲載先の名前と照らして自動で付きます．個々の論文で上書きしたいときは，BibTeXに直接書きます．

```bibtex
rank     = {A*}        % 国際会議のCOREランク
quartile = {Q1}        % 論文誌の四分位
top      = {10%}       % 分野内で上位何%か
marks    = {採択率18%}  % そのほか．カンマ区切りで複数
```

## サイトの構成

### メインページ（冊子のように1枚ずつめくる）

トップページは，縦に長くスクロールするのではなく，パンフレットのページを1枚ずつめくる作りです．ページは紙面として重なっていて，めくると左端（綴じ目）を軸に起き上がって向こうへ倒れます．ホイール，トラックパッド，← → キー，スワイプ，下部のボタン，メニューのどれでもめくれます．各ページには `#research` のようなURLが付きます．

- ページの中身と並び：`src/pages/[...lang]/index.astro`（`<section ... data-panel>` が1ページ）
- めくる動作：`src/components/DeckControls.astro`（クラスの付け替え）と `src/styles/global.css` のデッキの節（紙面・めくりの見た目）
- 紙面の寸法（上下左右の余白）：`global.css` の `.deck` にある `--page-top` / `--page-x` / `--page-bottom`

JavaScriptが動かない環境では，従来どおり横スクロールでめくるフォールバックになります．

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

業績には種別のタグ（論文誌，国際会議フルペーパー，国際会議ショートペーパー，国内発表，その他）が付き，業績一覧ではタグで絞り込めます．取り込んだ業績は業績管理システムの区分から，手で書いた業績はBibTeXの種類から自動で決まります（`@article` は論文誌，`@inproceedings` は国際会議フルペーパー，ほかは「その他」）．ショートペーパーなどは `category = {short}` と書いて上書きします．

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
