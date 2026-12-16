{
const SUBJ = window.SUBJ || [];
const TOOLS = window.TOOLS || {};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const LS = {
  get(k, d) { try { const v = localStorage.getItem('vp:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('vp:' + k, JSON.stringify(v)); } catch (e) {} }
};
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const DARK_TEXT = { amber: 1 };

// ---------- progress ----------
function secProgress(s, sec) {
  const k = s.id + ':' + sec.id;
  if (sec.type === 'cards') {
    const st = LS.get(k, {}); const n = sec.items.length;
    return n ? Object.values(st).filter(v => v === 1).length / n : 0;
  }
  if (sec.type === 'quiz') return (LS.get(k + ':best', 0) || 0) / 100;
  if (sec.type === 'topics') {
    const st = LS.get(k, {}); const items = sec.items.filter(i => !i.h);
    return items.length ? items.reduce((a, _, i) => a + (st[i] || 0), 0) / (2 * items.length) : 0;
  }
  if (sec.type === 'sim') return (LS.get(k + ':best', 0) || 0) / 100;
  return null;
}

// ---------- components ----------
function cardsComp(s, sec) {
  const key = s.id + ':' + sec.id;
  return {
    html: `<div class="deck">
      <div class="bar"><div class="seg" role="group" aria-label="Szűrés">
        <button class="sm" data-f="all" aria-pressed="true">Mind</button>
        <button class="sm" data-f="todo" aria-pressed="false">Csak a nem tudottak</button>
        <button class="sm" data-f="list" aria-pressed="false">Lista</button></div>
        <span class="grow"></span><button class="sm" data-a="shuf">Keverés</button><button class="sm" data-a="reset">Nullázás</button></div>
      <div class="view"></div></div>`,
    init(el) {
      let st = LS.get(key, {}), mode = 'all', order = sec.items.map((_, i) => i), pos = 0, open = false;
      const view = $('.view', el);
      const pool = () => mode === 'todo' ? order.filter(i => st[i] !== 1) : order;
      const upd = () => { const p = secProgress(s, sec); const pe = $('#p-' + sec.id); if (pe) pe.textContent = Math.round(p * 100) + '% tudom'; };
      function draw() {
        if (mode === 'list') {
          view.innerHTML = `<div class="listv">${sec.items.map((c, i) => `<div><b>${i + 1}. ${c.q}</b>${c.a}</div>`).join('')}</div>`;
          return;
        }
        const P = pool();
        if (!P.length) { view.innerHTML = `<div class="fc"><div class="q">Nincs több kártya ebben a szűrésben. Szép munka!</div></div>`; return; }
        pos = Math.max(0, Math.min(pos, P.length - 1));
        const i = P[pos], c = sec.items[i], m = st[i];
        view.innerHTML = `<div class="fc" tabindex="0" role="button" aria-label="Kártya megfordítása">
          <span class="n">${pos + 1} / ${P.length}</span>
          <span class="mk" style="color:${m === 1 ? 'var(--ok)' : m === 0 ? 'var(--bad)' : 'var(--mut)'}">${m === 1 ? 'tudom' : m === 0 ? 'még nem' : ''}</span>
          <div class="q">${c.q}</div>
          ${open ? `<div class="a">${c.a}</div>` : `<div class="hint">Kattints vagy nyomj szóközt a válaszhoz</div>`}</div>
          <div class="ctl"><button data-a="prev" aria-label="Előző">←</button><button class="no" data-a="no">Még nem</button><button class="yes" data-a="yes">Tudom</button><button data-a="next" aria-label="Következő">→</button></div>`;
      }
      function mark(v) { const P = pool(); if (!P.length) return; st[P[pos]] = v; LS.set(key, st); upd(); open = false; if (mode !== 'todo' || v !== 1) pos++; if (pos >= pool().length) pos = 0; draw(); }
      el.addEventListener('click', e => {
        const f = e.target.closest('[data-f]'), a = e.target.closest('[data-a]');
        if (f) { mode = f.dataset.f; $$('[data-f]', el).forEach(b => b.setAttribute('aria-pressed', b === f)); pos = 0; open = false; draw(); return; }
        if (a) {
          const x = a.dataset.a, P = pool();
          if (x === 'prev') { pos = (pos - 1 + P.length) % P.length; open = false; }
          if (x === 'next') { pos = (pos + 1) % P.length; open = false; }
          if (x === 'shuf') { order = shuffle(order); pos = 0; open = false; }
          if (x === 'reset') { st = {}; LS.set(key, st); upd(); }
          if (x === 'yes') return mark(1);
          if (x === 'no') return mark(0);
          draw(); return;
        }
        if (e.target.closest('.fc')) { open = !open; draw(); $('.fc', el)?.focus(); }
      });
      el.addEventListener('keydown', e => {
        if (!e.target.closest('.fc')) return;
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); open = !open; draw(); $('.fc', el).focus(); }
        if (e.key === 'ArrowRight') { pos++; open = false; if (pos >= pool().length) pos = 0; draw(); $('.fc', el).focus(); }
        if (e.key === 'ArrowLeft') { pos = (pos - 1 + pool().length) % pool().length; open = false; draw(); $('.fc', el).focus(); }
      });
      draw();
    }
  };
}

function quizComp(s, sec) {
  const key = s.id + ':' + sec.id, N = sec.round || 10;
  return {
    html: `<div class="bar"><button class="pri" data-q="new">Új kör (${Math.min(N, sec.items.length)} kérdés)</button><button data-q="all">Mind a ${sec.items.length} kérdés</button><span class="grow"></span><span class="note bestv"></span></div><div class="qz"></div>`,
    init(el) {
      const box = $('.qz', el); let cur = [];
      const best = () => { const b = LS.get(key + ':best', null); $('.bestv', el).textContent = b == null ? '' : 'Legjobb: ' + b + '%'; const pe = $('#p-' + sec.id); if (pe && b != null) pe.textContent = 'legjobb ' + b + '%'; };
      function start(n) {
        cur = shuffle(sec.items.map((_, i) => i)).slice(0, n);
        box.innerHTML = cur.map((i, j) => {
          const it = sec.items[i], opts = it.o || ['Igaz', 'Hamis'];
          return `<div class="qi" data-i="${i}"><div class="qq">${j + 1}. ${it.q}</div>${opts.map((o, k) => `<label><input type="radio" name="q${sec.id}${j}" value="${k}"><span>${o}</span></label>`).join('')}<div class="ex" hidden></div></div>`;
        }).join('') + `<div class="bar"><button class="pri" data-q="check">Kiértékelés</button><span class="score"></span></div>`;
      }
      function check() {
        let ok = 0;
        $$('.qi', box).forEach(q => {
          const it = sec.items[+q.dataset.i], right = it.o ? it.a : (it.a ? 0 : 1);
          const sel = $('input:checked', q), v = sel ? +sel.value : -1;
          $$('label', q).forEach((l, k) => { l.classList.toggle('ok', k === right); l.classList.toggle('bad', k === v && v !== right); });
          q.classList.toggle('right', v === right); q.classList.toggle('wrong', v !== right);
          if (v === right) ok++;
          const ex = $('.ex', q); if (it.e) { ex.innerHTML = it.e; ex.hidden = false; }
        });
        const pct = Math.round(100 * ok / cur.length);
        $('.score', box).textContent = `${ok} / ${cur.length} (${pct}%)`;
        if (cur.length >= Math.min(N, sec.items.length)) LS.set(key + ':best', Math.max(pct, LS.get(key + ':best', 0)));
        best();
      }
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-q]'); if (!b) return;
        if (b.dataset.q === 'new') start(Math.min(N, sec.items.length));
        if (b.dataset.q === 'all') start(sec.items.length);
        if (b.dataset.q === 'check') check();
      });
      start(Math.min(N, sec.items.length)); best();
    }
  };
}

