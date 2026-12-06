/* 하윤 공주 영어 퀘스트 · 화면 코드
 * 의존: window.CONTENT (content.js), window.Platform (platform.js)
 * 데이터는 SCHEMA 번호로 관리한다. 구조를 바꾸면 SCHEMA를 올리고 migrate()에 변환을 추가한다.
 */
(() => {
'use strict';
const APP_VERSION = '1.4.0';
const SCHEMA = 2;
const KEY = 'hy-pq';
const C = window.CONTENT;
const PF = window.Platform;
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- 날짜 ---------- */
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addD = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
const diff = (a, b) => Math.round((parse(a) - parse(b)) / 864e5);
const today = () => ymd(new Date());
const WD = '일월화수목금토';
const lab = s => { const d = parse(s); return (d.getMonth() + 1) + '/' + d.getDate() + '(' + WD[d.getDay()] + ')'; };
const monday = ds => addD(ds, -((parse(ds).getDay() + 6) % 7));
const FIRST = C.months[0][0] + '-01';

/* ---------- 콘텐츠 ---------- */
const pw = s => s.split(',').map(x => x.split(';'));
const pp = s => s.split(';');
const PR = [
  { id: 'me', nm: '하윤 공주', need: 0, pitch: 1.15 },
  { id: 'berry', en: 'Strawberry', pitch: 1.25, nm: '딸기 공주', need: 3, hair: '#7a3b2e', dress: '#ff4f7b', acc: '#ffd23f' },
  { id: 'lemon', en: 'Lemon', pitch: 1.35, nm: '레몬 공주', need: 7, hair: '#e8b23a', dress: '#ffe066', acc: '#4cc9f0' },
  { id: 'mint', en: 'Mint', pitch: 1.0, nm: '민트 공주', need: 14, hair: '#2b2b3a', dress: '#5fe0c0', acc: '#ff8fc8' },
  { id: 'grape', en: 'Grape', pitch: 0.95, nm: '포도 공주', need: 25, hair: '#3b1f4a', dress: '#b28dff', acc: '#7cff6b' },
  { id: 'cloud', en: 'Cloud', pitch: 1.2, nm: '구름 공주', need: 40, hair: '#ff9fb6', dress: '#cfeeff', acc: '#ffd23f' }
];
const ST = [['cards', '단어 카드 공부', '4분'], ['word', '단어 따라 하기', '3분'], ['ph', '단어 + 1', '1분'], ['sent', '오늘의 문장', '2분'], ['play', '놀이', '2분'], ['praise', '칭찬하기', '']];
const ITN = { cards: '단어 카드', song: '노래', word: '단어', ph: '단어+1', sent: '문장', play: '놀이', praise: '칭찬', book: '그림책', letter: '알파벳' };
const RE = [['good', '잘 따라함'], ['ok', '보통'], ['no', '관심 없음']];
const LVT = ['견습 공주', '꼬마 공주', '노래하는 공주', '책 읽는 공주', '용감한 공주', '영어 공주', '별빛 공주', '왕국의 공주', '전설의 공주'];
const PRAISE = [['Good job!', '잘했어!'], ['Great try!', '잘 해 봤어!'], ['One more time!', '한 번 더!'], ['You did it!', '해냈다!']];

function dayRow(w, k) { return C.weeks[w][2][k].split('|'); }
function lesson(ds) {
  const i = diff(ds, C.start);
  if (i < 0 || ds > C.end) return null;
  const w = Math.floor(i / 7), p = i % 7;
  if (!C.weeks[w]) return null;
  const [t, book] = C.weeks[w], T = PR[1 + (i % 5)];
  const mk = (r, extra) => Object.assign({ ds, w, p, t, book, T, song: r[0], words: pw(r[1]), ph: pp(r[2]), se: pp(r[3]), act: r[4], L: r[5] || '' }, extra || {});
  if (p < 5) return mk(dayRow(w, p));
  const a = dayRow(w, 0), b = dayRow(w, 2), c = dayRow(w, 4);
  /* 주말 단어: 그 주 평일 단어 중 겹치지 않게 3개씩 (토: 1·4·7번째, 일: 2·5·8번째) */
  const pool = []; for (let k = 0; k < 5; k++) pw(dayRow(w, k)[1]).forEach(x => { if (!pool.some(y => y[0].toLowerCase() === x[0].toLowerCase())) pool.push(x); });
  const pickW = st => { const out = [st, st + 3, st + 6].map(i => pool[i]).filter(Boolean); for (const x of pool) { if (out.length >= 3) break; if (!out.includes(x)) out.push(x); } return out; };
  if (p === 5) return mk(a, { t: t + ' 복습', words: pickW(0), ph: pp(dayRow(w, 1)[2]), se: ["What's this?", '이건 뭐야?'], act: '이번 주 단어 카드를 집 안에 숨기고 찾으면 영어로 말해요. 밀린 날이 있으면 오늘 같이 해요.', L: a[5] ? '이번 주 글자 복습' : '' });
  const d = dayRow(w, 3);
  return mk(d, { t: '그림책 읽는 날', words: pickW(1), act: book + ' 를 두세 번 읽어 줘요. 바깥 나들이도 좋아요.', L: '' });
}
const songOf = L => C.songs[L.song] || ['', ''];
/* 단어·문장 그림: 정확히 맞는 단어가 없으면 문장 속 긴 단어부터 찾아 쓴다 */
const PIC = C.pics || {}, PICK = Object.keys(PIC).sort((a, b) => b.length - a.length);
function picOf(t) {
  const s = String(t).toLowerCase().replace(/[.,!?']/g, ' ').replace(/\s+/g, ' ').trim();
  if (PIC[s]) return PIC[s];
  const pad = ' ' + s + ' ';
  const k = PICK.find(k => pad.includes(' ' + k + ' '));
  return k ? PIC[k] : '';
}
const picTag = (t, cls) => { const e = picOf(t); return e ? '<span class="' + cls + '" aria-hidden="true">' + e + '</span>' : ''; };

/* ---------- 상태 ---------- */
const DEF = { schema: SCHEMA, c: 'pixel', dress: '#ff5d9e', hair: '#6b3b2a', start: FIRST, remind: '20:30', weekly: '19:00', rate: 0.8, rep: 3, gap: 1200, pick: {}, logs: {}, seenLv: 1, savedAt: '' };
function migrate(o) {
  if (!o || typeof o !== 'object') return Object.assign({}, DEF);
  const s = Object.assign({}, DEF, o);
  if (!o.schema || o.schema < 2) { // v1(웹 미리보기) → v2
    if (s.c === 'night') s.c = 'sky';
    s.logs = s.logs || {};
  }
  if (!['pixel', 'book', 'sky'].includes(s.c)) s.c = 'pixel';
  if (![0.7, 0.8, 1].includes(Number(s.rate))) s.rate = 0.8;
  if (![1, 2, 3].includes(Number(s.rep))) s.rep = 3;
  if (!s.pick || typeof s.pick !== 'object') s.pick = {};
  if (![700, 1200, 2000].includes(Number(s.gap))) s.gap = 1200;
  s.schema = SCHEMA;
  return s;
}
let S = Object.assign({}, DEF);
let sel = null, mon = null, fresh = null, busy = null;

async function loadState() {
  let emb = null, sto = null;
  try { const el = document.getElementById('st'); if (el) emb = JSON.parse(el.textContent); } catch (e) {}
  try { sto = JSON.parse(await PF.load(KEY) || 'null'); } catch (e) {}
  let pick = emb || sto;
  if (emb && sto && (sto.savedAt || '') > (emb.savedAt || '')) pick = sto;
  S = migrate(pick);
  if (!pick) S.start = today() < FIRST ? FIRST : today(); // 처음 설치한 날부터 숙제를 센다
}
let pubT = null, notT = null;
function save(msg) {
  S.savedAt = new Date().toISOString();
  PF.save(KEY, JSON.stringify(S));
  if (msg) toast(msg);
  if (PF.canPublish()) { clearTimeout(pubT); pubT = setTimeout(publishPage, 4000); }
  if (PF.native) { clearTimeout(notT); notT = setTimeout(planNotifications, 1500); }
}
function publishPage() { // 웹 미리보기 전용: 기록을 페이지에 같이 저장
  try { PF.save('hy-ui', JSON.stringify({ sel, y: scrollY, t: Date.now() })); } catch (e) {}
  const E = '<' + '/script>';
  const part = id => { const el = document.getElementById(id); return el ? '<script id="' + id + '">' + el.textContent + E + '\n' : ''; };
  const html = '<!DOCTYPE html>\n<html lang="ko">\n<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>하윤 공주 영어 퀘스트</title><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;700;900&family=Press+Start+2P&display=swap" rel="stylesheet"><style id="css">' + ($('#css') ? $('#css').textContent : '') + '</style></head>\n<body data-c="' + esc(S.c) + '">\n<template id="ui">' + $('#ui').innerHTML + '</template>\n<div id="root"></div>\n<script id="st" type="application/json">' + JSON.stringify(S).replace(/</g, '\\u003c') + E + '\n' + part('content') + part('platform') + part('app') + '</body>\n</html>';
  PF.publish(html);
}

/* ---------- 계산 ---------- */
function status(ds) {
  const L = S.logs[ds], t = today();
  if (L && L.done) return 'done';
  if (ds > t) return 'future';
  if (ds === t) return L ? 'part' : 'today';
  if (ds < S.start) return 'before';
  return 'miss';
}
function homework() {
  const t = today(), m = monday(t), pm = addD(m, -7), out = [];
  for (let d = pm; d < t; d = addD(d, 1)) {
    if (d < FIRST || d > C.end || status(d) !== 'miss') continue;
    out.push({ ds: d, old: d < m });
  }
  return out;
}
function xp() { let x = 0; for (const [d, l] of Object.entries(S.logs)) { if (l.done) { x += 10; if (l.at > d) x += 5; } else x += 3; } return x; }
const lvOf = x => 1 + Math.floor(x / 50);
const stamps = () => Object.values(S.logs).filter(l => l.done).length;
const unlocked = p => stamps() >= p.need;
/* 그날 하윤이가 고른 공주 (고르지 않았으면 꾸민 하윤 공주) */
const pickOf = ds => { const p = PR.find(x => x.id === (S.pick || {})[ds]); return p && unlocked(p) ? p : PR[0]; };
const curMonth = () => { const t = today().slice(0, 7); const ms = C.months.map(m => m[0]); return ms.includes(t) ? t : (t < ms[0] ? ms[0] : ms[ms.length - 1]); };

/* ---------- 그림 ---------- */
const MAP = ['....c..cc..c....', '....cccaaccc....', '...hhhhhhhhhh...', '..hhhhhhhhhhhh..', '..hhsssssssshh..', '.hhssessssesshh.', '.hhssessssesshh.', '.hhsppssssppshh.', '.hhssssmmsssshh.', '.hhhsssssssshhh.', '.hhh..ssss..hhh.', '.hh.dddwwddd.hh.', '..sdddddddddds..', '..sddddaadddds..', '...dddddddddd...', '..dddDddddDddd..', '.ddDddddddddDdd.', 'dddDddddddddDddd', 'wwwwwwwwwwwwwwww', '....kk....kk....'];
function shade(h, f) { const n = parseInt(h.slice(1), 16), c = v => Math.round(Math.min(255, v * f)).toString(16).padStart(2, '0'); return '#' + c(n >> 16) + c(n >> 8 & 255) + c(n & 255); }
function sprite(p, size, happy) {
  p = p.id === 'me' ? { hair: S.hair, dress: S.dress, acc: '#7cff6b' } : p;
  const pal = { c: '#ffd23f', a: p.acc, h: p.hair, s: '#ffd9c2', e: '#1b1f4b', p: '#ff9db5', m: happy ? '#d9365e' : '#c0566e', d: p.dress, D: shade(p.dress, 0.78), w: '#fff7fb', k: '#3b2a4a' };
  const round = S.c === 'book'; let r = '';
  MAP.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '.') return; const f = pal[ch]; r += round ? '<circle cx="' + (x + .5) + '" cy="' + (y + .5) + '" r=".62" fill="' + f + '"/>' : '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02" fill="' + f + '"/>'; }));
  return '<svg class="spr" width="' + size + '" height="' + Math.round(size * 1.25) + '" viewBox="0 0 16 20" shape-rendering="' + (round ? 'auto' : 'crispEdges') + '" role="img" aria-label="공주">' + r + '</svg>';
}
function stampSvg(c) {
  c = c || S.c;
  if (c === 'book') return '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#e23d6f"/><circle cx="20" cy="20" r="14" fill="none" stroke="#ff8fb4" stroke-width="1.5" stroke-dasharray="2 2"/><path d="M20 29s-9-5.5-9-11a5 5 0 019-3 5 5 0 019 3c0 5.5-9 11-9 11z" fill="#fff"/></svg>';
  if (c === 'sky') return '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#2f7cff"/><path d="M6 24a14 14 0 0128 0" fill="none" stroke="#ff6aa8" stroke-width="3"/><path d="M10 24a10 10 0 0120 0" fill="none" stroke="#ffd23f" stroke-width="3"/><path d="M20 7l3 6.2 6.8 1-4.9 4.8 1.2 6.8L20 22.6l-6.1 3.2 1.2-6.8-4.9-4.8 6.8-1z" fill="#fff"/></svg>';
  return '<svg viewBox="0 0 12 12" shape-rendering="crispEdges"><path fill="#0d1030" d="M0 2h1v1h1v1h1V3h1V1h1v1h2V1h1v2h1v1h1V3h1V2h1v8H0z"/><path fill="#ffd23f" d="M1 4h1v1h2V3h1v1h2V3h1v2h2V4h1v5H1z"/><path fill="#ff5d9e" d="M5 6h2v2H5z"/></svg>';
}
const SPK = '<svg class="spk" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zm12.5 3a4.5 4.5 0 00-2.5-4v8a4.5 4.5 0 002.5-4z"/></svg>';

