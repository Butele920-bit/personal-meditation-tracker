// My Daily Path — everything is stored in this browser (localStorage).
(() => {
  const KEY = 'dailyPath.v1';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);
  const { T, LANG, LOC, countWords } = window.I18N;
  window.I18N.translatePage();

  // ---------- data ----------
  const DEFAULT_HABITS = ['💧 Drink water', '🏃 Exercise', '📖 Read', '😴 Sleep early'];
  const blank = () => ({ diary: {}, mood: {}, goals: {}, sessions: [], habits: {}, habitList: [...DEFAULT_HABITS], myQuotes: [], checks: {} });
  let data;
  try { data = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); }
  catch { data = blank(); }
  const save = () => localStorage.setItem(KEY, JSON.stringify(data));

  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fromKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmtDay = (k) => fromKey(k).toLocaleDateString(LOC, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  const TODAY = dayKey();
  const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- quotes ----------
  const EN_QUOTES = [
    ['Small steps every day add up to big results.', 'Unknown'],
    ['The secret of getting ahead is getting started.', 'Mark Twain'],
    ['It does not matter how slowly you go as long as you do not stop.', 'Confucius'],
    ['Discipline is choosing between what you want now and what you want most.', 'Abraham Lincoln (attributed)'],
    ['Don’t watch the clock; do what it does. Keep going.', 'Sam Levenson'],
    ['Hard work beats talent when talent doesn’t work hard.', 'Tim Notke'],
    ['Success is the sum of small efforts, repeated day in and day out.', 'Robert Collier'],
    ['You don’t have to be great to start, but you have to start to be great.', 'Zig Ziglar'],
    ['The future depends on what you do today.', 'Mahatma Gandhi'],
    ['Quality is not an act, it is a habit.', 'Will Durant'],
    ['Fall seven times, stand up eight.', 'Japanese proverb'],
    ['A journey of a thousand miles begins with a single step.', 'Lao Tzu'],
    ['Do something today that your future self will thank you for.', 'Unknown'],
    ['Motivation gets you going, but habit keeps you going.', 'Jim Ryun'],
    ['Great things are done by a series of small things brought together.', 'Vincent van Gogh'],
    ['Well done is better than well said.', 'Benjamin Franklin'],
    ['Energy and persistence conquer all things.', 'Benjamin Franklin'],
    ['The man who moves a mountain begins by carrying away small stones.', 'Confucius'],
    ['If you are tired, learn to rest, not to quit.', 'Banksy'],
    ['Wherever you are, be all there.', 'Jim Elliot'],
    ['Peace comes from within. Do not seek it without.', 'Buddha (attributed)'],
    ['Breathe. You are exactly where you need to be today.', 'Unknown'],
    ['Work hard in silence; let success make the noise.', 'Frank Ocean (attributed)'],
    ['Dream big. Start small. Act now.', 'Robin Sharma'],
    ['Your only competition is who you were yesterday.', 'Unknown'],
    ['What you do every day matters more than what you do once in a while.', 'Gretchen Rubin'],
    ['The best time to plant a tree was 20 years ago. The second best time is now.', 'Chinese proverb'],
    ['Be patient with yourself. Nothing in nature blooms all year.', 'Unknown'],
    ['Action is the foundational key to all success.', 'Pablo Picasso'],
    ['Strive for progress, not perfection.', 'Unknown'],
    ['The mind is everything. What you think, you become.', 'Buddha (attributed)'],
  ];
  const QUOTES = LANG === 'zh' ? window.I18N.ZH_QUOTES : EN_QUOTES;
  const doy = Math.floor((fromKey(TODAY) - new Date(fromKey(TODAY).getFullYear(), 0, 0)) / 864e5);
  // Your own words come first in the rotation, so you see them often.
  const pool = () => [...data.myQuotes.map((q) => [q.text, q.by || T('Me')]), ...QUOTES];
  let qi = doy % pool().length;
  const showQuote = () => { const all = pool(), q = all[qi % all.length]; $('#quote-text').textContent = `“${q[0]}”`; $('#quote-author').textContent = `— ${q[1]}`; };
  $('#quote-next').onclick = () => { qi = (qi + 1) % pool().length; showQuote(); };
  $('#quote-add-toggle').onclick = () => { $('#quote-add').hidden = !$('#quote-add').hidden; renderMyQuotes(); };
  $('#quote-save').onclick = () => {
    const text = $('#quote-new').value.trim(); if (!text) return;
    data.myQuotes.unshift({ text, by: $('#quote-new-by').value.trim() });
    save(); $('#quote-new').value = $('#quote-new-by').value = '';
    qi = 0; showQuote(); renderMyQuotes();
  };
  function renderMyQuotes() {
    $('#my-quotes').innerHTML = data.myQuotes.map((q, i) => `<li><span>“${esc(q.text)}”${q.by ? ` <span class="muted">— ${esc(q.by)}</span>` : ''}</span><button class="link" data-delq="${i}">✕</button></li>`).join('');
    $$('[data-delq]').forEach((b) => (b.onclick = () => { data.myQuotes.splice(+b.dataset.delq, 1); save(); qi = 0; showQuote(); renderMyQuotes(); }));
  }

  // ---------- tabs ----------
  const openTab = (name) => {
    $$('.tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
    $$('.tab').forEach((t) => t.classList.toggle('active', t.id === `tab-${name}`));
    if (name === 'history') { renderHistory(); renderReport(); renderCalendar(); }
    if (name === 'meditate') renderMedStats();
    if (name === 'mood') { renderMoodStrip(); renderMoodChart(); }
    location.hash = name;
    window.scrollTo({ top: 0 });
  };
  $$('.tabs button').forEach((b) => (b.onclick = () => openTab(b.dataset.tab)));
  $$('[data-go]').forEach((b) => (b.onclick = () => openTab(b.dataset.go)));

  // ---------- diary ----------
  const dDate = $('#diary-date');
  const loadDiary = () => {
    const e = data.diary[dDate.value] || {};
    $('#diary-did').value = e.did || '';
    $('#diary-say').value = e.say || '';
    $('#diary-grateful').value = e.grateful || '';
    if (typeof wordCount === 'function') $('#diary-saved').textContent = `${T('Saves automatically')} · ${wordCount()} ${T('words')}`;
    renderCheck();
  };
  let diaryTimer;
  const saveDiary = () => {
    const e = { did: $('#diary-did').value, say: $('#diary-say').value, grateful: $('#diary-grateful').value };
    if (e.did.trim() || e.say.trim() || e.grateful.trim()) data.diary[dDate.value] = { ...e, updated: Date.now() };
    else delete data.diary[dDate.value];
    save();
    clearTimeout(diaryTimer);
    $('#diary-saved').textContent = `${T('Saved ✓')} · ${wordCount()} ${T('words')}`;
    diaryTimer = setTimeout(() => ($('#diary-saved').textContent = `${T('Saves automatically')} · ${wordCount()} ${T('words')}`), 1500);
    refreshToday(); renderCheck();
  };
  ['#diary-did', '#diary-say', '#diary-grateful'].forEach((s) => $(s).addEventListener('input', saveDiary));
  dDate.onchange = () => { if (!checking) checkMsg(''); loadDiary(); };

  // ---------- mood ----------
  const MOODS = [
    { v: 1, e: '😞', l: 'Awful' },
    { v: 2, e: '😕', l: 'Low' },
    { v: 3, e: '😐', l: 'Okay' },
    { v: 4, e: '🙂', l: 'Good' },
    { v: 5, e: '😄', l: 'Great' },
  ];
  const FEELINGS = ['Calm', 'Happy', 'Grateful', 'Motivated', 'Proud', 'Loved', 'Tired', 'Stressed', 'Anxious', 'Sad', 'Angry', 'Lonely', 'Bored', 'Confused'];
  const mDate = $('#mood-date');
  const moodOf = (k) => data.mood[k] || {};
  const setMood = (patch) => {
    const k = mDate.value;
    data.mood[k] = { ...moodOf(k), ...patch, updated: Date.now() };
    save(); renderMood(); renderMoodStrip(); renderMoodChart(); refreshToday();
  };
  $('#mood-buttons').innerHTML = MOODS.map((m) => `<button data-v="${m.v}"><span class="emo">${m.e}</span><span>${T(m.l)}</span></button>`).join('');
  $$('#mood-buttons button').forEach((b) => (b.onclick = () => setMood({ value: +b.dataset.v })));
  $('#feeling-chips').innerHTML = FEELINGS.map((f) => `<button data-f="${f}">${T(f)}</button>`).join('');
  $$('#feeling-chips button').forEach((b) => (b.onclick = () => {
    const cur = new Set(moodOf(mDate.value).feelings || []);
    cur.has(b.dataset.f) ? cur.delete(b.dataset.f) : cur.add(b.dataset.f);
    setMood({ feelings: [...cur] });
  }));
  $('#mood-note').addEventListener('input', (e) => { data.mood[mDate.value] = { ...moodOf(mDate.value), note: e.target.value }; save(); });
  $('#mood-energy').addEventListener('input', (e) => { $('#energy-val').textContent = e.target.value; setMood({ energy: +e.target.value }); });
  mDate.onchange = () => renderMood();

  function renderMood() {
    const m = moodOf(mDate.value);
    $$('#mood-buttons button').forEach((b) => b.classList.toggle('sel', +b.dataset.v === m.value));
    $$('#feeling-chips button').forEach((b) => b.classList.toggle('sel', (m.feelings || []).includes(b.dataset.f)));
    if (document.activeElement !== $('#mood-note')) $('#mood-note').value = m.note || '';
    $('#mood-energy').value = m.energy || 3;
    $('#energy-val').textContent = m.energy || 3;
  }
  function renderMoodStrip() {
    const out = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const k = dayKey(d), m = data.mood[k];
      const emo = m && m.value ? MOODS[m.value - 1].e : '·';
      out.push(`<button data-k="${k}" class="${k === TODAY ? 'today' : ''}" title="${fmtDay(k)}">${emo}<small>${d.getDate()}</small></button>`);
    }
    $('#mood-strip').innerHTML = out.join('');
    $$('#mood-strip button').forEach((b) => (b.onclick = () => { mDate.value = b.dataset.k; renderMood(); }));
  }

  // ---------- goal ----------
  const g = data.goals[TODAY] || {};
  $('#goal-input').value = g.text || '';
  $('#goal-done').checked = !!g.done;
  const saveGoal = () => { data.goals[TODAY] = { text: $('#goal-input').value, done: $('#goal-done').checked }; save(); };
  $('#goal-input').addEventListener('input', saveGoal);
  $('#goal-done').addEventListener('change', saveGoal);

  // ---------- meditation timer ----------
  const PRESETS = [1, 3, 5, 10, 15, 20, 30];
  const CIRC = 2 * Math.PI * 88;
  const ring = $('#ring-fg');
  ring.style.strokeDasharray = CIRC;
  let total = 5 * 60, left = total, running = false, endAt = 0, tick, breathTimer, wakeLock, lastIntervalBell = 0;

  $('#presets').innerHTML = PRESETS.map((m) => `<button data-m="${m}">${m} ${T('min')}</button>`).join('');
  $$('#presets button').forEach((b) => (b.onclick = () => setDuration(+b.dataset.m)));
  $('#custom-set').onclick = () => { const v = +$('#custom-min').value; if (v > 0 && v <= 180) setDuration(v); };

  function setDuration(min) {
    if (running) return;
    total = left = Math.round(min * 60);
    $$('#presets button').forEach((b) => b.classList.toggle('sel', +b.dataset.m === min));
    drawTimer();
  }
  function drawTimer() {
    const s = Math.max(0, Math.ceil(left));
    $('#timer-display').textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
    ring.style.strokeDashoffset = CIRC * (1 - left / total);
  }

  let audioCtx;
  function bell(soft) {
    if (!$('#bell-on').checked && !soft) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const now = audioCtx.currentTime;
      [528, 792, 1056].forEach((f, i) => {
        const o = audioCtx.createOscillator(), gn = audioCtx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        gn.gain.setValueAtTime(0.0001, now);
        gn.gain.exponentialRampToValueAtTime((soft ? 0.1 : 0.25) / (i + 1), now + 0.02);
        gn.gain.exponentialRampToValueAtTime(0.0001, now + 4);
        o.connect(gn).connect(audioCtx.destination);
        o.start(now); o.stop(now + 4.1);
      });
    } catch { /* no audio */ }
  }

  function breathe() {
    const el = $('#breath'), txt = $('#breath-text');
    clearTimeout(breathTimer);
    if (!running || !$('#breath-guide').checked) { el.className = 'breath'; txt.textContent = ''; return; }
    const cycle = (inhale) => {
      if (!running) return;
      el.className = `breath on ${inhale ? 'in' : 'out'}`;
      txt.textContent = inhale ? T('Breathe in…') : T('Breathe out…');
      breathTimer = setTimeout(() => cycle(!inhale), inhale ? 4000 : 6000);
    };
    cycle(true);
  }
  $('#breath-guide').onchange = breathe;

  async function start() {
    if (left <= 0) left = total;
    running = true;
    endAt = Date.now() + left * 1000;
    $('#timer-start').textContent = T('Pause');
    if (left === total) { lastIntervalBell = 0; bell(); }
    try { wakeLock = await navigator.wakeLock?.request('screen'); } catch { /* ignore */ }
    startSound();
    tick = setInterval(() => {
      left = (endAt - Date.now()) / 1000;
      if (left <= 0) return finish();
      const elapsedMin = Math.floor((total - left) / 60);
      if ($('#interval-bell').checked && elapsedMin > 0 && elapsedMin % 5 === 0 && elapsedMin !== lastIntervalBell) { lastIntervalBell = elapsedMin; bell(true); }
      drawTimer();
    }, 250);
    breathe();
  }
  function pause() {
    running = false;
    clearInterval(tick);
    $('#timer-start').textContent = T('Resume');
    wakeLock?.release?.(); wakeLock = null;
    stopSound();
    breathe();
  }
  function finish() {
    pause();
    left = 0; drawTimer();
    $('#timer-start').textContent = T('Start');
    bell();
    data.sessions.unshift({ date: TODAY, at: Date.now(), minutes: Math.round(total / 6) / 10 });
    save(); renderSessions(); renderMedStats(); refreshToday();
    $('#breath-text').textContent = T('Well done 🙏');
    openReflect();
  }
  $('#timer-start').onclick = () => (running ? pause() : start());
  $('#timer-reset').onclick = () => { pause(); left = total; $('#timer-start').textContent = T('Start'); drawTimer(); };

  function renderSessions() {
    const list = data.sessions.slice(0, 10);
    $('#session-list').innerHTML = list.length
      ? list.map((s) => `<li><span>${fmtDay(s.date)}${s.feel ? ' ' + MOODS[s.feel - 1].e : ''}${s.note ? `<span class="sess-note">${esc(s.note)}</span>` : ''}</span><b>${s.minutes} ${T('min')}</b></li>`).join('')
      : `<li class="muted">${T('No sessions yet — try 3 minutes today.')}</li>`;
  }

  // ---------- today / stats / streak ----------
  const activeDay = (k) => !!(data.diary[k] || (data.mood[k] && data.mood[k].value) || data.sessions.some((s) => s.date === k));
  function streak() {
    let n = 0; const d = new Date();
    if (!activeDay(dayKey(d))) d.setDate(d.getDate() - 1); // today not done yet: count up to yesterday
    while (activeDay(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function refreshToday() {
    $('#check-diary').classList.toggle('done', !!data.diary[TODAY]);
    $('#check-mood').classList.toggle('done', !!(data.mood[TODAY] && data.mood[TODAY].value));
    $('#check-med').classList.toggle('done', data.sessions.some((s) => s.date === TODAY));
    $('#streak-num').textContent = streak();
    $('#stat-entries').textContent = Object.keys(data.diary).length;
    $('#stat-minutes').textContent = Math.round(data.sessions.reduce((a, s) => a + s.minutes, 0));
    const week = [];
    for (let i = 0; i < 7; i++) { const d = new Date(); d.setDate(d.getDate() - i); const m = data.mood[dayKey(d)]; if (m && m.value) week.push(m.value); }
    $('#stat-mood').textContent = week.length ? MOODS[Math.round(week.reduce((a, b) => a + b) / week.length) - 1].e : '–';
  }

  // ---------- history ----------
  function renderHistory() {
    const q = $('#search').value.trim().toLowerCase();
    const keys = new Set([...Object.keys(data.diary), ...Object.keys(data.mood), ...data.sessions.map((s) => s.date)]);
    const rows = [...keys].sort().reverse().filter((k) => {
      if (!q) return true;
      const e = data.diary[k] || {}, m = data.mood[k] || {};
      return [e.did, e.say, e.grateful, m.note, ...(m.feelings || []), ...(m.feelings || []).map(T)].join(' ').toLowerCase().includes(q);
    }).map((k) => {
      const e = data.diary[k] || {}, m = data.mood[k] || {};
      const mins = data.sessions.filter((s) => s.date === k).reduce((a, s) => a + s.minutes, 0);
      return `<div class="day">
        <div class="day-head"><b>${m.value ? MOODS[m.value - 1].e + ' ' : ''}${fmtDay(k)}</b>
          <button class="link" data-edit="${k}">${T('Edit')}</button></div>
        ${(m.feelings || []).map((f) => `<span class="tag">${esc(T(f))}</span>`).join('')}
        ${mins ? `<span class="tag">🧘 ${Math.round(mins * 10) / 10} ${T('min')}</span>` : ''}
        ${data.checks[k] ? `<span class="tag">📝 IELTS ${data.checks[k].overall.toFixed(1)}</span>` : ''}
        ${e.did ? `<p><b>${T('Did:')}</b> ${esc(e.did)}</p>` : ''}
        ${e.say ? `<p><b>${T('Thoughts:')}</b> ${esc(e.say)}</p>` : ''}
        ${e.grateful ? `<p><b>${T('Grateful for:')}</b> ${esc(e.grateful)}</p>` : ''}
        ${m.note ? `<p><b>${T('Feeling:')}</b> ${esc(m.note)}</p>` : ''}
      </div>`;
    });
    $('#history-list').innerHTML = rows.join('') || `<p class="muted">${T('Nothing here yet. Your story starts today.')}</p>`;
    $$('[data-edit]').forEach((b) => (b.onclick = () => { dDate.value = mDate.value = b.dataset.edit; loadDiary(); renderMood(); openTab('diary'); }));
  }
  $('#search').addEventListener('input', renderHistory);

  // ---------- backup ----------
  $('#export-btn').onclick = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `daily-path-backup-${TODAY}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  $('#import-file').onchange = async (ev) => {
    const f = ev.target.files[0]; if (!f) return;
    try {
      const incoming = JSON.parse(await f.text());
      if (!confirm(T('Merge this backup into your current records?'))) return;
      data.diary = { ...data.diary, ...(incoming.diary || {}) };
      data.mood = { ...data.mood, ...(incoming.mood || {}) };
      data.goals = { ...data.goals, ...(incoming.goals || {}) };
      data.checks = { ...data.checks, ...(incoming.checks || {}) };
      data.habits = { ...data.habits, ...(incoming.habits || {}) };
      data.habitList = [...new Set([...data.habitList, ...(incoming.habitList || [])])];
      const mq = new Set(data.myQuotes.map((q) => q.text));
      data.myQuotes = [...data.myQuotes, ...(incoming.myQuotes || []).filter((q) => !mq.has(q.text))];
      const seen = new Set(data.sessions.map((s) => s.at));
      data.sessions = [...data.sessions, ...(incoming.sessions || []).filter((s) => !seen.has(s.at))].sort((a, b) => b.at - a.at);
      save(); init(); alert(T('Backup restored ✓'));
    } catch { alert(T('Sorry, that file could not be read.')); }
    ev.target.value = '';
  };

  // ---------- background sounds (generated, no downloads) ----------
  const SOUNDS = [['none', 'Silence'], ['rain', '🌧 Rain'], ['ocean', '🌊 Ocean'], ['brown', '🌫 Soft noise'], ['bowl', '🔔 Singing bowl']];
  let soundChoice = localStorage.getItem(KEY + '.sound') || 'none', soundNodes = [];
  $('#sound-chips').innerHTML = SOUNDS.map(([k, l]) => `<button data-s="${k}">${T(l)}</button>`).join('');
  const markSound = () => $$('#sound-chips button').forEach((b) => b.classList.toggle('sel', b.dataset.s === soundChoice));
  $$('#sound-chips button').forEach((b) => (b.onclick = () => {
    soundChoice = b.dataset.s; localStorage.setItem(KEY + '.sound', soundChoice); markSound();
    if (running) { stopSound(); startSound(); }
  }));
  markSound();
  function noiseBuffer(ctx, brown) {
    const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    return buf;
  }
  function startSound() {
    stopSound();
    if (soundChoice === 'none') return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const ctx = audioCtx, out = ctx.createGain();
      out.gain.setValueAtTime(0.0001, ctx.currentTime);
      out.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 2);
      out.connect(ctx.destination);
      soundNodes.push(out);
      const src = ctx.createBufferSource(); src.loop = true; soundNodes.push(src);
      if (soundChoice === 'rain') {
        src.buffer = noiseBuffer(ctx, false);
        const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 800;
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6000;
        const g = ctx.createGain(); g.gain.value = 0.08;
        src.connect(hp).connect(lp).connect(g).connect(out);
      } else if (soundChoice === 'ocean') {
        src.buffer = noiseBuffer(ctx, true);
        const g = ctx.createGain(); g.gain.value = 0.25;
        const lfo = ctx.createOscillator(), lfoG = ctx.createGain();
        lfo.frequency.value = 0.09; lfoG.gain.value = 0.22;
        lfo.connect(lfoG).connect(g.gain); lfo.start(); soundNodes.push(lfo);
        src.connect(g).connect(out);
      } else if (soundChoice === 'brown') {
        src.buffer = noiseBuffer(ctx, true);
        const g = ctx.createGain(); g.gain.value = 0.3;
        src.connect(g).connect(out);
      } else if (soundChoice === 'bowl') {
        // a low, slowly pulsing drone
        [174, 261.6, 349.2].forEach((f, i) => {
          const o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
          o.frequency.value = f; g.gain.value = 0.04 / (i + 1);
          lfo.frequency.value = 0.12 + i * 0.05; lg.gain.value = 0.02 / (i + 1);
          lfo.connect(lg).connect(g.gain); o.connect(g).connect(out);
          o.start(); lfo.start(); soundNodes.push(o, lfo);
        });
        return;
      }
      src.start();
    } catch { /* no audio */ }
  }
  function stopSound() {
    soundNodes.forEach((n) => { try { n.stop ? n.stop() : n.disconnect(); } catch { /* already stopped */ } });
    soundNodes = [];
  }

  // ---------- mood chart ----------
  function renderMoodChart() {
    const W = 600, H = 180, P = 24, days = 30, pts = [];
    for (let i = days - 1; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); pts.push({ d, m: data.mood[dayKey(d)] || {} }); }
    const x = (i) => P + (i * (W - 2 * P)) / (days - 1), y = (v) => H - P - ((v - 1) * (H - 2 * P)) / 4;
    const line = (field) => {
      let path = '', pen = false;
      pts.forEach((p, i) => { const v = p.m[field]; if (v) { path += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`; pen = true; } else pen = false; });
      return path;
    };
    const dots = pts.map((p, i) => (p.m.value ? `<circle cx="${x(i)}" cy="${y(p.m.value)}" r="4" class="c-mood"><title>${fmtDay(dayKey(p.d))}: ${T(MOODS[p.m.value - 1].l)}</title></circle>` : '')).join('');
    const grid = MOODS.map((m) => `<line x1="${P}" x2="${W - P}" y1="${y(m.v)}" y2="${y(m.v)}" class="grid"/><text x="0" y="${y(m.v) + 6}" font-size="17">${m.e}</text>`).join('');
    const labels = [0, 10, 20, 29].map((i) => `<text x="${x(i)}" y="${H - 4}" class="axis" text-anchor="middle">${pts[i].d.getMonth() + 1}/${pts[i].d.getDate()}</text>`).join('');
    const any = pts.some((p) => p.m.value);
    $('#mood-chart').innerHTML = any
      ? `<svg viewBox="0 0 ${W} ${H}" class="chart">${grid}<path d="${line('energy')}" class="l-energy"/><path d="${line('value')}" class="l-mood"/>${dots}${labels}</svg>`
      : `<p class="muted">${T('Record your mood for a few days and your trend will appear here.')}</p>`;
    const count = {};
    pts.forEach((p) => (p.m.feelings || []).forEach((f) => (count[f] = (count[f] || 0) + 1)));
    const top = Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 6), max = top.length ? top[0][1] : 1;
    $('#feeling-bars').innerHTML = top.length
      ? top.map(([f, n]) => `<div class="bar-row"><span>${esc(T(f))}</span><div class="bar"><i style="width:${(n / max) * 100}%"></i></div><b>${n}</b></div>`).join('')
      : `<p class="muted">${T('No feelings picked yet.')}</p>`;
  }

  // ---------- habits ----------
  function renderHabits() {
    const doneToday = new Set(data.habits[TODAY] || []), editing = !$('#habit-editor').hidden;
    $('#habit-list').innerHTML = data.habitList.map((h, i) =>
      `<button class="habit ${doneToday.has(h) ? 'sel' : ''}" data-h="${i}">${esc(T(h))}${editing ? ` <span class="x" data-delh="${i}">✕</span>` : ''}</button>`).join('')
      || `<p class="muted">${T('Add a habit you want to build.')}</p>`;
    $$('#habit-list .habit').forEach((b) => (b.onclick = (ev) => {
      const h = data.habitList[+b.dataset.h];
      if (ev.target.dataset.delh !== undefined) { data.habitList.splice(+b.dataset.h, 1); save(); return renderHabits(); }
      const set = new Set(data.habits[TODAY] || []);
      set.has(h) ? set.delete(h) : set.add(h);
      data.habits[TODAY] = [...set]; save(); renderHabits();
    }));
    // this week grid
    const days = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(d); }
    const head = `<div></div>${days.map((d) => `<div class="hw-day">${d.toLocaleDateString(LOC, { weekday: 'narrow' })}</div>`).join('')}`;
    const rows = data.habitList.map((h) => `<div class="hw-name">${esc(T(h))}</div>${days.map((d) => `<div class="hw-cell ${(data.habits[dayKey(d)] || []).includes(h) ? 'on' : ''}"></div>`).join('')}`).join('');
    $('#habit-week').innerHTML = data.habitList.length ? head + rows : '';
  }
  $('#habit-edit').onclick = () => { const ed = $('#habit-editor'); ed.hidden = !ed.hidden; $('#habit-edit').textContent = ed.hidden ? T('Edit') : T('Done'); renderHabits(); };
  $('#habit-add').onclick = () => {
    const v = $('#habit-new').value.trim();
    if (v && !data.habitList.includes(v)) { data.habitList.push(v); save(); }
    $('#habit-new').value = ''; renderHabits();
  };
  $('#habit-new').addEventListener('keydown', (e) => e.key === 'Enter' && $('#habit-add').click());

  // ---------- install as app / offline ----------
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
  let installEvt;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; $('#install-btn').hidden = false; });
  $('#install-btn').onclick = async () => { if (!installEvt) return; installEvt.prompt(); await installEvt.userChoice; installEvt = null; $('#install-btn').hidden = true; };

  // ---------- writing prompts ----------
  const EN_PROMPTS = [
    'What made me smile today?', 'What is one thing I learned today?', 'What was hard today, and how did I handle it?',
    'Who helped me today, or who did I help?', 'What am I proud of this week?', 'What is worrying me, and what small step can I take?',
    'If tomorrow is a great day, what will I have done?', 'What do I want to remember about today?',
    'What drained my energy today? What gave me energy?', 'What would I tell a friend who had my day?',
    'What is one habit I want to get better at, and why?', 'Where did I waste time today, and how can I use it better tomorrow?',
    'What is a goal I am working towards? How close am I?', 'Describe a moment today when I felt calm.',
    'What am I looking forward to?', 'What did I do today that my future self will thank me for?',
    'What is something I need to forgive myself for?', 'Which person do I want to spend more time with, and why?',
    'What would make tomorrow 1% better than today?', 'What surprised me today?',
  ];
  const PROMPTS = LANG === 'zh' ? window.I18N.ZH_PROMPTS : EN_PROMPTS;
  let pi = (doy * 7) % PROMPTS.length;
  const showPrompt = () => ($('#prompt-text').textContent = PROMPTS[pi]);
  $('#prompt-next').onclick = () => { pi = (pi + 1) % PROMPTS.length; showPrompt(); };
  $('#prompt-use').onclick = () => {
    const ta = $('#diary-say');
    ta.value = (ta.value.trim() ? ta.value.replace(/\s*$/, '') + '\n\n' : '') + PROMPTS[pi] + '\n';
    ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); saveDiary();
  };
  const wordCount = () => countWords(['#diary-did', '#diary-say', '#diary-grateful'].map((s) => $(s).value).join(' '));

  // ---------- memories ("on this day") ----------
  function renderMemories() {
    const back = [[7, 'One week ago'], [30, 'One month ago'], [90, 'Three months ago'], [365, 'One year ago']];
    const items = back.map(([n, label]) => {
      const d = new Date(); d.setDate(d.getDate() - n);
      const k = dayKey(d), e = data.diary[k], m = data.mood[k];
      if (!e && !(m && m.value)) return '';
      const text = e ? (e.say || e.did || e.grateful) : (m.note || '');
      return `<div class="memory"><b>${T(label)} · ${fmtDay(k)} ${m && m.value ? MOODS[m.value - 1].e : ''}</b>${text ? `<p>${esc(text)}</p>` : ''}
        <button class="link small-text" data-mem="${k}">${T('Read that day')}</button></div>`;
    }).join('');
    $('#memories').hidden = !items;
    $('#memories-list').innerHTML = items;
    $$('[data-mem]').forEach((b) => (b.onclick = () => { dDate.value = mDate.value = b.dataset.mem; loadDiary(); renderMood(); openTab('diary'); }));
  }

  // ---------- weekly report ----------
  let weekOffset = 0;
  function renderReport() {
    const start = new Date(); start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7) + weekOffset * 7); // Monday
    const days = [...Array(7)].map((_, i) => { const d = new Date(start); d.setDate(d.getDate() + i); return d; });
    const keys = days.map(dayKey);
    const end = days[6];
    $('#week-label').textContent = weekOffset === 0 ? T('This week') : `${start.toLocaleDateString(LOC, { month: 'short', day: 'numeric' })} – ${end.toLocaleDateString(LOC, { month: 'short', day: 'numeric' })}`;
    $('#week-next').disabled = weekOffset >= 0;
    const diaryDays = keys.filter((k) => data.diary[k]).length;
    const moods = keys.map((k) => data.mood[k] && data.mood[k].value).filter(Boolean);
    const avg = moods.length ? moods.reduce((a, b) => a + b) / moods.length : 0;
    const mins = data.sessions.filter((s) => keys.includes(s.date)).reduce((a, s) => a + s.minutes, 0);
    const habitsDone = keys.reduce((a, k) => a + (data.habits[k] || []).length, 0);
    const goals = keys.filter((k) => data.goals[k] && data.goals[k].done).length;
    const fc = {}; keys.forEach((k) => ((data.mood[k] || {}).feelings || []).forEach((f) => (fc[f] = (fc[f] || 0) + 1)));
    const topF = Object.entries(fc).sort((a, b) => b[1] - a[1])[0];
    const words = keys.reduce((a, k) => { const e = data.diary[k]; return a + (e ? countWords([e.did, e.say, e.grateful].join(' ')) : 0); }, 0);
    const active = keys.filter(activeDay).length;
    const cheer = T(active >= 6 ? '🔥 Amazing week — you showed up almost every day!'
      : active >= 4 ? '💪 Strong week. Keep the rhythm going!'
      : active >= 1 ? '🌱 Every day you show up counts. Try one more day next week.'
      : weekOffset === 0 ? '✨ A fresh week — start with one small step today.' : 'No records this week.');
    $('#report-body').innerHTML = `
      <div class="week-dots">${days.map((d, i) => { const m = data.mood[keys[i]]; return `<div><span class="e">${m && m.value ? MOODS[m.value - 1].e : '·'}</span>${d.toLocaleDateString(LOC, { weekday: 'short' })}</div>`; }).join('')}</div>
      <div class="report-grid">
        <div><b>${diaryDays}/7</b><span>${T('days with diary')}</span></div>
        <div><b>${avg ? MOODS[Math.round(avg) - 1].e + ' ' + avg.toFixed(1) : '–'}</b><span>${T('average mood')}</span></div>
        <div><b>${Math.round(mins)}</b><span>${T('minutes meditated')}</span></div>
        <div><b>${habitsDone}</b><span>${T('habits completed')}</span></div>
        <div><b>${goals}</b><span>${T('daily goals done')}</span></div>
        <div><b>${words}</b><span>${T('words written')}</span></div>
      </div>
      ${topF ? `<p class="muted" style="margin:12px 0 0">${T('Most common feeling:')} <b>${esc(T(topF[0]))}</b> (${topF[1]}×)</p>` : ''}
      <p class="cheer">${cheer}</p>`;
  }
  $('#week-prev').onclick = () => { weekOffset--; renderReport(); };
  $('#week-next').onclick = () => { if (weekOffset < 0) { weekOffset++; renderReport(); } };

  // ---------- theme ----------
  const THEME_KEY = 'dailyPath.theme';
  const theme = (() => { try { return JSON.parse(localStorage.getItem(THEME_KEY)) || {}; } catch { return {}; } })();
  const MODES = [['auto', '🌗 Auto'], ['light', '☀️ Light'], ['dark', '🌙 Dark']];
  const ACCENTS = [['green', '#3f7d6e'], ['blue', '#3b6fb6'], ['sky', '#2a8fa8'], ['purple', '#7b5ea7'], ['rose', '#c0587a'], ['amber', '#b7791f']];
  function applyTheme() {
    const root = document.documentElement, mode = theme.mode || 'auto', accent = theme.accent || 'green';
    if (mode === 'auto') delete root.dataset.mode; else root.dataset.mode = mode;
    if (accent === 'green') delete root.dataset.accent; else root.dataset.accent = accent;
    localStorage.setItem(THEME_KEY, JSON.stringify(theme));
    $$('#mode-chips button').forEach((b) => b.classList.toggle('sel', b.dataset.mode === mode));
    $$('#accent-chips button').forEach((b) => b.classList.toggle('sel', b.dataset.accent === accent));
    const meta = document.querySelector('meta[name=theme-color]');
    if (meta) meta.content = getComputedStyle(root).getPropertyValue('--bg').trim() || '#1f2a44';
  }
  $('#mode-chips').innerHTML = MODES.map(([k, l]) => `<button data-mode="${k}">${T(l)}</button>`).join('');
  $('#accent-chips').innerHTML = ACCENTS.map(([k, c]) => `<button data-accent="${k}" style="background:${c}" aria-label="${k}"></button>`).join('');
  $$('#mode-chips button').forEach((b) => (b.onclick = () => { theme.mode = b.dataset.mode; applyTheme(); }));
  $$('#accent-chips button').forEach((b) => (b.onclick = () => { theme.accent = b.dataset.accent; applyTheme(); }));

  // ---------- PIN lock ----------
  // Note: this keeps casual eyes out on a shared device. It is not encryption.
  const PIN_KEY = 'dailyPath.pin';
  const hashPin = async (pin) => {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('daily-path:' + pin));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  };
  const showLock = () => { $('#lock').hidden = false; $('#lock-pin').value = ''; $('#lock-msg').textContent = ''; setTimeout(() => $('#lock-pin').focus(), 50); };
  async function tryUnlock() {
    if ((await hashPin($('#lock-pin').value)) === localStorage.getItem(PIN_KEY)) { $('#lock').hidden = true; return; }
    $('#lock-msg').textContent = T('Wrong PIN, try again');
    const box = $('.lock-box'); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
    $('#lock-pin').value = '';
  }
  $('#lock-go').onclick = tryUnlock;
  $('#lock-pin').addEventListener('keydown', (e) => e.key === 'Enter' && tryUnlock());
  $('#lock-forgot').onclick = () => {
    if (confirm(T('Forgot your PIN?\n\nYou can remove the PIN, but for your privacy this also ERASES all records on this device. You can restore them afterwards from a backup file.\n\nErase everything and remove the PIN?'))) {
      localStorage.removeItem(KEY); localStorage.removeItem(PIN_KEY); localStorage.removeItem(AI_KEY); location.reload();
    }
  };
  function renderPin() {
    const has = !!localStorage.getItem(PIN_KEY);
    $('#pin-status').textContent = T(has ? '🔒 PIN is on. The site asks for it each time you open it.' : 'Add a PIN so others using this device can’t read your diary.');
    $('#pin-set').textContent = T(has ? 'Change PIN' : 'Set PIN');
    $('#pin-remove').hidden = $('#pin-lock-now').hidden = !has;
  }
  $('#pin-set').onclick = async () => {
    const v = $('#pin-new').value.trim();
    if (!/^\d{4,8}$/.test(v)) return alert(T('Please use 4 to 8 digits.'));
    if (prompt(T('Type the new PIN again to confirm:')) !== v) return alert(T('The PINs did not match. Try again.'));
    localStorage.setItem(PIN_KEY, await hashPin(v)); $('#pin-new').value = ''; renderPin(); alert(T('PIN set ✓ Don’t forget it!'));
  };
  $('#pin-remove').onclick = () => { if (confirm(T('Remove the PIN lock?'))) { localStorage.removeItem(PIN_KEY); renderPin(); } };
  $('#pin-lock-now').onclick = showLock;
  // lock again if the app was in the background for 5+ minutes
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hiddenAt = Date.now();
    else if (localStorage.getItem(PIN_KEY) && hiddenAt && Date.now() - hiddenAt > 5 * 60 * 1000) showLock();
  });
  if (localStorage.getItem(PIN_KEY)) showLock();

  // ---------- language switch ----------
  $('#lang-btn').textContent = LANG === 'zh' ? 'EN' : '中文';
  $('#lang-btn').onclick = () => window.I18N.setLang(LANG === 'zh' ? 'en' : 'zh');
  $$('#lang-chips button').forEach((b) => { b.classList.toggle('sel', b.dataset.lang === LANG); b.onclick = () => window.I18N.setLang(b.dataset.lang); });

  // ---------- voice input for the diary ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  $$('.mic').forEach((btn) => {
    if (!SR) { btn.hidden = true; return; }
    btn.onclick = () => {
      if (rec) { rec.stop(); return; }
      const ta = $('#' + btn.dataset.target);
      const base = ta.value.trim() ? ta.value.replace(/\s*$/, '') + (LANG === 'zh' ? '' : ' ') : '';
      rec = new SR();
      rec.lang = LANG === 'zh' ? 'zh-CN' : 'en-US';
      rec.continuous = true; rec.interimResults = true;
      rec.onresult = (e) => {
        let t = '';
        for (const r of e.results) t += r[0].transcript + (r.isFinal && LANG !== 'zh' ? ' ' : '');
        ta.value = base + t; saveDiary();
      };
      rec.onerror = (e) => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') alert(T('Please allow the microphone to use voice input.')); };
      rec.onend = () => { rec = null; btn.classList.remove('on'); btn.textContent = T('🎤 Speak'); };
      try { rec.start(); btn.classList.add('on'); btn.textContent = T('■ Stop'); } catch { rec = null; }
    };
  });

  // ---------- after-meditation reflection ----------
  $('#reflect-moods').innerHTML = MOODS.map((m) => `<button data-v="${m.v}"><span class="emo">${m.e}</span><span>${T(m.l)}</span></button>`).join('');
  let reflectFeel = 0;
  $$('#reflect-moods button').forEach((b) => (b.onclick = () => {
    reflectFeel = +b.dataset.v;
    $$('#reflect-moods button').forEach((x) => x.classList.toggle('sel', x === b));
  }));
  function openReflect() {
    reflectFeel = 0; $('#reflect-note').value = '';
    $$('#reflect-moods button').forEach((x) => x.classList.remove('sel'));
    $('#med-reflect').hidden = false;
  }
  $('#reflect-save').onclick = () => {
    const s0 = data.sessions[0];
    if (s0) { if (reflectFeel) s0.feel = reflectFeel; const n = $('#reflect-note').value.trim(); if (n) s0.note = n; save(); }
    $('#med-reflect').hidden = true; renderSessions();
  };
  $('#reflect-skip').onclick = () => ($('#med-reflect').hidden = true);

  // ---------- meditation stats ----------
  function renderMedStats() {
    const byDay = {};
    data.sessions.forEach((s) => (byDay[s.date] = (byDay[s.date] || 0) + s.minutes));
    $('#med-count').textContent = data.sessions.length;
    $('#med-total').textContent = Math.round(data.sessions.reduce((a, s) => a + s.minutes, 0));
    let n = 0; const d = new Date();
    if (!byDay[dayKey(d)]) d.setDate(d.getDate() - 1);
    while (byDay[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
    $('#med-streak').textContent = n;
    const W = 600, H = 150, P = 20, days = [];
    for (let i = 13; i >= 0; i--) { const x = new Date(); x.setDate(x.getDate() - i); days.push(x); }
    const vals = days.map((x) => byDay[dayKey(x)] || 0), max = Math.max(10, ...vals);
    const bw = (W - 2 * P) / 14;
    $('#med-chart').innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="chart bars">${days.map((x, i) => {
      const v = vals[i], h = v ? Math.max(4, (v / max) * (H - 50)) : 3, xx = P + i * bw + 4, y = H - 22 - h;
      return `<rect x="${xx}" y="${y}" width="${bw - 8}" height="${h}" rx="4" class="${v ? '' : 'zero'}"><title>${fmtDay(dayKey(x))}: ${Math.round(v * 10) / 10} ${T('min')}</title></rect>`
        + (v ? `<text x="${xx + (bw - 8) / 2}" y="${y - 5}" text-anchor="middle">${Math.round(v)}</text>` : '')
        + `<text x="${xx + (bw - 8) / 2}" y="${H - 6}" text-anchor="middle">${x.getDate()}</text>`;
    }).join('')}</svg>`;
  }

  // ---------- monthly calendar ----------
  let calOffset = 0;
  function renderCalendar() {
    const first = new Date(); first.setDate(1); first.setMonth(first.getMonth() + calOffset);
    const y = first.getFullYear(), mo = first.getMonth(), daysIn = new Date(y, mo + 1, 0).getDate();
    $('#cal-label').textContent = first.toLocaleDateString(LOC, { year: 'numeric', month: 'long' });
    $('#cal-next').disabled = calOffset >= 0;
    const monday = new Date(2024, 0, 1); // a Monday, used for weekday names
    const head = [...Array(7)].map((_, i) => { const d = new Date(monday); d.setDate(1 + i); return `<div class="cal-head">${d.toLocaleDateString(LOC, { weekday: 'narrow' })}</div>`; }).join('');
    const blanks = '<div class="cal-blank"></div>'.repeat((first.getDay() + 6) % 7);
    const cells = [...Array(daysIn)].map((_, i) => {
      const k = dayKey(new Date(y, mo, i + 1)), m = data.mood[k];
      const cls = ['cal-day', data.diary[k] ? 'has-diary' : '', k === TODAY ? 'today' : '', k > TODAY ? 'future' : ''].join(' ');
      return `<button class="${cls}" data-cal="${k}">${m && m.value ? `<span class="e">${MOODS[m.value - 1].e}</span>` : ''}<span class="n">${i + 1}</span></button>`;
    }).join('');
    $('#calendar').innerHTML = head + blanks + cells;
    $$('[data-cal]').forEach((b) => (b.onclick = () => { dDate.value = mDate.value = b.dataset.cal; loadDiary(); renderMood(); openTab('diary'); }));
  }
  $('#cal-prev').onclick = () => { calOffset--; renderCalendar(); };
  $('#cal-next').onclick = () => { if (calOffset < 0) { calOffset++; renderCalendar(); } };

  // ---------- English check (IELTS) ----------
  const AI_KEY = 'dailyPath.claudeKey'; // kept apart from `data`, so it never goes into a backup
  const CRIT_NAMES = { task: 'Ideas & development', coherence: 'Coherence & cohesion', vocabulary: 'Vocabulary', grammar: 'Grammar' };
  const DIARY_FIELDS = ['#diary-did', '#diary-say', '#diary-grateful'];
  const CHECK_ERRORS = {
    'bad-key': 'This key was not accepted. Please check it and save it again.',
    'no-access': 'This key cannot be used here. Your account or region may not have access.',
    'no-credit': 'Your Claude API account has no credit left.',
    'busy': 'The AI is busy. Please try again in a minute.',
    'offline': 'Could not connect. Check your internet and try again.',
    'refused': 'The AI declined to mark this entry.',
    'bad-result': "Could not read the AI's answer. Please try again, and copy the whole answer if you are pasting it.",
  };
  let checking = false;
  const diaryText = () => DIARY_FIELDS.map((s) => $(s).value.trim()).filter(Boolean).join('\n\n');
  const checkMsg = (m, extra) => ($('#check-msg').textContent = m ? T(m) + (extra ? ' ' + extra : '') : '');
  const showCheckError = (e) => (CHECK_ERRORS[e.message] ? checkMsg(CHECK_ERRORS[e.message]) : checkMsg('The check did not work:', e.message));
  const longEnough = () => {
    if ((diaryText().match(/[A-Za-z][A-Za-z'’]*/g) || []).length >= 20) return true;
    checkMsg('Write at least 20 English words first, then check.'); return false;
  };
  const saveCheck = (day, text, result) => { data.checks[day] = { ...result, text, at: Date.now() }; save(); };

  function renderCheck() {
    const c = data.checks[dDate.value];
    $('#check-go').textContent = T(c ? 'Check again' : 'Check my writing');
    $('#check-go').disabled = checking;
    if (!c) { $('#check-result').innerHTML = ''; return; }
    const both = (en, zh) => `<p>${esc(en)}</p><p class="zh" lang="zh-CN">${esc(zh)}</p>`;
    const done = c.improvements.filter((i) => i.done).length;
    $('#check-result').innerHTML = `
      ${c.text !== diaryText() ? `<p class="muted small-text">${T('You have changed the diary since this check. Check again for a new band.')}</p>` : ''}
      <div class="band"><b>${c.overall.toFixed(1)}</b><span>${T('Estimated band')}</span></div>
      <div class="check-note">${both(c.summary_en, c.summary_zh)}</div>
      ${window.Checker.CRITERIA.map((k) => `<details class="crit"><summary><span>${T(CRIT_NAMES[k])}</span><b>${c.scores[k].band.toFixed(1)}</b></summary>${both(c.scores[k].en, c.scores[k].zh)}</details>`).join('')}
      <h3>${T('My improvements')} ${c.improvements.length ? `<small class="muted">${done}/${c.improvements.length} ${T('fixed')}</small>` : ''}</h3>
      ${c.improvements.length ? `<ol class="fixes">${c.improvements.map((i, n) => `<li class="${i.done ? 'done' : ''}">
        <span class="tag">${esc(T(i.type))}</span>
        <p class="was">${esc(i.original)}</p>
        <p class="now">${esc(i.corrected)}</p>
        ${both(i.why_en, i.why_zh)}
        <div class="row">${i.done ? '' : `<button class="ghost small" data-fix="${n}">${T('Use this fix')}</button>`}
          <button class="ghost small" data-done="${n}" aria-pressed="${i.done}">${T(i.done ? '✓ Done' : 'Mark as done')}</button></div>
      </li>`).join('')}</ol>` : `<p>${T('No mistakes found. Great writing!')}</p>`}`;
    $$('[data-done]').forEach((b) => (b.onclick = () => { const i = c.improvements[+b.dataset.done]; i.done = !i.done; save(); renderCheck(); }));
    $$('[data-fix]').forEach((b) => (b.onclick = () => {
      const i = c.improvements[+b.dataset.fix], el = DIARY_FIELDS.map((s) => $(s)).find((x) => x.value.includes(i.original));
      if (!el) return alert(T('This text is no longer in your diary. You may have changed it already.'));
      el.value = el.value.replace(i.original, () => i.corrected);
      i.done = true; saveDiary();
    }));
  }

  $('#check-go').onclick = async () => {
    if (checking || !longEnough()) return;
    const key = localStorage.getItem(AI_KEY);
    if (!key) { checkMsg('Choose a way below. The free way needs no key.'); $('#check-free').open = true; return; }
    const day = dDate.value, text = diaryText(); // the date may be changed while we wait
    checking = true; renderCheck(); checkMsg('Checking… this can take up to a minute or two.');
    try { saveCheck(day, text, await window.Checker.callClaude(key, text)); checkMsg(''); }
    catch (e) { showCheckError(e); }
    checking = false; renderCheck();
  };
  $('#free-copy').onclick = async () => {
    if (!longEnough()) return;
    try { await navigator.clipboard.writeText(window.Checker.buildPrompt(diaryText())); checkMsg('Copied ✓'); }
    catch { checkMsg('Could not copy. Please allow clipboard access and try again.'); }
  };
  $('#free-show').onclick = () => {
    try {
      saveCheck(dDate.value, diaryText(), window.Checker.parseReply($('#free-reply').value));
      $('#free-reply').value = ''; $('#check-free').open = false; checkMsg(''); renderCheck();
      $('#check-card').scrollIntoView({ behavior: 'smooth' });
    } catch (e) { showCheckError(e); }
  };
  function renderKey() {
    const has = !!localStorage.getItem(AI_KEY);
    $('#key-status').textContent = T(has ? '🔑 Key saved in this browser.' : 'No key saved.');
    $('#key-remove').hidden = !has;
  }
  $('#key-save').onclick = () => {
    const v = $('#key-input').value.trim();
    if (!v.startsWith('sk-ant-')) return alert(T('That does not look like a Claude API key. It should start with sk-ant-'));
    localStorage.setItem(AI_KEY, v); $('#key-input').value = ''; checkMsg(''); renderKey();
  };
  $('#key-remove').onclick = () => { localStorage.removeItem(AI_KEY); renderKey(); };

  // ---------- init ----------
  function init() {
    $('#today-label').textContent = new Date().toLocaleDateString(LOC, { weekday: 'long', month: 'long', day: 'numeric' });
    dDate.value = mDate.value = TODAY;
    dDate.max = mDate.max = TODAY;
    qi = data.myQuotes.length ? doy % data.myQuotes.length : doy % pool().length; showQuote(); loadDiary(); renderMood(); renderMoodStrip(); renderMoodChart(); renderHabits(); showPrompt(); renderMemories(); renderReport(); applyTheme(); renderPin(); renderKey(); setDuration(5); renderSessions(); refreshToday(); renderMedStats(); renderCalendar();
    const h = location.hash.slice(1);
    if (h && $(`#tab-${h}`)) openTab(h);
  }
  init();
})();
