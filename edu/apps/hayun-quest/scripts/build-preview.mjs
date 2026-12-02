// 웹 미리보기용 한 파일 만들기: node scripts/build-preview.mjs → dist/preview.html
// Claude 아티팩트에 올리거나 브라우저에서 바로 열어 볼 때 쓴다.
import fs from 'node:fs';
const r = p => fs.readFileSync(new URL('../www/' + p, import.meta.url), 'utf8');
let html = r('index.html');
const css = r('css/app.css').replace(/@font-face[^}]*}\n?/, '');
html = html.replace('<link rel="stylesheet" href="css/app.css">', '<style id="css">\n' + css + '</style>');
for (const [f, id] of [['content', 'content'], ['platform', 'platform'], ['app', 'app']]) {
  html = html.replace(`<script src="js/${f}.js"></script>`, `<script id="${id}">\n` + r(`js/${f}.js`) + '</script>');
}
fs.mkdirSync(new URL('../dist/', import.meta.url), { recursive: true });
fs.writeFileSync(new URL('../dist/preview.html', import.meta.url), html);
console.log('dist/preview.html', html.length, 'bytes');