/* ---------- 발음 ---------- */
const trUrl = t => 'https://translate.google.com/?sl=en&tl=ko&op=translate&text=' + encodeURIComponent(t);
/* 소리 기능이 없는 화면에서는 같은 요소가 구글 번역 링크로 동작한다 */
const sayTag = (t, cls, inner) => '<a class="' + cls + '" href="' + trUrl(t) + '" target="_blank" rel="noopener" data-say="' + esc(t) + '">' + inner + '</a>';
let tok = 0;
const sleep = ms => new Promise(r => setTimeout(r, ms));
/* list 를 하나씩 읽고 사이에 gap 만큼 쉰다. 새로 누르면 이전 읽기는 멈춘다. */
async function speak(list, el) {
  if (typeof list === 'string') list = [list];
  const my = ++tok; PF.stop();
  document.querySelectorAll('.speaking').forEach(x => x.classList.remove('speaking'));
  const card = el && el.closest('.wc'); if (card) card.classList.add('speaking');
  const dots = card ? card.querySelectorAll('.rep i') : [];
  dots.forEach(d => d.classList.remove('on'));
  for (let i = 0; i < list.length; i++) {
    if (my !== tok) break;
    if (dots[i]) dots[i].classList.add('on');
    await PF.speak([list[i]], S.rate || 0.8, pickOf(sel || today()).pitch || 1);
    if (i < list.length - 1 && my === tok) await sleep(S.gap || 1200);
  }
  if (my === tok && card) card.classList.remove('speaking');
}
const repeat = t => Array(Math.max(1, S.rep || 3)).fill(t);
const TIPS = [[/th/i, 'th', '혀끝을 윗니에 살짝 대고 바람을 내요. ㅆ, ㄷ과 달라요.'], [/f/i, 'f', '윗니로 아랫입술을 살짝 물고 바람을 내요.'], [/v/i, 'v', 'f 모양 그대로 목을 울려요. ㅂ과 달라요.'], [/r/i, 'r', '입술을 동그랗게, 혀는 어디에도 안 닿게요.'], [/l/i, 'l', '혀끝을 윗니 뒤 잇몸에 붙였다 떼요.'], [/z/i, 'z', '벌 소리 zzz처럼 목을 울려요.'], [/sh/i, 'sh', '입술을 앞으로 내밀고 쉬~ 하듯이요.']];
function tips(L) {
  const txt = [...L.words.map(w => w[0]), L.ph[0], L.se[0]].join(' ');
  const out = TIPS.filter(t => t[0].test(txt)).slice(0, 3).map(t => '<li><b>' + t[1] + '</b> ' + t[2] + '</li>');
  out.push('<li>끝소리에 \'으\'를 붙이지 않아요. bread는 브레드가 아니에요.</li>');
  return '<ul style="margin:0;padding-left:18px">' + out.join('') + '</ul>';
}

