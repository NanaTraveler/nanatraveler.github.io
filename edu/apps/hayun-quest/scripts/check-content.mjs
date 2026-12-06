// 콘텐츠 검사: node scripts/check-content.mjs
// content.js를 고친 뒤 꼭 돌려서 빠진 칸, 없는 노래 키, 날짜 범위를 확인한다.
import fs from 'node:fs';
import vm from 'node:vm';
const src = fs.readFileSync(new URL('../www/js/content.js', import.meta.url), 'utf8');
const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(src, ctx);
const C = ctx.window.CONTENT;
const errs = [], warn = [];
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
const days = Math.round((parse(C.end) - parse(C.start)) / 864e5) + 1;
if (parse(C.start).getUTCDay() !== 1) errs.push(`start(${C.start})는 월요일이어야 해요`);
if (days !== C.weeks.length * 7) errs.push(`날짜 수(${days}일)와 주 수(${C.weeks.length}주 = ${C.weeks.length * 7}일)가 안 맞아요. end를 확인하세요`);
for (const [k, [title, url]] of Object.entries(C.songs)) {
  if (!title) errs.push(`노래 ${k}: 제목 없음`);
  if (!/^https:\/\/(www\.)?youtube\.com\//.test(url)) errs.push(`노래 ${k}: 유튜브 주소가 아니에요 (${url})`);
  if (/results\?search_query/.test(url)) warn.push(`노래 ${k}: 검색 결과 링크예요. 공식 영상을 찾으면 바꿔 주세요`);
}
const used = new Set();
C.weeks.forEach(([theme, book, list], w) => {
  if (!theme || !book) errs.push(`${w + 1}주차: 주제나 그림책이 비었어요`);
  if (!Array.isArray(list) || list.length !== 5) errs.push(`${w + 1}주차: 평일 5일치가 필요해요 (지금 ${list && list.length}일)`);
  (list || []).forEach((row, d) => {
    const f = row.split('|'), at = `${w + 1}주차 ${'월화수목금'[d]}`;
    if (f.length < 5 || f.length > 6) { errs.push(`${at}: 칸 수가 ${f.length}개예요 (5~6개)`); return; }
    if (!C.songs[f[0]]) errs.push(`${at}: 없는 노래 키 "${f[0]}"`); else used.add(f[0]);
    const words = f[1].split(',');
    if (words.length !== 3) errs.push(`${at}: 단어는 3개여야 해요`);
    words.forEach(x => { if (x.split(';').length !== 2) errs.push(`${at}: 단어 "${x}" 에 뜻이 없어요`); });
    [2, 3].forEach(i => { if (f[i].split(';').length !== 2) errs.push(`${at}: ${i === 2 ? '단어+1' : '문장'} 뜻이 없어요`); });
    if (!f[4].trim()) errs.push(`${at}: 놀이 설명이 비었어요`);
  });
});
const picKeys = Object.keys(C.pics || {});
C.weeks.forEach(([, , list], w) => (list || []).forEach((row, d) => { const f = row.split('|'); (f[1] || '').split(',').forEach(x => { const en = x.split(';')[0].toLowerCase(); if (!picKeys.includes(en)) warn.push(`${w + 1}주차 ${'월화수목금'[d]}: "${en}" 그림 없음 (pics 에 추가하면 카드에 그림이 나와요)`); }); }));
Object.keys(C.songs).forEach(k => { if (!used.has(k)) warn.push(`노래 ${k}: 쓰이지 않아요`); });
C.months.forEach(([m]) => { if (m + '-01' > C.end || m + '-31' < C.start) errs.push(`달 ${m} 이 날짜 범위 밖이에요`); });
warn.forEach(x => console.log('주의:', x));
if (errs.length) { errs.forEach(x => console.log('오류:', x)); process.exit(1); }
console.log(`OK · 콘텐츠 ${C.version} · ${C.weeks.length}주 · ${C.start} ~ ${C.end} · 노래 ${Object.keys(C.songs).length}곡`);