function topicsComp(s, sec) {
  const key = s.id + ':' + sec.id;
  const st = LS.get(key, {});
  let n = -1;
  const lab = ['Nem megy', 'Félig', 'Megy'];
  return {
    html: `<div class="tp">${sec.items.map(it => {
      if (it.h) return `<h3>${it.h}</h3>`;
      n++; const v = st[n] || 0;
      return `<details class="t" data-n="${n}" data-s="${v}"><summary><span class="s"></span><span>${it.t}</span></summary><div class="body">
        ${it.w ? `<div class="forb">Tiltott kifejezések: ${it.w.map(w => '„' + w + '”').join(', ')}</div>` : ''}
        ${it.b ? `<ul>${it.b.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}${it.x || ''}
        <div class="seg" role="group" aria-label="Állapot">${lab.map((l, k) => `<button class="sm" data-v="${k}" aria-pressed="${v === k}">${l}</button>`).join('')}</div></div></details>`;
    }).join('')}</div>`,
    init(el) {
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-v]'); if (!b) return;
        const d = b.closest('details'), i = +d.dataset.n, v = +b.dataset.v;
        st[i] = v; LS.set(key, st); d.dataset.s = v;
        $$('[data-v]', d).forEach(x => x.setAttribute('aria-pressed', x === b));
        const pe = $('#p-' + sec.id); if (pe) pe.textContent = Math.round(secProgress(s, sec) * 100) + '% kész';
      });
    }
  };
}

function simComp(s, sec) {
  const src = s.sections.find(x => x.id === sec.from);
  const key = s.id + ':' + sec.id;
  return {
    html: `<div class="bar"><button class="pri" data-s="new">Új beugró (5 kérdés)</button><span class="grow"></span><span class="note bestv"></span></div><div class="qz sim"></div>`,
    init(el) {
      const box = $('.sim', el); let cur = [];
      const best = () => { const b = LS.get(key + ':best', null); $('.bestv', el).textContent = b == null ? '' : 'Hibátlan beugrók aránya: ' + b + '%'; };
      function start() {
        cur = shuffle(src.items.map((_, i) => i)).slice(0, 5);
        box.innerHTML = cur.map((i, j) => `<div class="qi"><div class="qq">${j + 1}. ${src.items[i].q}</div><textarea aria-label="Válasz"></textarea><div class="ex" hidden></div></div>`).join('') +
          `<div class="bar"><button class="pri" data-s="show">Megoldások</button></div>`;
      }
      function show() {
        $$('.qi', box).forEach((q, j) => {
          const ex = $('.ex', q);
          ex.innerHTML = `<b>Hivatalos válasz:</b> ${src.items[cur[j]].a}<div class="seg" style="margin-top:8px"><button class="sm" data-g="1">Pontos volt</button><button class="sm" data-g="0">Hibás</button></div>`;
          ex.hidden = false;
        });
        $('[data-s=show]', box).remove();
      }
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-s],[data-g]'); if (!b) return;
        if (b.dataset.s === 'new') start();
        if (b.dataset.s === 'show') show();
        if (b.dataset.g != null) {
          const q = b.closest('.qi'); q.classList.toggle('right', b.dataset.g === '1'); q.classList.toggle('wrong', b.dataset.g === '0');
          const all = $$('.qi', box);
          if (all.every(x => x.classList.contains('right') || x.classList.contains('wrong'))) {
            const okAll = all.every(x => x.classList.contains('right'));
            const h = LS.get(key + ':hist', []); h.push(okAll ? 1 : 0); LS.set(key + ':hist', h.slice(-20));
            const pct = Math.round(100 * h.slice(-20).reduce((a, b) => a + b, 0) / Math.min(h.length, 20));
            LS.set(key + ':best', pct); best();
            if (!$('.verdict', box)) box.insertAdjacentHTML('beforeend', `<div class="score verdict">${okAll ? 'Sikeres beugró: mind az 5 pontos.' : 'Sikertelen: a beugróban minden válasznak pontosnak kell lennie.'}</div>`);
          }
        }
      });
      start(); best();
    }
  };
}

function htmlComp(s, sec) { return { html: `<div class="html">${sec.html}</div>`, init() {} }; }
function toolComp(s, sec) {
  return { html: `<div class="tool" data-tool="${sec.tool}"></div>`, init(el) { const f = TOOLS[sec.tool]; const t = $('.tool', el); if (f) { try { f(t, sec); } catch (e) { t.textContent = 'Hiba az eszköz betöltésekor: ' + e.message; } } } };
}
const COMP = { cards: cardsComp, quiz: quizComp, topics: topicsComp, sim: simComp, html: htmlComp, tool: toolComp };

// ---------- views ----------
function nav(active) {
  $('#subnav').innerHTML = SUBJ.map(s => `<a href="#${s.id}" class="${s.id === active ? 'on' : ''}" style="--c:var(--${s.color})"><span class="dot"></span>${s.short}</a>`).join('');
}

function home() {
  nav('');
  const app = $('#app');
  app.innerHTML = `<div class="wrap hhero"><h1>Hat vonal a vizsgaidőszakon át</h1>
    <p>Minden tárgy egy metróvonal, az állomások a gyakorló szakaszok. Egy állomás annyira telik meg, amennyit már tudsz belőle: a kártyáknál a „Tudom” jelölésekből, a kvízeknél a legjobb körödből, a tételeknél az állapotjelölésekből.</p></div>
    <div class="wrap metro">${SUBJ.map(s => {
      const secs = s.sections.filter(x => secProgress(s, x) !== null);
      return `<div class="mline" style="--c:var(--${s.color})"><a class="mname" href="#${s.id}"><b>${s.name}</b><span>${s.exams.map(e => e.kind).join(' · ')}</span></a>
      <div class="track">${secs.map(x => { const p = secProgress(s, x); return `<a class="st ${p >= .999 ? 'done' : p > 0 ? 'half' : ''}" style="--p:${Math.round(p * 100)}%" href="#${s.id}-${x.id}" title="${x.title}: ${Math.round(p * 100)}%"><i></i><span>${x.title}</span></a>`; }).join('')}</div></div>`;
    }).join('')}</div>
    <div class="wrap"><h2>Mi vár rád</h2><div class="exlist">${SUBJ.flatMap(s => s.exams.map(e => `<a class="ex" href="#${s.id}" style="--c:var(--${s.color});text-decoration:none"><span class="tag">${e.kind}</span><b>${s.name}</b><p>${e.short}</p></a>`)).join('')}</div></div>`;
}

function subject(s, secId) {
  nav(s.id);
  const app = $('#app');
  const comps = s.sections.map(sec => [sec, COMP[sec.type](s, sec)]);
  app.innerHTML = `<section class="hero ${DARK_TEXT[s.color] ? 'dk' : ''}" style="--c:var(--${s.color})"><div class="wrap">
      <p class="k">${s.exams.map(e => e.kind).join(' · ')}</p><h1>${s.name}</h1>
      <div class="facts">${s.exams.map(e => `<div class="fact"><b>${e.kind}: ${e.title}</b><ul>${e.facts.map(f => `<li>${f}</li>`).join('')}</ul></div>`).join('')}</div></div></section>
    <nav class="secnav scroll" style="--c:var(--${s.color})"><div class="wrap" style="display:flex;gap:6px">${s.sections.map(x => `<a href="#${s.id}-${x.id}">${x.title}</a>`).join('')}</div></nav>
    ${comps.map(([sec, c]) => { const p = secProgress(s, sec); const pt = p === null ? '' : sec.type === 'quiz' ? (LS.get(s.id + ':' + sec.id + ':best', null) == null ? '' : 'legjobb ' + Math.round(p * 100) + '%') : sec.type === 'sim' ? '' : Math.round(p * 100) + (sec.type === 'cards' ? '% tudom' : '% kész');
      return `<section class="sec" id="${s.id}-${sec.id}" style="--c:var(--${s.color})"><div class="wrap"><h2>${sec.title}<span class="prog" id="p-${sec.id}">${pt}</span></h2>${sec.lead ? `<p class="lead">${sec.lead}</p>` : ''}<div class="mount"></div></div></section>`; }).join('')}`;
  const mounts = $$('.mount', app);
  comps.forEach(([sec, c], i) => { mounts[i].innerHTML = c.html; c.init(mounts[i]); });
  if (secId) { const t = document.getElementById(s.id + '-' + secId); if (t) t.scrollIntoView(); } else window.scrollTo(0, 0);
}

let curS = null;
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  const [sid, ...rest] = h.split('-');
  const s = SUBJ.find(x => x.id === sid);
  const secId = rest.join('-');
  if (s && s === curS && secId) { const t = document.getElementById(s.id + '-' + secId); if (t) { t.scrollIntoView(); return; } }
  curS = s || null;
  if (s) subject(s, secId); else home();
}
addEventListener('hashchange', route);
route();
}