/* ---------- 공통 UI ---------- */
let tt;
function toast(m, btn) { $('#toastT').textContent = m; $('#toastB').textContent = btn || '확인'; $('#toast').classList.add('on'); clearTimeout(tt); if (!btn) tt = setTimeout(() => $('#toast').classList.remove('on'), 4500); }
const scr = (en, ko) => sayTag(en, 'scr tap', '<span class="ic">▶</span><span class="tx"><b>' + esc(en) + '</b>' + (ko ? '<small>' + esc(ko) + '</small>' : '') + '</span>');
const sec = (title, right, body) => '<div class="sec"><div class="sh"><h3>' + title + '</h3><span class="r">' + right + '</span></div>' + body + '</div>';
const monTabs = m => '<div class="mon">' + C.months.map(x => '<button type="button" data-mon="' + x[0] + '" class="' + (x[0] === m ? 'on' : '') + '">' + x[1] + '</button>').join('') + '</div>';

/* ---------- 오늘 ---------- */
function hwBox() {
  const h = homework(); if (!h.length) return '';
  return '<div class="hw"><b>아직 안 한 날 ' + h.length + '일</b><div style="font-size:14px;margin:-2px 0 8px">이번 주 안에 하면 도장 받을 수 있어요.</div><div class="chips">' + h.map(x => '<button type="button" class="chip' + (x.old ? ' old' : '') + '" data-go="' + x.ds + '">' + (x.old ? '지난주 · ' : '') + lab(x.ds) + '</button>').join('') + '</div></div>';
}
function stepBody(k, L) {
  const sg = songOf(L);
  if (k === 'cards') { const n = deckFor(L.ds).length; return '<div class="ds">오늘 단어와 지난 단어를 카드로 한 장씩 넘겨요. 끝까지 하면 자동으로 체크돼요.</div><button type="button" class="btn" id="deckStart" style="margin-top:8px">▶ 카드 공부 시작 · ' + n + '장</button>'; }
  if (k === 'word') return '<div class="ds">소리 들려주고 물건을 가리키며 따라 하게 해요. 틀려도 고치지 말고 한 번 더 들려주면 돼요.</div>' + scr("What's this?", '이건 뭐야?') + scr('Can you say ' + L.words[0][0] + '?', '따라 해 볼래?');
  if (k === 'ph') return '<div class="ds">물건을 보면서 붙여서 말해 줘요.</div>' + scr(L.ph[0], L.ph[1]);
  if (k === 'sent') return '<div class="ds">오늘 그 상황이 오면 써 주세요. 하루 세 번이면 충분해요.</div>' + scr(L.se[0], L.se[1]);
  if (k === 'play') return '<div class="ds">' + esc(L.act) + '</div>';
  return '<div class="ds">끝나면 꼭 안아 주면서 칭찬해 주세요.</div>' + PRAISE.map(p => scr(p[0], p[1])).join('');
}
function vToday() {
  const t = today();
  let ds = sel || t; if (ds < FIRST) ds = FIRST; if (ds > C.end) ds = C.end;
  const L = lesson(ds); if (!L) return '<section class="box"><p>이 날짜의 내용이 없어요.</p></section>';
  const R = S.logs[ds] || {}, st = status(ds), its = R.items || [], n = ST.filter(x => its.includes(x[0])).length, sp = PF.canSpeak(), sg = songOf(L);
  const tg = st === 'done' ? '<span class="tg done">도장 완료</span>' : st === 'miss' ? '<span class="tg miss">안 한 날</span>' : ds === t ? '<span class="tg">오늘</span>' : ds > t ? '<span class="tg">예정</span>' : '';
  const pk = pickOf(ds);
  const talk = st === 'done' ? '도장 받았어요! 도장판 같이 보면서 칭찬 많이 해 주세요.'
    : ds === t ? (pk.id === 'me' ? '하윤 공주, ' : '하윤아, 나는 ' + pk.nm + '야. ') + (L.p === 5 ? '오늘은 복습하는 날이야. 단어 카드부터 같이 하자!' : L.p === 6 ? '오늘은 그림책 읽는 날이야. 단어 카드 하고 책 읽자!' : '오늘은 「' + L.t + '」 공부하는 날이야. 단어 카드부터 시작하자!')
    : st === 'miss' ? '이 날 건 아직 남아 있어요. 지금 해도 도장 찍혀요.' : '아직 안 온 날이에요. 미리 봐 두면 편해요.';
  const nos = sp ? '' : '<div class="nos">이 화면에서는 소리가 안 나와요. 단어를 누르면 구글 번역이 열리고, 거기서 스피커를 누르면 들을 수 있어요.</div>';
  const rep = Math.max(1, S.rep || 3);
  const words = '<div class="words">' + L.words.map(w => '<a class="wc" href="' + trUrl(w[0]) + '" target="_blank" rel="noopener" data-say="' + esc(w[0]) + '" data-rep="1" aria-label="' + esc(w[0]) + ' ' + rep + '번 듣기">' + picTag(w[0], 'em') + '<div class="en">' + esc(w[0]) + '</div><div class="ko">' + esc(w[1]) + '</div>' + (sp && rep > 1 ? '<div class="rep">' + '<i></i>'.repeat(rep) + '</div>' : '') + '</a>').join('') + '</div>' + (sp ? '<p class="cardhint">카드를 누르면 ' + rep + '번 읽어 줘요</p>' : '');
  const lines = [['단어+1', L.ph], ['오늘의 문장', L.se]].map(r => '<div class="ln"><span class="k">' + r[0] + '</span>' + picTag(r[1][0], 'em2') + sayTag(r[1][0], 'tx tap', '<div class="en">' + esc(r[1][0]) + SPK + '</div><div class="ko">' + esc(r[1][1]) + '</div>') + '</div>').join('');
  const ctl = sp ? '<button type="button" class="all wide" id="playAll">▶ 전체 듣기</button>' : '';
  const meta = '<div class="meta"><span>노래</span><span><a class="yt" style="margin-top:0" href="' + esc(sg[1]) + '" target="_blank" rel="noopener" data-ext="1">▶ <span>' + esc(sg[0]) + '</span></a></span><span>그림책</span><span>' + esc(L.book) + '</span><span>알파벳</span><span>' + (L.L ? '<span class="letter">' + esc(L.L) + '</span>' + (L.L.length === 1 ? ' ' + esc(L.L.toLowerCase()) + ' · 자석으로 보여 주기' : '') : 'ABC 노래 한 번') + '</span></div>';
  const guide = '<section class="box guide">' + (ds > t ? '<p class="note" style="margin:0 0 8px">이 날이 되면 체크할 수 있어요.</p>' : '<div class="prog"><div class="b"><i style="width:' + (n / 6 * 100) + '%"></i></div><span>' + n + ' / 6</span></div><p class="note" style="margin:0 0 6px">하나 끝날 때마다 체크해 주세요. 6개 다 하면 도장이 찍혀요.</p>') +
    '<ol>' + ST.map(x => { const on = its.includes(x[0]); return '<li class="' + (on ? 'on' : '') + '"><div><div class="top2"><span class="gt">' + x[1] + (x[2] ? ' <small>' + x[2] + '</small>' : '') + '</span>' + (ds > t ? '' : '<button type="button" class="ckb' + (on ? ' on' : '') + '" data-step="' + x[0] + '" aria-pressed="' + on + '" aria-label="' + x[1] + ' 완료">' + (on ? '✓' : '') + '</button>') + '</div>' + stepBody(x[0], L) + '</div></li>'; }).join('') + '</ol></section>';
  const memo = '<section class="box rec" id="rec" data-d="' + ds + '"><span class="fl">하윤이 반응</span><div class="seg">' + RE.map(x => '<label><input type="radio" name="re" value="' + x[0] + '"' + (R.react === x[0] ? ' checked' : '') + '>' + x[1] + '</label>').join('') + '</div>' +
    '<label class="fl" for="said">하윤이가 영어로 한 말</label><input type="text" id="said" value="' + esc(R.said) + '" placeholder="예: nose! big eyes" autocomplete="off">' +
    '<label class="fl" for="min">한 시간(분)</label><input type="number" id="min" min="0" max="180" inputmode="numeric" value="' + esc(R.min ?? '') + '" placeholder="15">' +
    '<label class="fl" for="memo">메모</label><textarea id="memo" placeholder="잘 된 것, 싫어한 것, 내일 해 볼 것">' + esc(R.memo) + '</textarea><div class="saved" id="saved">적으면 바로 저장돼요.</div></section>';
  const picker = ds > t ? '' : '<div class="pick"><span class="fl">오늘 같이 공부할 공주를 골라요</span><div class="prow">' + PR.map(p => { const ok = unlocked(p); return '<button type="button" class="pp' + (p.id === pk.id ? ' on' : '') + (ok ? '' : ' lock') + '" data-pick="' + p.id + '" aria-label="' + p.nm + (ok ? '' : ' 잠김') + '">' + sprite(p, 34) + '<span>' + (ok ? p.nm.replace(' 공주', '') : '도장 ' + p.need) + '</span></button>'; }).join('') + '</div></div>';
  return '<section class="box hero"><div class="hop">' + sprite(pk, 72, st === 'done') + '</div><div><div class="who">' + esc(pk.nm) + '</div><div class="talk">' + esc(talk) + '</div></div>' + picker + '</section>' + hwBox() +
    sec('오늘 배울 말', lab(ds) + ' ' + tg, '<section class="box"><div class="lh" style="margin-bottom:10px"><h2>' + esc(L.t) + '</h2></div>' + nos + ctl + words + lines + meta + '</section>') +
    sec('발음 팁', '부모님용', '<section class="box tips" style="margin:0">' + tips(L) + '</section>') +
    sec('진행 체크', '약 10분', guide) +
    (ds > t ? '' : sec('오늘 메모', '선택', memo)) +
    '<div class="row2" style="margin-bottom:16px"><button type="button" class="btn sub" data-go="' + addD(ds, -1) + '">◀ 전날</button><button type="button" class="btn sub" data-go="' + addD(ds, 1) + '">다음날 ▶</button></div>';
}

