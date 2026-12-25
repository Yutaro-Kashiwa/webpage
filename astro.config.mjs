// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// 本番（大学VM）ではGitHub ActionsがSITE_URLを渡す．
// NetlifyではDEPLOY_PRIME_URL（プレビューごとのURL）が自動で入る．
const site =
  process.env.SITE_URL ?? process.env.DEPLOY_PRIME_URL ?? 'http://localhost:4321';

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: {
    // CSSをHTMLに埋め込む．ページが少ないうちはリクエスト数が減って速い．
    inlineStylesheets: 'always',
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
