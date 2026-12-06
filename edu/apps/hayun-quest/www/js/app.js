/* 하윤 공주 영어 퀘스트 · 화면 코드
 * 의존: window.CONTENT (content.js), window.Platform (platform.js)
 * 데이터는 SCHEMA 번호로 관리한다. 구조를 바꾸면 SCHEMA를 올리고 migrate()에 변환을 추가한다.
 */
(() => {
'use strict';
const APP_VERSION = '1.8.0';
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
  { id: 'me', nm: '하윤 공주', pitch: 1.15, gem: '#6fdcff', gn: '다이아' },
  { id: 'berry', en: 'Strawberry', pitch: 1.25, nm: '딸기 공주', hair: '#7a3b2e', dress: '#ff4f7b', acc: '#ffd23f', gem: '#ff2f68', gn: '루비' },
  { id: 'lemon', en: 'Lemon', pitch: 1.35, nm: '레몬 공주', hair: '#e8b23a', dress: '#ffe066', acc: '#4cc9f0', gem: '#ffb800', gn: '토파즈' },
  { id: 'mint', en: 'Mint', pitch: 1.0, nm: '민트 공주', hair: '#2b2b3a', dress: '#5fe0c0', acc: '#ff8fc8', gem: '#10c08f', gn: '에메랄드' },
  { id: 'grape', en: 'Grape', pitch: 0.95, nm: '포도 공주', hair: '#3b1f4a', dress: '#b28dff', acc: '#7cff6b', gem: '#9550ff', gn: '자수정' },
  { id: 'cloud', en: 'Cloud', pitch: 1.2, nm: '구름 공주', hair: '#ff9fb6', dress: '#cfeeff', acc: '#ffd23f', gem: '#2f8cff', gn: '사파이어' }
];
/* 하루 퀘스트 4단계: 듣기(카드) → 말하기(따라 하기) → 늘려 말하기(단어+1) → 생활에서 쓰기(문장) */
const ST = [['cards', '단어 카드', '4분', '그림 보고 듣기'], ['word', '따라 말하기', '3분', '소리 내어 말하기'], ['ph', '두 단어로 말하기', '1분', '단어 + 1'], ['sent', '오늘의 문장', '하루 종일', '생활에서 3번 쓰기']];
const ITN = { cards: '단어 카드', song: '노래', word: '단어', ph: '단어+1', sent: '문장', play: '놀이', praise: '칭찬', book: '그림책', letter: '알파벳' };
const RE = [['good', '잘 따라함'], ['ok', '보통'], ['no', '관심 없음']];
const LVT = ['견습 공주', '꼬마 공주', '노래하는 공주', '책 읽는 공주', '용감한 공주', '영어 공주', '별빛 공주', '왕국의 공주', '전설의 공주'];
/* 다 끝나면 공주가 해 주는 칭찬 (3개를 골라 영어로 읽어 준다) */
/* 공주는 언제나 이 인사로 시작한다 */
const HELLO = 'Hello, Hayun!';
const HI_EN = ["Let's learn new words!", 'Are you ready?', 'I missed you!', 'What a nice day!', "Let's have fun!", 'You look happy today!', "Let's play together!", 'I have new cards for you!'];
/* 공주 레벨: 그 공주를 골라 도장을 받은 날 수. 레벨이 오를수록 배경 보석이 늘어난다 */
const PLV = [0, 1, 3, 6, 10, 15, 21, 28, 36, 45];
/* 카드 공부 방식: 날마다 돌아가며 바뀐다 */
const MODES = { look: ['보고 듣기', '그림과 단어를 보고 소리를 들어요.'], pick: ['듣고 고르기', '소리를 듣고 맞는 그림을 골라요.'], peek: ['그림 보고 말하기', '그림만 보고 하윤이가 먼저 말해 봐요. 누르면 정답을 읽어 줘요.'] };
const MODE_ORDER = ['look', 'pick', 'peek'];
const PRAISE = [['Wow, you did it!', '와, 해냈어!'], ['Great job, Hayun!', '하윤아, 정말 잘했어!'], ['You are so smart!', '너 정말 똑똑하구나!'], ['I am so proud of you!', '네가 정말 자랑스러워!'], ['You are a super star!', '넌 최고의 스타야!'], ['Your English is wonderful!', '영어 정말 멋지다!'], ['High five, princess!', '하이파이브, 공주님!'], ['I love studying with you!', '너랑 공부해서 너무 좋아!']];

const seed = str => [...String(str)].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 7);
const rot = (arr, key) => arr[seed(key) % arr.length];
function shuffleBy(arr, key) {
  let x = seed(key) || 1; const rnd = () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; };
  const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a;
}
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
  const sat = (C.sat || [])[w], sun = (C.sun || [])[w];
  if (p === 5) return mk(a, { t: t + ' 복습', words: pickW(0), ph: pp(dayRow(w, 1)[2]), se: sat ? pp(sat[0]) : ["What's this?", '이건 뭐야?'], act: (sat ? sat[1] : '이번 주 단어 카드를 집 안에 숨기고 찾으면 영어로 말해요.') + ' 밀린 날이 있으면 오늘 같이 해요.', L: a[5] ? '이번 주 글자 복습' : '' });
  const d = dayRow(w, 3);
  return mk(d, { t: '그림책 읽는 날', words: pickW(1), se: sun ? pp(sun[0]) : pp(d[3]), act: book + ' 를 두세 번 읽어 줘요. ' + (sun ? sun[1] : '바깥 나들이도 좋아요.'), L: '' });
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
const DEF = { schema: SCHEMA, c: 'pixel', dress: '#ff5d9e', hair: '#6b3b2a', hs: 'twin', start: FIRST, remind: '20:30', weekly: '19:00', rate: 0.8, rep: 3, gap: 1200, pick: {}, logs: {}, weak: {}, room: {}, gseen: {}, rseen: [], seenLv: 1, savedAt: '' };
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
  if (!s.weak || typeof s.weak !== 'object') s.weak = {};
  if (!s.room || typeof s.room !== 'object') s.room = {};
  if (!s.gseen || typeof s.gseen !== 'object') s.gseen = {};
  if (!Array.isArray(s.rseen)) s.rseen = [];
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
/* 그날 하윤이가 고른 공주 (고르지 않았으면 꾸민 하윤 공주). 모든 공주를 처음부터 고를 수 있다 */
const pickOf = ds => PR.find(x => x.id === (S.pick || {})[ds]) || PR[0];
const usesOf = id => Object.entries(S.logs).filter(([d, l]) => l.done && ((S.pick || {})[d] || 'me') === id).length;
const plvOf = n => { let l = 0; while (l < PLV.length && n >= PLV[l]) l++; return l; };
const gemsOf = lv => Math.min(2 + (lv - 1) * 4, 38);
const modeOf = ds => MODE_ORDER[Math.max(0, diff(ds, C.start)) % MODE_ORDER.length];
const curMonth = () => { const t = today().slice(0, 7); const ms = C.months.map(m => m[0]); return ms.includes(t) ? t : (t < ms[0] ? ms[0] : ms[ms.length - 1]); };

/* ---------- 그림 ---------- */
const MAP = ['....c..cc..c....', '....cccaaccc....', '...hhhhhhhhhh...', '..hhhhhhhhhhhh..', '..hhsssssssshh..', '.hhssessssesshh.', '.hhssessssesshh.', '.hhsppssssppshh.', '.hhssssmmsssshh.', '.hhhsssssssshhh.', '.hhh..ssss..hhh.', '.hh.dddwwddd.hh.', '..sdddddddddds..', '..sddddaadddds..', '...dddddddddd...', '..dddDddddDddd..', '.ddDddddddddDdd.', 'dddDddddddddDddd', 'wwwwwwwwwwwwwwww', '....kk....kk....'];
function shade(h, f) { const n = parseInt(h.slice(1), 16), c = v => Math.round(Math.min(255, v * f)).toString(16).padStart(2, '0'); return '#' + c(n >> 16) + c(n >> 8 & 255) + c(n & 255); }
/* ---------- 공주 그림 (동화 애니메이션 풍 벡터) ----------
 * 공주마다 머리 모양·드레스 실루엣·피부색·눈 색·소품이 모두 다르다.
 * 실제 영화 캐릭터를 따라 그리지 않은, 이 앱만의 공주들이다.
 * viewBox 0 0 100 125 (예전 도트 그림과 같은 비율이라 화면 배치가 그대로 맞는다)
 */