/* ---------- 단어 카드 공부 ---------- */
/* 오늘 단어 3개 + 단어+1 + 지난 평일 단어로 최대 12장 */
function deckFor(ds) {
  const out = [], seen = new Set();
  const add = (w, nw) => { const k = w[0].toLowerCase(); if (seen.has(k) || out.length >= 12) return; seen.add(k); out.push({ en: w[0], ko: w[1], nw }); };
  const L = lesson(ds); if (!L) return out;
  L.words.forEach(w => add(w, true)); add(L.ph, true);
  for (let i = 1; i <= 21 && out.length < 12; i++) {
    const d = addD(ds, -i); if (d < C.start) break;
    const P = lesson(d); if (P && P.p < 5) P.words.forEach(w => add(w, false));
  }
  return out;
}
let deck = null;
function deckHtml() {
  const pk = pickOf(deck.ds);
  if (deck.i >= deck.cards.length) return '<div class="dk-end"><div class="hop">' + sprite(pk, 96, true) + '</div><p class="big">카드 ' + deck.total + '장 끝!</p><p class="note">' + esc(pk.nm) + '가 "' + (deck.again ? '다시 본 카드까지 다 했네! 최고야!' : '한 번에 다 알았네! 대단해!') + '" 하고 칭찬해요.</p><button type="button" class="btn" id="deckDone">진행 체크하고 닫기</button></div>';
  const c = deck.cards[deck.i];
  return '<div class="dk-top"><div class="dk-who">' + sprite(pk, 36) + '<span>' + esc(pk.nm) + '</span></div><span class="dk-n">' + (deck.i + 1) + ' / ' + deck.cards.length + '</span></div>' +
    '<div class="prog"><div class="b"><i style="width:' + (deck.i / deck.cards.length * 100) + '%"></i></div></div>' +
    '<button type="button" class="fc" id="fc" aria-label="' + esc(c.en) + ' 듣기">' + (c.nw ? '<span class="tag-new">오늘 단어</span>' : '<span class="tag-old">복습</span>') + picTag(c.en, 'fc-em') + '<span class="fc-en">' + esc(c.en) + '</span>' + (deck.flip ? '<span class="fc-ko">' + esc(c.ko) + '</span>' : '<span class="fc-tip">눌러서 듣기</span>') + '</button>' +
    '<button type="button" class="btn sub" id="fcFlip" style="margin:10px 0">' + (deck.flip ? '뜻 숨기기' : '뜻 보기') + '</button>' +
    '<div class="row2" style="margin-top:0"><button type="button" class="btn sub" id="fcAgain">다시 볼래</button><button type="button" class="btn" id="fcOk">알았어!</button></div>';
}
function deckShow(sayIt) {
  $('#deckBody').innerHTML = deckHtml();
  if (sayIt && deck.i < deck.cards.length && PF.canSpeak()) speak(deck.cards[deck.i].en);
}
function setStep(ds, k, on) {
  const l = S.logs[ds] || newLog(), was = !!l.done;
  l.items = on ? (l.items.includes(k) ? l.items : [...l.items, k]) : l.items.filter(x => x !== k);
  l.done = ST.every(x => l.items.includes(x[0]));
  if (l.done && !was) l.at = today();
  S.logs[ds] = l;
  if (!l.items.length && !l.said && !l.memo && !l.react) delete S.logs[ds];
  sel = ds; const y = scrollY;
  if (l.done && !was) { fresh = ds; const lu = levelCheck(); render(); scrollTo(0, y); if (!lu) toast('도장 쾅! ' + lab(ds) + ' 완료 · +' + (today() > ds ? 15 : 10) + ' XP'); }
  else { render(); scrollTo(0, y); }
  save();
}

