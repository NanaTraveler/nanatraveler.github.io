/* 플랫폼 어댑터: 앱(Capacitor) / 웹 미리보기(Claude 아티팩트) / 일반 브라우저를 한곳에서 처리한다.
 * 화면 코드(app.js)는 이 파일의 함수만 부르면 된다. 새 기능(위젯, 백업 파일 등)도 여기에 추가한다.
 */
window.Platform = (() => {
  const cap = window.Capacitor;
  const native = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
  const P = (cap && cap.Plugins) || {};
  let ctts = null, cart = null, voice = null, ready = false;

  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  /* 영어(미국) 음성 고르기: 고음질(Enhanced/Premium) → 자연스러운 이름 → 아무 en-US → 아무 영어 */
  function pickVoice() {
    try {
      const all = speechSynthesis.getVoices();
      const us = all.filter(v => /^en[-_]US/i.test(v.lang)), en = all.filter(v => /^en/i.test(v.lang));
      const good = /Samantha|Ava|Allison|Nicky|Susan|Zoe|Google US English|Aria|Jenny/i;
      voice = us.find(v => /premium|enhanced|향상/i.test(v.name) && good.test(v.name)) || us.find(v => good.test(v.name)) || us[0] || en[0] || null;
    } catch (e) { voice = null; }
  }
  try { pickVoice(); speechSynthesis.addEventListener('voiceschanged', pickVoice); } catch (e) {}
  /* 아이폰: 첫 터치 때 소리 없는 짧은 읽기로 음성 기능을 깨워 둔다 (이후 자동 반복 읽기가 막히지 않게) */
  let unlocked = false;
  function unlock() {
    if (unlocked || native || !window.speechSynthesis) return;
    unlocked = true;
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'en-US'; speechSynthesis.speak(u); } catch (e) {}
    if (!voice) pickVoice();
  }
  if (!native) ['touchend', 'click'].forEach(ev => document.addEventListener(ev, unlock, { once: true, capture: true }));
  const keep = []; // 사파리에서 읽는 도중 객체가 사라져 onend 가 안 오는 문제 방지

  async function init() {
    if (!native && window.claude && typeof window.claude.use === 'function') {
      try { ctts = await window.claude.use('tts'); } catch (e) { ctts = null; }
      try { cart = await window.claude.use('artifact'); } catch (e) { cart = null; }
    }
    ready = true;
  }

  /* ---- 저장 ---- */
  async function load(key) {
    if (native && P.Preferences) {
      try { const r = await P.Preferences.get({ key }); if (r && r.value) return r.value; } catch (e) {}
    }
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  async function save(key, value) {
    if (native && P.Preferences) { try { await P.Preferences.set({ key, value }); } catch (e) {} }
    try { localStorage.setItem(key, value); } catch (e) {}
  }

  /* ---- 발음 ---- */
  const canSpeak = () => !!((native && P.TextToSpeech) || ctts || window.speechSynthesis);
  async function speak(list, rate, pitch) {
    pitch = pitch || 1;
    if (typeof list === 'string') list = [list];
    rate = rate || 0.8;
    if (native && P.TextToSpeech) {
      for (const text of list) {
        try { await P.TextToSpeech.speak({ text, lang: 'en-US', rate, pitch, volume: 1.0, category: 'ambient' }); } catch (e) { return false; }
      }
      return true;
    }
    if (ctts) {
      try { await ctts.speak(list.map(t => ({ text: t, language: 'en', rate, voice: pitch > 1.1 ? 'airy' : 'buttery' })), { language: 'en', rate }); return true; } catch (e) { return false; }
    }
    if (window.speechSynthesis) {
      if (!voice) pickVoice();
      return new Promise(res => {
        let done = false, timer = null;
        const finish = ok => { if (done) return; done = true; clearTimeout(timer); keep.length = 0; res(ok); };
        try {
          if (speechSynthesis.paused) speechSynthesis.resume();
          list.forEach((t, i) => {
            const u = new SpeechSynthesisUtterance(t);
            u.lang = voice ? voice.lang : 'en-US'; u.rate = rate; u.pitch = pitch; u.volume = 1; if (voice) u.voice = voice;
            if (i === list.length - 1) { u.onend = () => finish(true); u.onerror = () => finish(false); }
            keep.push(u);
            speechSynthesis.speak(u);
          });
          // onend 가 오지 않는 기기 대비: 글자 길이로 예상 시간을 잡고, 그 뒤엔 읽는 중인지 확인
          const est = list.join(' ').length * 110 / rate + 1200;
          const check = () => { if (speechSynthesis.speaking || speechSynthesis.pending) timer = setTimeout(check, 300); else finish(true); };
          timer = setTimeout(check, est);
        } catch (e) { finish(false); }
      });
    }
    return false;
  }

  function stop() {
    try { if (native && P.TextToSpeech) P.TextToSpeech.stop(); } catch (e) {}
    try { if (ctts) ctts.stop(); } catch (e) {}
    try { if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); } catch (e) {}
  }

  /* ---- 바깥 링크(유튜브, 구글 번역) ---- */
  async function openUrl(url) {
    if (native) {
      try { if (P.AppLauncher) { await P.AppLauncher.openUrl({ url }); return true; } } catch (e) {}
      try { if (P.Browser) { await P.Browser.open({ url }); return true; } } catch (e) {}
    }
    return false; // 웹에서는 <a target=_blank> 가 그대로 열린다
  }

  /* ---- 알림 (앱에서만) ----
   * items: [{id, at: Date, title, body}]  · 앞으로 14일치를 매번 새로 예약한다.
   */
  async function scheduleNotifications(items) {
    if (!(native && P.LocalNotifications)) return false;
    const LN = P.LocalNotifications;
    try {
      const perm = await LN.checkPermissions();
      if (perm.display !== 'granted') {
        const r = await LN.requestPermissions();
        if (r.display !== 'granted') return false;
      }
      const pending = await LN.getPending();
      const mine = (pending.notifications || []).filter(n => n.id >= 1000 && n.id < 3000).map(n => ({ id: n.id }));
      if (mine.length) await LN.cancel({ notifications: mine });
      const now = Date.now();
      const list = items.filter(n => n.at.getTime() > now).map(n => ({
        id: n.id, title: n.title, body: n.body, schedule: { at: n.at, allowWhileIdle: true }
      }));
      if (list.length) await LN.schedule({ notifications: list });
      return true;
    } catch (e) { return false; }
  }

  /* ---- 웹 미리보기(Claude 아티팩트) 전용: 기록을 페이지에 저장 ---- */
  function canPublish() { return !!cart; }
  async function publish(html) { if (!cart) return false; try { await cart.publish(html); return true; } catch (e) { return false; } }

  return { native, init, isReady: () => ready, load, save, canSpeak, speak, stop, openUrl, ios, voiceName: () => (native ? '폰 음성 엔진' : ctts ? 'Claude 음성' : voice ? voice.name : (window.speechSynthesis ? '기본 영어 음성' : '없음')), scheduleNotifications, canPublish, publish };
})();