const LOOK = {
  berry: { skin: '#ffdcc8', eye: '#7a3f22', hs: 'wavy', bang: 'side', sk: 'ball', acc: 'tiara', extra: 'berry' },
  lemon: { skin: '#ffe6d3', eye: '#2f7fd0', hs: 'bun', bang: 'full', sk: 'tier', acc: 'bow', extra: 'lemon' },
  mint: { skin: '#e9b98f', eye: '#1f8a5b', hs: 'braid', bang: 'part', sk: 'leaf', acc: 'flowers', extra: '' },
  grape: { skin: '#9a6444', eye: '#c27a12', hs: 'puffs', bang: 'curl', sk: 'cape', acc: 'stars', extra: 'wand' },
  cloud: { skin: '#ffe9de', eye: '#7b5cd6', hs: 'bob', bang: 'full', sk: 'cloud', acc: 'band', extra: '' }
};
const ME_HS = [['twin', '양 갈래'], ['long', '긴 생머리'], ['bun', '올림 머리'], ['bob', '단발']];
let sprN = 0;
function sprite(p, size, happy) {
  const me = p.id === 'me';
  const L = me ? { skin: '#ffdcc6', eye: '#5a3520', hs: S.hs || 'twin', bang: 'full', sk: 'ball', acc: 'tiara', extra: '' } : LOOK[p.id] || LOOK.berry;
  const H = me ? S.hair : p.hair, D = me ? S.dress : p.dress, A = me ? '#ff8fc8' : p.acc;
  const Hd = shade(H, 0.72), Dd = shade(D, 0.78), Dl = shade(D, 1.18), sk = L.skin, sd = shade(sk, 0.86);
  const ol = ' stroke="#2a1d3a" stroke-opacity=".55" stroke-width="1.1" stroke-linejoin="round"';
  const id = 'pg' + (++sprN);
  let back = '', front = '', top = '', over = '', skirt = '', under = '';
  // 머리 (뒤)
  if (L.hs === 'wavy') back = '<path d="M24 40c-4 18 2 30-2 44 6 4 10 0 12 6 6-2 6-10 10-14h12c4 4 4 12 10 14 2-6 6-2 12-6-4-14 2-26-2-44z" fill="' + H + '"' + ol + '/>';
  if (L.hs === 'long') back = '<path d="M25 40c-2 22 0 40-1 52h18V70h16v22h18c-1-12 1-30-1-52z" fill="' + H + '"' + ol + '/>';
  if (L.hs === 'bun') back = '<circle cx="50" cy="13" r="11" fill="' + H + '"' + ol + '/><path d="M40 12q10-5 20 0" stroke="' + Hd + '" stroke-width="1.2" fill="none"/>';
  if (L.hs === 'braid') back = '<path d="M26 40c-2 10 0 18 2 24h44c2-6 4-14 2-24z" fill="' + H + '"' + ol + '/>';
  if (L.hs === 'puffs') back = '<circle cx="24" cy="24" r="14" fill="' + H + '"' + ol + '/><circle cx="76" cy="24" r="14" fill="' + H + '"' + ol + '/><path d="M16 20q4-4 8 0M70 18q4-4 8 0M18 30q4-3 8 0M72 30q4-3 8 0" stroke="' + Hd + '" stroke-width="1.2" fill="none"/>';
  if (L.hs === 'bob') back = '<path d="M24 42c-2 14 0 20 4 24h44c4-4 6-10 4-24z" fill="' + H + '"' + ol + '/>';
  if (L.hs === 'twin') back = '<path d="M27 46c-10 4-12 18-6 30 4-4 6-2 8 2 3-10 2-22-2-32zM73 46c10 4 12 18 6 30-4-4-6-2-8 2-3-10-2-22 2-32z" fill="' + H + '"' + ol + '/><path d="M24 46l-7-5v10zm0 0l7-5v10zM76 46l-7-5v10zm0 0l7-5v10z" fill="' + A + '" stroke="#2a1d3a" stroke-opacity=".4" stroke-width=".8"/>';
  // 망토 (포도)
  if (L.sk === 'cape') under = '<path d="M36 66L16 116q34 8 68 0L64 66z" fill="' + shade(D, 0.62) + '"' + ol + '/>';
  // 치마
  if (L.sk === 'ball') skirt = '<path d="M38 80Q26 98 16 114q34 10 68 0Q74 98 62 80z" fill="' + D + '"' + ol + '/><path d="M42 84q-6 14-12 28M58 84q6 14 12 28M50 84v30" stroke="' + Dd + '" stroke-width="1.2" fill="none"/><path d="M18 112q8 4 16 0 8 4 16 0 8 4 16 0 8 4 16 0" stroke="#fff" stroke-opacity=".8" stroke-width="2" fill="none"/>';
  if (L.sk === 'tier') skirt = '<path d="M36 80h28l4 12H32z" fill="' + D + '"' + ol + '/><path d="M30 91h40l5 12H25z" fill="' + Dl + '"' + ol + '/><path d="M24 102h52l5 12q-31 6-62 0z" fill="' + D + '"' + ol + '/><path d="M32 92q4 3 8 0 4 3 8 0 4 3 8 0 4 3 8 0 4 3 8 0M25 103q5 3 10 0 5 3 10 0 5 3 10 0 5 3 10 0 5 3 10 0" stroke="#fff" stroke-opacity=".85" stroke-width="1.6" fill="none"/>';
  if (L.sk === 'leaf') skirt = '<path d="M38 80L22 114q28 7 56 0L62 80z" fill="' + D + '"' + ol + '/>' + [24, 33, 42, 51, 60, 69].map(x => '<ellipse cx="' + (x + 4) + '" cy="115" rx="5" ry="3.4" fill="' + Dd + '"' + ol + '/>').join('') + '<path d="M50 84v26M44 86l-6 22M56 86l6 22" stroke="' + Dd + '" stroke-width="1" fill="none"/>';
  if (L.sk === 'cape') skirt = '<path d="M40 80L30 114q20 5 40 0L60 80z" fill="' + D + '"' + ol + '/>' + [[38, 96], [52, 92], [60, 106], [44, 108], [55, 100]].map(([x, y]) => '<path d="M' + x + ' ' + (y - 2.6) + 'l.9 1.8 2 .3-1.5 1.4.4 2L' + x + ' ' + (y + .5) + 'l-1.8.9.4-2-1.5-1.4 2-.3z" fill="#ffe066"/>').join('');
  if (L.sk === 'cloud') skirt = '<path d="M38 80Q30 94 24 104h52Q70 94 62 80z" fill="' + D + '"' + ol + '/>' + [[24, 108, 8], [36, 112, 9], [50, 113, 9], [64, 112, 9], [76, 108, 8]].map(([x, y, r]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff"' + ol + '/>').join('');
  // 몸통·팔·신발
  const body = '<ellipse cx="42" cy="119" rx="5" ry="3" fill="' + Dd + '"/><ellipse cx="58" cy="119" rx="5" ry="3" fill="' + Dd + '"/>' + skirt +
    '<rect x="46" y="60" width="8" height="8" fill="' + sd + '"/>' +
    '<path d="M38 68q12-4 24 0l1 14H37z" fill="' + D + '"' + ol + '/><path d="M43 69q7 6 14 0" stroke="#fff" stroke-opacity=".7" stroke-width="1.4" fill="none"/>' +
    '<path d="M36 72q-4 10-5 20" stroke="' + sk + '" stroke-width="5.5" stroke-linecap="round"/><path d="M64 72q4 10 5 20" stroke="' + sk + '" stroke-width="5.5" stroke-linecap="round"/>' +
    '<circle cx="35" cy="71" r="6.5" fill="' + Dl + '"' + ol + '/><circle cx="65" cy="71" r="6.5" fill="' + Dl + '"' + ol + '/>' +
    '<rect x="37" y="79" width="26" height="4" rx="2" fill="' + A + '"/>';
  // 얼굴
  const face = '<ellipse cx="50" cy="42" rx="24" ry="23" fill="' + sk + '"' + ol + '/>' +
    '<ellipse cx="25.5" cy="45" rx="3" ry="4" fill="' + sk + '"/><ellipse cx="74.5" cy="45" rx="3" ry="4" fill="' + sk + '"/>' +
    '<ellipse cx="35" cy="53" rx="5" ry="3" fill="#ff8fa8" opacity=".55"/><ellipse cx="65" cy="53" rx="5" ry="3" fill="#ff8fa8" opacity=".55"/>';
  const eye = x => happy
    ? '<path d="M' + (x - 5.5) + ' 48q5.5-7 11 0" stroke="#2a1d3a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M' + (x + (x < 50 ? -5.5 : 5.5)) + ' 48l' + (x < 50 ? -2 : 2) + ' -2" stroke="#2a1d3a" stroke-width="1.6" stroke-linecap="round"/>'
    : '<ellipse cx="' + x + '" cy="47" rx="5.2" ry="6.6" fill="#fff"/><ellipse cx="' + x + '" cy="47.8" rx="4.4" ry="5.6" fill="' + L.eye + '"/><ellipse cx="' + x + '" cy="48.6" rx="2.4" ry="3.2" fill="#1a1024"/><circle cx="' + (x + 1.7) + '" cy="45" r="1.7" fill="#fff"/><circle cx="' + (x - 1.6) + '" cy="50.6" r=".8" fill="#fff"/>' +
      '<path d="M' + (x - 5.8) + ' 43.2q5.8-4.6 11.6 0" stroke="#2a1d3a" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M' + (x + (x < 50 ? -5.6 : 5.6)) + ' 43.6l' + (x < 50 ? -2.2 : 2.2) + ' -1.8" stroke="#2a1d3a" stroke-width="1.3" stroke-linecap="round"/>';
  const brow = '<path d="M36 37q5-2.6 9 0M55 37q4-2.6 9 0" stroke="' + Hd + '" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
  const mouth = happy ? '<path d="M44.5 55.5q5.5 7.5 11 0z" fill="#c9365b"/><path d="M47 58.6q3 2 6 0" stroke="#ff9db5" stroke-width="1.6" fill="none"/>' : '<path d="M46 56q4 3.4 8 0" stroke="#b8405e" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
  const nose = '<path d="M49.2 52.4q.8.8 1.6 0" stroke="' + shade(sk, 0.7) + '" stroke-width="1" fill="none" stroke-linecap="round"/>';
  // 앞머리
  if (L.bang === 'side') front = '<path d="M26 44Q24 17 50 17q26 0 24 27-4-14-16-18-8 12-32 18z" fill="' + H + '"' + ol + '/><path d="M58 26q6 4 10 12" stroke="' + Hd + '" stroke-width="1.2" fill="none"/>';
  if (L.bang === 'full') front = '<path d="M26 44Q24 17 50 17q26 0 24 27q-3-9-9-9q-3 5-8 2q-4 5-7 1q-4 5-7-1q-5 4-8-2q-6 0-9 9z" fill="' + H + '"' + ol + '/>';
  if (L.bang === 'part') front = '<path d="M26 46Q24 17 50 18q26-1 24 28-4-16-22-22l-2-4-2 4Q30 30 26 46z" fill="' + H + '"' + ol + '/>';
  if (L.bang === 'curl') front = '<path d="M26 42Q24 18 50 18q26 0 24 24-3-6-6-6-2-6-7-5-3-5-8-3-3-4-8-1-5-2-8 3-5-1-7 5-4 1-4 7z" fill="' + H + '"' + ol + '/>';
  // 땋은 머리(민트): 어깨 위로
  if (L.hs === 'braid') over += [[69, 58], [70, 66], [71, 74], [72, 82], [73, 90]].map(([x, y]) => '<ellipse cx="' + x + '" cy="' + y + '" rx="5" ry="4.6" fill="' + H + '"' + ol + '/>').join('') + '<path d="M70 95l3 6 3-6z" fill="' + A + '"/>';
  // 머리 장식
  if (L.acc === 'tiara') top = '<path d="M38 20l3-9 5 6 4-9 4 9 5-6 3 9q-12-4-24 0z" fill="#ffd23f"' + ol + '/><circle cx="50" cy="13" r="2" fill="' + (me ? D : p.gem) + '"/>';
  if (L.acc === 'bow') top = '<path d="M50 6l-11-6v12zM50 6l11-6v12z" fill="' + A + '"' + ol + '/><circle cx="50" cy="6" r="2.6" fill="' + shade(A, 0.8) + '"/>';
  if (L.acc === 'flowers') top = [[30, 24], [38, 18], [47, 15], [56, 16], [65, 20], [71, 27]].map(([x, y], i) => '<circle cx="' + x + '" cy="' + y + '" r="3.6" fill="' + (i % 2 ? '#fff' : A) + '"' + ol + '/><circle cx="' + x + '" cy="' + y + '" r="1.3" fill="#ffd23f"/>').join('');
  if (L.acc === 'stars') top = [[30, 16], [50, 8], [70, 16]].map(([x, y]) => '<path d="M' + x + ' ' + (y - 4) + 'l1.4 2.8 3.1.5-2.3 2.2.6 3.1L' + x + ' ' + (y + 3.1) + 'l-2.8 1.5.6-3.1-2.3-2.2 3.1-.5z" fill="#ffe066"' + ol + '/>').join('');
  if (L.acc === 'band') top = '<path d="M28 34q22-22 44 0" stroke="' + A + '" stroke-width="3.4" fill="none" stroke-linecap="round"/><g fill="#fff"' + ol + '><path d="M62 22a4 4 0 017-3 4 4 0 016 4 3 3 0 01-1 6H64a3.6 3.6 0 01-2-7z"/></g>';
  if (L.extra === 'berry') top += '<g transform="translate(24 30) rotate(-20)"><path d="M0-4q6 0 5 5-2 6-5 7-3-1-5-7-1-5 5-5z" fill="#ff3d6e"' + ol + '/><path d="M-3-4l3 2 3-2-3-2z" fill="#3cc26a"/><circle cx="-1.5" cy="0" r=".6" fill="#ffe066"/><circle cx="1.5" cy="2" r=".6" fill="#ffe066"/></g>';
  if (L.extra === 'lemon') top += '<g transform="translate(73 30)"><circle r="4.4" fill="#ffe066"' + ol + '/><circle r="3" fill="#fff6b0"/><path d="M0-3v6M-2.6-1.5l5.2 3M-2.6 1.5l5.2-3" stroke="#ffd23f" stroke-width=".7"/></g>';
  if (L.extra === 'wand') over += '<path d="M69 92L80 70" stroke="#c9952a" stroke-width="2" stroke-linecap="round"/><path d="M80 63l2 4 4.4.6-3.2 3 .8 4.4-4-2.1-4 2.1.8-4.4-3.2-3 4.4-.6z" fill="#ffe066"' + ol + '/>';
  return '<svg class="spr" width="' + size + '" height="' + Math.round(size * 1.25) + '" viewBox="0 0 100 125" role="img" aria-label="' + (p.nm || '공주') + '">' + back + under + body + face + brow + eye(41) + eye(59) + nose + mouth + front + top + over + '</svg>';
}
function stampSvg(c) {
  c = c || S.c;
  if (c === 'book') return '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#e23d6f"/><circle cx="20" cy="20" r="14" fill="none" stroke="#ff8fb4" stroke-width="1.5" stroke-dasharray="2 2"/><path d="M20 29s-9-5.5-9-11a5 5 0 019-3 5 5 0 019 3c0 5.5-9 11-9 11z" fill="#fff"/></svg>';
  if (c === 'sky') return '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#2f7cff"/><path d="M6 24a14 14 0 0128 0" fill="none" stroke="#ff6aa8" stroke-width="3"/><path d="M10 24a10 10 0 0120 0" fill="none" stroke="#ffd23f" stroke-width="3"/><path d="M20 7l3 6.2 6.8 1-4.9 4.8 1.2 6.8L20 22.6l-6.1 3.2 1.2-6.8-4.9-4.8 6.8-1z" fill="#fff"/></svg>';
  return '<svg viewBox="0 0 12 12" shape-rendering="crispEdges"><path fill="#0d1030" d="M0 2h1v1h1v1h1V3h1V1h1v1h2V1h1v2h1v1h1V3h1V2h1v8H0z"/><path fill="#ffd23f" d="M1 4h1v1h2V3h1v1h2V3h1v2h2V4h1v5H1z"/><path fill="#ff5d9e" d="M5 6h2v2H5z"/></svg>';
}
/* 보석: 공주마다 한 가지 보석(색). 윗면은 밝게, 테두리는 진하게 해서 작은 크기에서도 보이게 */
const GEM = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1h6l3 3.4L6 11.2 0 4.4z" fill="currentColor"/><path d="M3 1h6l3 3.4H0z" fill="#fff" fill-opacity=".45"/><path d="M3 1l1.6 3.4L6 1l1.4 3.4L9 1M0 4.4l6 6.8 6-6.8M4.6 4.4L6 11.2l1.4-6.8" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".45"/><path d="M3 1h6l3 3.4L6 11.2 0 4.4z" fill="none" stroke="#1b1f4b" stroke-opacity=".7" stroke-width=".7" stroke-linejoin="round"/></svg>';
const gemTag = (p, cls) => '<i class="gm ' + (cls || '') + '" style="color:' + p.gem + '">' + GEM + '</i>';
const totalGems = () => PR.reduce((a, p) => a + gemsOf(plvOf(usesOf(p.id))), 0);
/* 보석 진열대: 보석이 줄지어 쌓이고, 반짝임이 왼쪽부터 물결처럼 지나간다. seen 뒤의 보석은 새로 떨어진다 */
function shelf(p, n, seen, label) {
  if (seen == null) seen = n;
  let h = '';
  for (let i = 0; i < n; i++) { const nw = i >= seen; h += '<i class="gm' + (nw ? ' nw' : '') + '" style="color:' + p.gem + ';--i:' + i + ';--k:' + (nw ? i - seen : 0) + '">' + GEM + '</i>'; }
  return '<div class="shelf"><div class="sg" role="img" aria-label="' + p.gn + ' ' + n + '개">' + h + '</div><div class="ledge"></div>' + (label ? '<div class="sl">' + label + '</div>' : '') + '</div>';
}
let gemSeen = null; /* 화면에 그린 뒤 '본 보석 수'를 저장한다 */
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

/* ---------- 오늘 ----------
 * 구조: ① 공주(누구랑) ② 오늘의 퀘스트 4단계(지금 할 단계만 펼침) ③ 접힌 참고(노래·책·발음 팁·메모)
 * 같은 단어를 두 번 보여 주지 않고, 각 단계 안에 그 단계에 필요한 것만 둔다.
 */
function hwBox() {
  const h = homework(); if (!h.length) return '';
  return '<div class="hw"><b>아직 안 한 날 ' + h.length + '일</b><div style="font-size:14px;margin:-2px 0 8px">이번 주 안에 하면 도장 받을 수 있어요.</div><div class="chips">' + h.map(x => '<button type="button" class="chip' + (x.old ? ' old' : '') + '" data-go="' + x.ds + '">' + (x.old ? '지난주 · ' : '') + lab(x.ds) + '</button>').join('') + '</div></div>';
}
let openStep = null, openFor = null;
const bigSay = (t, ko, cls) => sayTag(t, 'big-say ' + (cls || ''), picTag(t, 'bs-em') + '<span class="bs-tx"><b>' + esc(t) + '</b>' + (ko ? '<small>' + esc(ko) + '</small>' : '') + '</span>' + SPK);
function stepBody(k, L, R, ds, sp) {
  const rep = Math.max(1, S.rep || 3);
  if (k === 'cards') {
    const n = deckFor(ds).length;
    const md = MODES[modeOf(ds)];
    return '<p class="qd"><b>오늘은 「' + md[0] + '」</b> ' + md[1] + '</p><div class="thumbs">' + L.words.map(w => '<span>' + picTag(w[0], 'th-em') + esc(w[0]) + '</span>').join('') + '</div>' +
      '<button type="button" class="btn" id="deckStart">카드 시작 · ' + n + '장</button><p class="qn">오늘 단어 4장 + 지난 단어 복습. 복습 카드는 날마다 바뀌고, 헷갈렸던 카드가 먼저 나와요.</p>';
  }
  if (k === 'word') {
    return '<p class="qd">카드를 누르면 ' + rep + '번 읽어 줘요. 들은 뒤 하윤이가 따라 말하면 다음 카드로.</p>' +
      '<div class="words">' + L.words.map(w => '<a class="wc" href="' + trUrl(w[0]) + '" target="_blank" rel="noopener" data-say="' + esc(w[0]) + '" data-rep="1" aria-label="' + esc(w[0]) + ' 듣기">' + picTag(w[0], 'em') + '<div class="en">' + esc(w[0]) + '</div><div class="ko">' + esc(w[1]) + '</div>' + (sp && rep > 1 ? '<div class="rep">' + '<i></i>'.repeat(rep) + '</div>' : '') + '</a>').join('') + '</div>' +
      '<div class="coach"><span>부모님이 이렇게 물어봐요</span>' + sayTag("What's this?", 'chip-say', "▶ What's this?") + sayTag('Can you say ' + L.words[0][0] + '?', 'chip-say', '▶ Can you say ' + esc(L.words[0][0]) + '?') + '</div>' +
      '<button type="button" class="btn finish" data-step="word">3개 다 따라 했어요</button>';
  }
  if (k === 'ph') {
    return '<p class="qd">물건을 가리키며 단어를 붙여서 말해요. 한 단어보다 한 걸음 더.</p>' + bigSay(L.ph[0], L.ph[1]) +
      '<div class="coach"><span>부모님이 이렇게 말해요</span>' + sayTag('Look! ' + L.ph[0] + '!', 'chip-say', '▶ Look! ' + esc(L.ph[0]) + '!') + '</div>' +
      '<button type="button" class="btn finish" data-step="ph">따라 말했어요</button>';
  }
  const u = Math.min(3, +R.uses || 0);
  return '<p class="qd">공부 시간 말고, 오늘 그 상황이 올 때 써 주세요. 세 번 쓰면 완료돼요.</p>' + bigSay(L.se[0], L.se[1]) +
    '<div class="uses"><div class="u3">' + [0, 1, 2].map(i => '<i class="' + (i < u ? 'on' : '') + '"></i>').join('') + '</div><button type="button" class="btn sub" id="useOne"' + (u >= 3 ? ' disabled' : '') + '>썼어요 +1</button></div>' +
    '<button type="button" class="linkbtn" data-step="sent">지금 바로 완료하기</button>';
}
function vToday() {
  const t = today();
  let ds = sel || t; if (ds < FIRST) ds = FIRST; if (ds > C.end) ds = C.end;
  const L = lesson(ds); if (!L) return '<section class="box"><p>이 날짜의 내용이 없어요.</p></section>';
  if (openFor !== ds) { openFor = ds; openStep = null; }
  const R = S.logs[ds] || {}, st = status(ds), its = R.items || [], sp = PF.canSpeak(), sg = songOf(L), pk = pickOf(ds), future = ds > t;
  const doneN = ST.filter(x => its.includes(x[0])).length, all = doneN === ST.length;
  const cur = ST.findIndex(x => !its.includes(x[0]));
  const open = openStep !== null ? openStep : cur;
  const k = ds + pk.id, me = pk.id === 'me' ? '' : '나는 ' + pk.nm + '야. ';
  const talk = st === 'done' || all ? rot(['오늘 퀘스트 끝! 도장 받았어. 정말 멋졌어!', '다 했다! 오늘도 최고였어.', '도장 쾅! 내일 또 만나자!'], k)
    : future ? '아직 안 온 날이야. 미리 구경만 하자!'
    : st === 'miss' ? '이 날 건 아직 남아 있어. 지금 해도 도장 받을 수 있어!'
    : doneN === 0 ? me + rot(['오늘은 「' + L.t + '」! 카드부터 같이 보자.', '오늘 주제는 「' + L.t + '」야. 새 카드가 기다리고 있어!', '「' + L.t + '」 하는 날! 준비됐어?', '반가워! 오늘은 「' + L.t + '」 놀이를 해 보자.', '오늘은 「' + MODES[modeOf(ds)][0] + '」로 카드를 볼 거야. 재밌겠다!'], k)
    : rot(['잘하고 있어! ' + ST[cur][1] + ' 할 차례야.', '벌써 ' + doneN + '개 했네! 다음은 ' + ST[cur][1] + '.', '좋아, 이제 ' + ST[cur][1] + '!'], k + doneN);
  const pu = usesOf(pk.id), plv = plvOf(pu), nxt = PLV[plv];
  const picker = future ? '' : '<div class="pick"><div class="prow">' + PR.map(p => '<button type="button" class="pp' + (p.id === pk.id ? ' on' : '') + '" data-pick="' + p.id + '" aria-label="' + p.nm + '">' + sprite(p, 30) + '<span>' + p.nm.replace(' 공주', '') + '</span><em>Lv.' + plvOf(usesOf(p.id)) + '</em></button>').join('') + '</div></div>';
  const gn = gemsOf(plv), seenG = (S.gseen || {})[pk.id]; gemSeen = [pk.id, gn];
  const hero = '<section class="box hero"><button type="button" class="hop hi-btn" id="hiBtn" aria-label="공주 인사 듣기">' + sprite(pk, 64, all) + '</button><div><div class="who">' + esc(pk.nm) + ' <span class="plv">Lv.' + plv + '</span></div><div class="talk"><b class="hi">Hello, Hayun!</b> ' + esc(talk) + '</div></div>' + shelf(pk, gn, seenG == null ? gn : Math.min(seenG, gn), '<span><b>' + pk.gn + ' ' + gn + '개</b> · ' + (nxt ? '도장 ' + (nxt - pu) + '개 더 받으면 Lv.' + (plv + 1) : '최고 레벨') + '</span><a href="#room" class="sl-go">방 꾸미기 ›</a>') + picker + '</section>';
  const tg = st === 'done' ? '<span class="tg done">도장 완료</span>' : st === 'miss' ? '<span class="tg miss">안 한 날</span>' : ds === t ? '<span class="tg">오늘</span>' : future ? '<span class="tg">예정</span>' : '';
  const pips = '<div class="pips">' + ST.map((x, i) => '<span class="' + (its.includes(x[0]) ? 'on' : i === cur ? 'cur' : '') + '">' + (its.includes(x[0]) ? '♛' : i + 1) + '</span>').join('<i></i>') + '</div>';
  const steps = ST.map((x, i) => {
    const on = its.includes(x[0]), isOpen = !future && i === open;
    return '<div class="qs' + (on ? ' done' : '') + (isOpen ? ' open' : '') + (i === cur ? ' cur' : '') + '"><button type="button" class="qh" data-open="' + i + '"><span class="qn1">' + (on ? '✓' : i + 1) + '</span><span class="qt"><b>' + x[1] + '</b><small>' + (x[0] === 'cards' ? MODES[modeOf(ds)][0] : x[3]) + ' · ' + x[2] + '</small></span><span class="qa">' + (isOpen ? '▲' : '▼') + '</span></button>' +
      (isOpen ? '<div class="qb">' + stepBody(x[0], L, R, ds, sp) + (on && x[0] !== 'cards' ? '<button type="button" class="linkbtn" data-step="' + x[0] + '" data-off="1">완료 취소</button>' : '') + '</div>' : '') + '</div>';
  }).join('');
  const nos = sp ? '' : '<div class="nos">이 화면에서는 소리가 안 나와요. 단어를 누르면 구글 번역이 열리고, 거기서 스피커를 누르면 들을 수 있어요.</div>';
  const doneBox = all ? '<div class="donebox">' + stampSvg() + '<div><b>오늘 퀘스트 완료!</b><span>' + esc(pk.nm) + '의 칭찬을 다시 들을 수 있어요.</span></div><button type="button" class="btn sub" id="celeAgain">칭찬 듣기</button></div>' : '';
  const quest = '<section class="box quest"><div class="lh"><h2>' + esc(L.t) + '</h2><span>' + lab(ds) + ' ' + tg + '</span></div>' + pips + nos + doneBox + (future ? '<p class="note">이 날이 되면 시작할 수 있어요. 아래에서 단어를 미리 볼 수 있어요.</p><div class="thumbs">' + L.words.map(w => '<span>' + picTag(w[0], 'th-em') + esc(w[0]) + '</span>').join('') + '</div>' : steps) + '</section>';
  const more = '<section class="box more">' +
    '<details><summary>노래 · 그림책 · 알파벳</summary><div class="meta"><span>노래</span><span><a class="yt" style="margin-top:0" href="' + esc(sg[1]) + '" target="_blank" rel="noopener" data-ext="1">▶ <span>' + esc(sg[0]) + '</span></a></span><span>그림책</span><span>' + esc(L.book) + '</span><span>알파벳</span><span>' + (L.L ? '<span class="letter">' + esc(L.L) + '</span>' + (L.L.length === 1 ? ' ' + esc(L.L.toLowerCase()) + ' · 자석으로 보여 주기' : '') : 'ABC 노래 한 번') + '</span></div><p class="qd" style="margin-top:8px">놀이 아이디어: ' + esc(L.act) + '</p></details>' +
    '<details><summary>부모님 발음 팁</summary>' + tips(L) + '</details>' +
    (future ? '' : '<details' + (R.memo || R.said ? ' open' : '') + '><summary>오늘 메모</summary><div class="rec" id="rec" data-d="' + ds + '"><span class="fl">하윤이 반응</span><div class="seg">' + RE.map(x => '<label><input type="radio" name="re" value="' + x[0] + '"' + (R.react === x[0] ? ' checked' : '') + '>' + x[1] + '</label>').join('') + '</div>' +
      '<label class="fl" for="said">하윤이가 영어로 한 말</label><input type="text" id="said" value="' + esc(R.said) + '" placeholder="예: nose! big eyes" autocomplete="off">' +
      '<label class="fl" for="memo">메모</label><textarea id="memo" placeholder="잘 된 것, 싫어한 것, 내일 해 볼 것">' + esc(R.memo) + '</textarea><input type="hidden" id="min" value="' + esc(R.min ?? '') + '"><div class="saved" id="saved">적으면 바로 저장돼요.</div></div></details>') +
    '</section>';
  return hero + hwBox() + quest + more +
    '<div class="row2" style="margin-bottom:16px"><button type="button" class="btn sub" data-go="' + addD(ds, -1) + '">◀ 전날</button><button type="button" class="btn sub" data-go="' + addD(ds, 1) + '">다음날 ▶</button></div>';
}

/* ---------- 다 끝났을 때: 공주가 나타나 영어로 칭찬 3마디 ---------- */
let celeTok = 0;
async function celebrate(ds, leveled) {
  const pk = pickOf(ds), lines = [[HELLO, '안녕, 하윤아!'], ...PRAISE.slice().sort(() => Math.random() - .5).slice(0, 3)];
  const lv = plvOf(usesOf(pk.id));
  $('#celeBody').innerHTML = '<div class="conf">' + Array.from({ length: 28 }, (_, i) => '<i style="left:' + (i * 37 % 100) + '%;background:' + ['#ffd23f', '#ff5d9e', '#7cff6b', '#9be7ff', '#b28dff'][i % 5] + ';animation-delay:' + (i % 7) * .08 + 's"></i>').join('') + '</div>' +
    '<div class="ce-pr hop">' + sprite(pk, 80, true) + '</div><div class="ce-nm">' + esc(pk.nm) + '</div>' +
    '<ol class="ce-lines">' + lines.map((l, i) => '<li data-i="' + i + '"><b>' + esc(l[0]) + '</b><small>' + esc(l[1]) + '</small></li>').join('') + '</ol>' +
    shelf(pk, gemsOf(lv), leveled ? gemsOf(lv - 1) : gemsOf(lv)) + '<div class="ce-st"><span class="ce-stamp">' + stampSvg() + '</span><span>도장 쾅! +' + (today() > ds ? 15 : 10) + ' XP' + (leveled ? '<br><b>' + esc(pk.nm) + ' LEVEL UP! Lv.' + lv + '</b><br>' + pk.gn + ' ' + (gemsOf(lv) - gemsOf(lv - 1)) + '개가 새로 생겼어요' : '') + '</span></div>' +
    '<div class="row2"><button type="button" class="btn sub" id="ceStamp">도장판 보기</button><button type="button" class="btn" id="ceClose">고마워!</button></div>';
  try { $('#cele').showModal(); } catch (e) {}
  const my = ++celeTok; PF.stop();
  for (let i = 0; i < lines.length; i++) {
    if (my !== celeTok) return;
    document.querySelectorAll('.ce-lines li').forEach((li, j) => li.classList.toggle('on', j <= i));
    if (PF.canSpeak()) await PF.speak([lines[i][0]], S.rate || 0.8, pk.pitch || 1); else await sleep(1200);
    await sleep(500);
  }
  if (leveled) { S.gseen = S.gseen || {}; S.gseen[pk.id] = gemsOf(lv); save(); }
  if (leveled && my === celeTok && PF.canSpeak()) await PF.speak(['Level up! Look at my jewels!'], S.rate || 0.8, pk.pitch || 1);
}

/* ---------- 단어 카드 공부 ---------- */
/* 복습 후보: 지난 4주 평일 단어를 날짜마다 다른 순서로 */
function reviewPool(ds) {
  const pool = [];
  for (let i = 1; i <= 28; i++) {
    const d = addD(ds, -i); if (d < C.start) break;
    const P = lesson(d); if (P && P.p < 5) P.words.forEach(w => { if (!pool.some(x => x[0].toLowerCase() === w[0].toLowerCase())) pool.push(w); });
  }
  return shuffleBy(pool, 'rv' + ds);
}
/* 오늘 단어 3개 + 단어+1 + 복습 7장. 헷갈렸던 카드 먼저, 어제 본 복습 카드는 뒤로 */
function deckFor(ds, depth = 0) {
  const out = [], seen = new Set();
  const add = (w, nw) => { const k = w[0].toLowerCase(); if (seen.has(k)) return false; seen.add(k); out.push({ en: w[0], ko: w[1], nw }); return true; };
  const L = lesson(ds); if (!L) return out;
  L.words.forEach(w => add(w, true)); add(L.ph, true);
  const weak = S.weak || {}, lc = w => w[0].toLowerCase();
  const yest = new Set(depth < 3 ? deckFor(addD(ds, -1), depth + 1).filter(c => !c.nw).map(c => c.en.toLowerCase()) : []);
  const pool = reviewPool(ds);
  const order = [...pool.filter(w => weak[lc(w)]), ...pool.filter(w => !weak[lc(w)] && !yest.has(lc(w))), ...pool.filter(w => !weak[lc(w)] && yest.has(lc(w)))];
  let r = 0; for (const w of order) { if (r >= 7) break; if (add(w, false)) r++; }
  return out;
}
let deck = null;
function deckHtml() {
  const pk = pickOf(deck.ds);
  if (deck.i >= deck.cards.length) return '<div class="dk-end"><div class="hop">' + sprite(pk, 96, true) + '</div><p class="big">카드 ' + deck.total + '장 끝!</p><p class="note">' + esc(pk.nm) + '가 "' + (deck.again ? '다시 본 카드까지 다 했네! 최고야!' : '한 번에 다 알았네! 대단해!') + '" 하고 칭찬해요.</p><button type="button" class="btn" id="deckDone">진행 체크하고 닫기</button></div>';
  const c = deck.cards[deck.i], m = cardMode(c);
  const top = '<div class="dk-top"><div class="dk-who">' + sprite(pk, 36) + '<span>' + esc(pk.nm) + '</span></div><span class="dk-md">' + MODES[deck.mode][0] + '</span><span class="dk-n">' + (deck.i + 1) + ' / ' + deck.cards.length + '</span></div>' +
    '<div class="prog"><div class="b"><i style="width:' + (deck.i / deck.cards.length * 100) + '%"></i></div></div>';
  const tag = c.nw ? '<span class="tag-new">오늘 단어</span>' : '<span class="tag-old">복습</span>';
  const okRow = '<div class="row2" style="margin-top:12px"><button type="button" class="btn sub" id="fcAgain">다시 볼래</button><button type="button" class="btn" id="fcOk">알았어!</button></div>';
  if (m === 'pick') {
    if (!deck.opts) { const others = shuffleBy(deck.cards.filter(x => x !== c && picOf(x.en) && picOf(x.en) !== picOf(c.en) && x.en !== c.en), deck.ds + deck.i).filter((x, i, a) => a.findIndex(y => picOf(y.en) === picOf(x.en)) === i).slice(0, 2); deck.opts = shuffleBy([c, ...others], deck.ds + 'o' + deck.i); deck.bad = []; }
    return top + '<button type="button" class="fc pk-q" id="fc" aria-label="다시 듣기">' + tag + (deck.solved ? picTag(c.en, 'fc-em') + '<span class="fc-en">' + esc(c.en) + '</span><span class="fc-ko">' + esc(c.ko) + '</span>' : '<span class="pk-ear">' + SPK + '</span><span class="fc-tip">잘 듣고 맞는 그림을 골라 봐!<br>(누르면 다시 들려줘요)</span>') + '</button>' +
      (deck.solved ? '<button type="button" class="btn" id="fcOk" style="margin-top:12px">다음 카드 ▶</button>' :
        '<div class="ans3">' + deck.opts.map((o, i) => '<button type="button" class="ans' + (deck.bad.includes(i) ? ' no' : '') + '" data-ans="' + i + '"' + (deck.bad.includes(i) ? ' disabled' : '') + '>' + picTag(o.en, 'op-em') + '</button>').join('') + '</div>');
  }
  if (m === 'peek') {
    return top + '<button type="button" class="fc" id="fc" aria-label="정답 듣기">' + tag + picTag(c.en, 'fc-em') + (deck.shown ? '<span class="fc-en">' + esc(c.en) + '</span><span class="fc-ko">' + esc(c.ko) + '</span>' : '<span class="fc-q">이건 뭘까? 말해 봐!</span><span class="fc-tip">말한 다음 누르면 정답을 읽어 줘요</span>') + '</button>' +
      (deck.shown ? okRow : '<button type="button" class="btn" id="fc2" style="margin-top:12px">정답 듣기</button>');
  }
  return top + '<button type="button" class="fc" id="fc" aria-label="' + esc(c.en) + ' 듣기">' + tag + picTag(c.en, 'fc-em') + '<span class="fc-en">' + esc(c.en) + '</span>' + (deck.flip ? '<span class="fc-ko">' + esc(c.ko) + '</span>' : '<span class="fc-tip">눌러서 듣기</span>') + '</button>' +
    '<button type="button" class="btn sub" id="fcFlip" style="margin:10px 0">' + (deck.flip ? '뜻 숨기기' : '뜻 보기') + '</button>' + okRow.replace('margin-top:12px', 'margin-top:0');
}
/* 그림이 없거나 고를 그림이 모자라면 보고 듣기로 */
function cardMode(c) {
  if (deck.mode === 'look' || !picOf(c.en)) return 'look';
  if (deck.mode === 'pick' && new Set(deck.cards.map(x => picOf(x.en)).filter(Boolean)).size < 3) return 'look';
  return deck.mode;
}
function deckSay() { if (!deck || deck.i >= deck.cards.length || !PF.canSpeak()) return; const c = deck.cards[deck.i]; if (cardMode(c) === 'peek' && !deck.shown) return; speak(cardMode(c) === 'pick' && !deck.solved ? c.en : repeat(c.en)); }
function deckShow(sayIt) {
  $('#deckBody').innerHTML = deckHtml();
  if (sayIt) deckSay();
}
function deckNext(again) {
  const c = deck.cards[deck.i], k = c.en.toLowerCase();
  S.weak = S.weak || {};
  if (again || deck.miss.has(k)) { S.weak[k] = deck.ds; deck.miss.add(k); } else if (!c.nw) delete S.weak[k];
  if (again) { deck.cards.push(c); deck.again = true; }
  deck.i++; deck.flip = false; deck.shown = false; deck.solved = false; deck.opts = null; deck.bad = [];
  deckShow(true);
}
function setStep(ds, k, on) {
  const l = S.logs[ds] || newLog(), was = !!l.done;
  l.items = on ? (l.items.includes(k) ? l.items : [...l.items, k]) : l.items.filter(x => x !== k);
  l.done = ST.every(x => l.items.includes(x[0]));
  if (l.done && !was) l.at = today();
  S.logs[ds] = l;
  if (!l.items.length && !l.said && !l.memo && !l.react) delete S.logs[ds];
  sel = ds; const y = scrollY;
  openStep = null;
  if (l.done && !was) { fresh = ds; S.seenLv = Math.max(S.seenLv || 1, lvOf(xp())); const u = usesOf(pickOf(ds).id), leveled = u > 0 && PLV.includes(u); render(); scrollTo(0, y); celebrate(ds, leveled); }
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
  return monTabs(m) + '<p class="big">' + esc(info[1]) + ' 도장 <b>' + got + '</b>개</p><p class="note" style="margin:0 0 12px">진행 체크 4개를 다 한 날만 도장이 찍혀요. 빨간 칸은 아직 안 한 날이에요.</p>' +
    '<section class="box"><div class="board">' + [...WD].map(w => '<span class="wd">' + w + '</span>').join('') + g + '</div></section>' +
    '<section class="box"><h3 style="margin:0 0 4px;font-size:18px">공주 친구 레벨</h3><p class="note" style="margin:0 0 12px">그날 고른 공주랑 도장을 받으면 그 공주가 자라요. 레벨이 오를수록 그 공주의 보석이 늘고, 보석으로 <a href="#room">공주 방</a>을 꾸밀 수 있어요. (전체 도장 ' + total + '개)</p><div class="fr">' + PR.map(p => { const u = usesOf(p.id), lv = plvOf(u); return '<div class="fp">' + sprite(p, 48) + '<div class="nm">' + esc(p.nm) + '</div><div class="q">Lv.' + lv + ' · 함께 ' + u + '일</div>' + '<div class="gq">' + gemTag(p) + ' ' + p.gn + ' ' + gemsOf(lv) + '</div></div>'; }).join('') + '</div></section>';
}

/* ---------- 공주 방 꾸미기 ----------
 * 보석은 쓰면 줄어드는 돈이 아니라 모은 만큼 열리는 열쇠다(진열대 보석이 줄면 아이가 속상해한다).
 * r: 'g:N' 전체 보석 N개, 'l:공주:N' 그 공주 Lv.N
 */
const RM = [
  ['wall', '벽지', [['w0', '하늘 벽', 'g:0'], ['w1', '딸기 줄무늬', 'l:berry:3'], ['w2', '레몬 물방울', 'l:lemon:3'], ['w3', '민트 체크', 'l:mint:3'], ['w4', '포도 별무늬', 'l:grape:3'], ['w5', '구름 벽지', 'l:cloud:3'], ['w6', '하트 벽지', 'g:40'], ['w7', '궁전 벽', 'g:75']]],
  ['floor', '바닥', [['f0', '나무 마루', 'g:0'], ['f1', '분홍 타일', 'g:16'], ['f2', '하늘 카펫', 'g:26'], ['f3', '금빛 바닥', 'g:60']]],
  ['bed', '침대', [['b0', '작은 침대', 'g:0'], ['b1', '하트 침대', 'g:20'], ['b2', '구름 침대', 'l:cloud:5'], ['b3', '공주 캐노피', 'g:50']]],
  ['win', '창문', [['n0', '해님', 'g:0'], ['n1', '달님과 별', 'g:16'], ['n2', '무지개', 'g:32'], ['n3', '성이 보이는 창', 'l:me:5']]],
  ['light', '조명', [['l0', '없음', 'g:0'], ['l1', '별 전구', 'g:20'], ['l2', '샹들리에', 'g:45'], ['l3', '달 조명', 'l:grape:5']]],
  ['toy', '장난감', [['t0', '곰인형', 'g:0'], ['t1', '딸기 케이크', 'l:berry:5'], ['t2', '회전목마', 'g:32'], ['t3', '피아노', 'g:60']]],
  ['pet', '친구', [['p0', '없음', 'g:0'], ['p1', '고양이', 'g:16'], ['p2', '강아지', 'l:lemon:5'], ['p3', '토끼', 'l:mint:5'], ['p4', '유니콘', 'g:90']]],
  ['plant', '꽃', [['g0', '화분', 'g:0'], ['g1', '튤립', 'g:26'], ['g2', '해바라기', 'l:me:3'], ['g3', '벚꽃', 'g:70']]]
];
const RM_EMO = { t0: '🧸', t1: '🍰', t2: '🎠', t3: '🎹', p1: '🐱', p2: '🐶', p3: '🐰', p4: '🦄', g0: '🪴', g1: '🌷', g2: '🌻', g3: '🌸', n0: '☀️', n1: '🌙', n2: '🌈', n3: '🏰', l3: '🌙', b0: '🛏️', b1: '💗', b2: '☁️', b3: '👑', l1: '✨', l2: '💡', w0: '🩵', w1: '🍓', w2: '🍋', w3: '🌿', w4: '⭐', w5: '☁️', w6: '💖', w7: '🏰', f0: '🪵', f1: '🩷', f2: '💙', f3: '🌟', p0: '🚫', l0: '🚫' };
const ROOM_DEF = { wall: 'w0', floor: 'f0', bed: 'b0', win: 'n0', light: 'l0', toy: 't0', pet: 'p0', plant: 'g0' };
let roomSlot = 'wall', roomPop = null, roomSeenSlot = null;
function reqOk(r) { const [t, a, b] = r.split(':'); return t === 'g' ? totalGems() >= +a : plvOf(usesOf(a)) >= +b; }
function reqLabel(r) { const [t, a, b] = r.split(':'); if (t === 'g') return '보석 ' + a + '개'; return PR.find(x => x.id === a).nm.replace(' 공주', '') + ' Lv.' + b; }
const newItems = () => RM.flatMap(([, , list]) => list.filter(it => it[2] !== 'g:0' && reqOk(it[2]) && !(S.rseen || []).includes(it[0])).map(it => it[0]));
let roomWho = null; /* 방에 서 있는 공주(오늘 고른 공주에서 시작, 이름표를 누르면 바뀜) */
function roomSvg(r, pk) {
  const W = { w0: ['#dff1ff', '#c4e5ff', 'dot'], w1: ['#ffe1ea', '#ffc3d4', 'stripe'], w2: ['#fff6c9', '#ffe066', 'dot'], w3: ['#dcfaf1', '#b4efdc', 'check'], w4: ['#efe6ff', '#c3a8ff', 'star'], w5: ['#d8efff', '#ffffff', 'cloud'], w6: ['#ffeaf4', '#ff9cc4', 'heart'], w7: ['#fff1d6', '#f2c14e', 'arch'] }[r.wall] || ['#dff1ff', '#c4e5ff', 'dot'];
  const pat = { dot: '<circle cx="10" cy="10" r="2.6" fill="' + W[1] + '"/>', stripe: '<rect width="10" height="20" fill="' + W[1] + '"/>', check: '<rect width="10" height="10" fill="' + W[1] + '"/><rect x="10" y="10" width="10" height="10" fill="' + W[1] + '"/>', star: '<path d="M10 4l1.8 3.8 4.2.5-3 2.9.8 4.1L10 13.3l-3.8 2 .8-4.1-3-2.9 4.2-.5z" fill="' + W[1] + '"/>', cloud: '<ellipse cx="10" cy="12" rx="7.5" ry="3.6" fill="#fff"/><circle cx="7.5" cy="10" r="3.6" fill="#fff"/><circle cx="12.5" cy="9.4" r="4" fill="#fff"/>', heart: '<path d="M10 15.6s-6.2-3.8-6.2-7.8a3.2 3.2 0 016.2-1.2 3.2 3.2 0 016.2 1.2c0 4-6.2 7.8-6.2 7.8z" fill="' + W[1] + '"/>', arch: '<rect x="1" width="4" height="20" fill="' + W[1] + '" opacity=".55"/><path d="M5 20V10a5 5 0 0110 0v10" fill="none" stroke="' + W[1] + '" stroke-width="1.5"/>' }[W[2]];
  const F = { f0: ['#d9a066', '#c58a50', 'plank'], f1: ['#ffe0ea', '#ffbfd2', 'tile'], f2: ['#a8d8ff', '#8cc7f7', 'dot'], f3: ['#ffe28a', '#f5c242', 'tile'] }[r.floor] || ['#d9a066', '#c58a50', 'plank'];
  const fp = { plank: '<rect width="40" height="2" fill="' + F[1] + '"/><rect x="19" width="2" height="16" fill="' + F[1] + '"/>', tile: '<rect width="16" height="16" fill="' + F[1] + '"/><rect x="16" y="16" width="16" height="16" fill="' + F[1] + '"/>', dot: '<circle cx="8" cy="8" r="2" fill="' + F[1] + '"/><circle cx="24" cy="24" r="2" fill="' + F[1] + '"/>' }[F[2]];
  const fw = F[2] === 'plank' ? [40, 16] : [32, 32];
  const sky = { n0: ['#7fd6ff', '#e9fbff'], n1: ['#1e2a5a', '#3b4f9a'], n2: ['#bfe9ff', '#f2fbff'], n3: ['#ffd1e6', '#fff0f7'] }[r.win] || ['#7fd6ff', '#e9fbff'];
  const stars = r.win === 'n1' ? [[52, 82, 1.8], [122, 76, 1.4], [62, 142, 1.5], [126, 136, 1.8]].map(([x, y, s], i) => '<circle class="tw" style="--i:' + i * 2 + '" cx="' + x + '" cy="' + y + '" r="' + s + '" fill="' + (i === 3 ? '#ffe066' : '#fff') + '"/>').join('') : '';
  const bedC = { b0: ['#b9794a', '#ffffff', '#ff9db5'], b1: ['#ff6aa0', '#ffffff', '#ffc0d8'], b2: ['#ffffff', '#f4fbff', '#8ccaff'], b3: ['#f7b8d4', '#ffffff', '#d97ad6'] }[r.bed] || ['#b9794a', '#fff', '#ff9db5'];
  const ol = ' stroke="#1b1f4b" stroke-opacity=".35" stroke-width="1.5"';
  const head = r.bed === 'b1' ? '<path d="M286 272s-36-16-36-38a18 18 0 0136-7 18 18 0 0136 7c0 22-36 38-36 38z" fill="' + bedC[0] + '"' + ol + '/>'
    : r.bed === 'b2' ? '<g fill="#fff" stroke="#9cc9ee" stroke-width="2"><circle cx="256" cy="252" r="20"/><circle cx="288" cy="236" r="26"/><circle cx="322" cy="252" r="20"/></g>'
    : '<rect x="232" y="214" width="112" height="60" rx="' + (r.bed === 'b3' ? 18 : 6) + '" fill="' + bedC[0] + '"' + ol + '/>';
  const canopy = r.bed === 'b3' ? '<path d="M222 150h132l-10 20H232z" fill="#ff9cc4"' + ol + '/><path d="M228 170c-8 50-6 100 6 150l10-3c-8-50-8-100-4-147zM348 170c8 50 6 100-6 150l-10-3c8-50 8-100 4-147z" fill="#ffd1e6" opacity=".95"/><path d="M276 150l6-12 6 9 6-9 6 12z" fill="#ffd23f" stroke="#b8902b"/>' : '';
  const bx = [16, 46, 76, 106, 136, 166, 196, 226, 256, 286, 316, 346];
  const light = r.light === 'l1' ? '<path d="M0 8' + bx.map((x, i) => 'L' + x + ' ' + (i % 2 ? 10 : 22)).join('') + 'L360 8" fill="none" stroke="#7a6a8a" stroke-width="1.2"/>' + bx.map((x, i) => '<circle class="bulb" style="--i:' + i + '" cx="' + x + '" cy="' + ((i % 2 ? 10 : 22) + 5) + '" r="4.4" fill="' + ['#ffd23f', '#ff6aa8', '#7cff6b', '#6fdcff'][i % 4] + '"/>').join('')
    : r.light === 'l2' ? '<line x1="186" y1="-700" x2="186" y2="24" stroke="#b8902b" stroke-width="2.5"/><ellipse class="glow" cx="186" cy="48" rx="60" ry="30" fill="#fff3b0"/><path d="M152 28h68l-10 24h-48z" fill="#ffd23f" stroke="#b8902b" stroke-width="1.5"/><g fill="#9be7ff" stroke="#fff"><path d="M158 52l4 12 4-12z"/><path d="M182 52l4 14 4-14z"/><path d="M206 52l4 12 4-12z"/></g>'
    : r.light === 'l3' ? '<line x1="186" y1="-700" x2="186" y2="24" stroke="#7a6a8a" stroke-width="1.5"/><circle class="glow" cx="186" cy="44" r="30" fill="#fff6c7"/><text x="186" y="58" font-size="34" text-anchor="middle">🌙</text>' : '';
  const pc = k => roomPop === k ? ' class="pop"' : '';
  const em = (k, ch, x, y, s) => ch && ch !== '🚫' ? '<g' + pc(k) + '><text x="' + x + '" y="' + y + '" font-size="' + s + '" text-anchor="middle" class="rem">' + ch + '</text></g>' : '';
  const pr = sprite(pk, 128, true).replace('<svg class="spr"', '<svg class="spr" x="124" y="232"');
  return '<svg class="rsvg" viewBox="0 0 360 440" preserveAspectRatio="xMidYMax meet" overflow="visible" aria-hidden="true"><defs><pattern id="pw" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="' + W[0] + '"/>' + pat + '</pattern><pattern id="pf" width="' + fw[0] + '" height="' + fw[1] + '" patternUnits="userSpaceOnUse"><rect width="' + fw[0] + '" height="' + fw[1] + '" fill="' + F[0] + '"/>' + fp + '</pattern><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sky[0] + '"/><stop offset="1" stop-color="' + sky[1] + '"/></linearGradient><radialGradient id="shd"><stop offset="0" stop-color="#1b1f4b" stop-opacity=".22"/><stop offset="1" stop-color="#1b1f4b" stop-opacity="0"/></radialGradient></defs>' +
    '<g' + pc('wall') + '><rect x="-500" y="-700" width="1360" height="1000" fill="url(#pw)"/></g><rect x="-500" y="294" width="1360" height="10" fill="#fff" opacity=".85"/><g' + pc('floor') + '><rect x="-500" y="302" width="1360" height="400" fill="url(#pf)"/></g>' +
    '<g' + pc('win') + '><rect x="30" y="62" width="120" height="104" rx="8" fill="#fff"' + ol + '/><rect x="38" y="70" width="104" height="88" rx="4" fill="url(#sk)"/>' + stars + '<text x="90" y="128" font-size="40" text-anchor="middle" class="rem">' + RM_EMO[r.win] + '</text><path d="M90 70v88M38 114h104" stroke="#fff" stroke-width="4"/><path d="M30 166h120l6 10H24z" fill="#fff"' + ol + '/></g>' +
    '<g' + pc('light') + '>' + light + '</g>' +
    em('plant', RM_EMO[r.plant], 40, r.plant === 'g3' ? 304 : 300, r.plant === 'g3' ? 78 : 56) +
    '<g' + pc('bed') + '>' + canopy + head + '<rect x="226" y="268" width="124" height="30" rx="8" fill="' + bedC[1] + '"' + ol + '/><rect x="262" y="276" width="88" height="40" rx="8" fill="' + bedC[2] + '"' + ol + '/><rect x="232" y="270" width="30" height="16" rx="7" fill="#fff"' + ol + '/><rect x="230" y="312" width="8" height="22" fill="#6b4a3a"/><rect x="338" y="312" width="8" height="22" fill="#6b4a3a"/></g>' +
    '<ellipse cx="188" cy="392" rx="120" ry="24" fill="#fff" opacity=".35"/><ellipse cx="188" cy="390" rx="46" ry="9" fill="url(#shd)"/>' +
    '<g class="rpr" data-roomhi="1">' + pr + '</g>' +
    em('toy', RM_EMO[r.toy], 66, 404, 56) + em('pet', RM_EMO[r.pet], 304, 408, 56) + '</svg>';
}
function vRoom() {
  if (!roomWho) roomWho = pickOf(today()).id;
  const pk = PR.find(p => p.id === roomWho) || PR[0], r = Object.assign({}, ROOM_DEF, S.room || {}), tg = totalGems();
  const slot = RM.find(x => x[0] === roomSlot) || RM[0], nw = newItems();
  const nextLock = RM.flatMap(([, , l]) => l).filter(it => it[2].startsWith('g:') && !reqOk(it[2])).sort((a, b) => +a[2].slice(2) - +b[2].slice(2))[0];
  const prog = it => { const [t, a, b] = it[2].split(':'); const have = t === 'g' ? tg : plvOf(usesOf(a)), need = t === 'g' ? +a : +b; return Math.min(100, Math.round(have / need * 100)); };
  roomSeenSlot = slot[0];
  return '<div class="rfull"><div class="rscene">' + roomSvg(r, pk) +
    '<button type="button" class="rwho" id="roomWho" aria-label="방에 있는 공주 바꾸기">' + esc(pk.nm) + '의 방 <span>⇄</span></button>' +
    '<div class="rgem">' + gemTag(pk) + '<b>' + tg + '</b></div>' +
    '<p class="rtip">공주를 누르면 인사해요</p></div>' +
    '<div class="rtray"><div class="rgoal">' + (nextLock ? '<span>보석 <b>' + tg + '</b> / ' + nextLock[2].slice(2) + ' · 다음 「' + nextLock[1] + '」</span><i class="rbar"><i style="width:' + prog(nextLock) + '%"></i></i>' : '<span>보석 <b>' + tg + '</b>개 · 보석으로 여는 물건은 다 열었어요!</span>') + '</div>' +
    '<div class="rcats">' + RM.map(x => '<button type="button" data-rslot="' + x[0] + '" class="' + (x[0] === slot[0] ? 'on' : '') + '"><span class="ce">' + (RM_EMO[r[x[0]]] === '🚫' ? RM_EMO[x[2][1][0]] : RM_EMO[r[x[0]]]) + '</span>' + x[1] + (x[2].some(it => nw.includes(it[0])) ? '<i class="dot"></i>' : '') + '</button>').join('') + '</div>' +
    '<div class="rgrid">' + slot[2].map(it => { const ok = reqOk(it[2]), on = r[slot[0]] === it[0]; return '<button type="button" class="rit' + (on ? ' on' : '') + (ok ? '' : ' lock') + '" data-ritem="' + slot[0] + ':' + it[0] + '" aria-label="' + it[1] + (ok ? '' : ' 잠김') + '"><span class="re">' + RM_EMO[it[0]] + '</span><b>' + it[1] + '</b>' + (on ? '<i class="chk">✓</i>' : '') + (ok ? '' : '<small>🔒 ' + reqLabel(it[2]) + '</small><i class="rbar"><i style="width:' + prog(it) + '%"></i></i>') + (nw.includes(it[0]) ? '<em class="new">NEW</em>' : '') + '</button>'; }).join('') + '</div></div></div>';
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
    sec('하윤 공주 꾸미기', '', '<section class="box"><div style="display:flex;gap:14px;align-items:center;margin-bottom:10px"><div class="hop">' + sprite(PR[0], 64, true) + '</div><p class="note" style="margin:0">드레스, 머리 모양, 머리 색은 하윤이가 직접 고르게 해 주세요.</p></div><span class="fl">드레스</span><div class="sws">' + DR.map(c => '<button type="button" class="sw2' + (S.dress === c ? ' on' : '') + '" data-dress="' + c + '" style="background:' + c + '" aria-label="드레스 색"></button>').join('') + '</div><span class="fl">머리 모양</span><div class="sws">' + ME_HS.map(([k, n]) => '<button type="button" class="hsb' + ((S.hs || 'twin') === k ? ' on' : '') + '" data-hs="' + k + '">' + n + '</button>').join('') + '</div><span class="fl">머리 색</span><div class="sws">' + HR.map(c => '<button type="button" class="sw2' + (S.hair === c ? ' on' : '') + '" data-hair="' + c + '" style="background:' + c + '" aria-label="머리 색"></button>').join('') + '</div></section>') +
    sec('알림', PF.native ? '앱 알림' : '화면 알림', '<form class="box" id="setf"><label class="fl" for="rt">매일 알림 (그날 도장이 없을 때)</label><input type="time" id="rt" value="' + esc(S.remind) + '"><label class="fl" for="wt">일요일 마감 알림 (안 한 날이 있을 때)</label><input type="time" id="wt" value="' + esc(S.weekly) + '"><button class="btn" type="submit">알림 저장</button>' +
      '<p class="note">' + (PF.native ? '도장을 받은 날은 그날 알림이 자동으로 빠져요.' : '웹 버전은 열려 있을 때만 화면 알림이 떠요. 닫혀 있을 때도 알림을 받으려면 아래 캘린더 알림을 추가하세요.') + '</p>' +
      (PF.native ? '' : '<div class="tips" style="margin-top:6px"><b>아이폰 캘린더 알림</b><p style="margin:4px 0 8px">눌러서 캘린더에 추가하면 매일 정한 시각과 일요일 19:00에 알림이 와요. 도장을 받은 날도 알림은 오니 그날은 넘기시면 돼요.</p><div class="seg3" style="grid-template-columns:repeat(5,minmax(0,1fr))">' + ['19:30', '20:00', '20:30', '21:00', '21:30'].map(t => '<a class="ics" target="_blank" rel="noopener" href="' + ICS + 'daily-' + t.replace(':', '') + '.ics" style="display:grid;place-items:center;min-height:44px;font-weight:700;font-size:14px;text-decoration:none;color:var(--ink);border-left:2px solid var(--line)">' + t + '</a>').join('') + '</div></div>') +
      '<details><summary>알림 규칙</summary><ol class="rules"><li>진행 체크 4개를 다 하면 그날 도장이 찍혀요.</li><li>지난 날짜에 도장이 없으면 그 주에 할 일로 남아요.</li><li>지난주에 못 한 날은 이번 주까지 남고, 그 전 날은 목록에서 빠져요.</li><li>매일 ' + esc(S.remind) + ': 그날 도장이 없으면 알림.</li><li>일요일 ' + esc(S.weekly) + ': 안 한 날이 남아 있으면 알림.</li><li>월요일 아침 8시: 지난주에 못 한 날 안내.</li></ol></details></form>') +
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
const VIEWS = { today: vToday, cal: vCal, stamp: vStamp, room: vRoom, log: vLog, set: vSet };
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
    if (a.dataset.v === 'room') { const k = newItems().length; if (k) { const s = document.createElement('span'); s.className = 'n'; s.textContent = k; a.appendChild(s); } }
  });
}
function render() {
  document.body.dataset.c = S.c; document.body.dataset.v = view(); gemSeen = null; roomSeenSlot = null; header(); $('#main').innerHTML = VIEWS[view()](); fresh = null; roomPop = null;
  let dirty = false;
  if (gemSeen && view() === 'today') { S.gseen = S.gseen || {}; if (S.gseen[gemSeen[0]] !== gemSeen[1]) { S.gseen[gemSeen[0]] = gemSeen[1]; dirty = true; } }
  if (roomSeenSlot) { const ids = (RM.find(x => x[0] === roomSeenSlot) || [0, 0, []])[2].filter(it => reqOk(it[2])).map(it => it[0]), seen = S.rseen = S.rseen || []; ids.forEach(id => { if (!seen.includes(id)) { seen.push(id); dirty = true; } }); }
  if (dirty) PF.save(KEY, JSON.stringify(S));
}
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
  const hs = e.target.closest('[data-hs]'); if (hs) { S.hs = hs.dataset.hs; render(); save(); return; }
  const hr = e.target.closest('[data-hair]'); if (hr) { S.hair = hr.dataset.hair; render(); save(); return; }
  const pkb = e.target.closest('[data-pick]');
  if (pkb) {
    const p = PR.find(x => x.id === pkb.dataset.pick);
    const ds = sel || today(); S.pick = S.pick || {}; S.pick[ds] = p.id; const y = scrollY; render(); scrollTo(0, y); save();
    speak([HELLO, p.id === 'me' ? "Let's study together!" : "I'm Princess " + p.en + '!']); return;
  }
  const rh = e.target.closest('[data-roomhi]');
  if (rh) { const p = PR.find(x => x.id === roomWho) || PR[0]; speak([HELLO, 'Welcome to my room!']); rh.classList.remove('jmp'); void rh.getBBox(); requestAnimationFrame(() => rh.classList.add('jmp')); return; }
  const rs = e.target.closest('[data-rslot]'); if (rs) { roomSlot = rs.dataset.rslot; const sx = ($('.rcats') || {}).scrollLeft || 0; render(); const c = $('.rcats'); if (c) c.scrollLeft = sx; return; }
  const ri = e.target.closest('[data-ritem]');
  if (ri) {
    const [slot, idv] = ri.dataset.ritem.split(':'), it = RM.find(x => x[0] === slot)[2].find(x => x[0] === idv);
    if (!reqOk(it[2])) { const [t, a] = it[2].split(':'); toast(t === 'g' ? '보석 ' + a + '개를 모으면 열려요. 지금 ' + totalGems() + '개!' : reqLabel(it[2]) + '이 되면 열려요. 그 공주랑 공부하면 자라요!'); return; }
    S.room = Object.assign({}, ROOM_DEF, S.room || {}); if (S.room[slot] === idv) return;
    S.room[slot] = idv; roomPop = slot; const sx = ($('.rcats') || {}).scrollLeft || 0; render(); const c = $('.rcats'); if (c) c.scrollLeft = sx; save(); return;
  }
  const qo = e.target.closest('[data-open]');
  if (qo) { const i = +qo.dataset.open, its = ((S.logs[sel || today()] || {}).items || []), cur = ST.findIndex(x => !its.includes(x[0])); const shown = openStep !== null ? openStep : cur; openStep = shown === i ? -1 : i; const y = scrollY; render(); scrollTo(0, y); return; }
  const stp = e.target.closest('[data-step]');
  if (stp) {
    const ds = sel || today(); if (ds > today()) return;
    setStep(ds, stp.dataset.step, !stp.dataset.off); return;
  }
  const an = e.target.closest('[data-ans]');
  if (an && deck) {
    const i = +an.dataset.ans, c = deck.cards[deck.i];
    if (deck.opts[i] === c) { deck.solved = true; deckShow(false); speak(['Yes! ' + c.en + '!']); }
    else { deck.bad.push(i); deck.miss.add(c.en.toLowerCase()); deckShow(false); speak(['Try again!', c.en]); }
    return;
  }
  const idEl = e.target.closest('button[id], a[id]'); const id = idEl ? idEl.id : '';
  if (id === 'roomWho') { const i = PR.findIndex(p => p.id === roomWho); roomWho = PR[(i + 1) % PR.length].id; render(); const p = PR.find(x => x.id === roomWho); speak([HELLO, p.id === 'me' ? 'This is my room!' : "I'm Princess " + p.en + '!']); return; }
  if (id === 'hiBtn') { const ds = sel || today(), p = pickOf(ds); speak([HELLO, rot(HI_EN, ds + p.id)]); return; }
  if (id === 'useOne') { const ds = sel || today(); if (ds > today()) return; const l = S.logs[ds] || newLog(); l.uses = Math.min(3, (+l.uses || 0) + 1); S.logs[ds] = l; if (l.uses >= 3) { setStep(ds, 'sent', true); return; } const y = scrollY; render(); scrollTo(0, y); save(); toast('좋아요! ' + l.uses + '번 썼어요'); return; }
  if (id === 'celeAgain') { celebrate(sel || today(), false); return; }
  if (id === 'ceClose') { celeTok++; PF.stop(); $('#cele').close(); return; }
  if (id === 'ceStamp') { celeTok++; PF.stop(); $('#cele').close(); location.hash = 'stamp'; return; }
  if (id === 'deckStart') {
    const ds = sel || today(); const cards = deckFor(ds);
    deck = { ds, cards, i: 0, flip: false, total: cards.length, again: false, mode: modeOf(ds), miss: new Set(), opts: null, bad: [] };
    deckShow(false); try { $('#deck').showModal(); } catch (x) {}
    const pr = speak([HELLO, rot(["Let's go!", 'Ready? Go!', "Let's look at the cards!"], ds)]), my = tok;
    pr.then(() => { if (tok === my && deck && deck.i === 0) deckSay(); });
    return;
  }
  if (id === 'fc' || id === 'fc2') {
    if (!deck || deck.i >= deck.cards.length) return;
    const c = deck.cards[deck.i];
    if (cardMode(c) === 'peek' && !deck.shown) { deck.shown = true; deckShow(false); }
    speak(cardMode(c) === 'pick' && !deck.solved ? c.en : repeat(c.en)); return;
  }
  if (id === 'fcFlip') { deck.flip = !deck.flip; deckShow(false); return; }
  if (id === 'fcOk') { deckNext(false); return; }
  if (id === 'fcAgain') { deckNext(true); return; }
  if (id === 'deckDone') { $('#deck').close(); const ds = deck.ds; deck = null; setStep(ds, 'cards', true); return; }
  if (id === 'deckClose') { $('#deck').close(); deck = null; save(); return; }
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