/* ---------- 달력 ---------- */
function vCal() {
  const t = today(), m = mon || curMonth(), info = C.months.find(x => x[0] === m);
  let h = monTabs(m) + '<p class="note" style="margin:0 0 10px">' + esc(info[1]) + ' 목표: ' + esc(info[2]) + '</p><div class="box" style="padding:8px 14px">';
  const [y, mm] = m.split('-').map(Number), n = new Date(y, mm, 0).getDate(); let lastW = -1;
  for (let d = 1; d <= n; d++) {
    const ds = m + '-' + pad(d), L = lesson(ds); if (!L) continue;
    if (L.w !== lastW) { lastW = L.w; h += '<div class="wkh">' + (L.w + 1) + '주차 · ' + esc(C.weeks[L.w][0]) + '</div>'; }
    const s = status(ds);
    h += '<div class="dl' + (ds === t ? ' today' : '') + '"><span class="d"><b>' + d + '일</b>' + WD[parse(ds).getDay()] + '</span><span class="t">' + esc(L.t) + (L.L && L.L.length === 1 ? ' · <span class="letter" style="font-size:15px">' + esc(L.L) + '</span>' : '') + '<small>' + esc(L.words.map(w => (picOf(w[0]) ? picOf(w[0]) + ' ' : '') + w[0]).join(' · ')) + '</small><small>♪ ' + esc(songOf(L)[0]) + '</small></span><button type="button" class="st ' + (s === 'done' ? 'done' : s === 'miss' ? 'miss' : '') + '" data-go="' + ds + '">' + (s === 'done' ? '도장' : s === 'miss' ? '안 함' : ds === t ? '오늘' : '보기') + '</button></div>';
  }
  return h + '</div>';
}

/* ---------- 도장 ---------- */
function vStamp() {
  const t = today(), m = mon || curMonth(), info = C.months.find(x => x[0] === m);
  const [y, mm] = m.split('-').map(Number), n = new Date(y, mm, 0).getDate(), first = new Date(y, mm - 1, 1).getDay();
  const got = Object.keys(S.logs).filter(d => d.startsWith(m) && S.logs[d].done).length, total = stamps();
  let g = ''; for (let i = 0; i < first; i++) g += '<span class="cell blank"></span>';
  for (let d = 1; d <= n; d++) {
    const ds = m + '-' + pad(d), s = status(ds), l = S.logs[ds];
    g += '<button type="button" class="cell' + (s === 'done' ? ' has' : '') + (s === 'miss' ? ' miss' : '') + (ds === t ? ' today' : '') + (ds === fresh ? ' new' : '') + '" data-go="' + ds + '" aria-label="' + d + '일' + (s === 'done' ? ' 도장' : '') + '">' + (s === 'done' ? stampSvg() + '<span class="n">' + d + '</span>' + (l.at > ds ? '<span class="late">늦게</span>' : '') : d) + '</button>';
  }
  const nx = PR.find(p => p.need > total);
  return monTabs(m) + '<p class="big">' + esc(info[1]) + ' 도장 <b>' + got + '</b>개</p><p class="note" style="margin:0 0 12px">진행 체크 6개를 다 한 날만 도장이 찍혀요. 빨간 칸은 아직 안 한 날이에요.</p>' +
    '<section class="box"><div class="board">' + [...WD].map(w => '<span class="wd">' + w + '</span>').join('') + g + '</div></section>' +
    '<section class="box"><h3 style="margin:0 0 4px;font-size:18px">공주 친구 모으기</h3><p class="note" style="margin:0 0 12px">' + (nx ? '도장 ' + (nx.need - total) + '개 더 모으면 ' + nx.nm + '가 놀러 와요' : '공주 친구를 다 만났어요!') + '</p><div class="fr">' + PR.map(p => '<div class="fp' + (total >= p.need ? '' : ' lock') + '">' + sprite(p, 48) + '<div class="nm">' + (total >= p.need ? esc(p.nm) : '???') + '</div><div class="q">' + (p.need ? '도장 ' + p.need + '개' : '주인공') + '</div></div>').join('') + '</div></section>';
}

/* ---------- 기록 ---------- */
function vLog() {
  const ks = Object.keys(S.logs).sort().reverse(), done = ks.filter(k => S.logs[k].done);
  const t = today(), el = Math.max(1, diff(t, S.start) + 1);
  let streak = 0; for (let d = t; d >= S.start; d = addD(d, -1)) { if (S.logs[d] && S.logs[d].done) streak++; else if (d === t) continue; else break; }
  const words = done.reduce((a, k) => a + (lesson(k) ? lesson(k).words.length : 0), 0), mins = ks.reduce((a, k) => a + (+S.logs[k].min || 0), 0);
  const rc = {}, ic = {}; RE.forEach(r => rc[r[0]] = 0); ST.forEach(x => ic[x[0]] = 0);
  ks.forEach(k => { const l = S.logs[k]; if (rc[l.react] != null) rc[l.react]++; (l.items || []).forEach(i => { if (ic[i] != null) ic[i]++; }); });
  const mx = Math.max(1, ks.length), hw = homework().length;
  return '<p class="big">시작하고 ' + el + '일 중 <b>' + done.length + '</b>일 도장</p><p class="note" style="margin:0 0 14px">' + (hw ? '안 한 날 ' + hw + '일. 이번 주 안에 하면 도장 받아요.' : '밀린 날 없이 잘하고 있어요.') + '</p>' +
    '<div class="kp"><div><b>' + streak + '일</b><span>연속 도장</span></div><div><b>' + words + '개</b><span>배운 단어</span></div><div><b>' + mins + '분</b><span>누적 시간</span></div><div><b>' + xp() + '</b><span>XP · LV.' + lvOf(xp()) + '</span></div></div>' +
    sec('하윤이 반응', '', '<section class="box bars">' + RE.map(r => '<div class="r"><span>' + r[1] + '</span><div class="t"><i style="width:' + (rc[r[0]] / mx * 100) + '%"></i></div><span class="v">' + rc[r[0]] + '일</span></div>').join('') + '</section>') +
    sec('단계별 진행', '', '<section class="box bars">' + ST.map(x => '<div class="r"><span>' + x[1].replace(' 따라 하기', '').replace(' 틀기', '') + '</span><div class="t"><i style="width:' + (ic[x[0]] / mx * 100) + '%"></i></div><span class="v">' + ic[x[0]] + '일</span></div>').join('') + '</section>') +
    sec('공주 일기', ks.length + '일', '<section class="box">' + (ks.length ? ks.map(k => { const l = S.logs[k], L = lesson(k); return '<div class="lg"><div class="h"><span>' + lab(k) + ' · ' + esc(L ? L.t : '') + '</span><span>' + (l.done ? '도장' : '진행 중') + '</span></div><div class="s">' + (l.items || []).map(i => ITN[i] || i).join(', ') + (l.react ? ' · ' + (RE.find(r => r[0] === l.react) || ['', ''])[1] : '') + (l.min ? ' · ' + esc(l.min) + '분' : '') + '</div>' + (l.said ? '<div class="said">“' + esc(l.said) + '”</div>' : '') + (l.memo ? '<div>' + esc(l.memo) + '</div>' : '') + '</div>'; }).join('') : '<p class="note" style="margin:0">진행 체크를 하면 여기에 쌓여요.</p>') + '</section>');
}

/* ---------- 설정 ---------- */
const ICS = 'https://nanatraveler.github.io/edu/apps/hayun-quest/www/reminders/';
const CON = [['pixel', '픽셀 공주 퀘스트', '밝은 8비트 게임', '#e8f5ff'], ['book', '동화책 왕국', '말랑한 그림책', '#fff3f7'], ['sky', '무지개 궁전', '맑은 하늘빛', '#eaf4ff']];
const DR = ['#ff5d9e', '#ff4f4f', '#ffb02e', '#ffe066', '#5fe0c0', '#5aa9ff', '#b28dff', '#fff7fb'], HR = ['#6b3b2a', '#2b2b3a', '#e8b23a', '#c8562f', '#8a5cf6'];
function vSet() {
  return sec('화면 컨셉', '', '<section class="box"><div class="themes">' + CON.map(c => '<button type="button" class="pv' + (S.c === c[0] ? ' on' : '') + '" data-con="' + c[0] + '"><span class="sw" style="background:' + c[3] + '"><span style="width:38px;height:38px;display:block">' + stampSvg(c[0]) + '</span></span><b>' + c[1] + '</b><span style="color:var(--dim)">' + c[2] + '</span></button>').join('') + '</div></section>') +
    sec('하윤 공주 꾸미기', '', '<section class="box"><div style="display:flex;gap:14px;align-items:center;margin-bottom:10px"><div class="hop">' + sprite(PR[0], 64, true) + '</div><p class="note" style="margin:0">드레스랑 머리 색은 하윤이가 직접 고르게 해 주세요.</p></div><span class="fl">드레스</span><div class="sws">' + DR.map(c => '<button type="button" class="sw2' + (S.dress === c ? ' on' : '') + '" data-dress="' + c + '" style="background:' + c + '" aria-label="드레스 색"></button>').join('') + '</div><span class="fl">머리</span><div class="sws">' + HR.map(c => '<button type="button" class="sw2' + (S.hair === c ? ' on' : '') + '" data-hair="' + c + '" style="background:' + c + '" aria-label="머리 색"></button>').join('') + '</div></section>') +
    sec('알림', PF.native ? '앱 알림' : '화면 알림', '<form class="box" id="setf"><label class="fl" for="rt">매일 알림 (그날 도장이 없을 때)</label><input type="time" id="rt" value="' + esc(S.remind) + '"><label class="fl" for="wt">일요일 마감 알림 (안 한 날이 있을 때)</label><input type="time" id="wt" value="' + esc(S.weekly) + '"><button class="btn" type="submit">알림 저장</button>' +
      '<p class="note">' + (PF.native ? '도장을 받은 날은 그날 알림이 자동으로 빠져요.' : '웹 버전은 열려 있을 때만 화면 알림이 떠요. 닫혀 있을 때도 알림을 받으려면 아래 캘린더 알림을 추가하세요.') + '</p>' +
      (PF.native ? '' : '<div class="tips" style="margin-top:6px"><b>아이폰 캘린더 알림</b><p style="margin:4px 0 8px">눌러서 캘린더에 추가하면 매일 정한 시각과 일요일 19:00에 알림이 와요. 도장을 받은 날도 알림은 오니 그날은 넘기시면 돼요.</p><div class="seg3" style="grid-template-columns:repeat(5,minmax(0,1fr))">' + ['19:30', '20:00', '20:30', '21:00', '21:30'].map(t => '<a class="ics" target="_blank" rel="noopener" href="' + ICS + 'daily-' + t.replace(':', '') + '.ics" style="display:grid;place-items:center;min-height:44px;font-weight:700;font-size:14px;text-decoration:none;color:var(--ink);border-left:2px solid var(--line)">' + t + '</a>').join('') + '</div></div>') +
      '<details><summary>알림 규칙</summary><ol class="rules"><li>진행 체크 6개를 다 하면 그날 도장이 찍혀요.</li><li>지난 날짜에 도장이 없으면 그 주에 할 일로 남아요.</li><li>지난주에 못 한 날은 이번 주까지 남고, 그 전 날은 목록에서 빠져요.</li><li>매일 ' + esc(S.remind) + ': 그날 도장이 없으면 알림.</li><li>일요일 ' + esc(S.weekly) + ': 안 한 날이 남아 있으면 알림.</li><li>월요일 아침 8시: 지난주에 못 한 날 안내.</li></ol></details></form>') +
    sec('백업', '', '<section class="box"><p class="note" style="margin:0 0 8px">폰을 바꾸거나 앱을 다시 깔 때 쓰세요. 복사한 내용을 메모장 등에 저장해 두면 돼요.</p><div class="row2" style="margin-top:0"><button type="button" class="btn sub" id="cp">백업 복사</button><button type="button" class="btn sub" id="imp">붙여 넣어 복원</button></div><textarea class="bk" id="bk" placeholder="여기에 백업 내용을 붙여 넣고 복원을 누르세요" style="margin-top:10px"></textarea><button type="button" class="btn sub" id="rs">기록 전부 지우기</button></section>') +
    '<p class="ver">앱 ' + APP_VERSION + ' · 콘텐츠 ' + esc(C.version) + ' · ' + esc(C.months[0][1]) + '~' + esc(C.months[C.months.length - 1][1]) + '</p>';
}

/* ---------- 옵션 시트 (상단 옵션 버튼) ---------- */
function optHtml() {
  const seg = (k, list) => '<div class="seg3">' + list.map(([v, t]) => '<button type="button" data-opt="' + k + ':' + v + '" class="' + (Number(S[k]) === v ? 'on' : '') + '">' + t + '</button>').join('') + '</div>';
  const sp = PF.canSpeak();
  return (sp ? '' : '<div class="nos" style="margin-top:8px">이 화면에서는 소리가 나오지 않아요. 앱에서는 폰 음성으로 읽어 줘요.</div>') +
    '<div class="og"><span class="fl">읽는 속도</span>' + seg('rate', [[0.7, '천천히'], [0.8, '보통'], [1, '빠르게']]) + '</div>' +
    '<div class="og"><span class="fl">카드 누를 때 읽는 횟수</span>' + seg('rep', [[1, '1번'], [2, '2번'], [3, '3번']]) + '</div>' +
    '<div class="og"><span class="fl">읽고 쉬는 시간</span>' + seg('gap', [[700, '짧게'], [1200, '보통'], [2000, '길게']]) + '<p class="hint">따라 말할 시간이 부족하면 길게로 바꿔 주세요.</p></div>' +
    (sp ? '<button type="button" class="btn" id="optTest" style="margin-top:16px">들어 보기</button><p class="hint" style="margin-top:8px">지금 쓰는 목소리: ' + esc(PF.voiceName()) + '</p>' : '') +
    (PF.ios && !PF.native ? '<div class="tips" style="margin-top:10px"><b>아이폰 소리 팁</b><ul style="margin:6px 0 0;padding-left:18px"><li>소리가 안 나면 무음 스위치와 볼륨을 확인해 주세요.</li><li>더 자연스러운 목소리: 설정 › 손쉬운 사용 › 말하기 콘텐츠 › 음성 › 영어 에서 Samantha 나 Ava 의 향상된 음성을 받아 두면 자동으로 그 목소리를 써요. (iOS 버전에 따라 메뉴 이름이 조금 달라요)</li></ul></div>' : '');
}

/* ---------- 렌더 ---------- */
const VIEWS = { today: vToday, cal: vCal, stamp: vStamp, log: vLog, set: vSet };
const view = () => { const v = (location.hash || '#today').slice(1); return VIEWS[v] ? v : 'today'; };
function header() {
  const x = xp(), lv = lvOf(x);
  $('#lv').textContent = 'LV.' + lv + (S.c === 'pixel' ? '' : ' ' + LVT[Math.min(lv - 1, LVT.length - 1)]);
  $('#xpf').style.width = (x % 50 / 50 * 100) + '%';
  $('#xpt').textContent = (x % 50) + ' / 50 XP';
  const n = homework().length;
  document.querySelectorAll('#tabs a').forEach(a => {
    a.classList.toggle('on', a.dataset.v === view());
    const b = a.querySelector('.n'); if (b) b.remove();
    if (a.dataset.v === 'today' && n) { const s = document.createElement('span'); s.className = 'n'; s.textContent = n; a.appendChild(s); }
  });
}
function render() { document.body.dataset.c = S.c; header(); $('#main').innerHTML = VIEWS[view()](); fresh = null; }
function levelCheck() {
  const lv = lvOf(xp());
  if (lv <= (S.seenLv || 1)) return false;
  S.seenLv = lv;
  $('#lvArt').innerHTML = '<div class="hop" style="display:inline-block">' + sprite(PR[0], 80, true) + '</div>';
  $('#lvUp').textContent = 'LEVEL UP! LV.' + lv;
  $('#lvMsg').textContent = '하윤 공주가 「' + LVT[Math.min(lv - 1, LVT.length - 1)] + '」이 되었어요!';
  $('#conf').innerHTML = Array.from({ length: 26 }, (_, i) => '<i style="left:' + (i * 37 % 100) + '%;background:' + ['#ffd23f', '#ff5d9e', '#7cff6b', '#9be7ff', '#b28dff'][i % 5] + ';animation-delay:' + (i % 7) * .08 + 's"></i>').join('');
  try { $('#lvd').showModal(); } catch (e) {}
  return true;
}

/* ---------- 알림 계획 (앱) ---------- */
function planNotifications() {
  const t = today(), [rh, rm] = S.remind.split(':').map(Number), [wh, wm] = S.weekly.split(':').map(Number), items = [];
  for (let i = 0; i < 14; i++) {
    const ds = addD(t, i); if (ds > C.end) break;
    const d = parse(ds), L = lesson(ds);
    if (L && !(S.logs[ds] && S.logs[ds].done)) {
      const at = new Date(d); at.setHours(rh, rm, 0, 0);
      items.push({ id: 1000 + i, at, title: '하윤 공주 영어', body: '오늘 「' + songOf(L)[0] + '」 아직이에요. 10분이면 도장 받아요.' });
    }
    if (d.getDay() === 0) {
      const at = new Date(d); at.setHours(wh, wm, 0, 0);
      items.push({ id: 2000 + i, at, title: '이번 주 마무리', body: i === 0 && homework().length ? '안 한 날 ' + homework().length + '일이 남았어요. 오늘 하면 도장 받아요.' : '이번 주 안 한 날이 있으면 오늘 채워 주세요.' });
    }
    if (d.getDay() === 1 && i > 0) {
      const at = new Date(d); at.setHours(8, 0, 0, 0);
      items.push({ id: 2500 + i, at, title: '새로운 한 주', body: '이번 주 주제를 확인하고, 지난주 못 한 날도 챙겨 주세요.' });
    }
  }
  PF.scheduleNotifications(items);
}

/* ---------- 이벤트 ---------- */
function newLog() { return { items: [], react: '', said: '', memo: '', min: '', done: false, at: '' }; }
function onClick(e) {
  const ext = e.target.closest('a[data-ext]');
  if (ext && PF.native) { e.preventDefault(); PF.openUrl(ext.href); return; }
  const s = e.target.closest('[data-say]');
  if (s) {
    if (PF.canSpeak()) { e.preventDefault(); speak(s.dataset.rep ? repeat(s.dataset.say) : s.dataset.say, s); }
    else if (PF.native) { e.preventDefault(); PF.openUrl(s.href); }
    return;
  }
  const g = e.target.closest('[data-go]');
  if (g) { const d = g.dataset.go; if (d < FIRST || d > C.end) return; sel = d; if (view() !== 'today') location.hash = 'today'; else render(); scrollTo(0, 0); return; }
  const op = e.target.closest('[data-opt]');
  if (op) { const [k, v] = op.dataset.opt.split(':'); S[k] = +v; save(); $('#optBody').innerHTML = optHtml(); render(); if (k !== 'rep') speak(k === 'gap' ? ['Hello', 'Hello'] : 'Hello, princess!'); return; }
  const mo = e.target.closest('[data-mon]'); if (mo) { mon = mo.dataset.mon; render(); return; }
  const c = e.target.closest('[data-con]'); if (c) { S.c = c.dataset.con; render(); save(); return; }
  const dr = e.target.closest('[data-dress]'); if (dr) { S.dress = dr.dataset.dress; render(); save(); return; }
  const hr = e.target.closest('[data-hair]'); if (hr) { S.hair = hr.dataset.hair; render(); save(); return; }
  const pkb = e.target.closest('[data-pick]');
  if (pkb) {
    const p = PR.find(x => x.id === pkb.dataset.pick);
    if (!unlocked(p)) { toast('도장 ' + p.need + '개를 모으면 ' + p.nm + '랑 공부할 수 있어요'); return; }
    const ds = sel || today(); S.pick = S.pick || {}; S.pick[ds] = p.id; const y = scrollY; render(); scrollTo(0, y); save();
    speak(p.id === 'me' ? "Hello! Let's study together!" : 'Hi! I am Princess ' + p.en + '!'); return;
  }
  const stp = e.target.closest('[data-step]');
  if (stp) {
    const ds = sel || today(); if (ds > today()) return;
    const k = stp.dataset.step, cur = (S.logs[ds] || newLog()).items.includes(k);
    setStep(ds, k, !cur); return;
  }
  const idEl = e.target.closest('button[id], a[id]'); const id = idEl ? idEl.id : '';
  if (id === 'deckStart') { const ds = sel || today(); const cards = deckFor(ds); deck = { ds, cards, i: 0, flip: false, total: cards.length, again: false }; deckShow(true); try { $('#deck').showModal(); } catch (x) {} return; }
  if (id === 'fc') { if (deck) speak(repeat(deck.cards[deck.i].en)); return; }
  if (id === 'fcFlip') { deck.flip = !deck.flip; deckShow(false); return; }
  if (id === 'fcOk') { deck.i++; deck.flip = false; deckShow(true); return; }
  if (id === 'fcAgain') { deck.cards.push(deck.cards[deck.i]); deck.i++; deck.flip = false; deck.again = true; deckShow(true); return; }
  if (id === 'deckDone') { $('#deck').close(); const ds = deck.ds; deck = null; setStep(ds, 'cards', true); return; }
  if (id === 'deckClose') { $('#deck').close(); deck = null; return; }
  if (id === 'optBtn') { $('#optBody').innerHTML = optHtml(); try { $('#optd').showModal(); } catch (x) {} return; }
  if (id === 'optClose') { $('#optd').close(); return; }
  if (id === 'optTest') { const L = lesson(sel || today()); speak(repeat(L ? L.words[0][0] : 'apple'), null); return; }
  if (id === 'playAll') { const L = lesson(sel || today()); if (L) speak([...L.words.map(w => w[0]), L.ph[0], L.se[0]]); return; }
  if (id === 'lvOk') { $('#lvd').close(); return; }
  if (id === 'toastB') { $('#toast').classList.remove('on'); if (idEl.textContent !== '확인') { sel = null; location.hash = 'today'; render(); } return; }
  if (id === 'cp') { const txt = JSON.stringify(S); (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('백업을 복사했어요')).catch(() => { $('#bk').value = txt; toast('아래 칸의 내용을 길게 눌러 복사해 주세요'); }); return; }
  if (id === 'imp') { try { const o = JSON.parse($('#bk').value); if (!o || typeof o.logs !== 'object') throw 0; S = migrate(o); save('복원했어요'); render(); } catch (x) { toast('백업 내용이 올바르지 않아요'); } return; }
  if (id === 'rs') { if (idEl.dataset.c) { S.logs = {}; S.seenLv = 1; S.start = today() < FIRST ? FIRST : today(); save('기록을 지웠어요'); render(); } else { idEl.dataset.c = 1; idEl.textContent = '한 번 더 누르면 지워져요'; } }
}
function onChange(e) {
  const f = e.target.closest('#rec'); if (!f) return;
  const ds = f.dataset.d, l = S.logs[ds] || newLog();
  l.react = (f.querySelector('input[name=re]:checked') || {}).value || '';
  l.said = $('#said').value.trim(); l.memo = $('#memo').value.trim(); l.min = $('#min').value ? +$('#min').value : '';
  S.logs[ds] = l; $('#saved').textContent = '저장했어요'; save();
}
function onSubmit(e) {
  e.preventDefault();
  if (e.target.id === 'setf') { S.remind = $('#rt').value || S.remind; S.weekly = $('#wt').value || S.weekly; save('알림 시간을 저장했어요'); render(); }
}

/* 웹 미리보기용 화면 알림 (앱에서는 폰 알림이 대신한다) */
function startWebReminders() {
  if (PF.native) return;
  const fired = {};
  const tick = () => {
    const n = new Date(), hm = pad(n.getHours()) + ':' + pad(n.getMinutes()), t = today(), h = homework().length;
    if (lesson(t) && hm >= S.remind && !fired['d' + t] && !(S.logs[t] && S.logs[t].done)) { fired['d' + t] = 1; toast('오늘 도장이 아직이에요' + (h ? ' · 안 한 날 ' + h + '일' : '') + '. 그림책 한 권만 해도 좋아요.', '지금 하기'); }
    if (n.getDay() === 0 && hm >= S.weekly && h && !fired['w' + t]) { fired['w' + t] = 1; toast('이번 주 안 한 날 ' + h + '일이 남았어요. 오늘 채우면 도장 받아요.', '하러 가기'); }
  };
  setInterval(tick, 30000); setTimeout(tick, 1500);
}

async function boot() {
  $('#root').appendChild($('#ui').content.cloneNode(true));
  await loadState();
  let ry = 0;
  try { const u = JSON.parse(await PF.load('hy-ui') || 'null'); if (u && Date.now() - u.t < 60000) { sel = u.sel; ry = u.y; PF.save('hy-ui', ''); } } catch (e) {}
  render(); if (ry) setTimeout(() => scrollTo(0, ry), 50);
  document.addEventListener('click', onClick);
  document.addEventListener('change', onChange);
  document.addEventListener('submit', onSubmit);
  addEventListener('hashchange', () => { if (view() !== 'today') sel = null; render(); scrollTo(0, 0); });
  const h0 = homework().length;
  if (h0) setTimeout(() => { if (!$('#toast').classList.contains('on')) toast('안 한 날 ' + h0 + '일이 기다리고 있어요'); }, 900);
  startWebReminders();
  if (PF.ios && !PF.native && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches) setTimeout(() => toast('Safari 공유 버튼 › 홈 화면에 추가 하면 앱처럼 쓸 수 있어요'), 2500);
  await PF.init();
  render();
  if (PF.native) {
    planNotifications();
    const A = window.Capacitor.Plugins.App;
    if (A) A.addListener('appStateChange', st => { if (st.isActive) { render(); planNotifications(); } });
  }
}
boot();
})();
