{
const T = window.TOOLS = {};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, r) => r.querySelector(s);
const num = s => parseFloat(String(s).trim().replace(',', '.'));
const fmt = x => { if (!isFinite(x)) return String(x); if (Math.abs(x) < 1e-12) return '0'; const r = Math.round(x); if (Math.abs(x - r) < 1e-10) return String(r); return String(+x.toPrecision(7)); };
const vec = s => String(s).trim().split(/[\s;]+/).filter(Boolean).map(num);
const mat = s => String(s).trim().split(/\n|;/).map(r => r.trim()).filter(Boolean).map(r => r.split(/\s+/).map(num));
const mtab = (M, hl) => `<table class="m">${M.map((r, i) => `<tr>${r.map((v, j) => `<td${hl && hl(i, j) ? ' style="color:var(--c);font-weight:700"' : ''}>${fmt(v)}</td>`).join('')}</tr>`).join('')}</table>`;
const clone = M => M.map(r => r.slice());
function field(label, html) { return `<label class="f">${label}${html}</label>`; }

// ---------- generic tree drawer ----------
// node: {label, keys, ch:[], color:'R'|'B', sub, ghost, dim, hl}
function drawTree(svg, root) {
  if (!root) { svg.innerHTML = `<text x="20" y="40" fill="currentColor">Üres fa</text>`; svg.setAttribute('viewBox', '0 0 300 70'); svg.style.maxWidth = '300px'; return; }
  const LH = 68, GAP = 12; let cur = 20, maxD = 0;
  const w = n => n.keys ? Math.max(34, n.keys.length * 28 + 10) : 40;
  (function lay(n, d) {
    n.d = d; maxD = Math.max(maxD, d);
    if (!n.ch || !n.ch.length) { n.x = cur + w(n) / 2; cur += w(n) + GAP; return; }
    n.ch.forEach(c => lay(c, d + 1));
    n.x = (n.ch[0].x + n.ch[n.ch.length - 1].x) / 2;
  })(root, 0);
  const W = Math.max(cur + 8, 120), H = (maxD + 1) * LH + 20;
  let e = '', v = '';
  (function dr(n) {
    const y = 30 + n.d * LH;
    (n.ch || []).forEach(c => { if (!c.ghost) e += `<line x1="${n.x}" y1="${y}" x2="${c.x}" y2="${30 + c.d * LH}" stroke="currentColor" stroke-opacity="${c.dim ? .25 : .55}" stroke-width="2" ${c.dim ? 'stroke-dasharray="4 4"' : ''}/>`; dr(c); });
    if (n.ghost) return;
    const op = n.dim ? ' opacity=".35"' : '';
    if (n.keys) {
      const ww = w(n), x0 = n.x - ww / 2;
      v += `<g${op}><rect x="${x0}" y="${y - 15}" width="${ww}" height="30" rx="6" fill="var(--card)" stroke="currentColor" stroke-width="2"/>` +
        n.keys.map((k, i) => `<text x="${x0 + 5 + 28 * i + 14}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="600" fill="currentColor">${esc(k)}</text>` + (i ? `<line x1="${x0 + 5 + 28 * i}" y1="${y - 15}" x2="${x0 + 5 + 28 * i}" y2="${y + 15}" stroke="currentColor" stroke-opacity=".3"/>` : '')).join('') + '</g>';
    } else {
      const fill = n.color === 'R' ? '#e6261f' : n.color === 'B' ? '#1a1d22' : 'var(--card)';
      const tc = n.color ? '#fff' : 'currentColor';
      v += `<g${op}><circle cx="${n.x}" cy="${y}" r="17" fill="${fill}" stroke="${n.hl ? 'var(--c)' : n.color === 'B' ? '#888' : 'currentColor'}" stroke-width="${n.hl ? 4 : 2}"/>` +
        `<text x="${n.x}" y="${y + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="${tc}">${esc(n.label)}</text>` +
        (n.sub != null ? `<text x="${n.x}" y="${y + 31}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".7">${esc(n.sub)}</text>` : '') + '</g>';
    }
  })(root);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.style.maxWidth = W + 'px';
  svg.innerHTML = e + v;
}

// ---------- number representation ----------
T.conv = el => {
  el.innerHTML = `
  <div class="row">${field('Egész szám', '<input id="cv-i" value="-5" inputmode="numeric">')}${field('Bitek', '<select id="cv-n"><option>8</option><option>16</option><option>32</option></select>')}</div>
  <div class="out" id="cv-io"></div>
  <div class="row">${field('Bitminta (értelmezés minden formátumban)', '<input id="cv-b" value="10000001" class="mono">')}</div>
  <div class="out" id="cv-bo"></div>
  <div class="row">${field('Valós szám → IEEE 754 egyszeres', '<input id="cv-f" value="-6.625">')}${field('vagy hex bitminta', '<input id="cv-h" placeholder="pl. C0D40000" class="mono">')}</div>
  <div class="out" id="cv-fo"></div>
  <div class="row">${field('Tört átváltása kettes számrendszerbe', '<input id="cv-t" value="0.1">')}${field('Jegyek', '<input id="cv-tn" value="12" style="width:80px">')}</div>
  <div class="out" id="cv-to"></div>`;
  const B = BigInt;
  const pad = (s, n) => s.padStart(n, '0');
  function ints() {
    const n = +$('#cv-n', el).value, x = parseInt($('#cv-i', el).value, 10), o = $('#cv-io', el);
    if (isNaN(x)) { o.textContent = 'Adj meg egy egész számot.'; return; }
    const N = B(n), X = B(x), full = (1n << N), half = 1n << (N - 1n);
    const bin = v => pad(v.toString(2), n);
    const rows = [];
    rows.push(['Előjel nélküli', x >= 0 && X < full ? bin(X) : 'nem ábrázolható']);
    rows.push(['Előjeles magnitúdó', (X < 0 ? -X : X) < half ? (X < 0 ? '1' : '0') + pad((X < 0 ? -X : X).toString(2), n - 1) : 'nem ábrázolható']);
    rows.push(['Egyes komplemens', (X < 0 ? -X : X) < half ? bin(X < 0 ? full - 1n + X : X) : 'nem ábrázolható']);
    rows.push(['Kettes komplemens', X >= -half && X < half ? bin(X < 0 ? full + X : X) : 'nem ábrázolható']);
    rows.push([`Többletes (${half} eltolás)`, X >= -half && X < half ? bin(X + half) : 'nem ábrázolható']);
    const extra = x >= 0 ? `<p class="note">Oktális: ${x.toString(8)} · Hexadecimális: ${x.toString(16).toUpperCase()}</p>` : `<p class="note">Kettes komplemens: |x| = ${pad((-X).toString(2), n)}, invertálva ${[...pad((-X).toString(2), n)].map(c => c === '0' ? 1 : 0).join('')}, majd +1.</p>`;
    o.innerHTML = `<table class="m kv">${rows.map(r => `<tr><th>${r[0]}</th><td class="mono">${r[1]}</td></tr>`).join('')}</table>${extra}`;
  }
  function bits() {
    const s = $('#cv-b', el).value.replace(/\s/g, ''), o = $('#cv-bo', el);
    if (!/^[01]+$/.test(s)) { o.textContent = 'Csak 0 és 1 lehet.'; return; }
    const n = s.length, V = BigInt('0b' + s), half = 1n << B(n - 1), full = 1n << B(n), neg = s[0] === '1';
    const ones = [...s].filter(c => c === '1').length;
    const rows = [
      ['Előjel nélküli', V],
      ['Előjeles magnitúdó', (neg ? '−' : '') + (V & (half - 1n))],
      ['Egyes komplemens', neg ? '−' + (full - 1n - V) : V],
      ['Kettes komplemens', neg ? V - full : V],
      [`Többletes (${half})`, V - half],
      ['Hexadecimális', V.toString(16).toUpperCase()],
      ['Egyesek száma', `${ones}, páros paritásbit: ${ones % 2}, páratlan paritásbit: ${1 - ones % 2}`]
    ];
    let endian = '';
    if (n % 8 === 0 && n > 8) {
      const by = s.match(/.{8}/g).map(b => parseInt(b, 2).toString(16).toUpperCase().padStart(2, '0'));
      endian = `<p class="note">Bájtok a memóriában a legkisebb címtől. Nagy-endián: ${by.join(' ')} · Kis-endián: ${by.slice().reverse().join(' ')}</p>`;
    }
    o.innerHTML = `<table class="m kv">${rows.map(r => `<tr><th>${r[0]}</th><td class="mono">${String(r[1]).replace('-', '−')}</td></tr>`).join('')}</table>${endian}`;
  }
  function ieee(fromHex) {
    const o = $('#cv-fo', el), dv = new DataView(new ArrayBuffer(4));
    if (fromHex) {
      const h = $('#cv-h', el).value.replace(/^0x/i, '').trim();
      if (!/^[0-9a-f]{1,8}$/i.test(h)) { o.textContent = 'Legfeljebb 8 hexa jegy kell.'; return; }
      dv.setUint32(0, parseInt(h, 16));
    } else {
      const x = num($('#cv-f', el).value);
      if (isNaN(x)) { o.textContent = 'Adj meg egy számot.'; return; }
      dv.setFloat32(0, x);
    }
    const u = dv.getUint32(0), b = pad(u.toString(2), 32), s = b[0], e = b.slice(1, 9), f = b.slice(9), E = parseInt(e, 2), val = dv.getFloat32(0);
    let kind = 'normalizált', formula = '';
    if (E === 0) kind = /1/.test(f) ? 'denormalizált' : 'nulla';
    else if (E === 255) kind = /1/.test(f) ? 'NaN' : 'végtelen';
    if (kind === 'normalizált') formula = `(−1)<sup>${s}</sup> · 1.${f.replace(/0+$/, '') || '0'}<sub>2</sub> · 2<sup>${E}−127 = ${E - 127}</sup>`;
    const x = fromHex ? null : num($('#cv-f', el).value);
    o.innerHTML = `<p class="mono" style="font-size:17px"><span style="color:var(--red)">${s}</span> <span style="color:var(--blue)">${e}</span> <span>${f}</span></p>
      <table class="m kv"><tr><th>Előjel</th><td>${s} (${s === '1' ? 'negatív' : 'pozitív'})</td></tr><tr><th>Kitevő</th><td class="mono">${e} = ${E}, valódi kitevő ${E - 127}</td></tr>
      <tr><th>Típus</th><td>${kind}</td></tr><tr><th>Hex</th><td class="mono">${pad(u.toString(16).toUpperCase(), 8)}</td></tr>
      <tr><th>Tárolt érték</th><td>${val}${x != null && val !== x ? ` (eltérés: ${(val - x).toExponential(3)})` : ''}</td></tr>${formula ? `<tr><th>Képlet</th><td>${formula}</td></tr>` : ''}</table>`;
  }
  function frac() {
    let x = num($('#cv-t', el).value), n = Math.min(40, Math.max(1, parseInt($('#cv-tn', el).value) || 12)), o = $('#cv-to', el);
    if (isNaN(x) || x < 0 || x >= 1) { o.textContent = 'Egy 0 és 1 közötti törtet adj meg (pl. 0.375).'; return; }
    const rows = []; let d = ''; const seen = new Map();
    for (let i = 0; i < n && x > 0; i++) {
      const key = x.toFixed(12); if (seen.has(key)) { rows.push([`ismétlődés a ${seen.get(key) + 1}. lépéstől`, '', '']); break; } seen.set(key, i);
      const y = x * 2, b = y >= 1 ? 1 : 0; rows.push([fmt(x) + ' · 2', fmt(y), b]); d += b; x = y - b;
    }
    o.innerHTML = `<table class="m"><tr><th>Lépés</th><th>Eredmény</th><th>Jegy</th></tr>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table><p class="mono">0,${d}${x > 0 ? '…' : ''}<sub>2</sub></p>`;
  }
  el.addEventListener('input', e => { const id = e.target.id; if (id === 'cv-i' || id === 'cv-n') ints(); if (id === 'cv-b') bits(); if (id === 'cv-f') ieee(false); if (id === 'cv-h') ieee(true); if (id === 'cv-t' || id === 'cv-tn') frac(); });
  el.addEventListener('change', e => { if (e.target.id === 'cv-n') ints(); });
  ints(); bits(); ieee(false); frac();
};

// ---------- LU ----------
T.lu = el => {
  el.innerHTML = `<div class="row">${field('A mátrix (sorok új sorban vagy ;-vel)', '<textarea id="lu-a" class="mono" rows="4">2 1 1\n4 -6 0\n-2 7 2</textarea>')}</div>
  <div class="row">${field('b vektor (opcionális)', '<input id="lu-b" value="5 -2 9" class="mono">')}<label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" id="lu-p" style="min-height:auto"> Részleges főelemkiválasztás</label><button class="pri" id="lu-go">Számol</button></div><div class="out" id="lu-o"></div>`;
  function run() {
    const o = $('#lu-o', el);
    try {
      const A = mat($('#lu-a', el).value), n = A.length, piv = $('#lu-p', el).checked;
      if (!n || A.some(r => r.length !== n || r.some(isNaN))) throw new Error('Négyzetes, számokból álló mátrix kell.');
      const U = clone(A), L = A.map((_, i) => A.map((_, j) => i === j ? 1 : 0)), P = A.map((_, i) => A.map((_, j) => i === j ? 1 : 0));
      let html = '', sign = 1;
      for (let k = 0; k < n - 1; k++) {
        let msg = [];
        if (piv) {
          let p = k; for (let i = k + 1; i < n; i++) if (Math.abs(U[i][k]) > Math.abs(U[p][k])) p = i;
          if (p !== k) { [U[k], U[p]] = [U[p], U[k]]; [P[k], P[p]] = [P[p], P[k]]; for (let j = 0; j < k; j++) [L[k][j], L[p][j]] = [L[p][j], L[k][j]]; sign = -sign; msg.push(`sorcsere: ${k + 1} ↔ ${p + 1} (főelem ${fmt(U[k][k])})`); }
        }
        if (Math.abs(U[k][k]) < 1e-14) throw new Error(`A(z) ${k + 1}. lépésben a főelem 0. Kapcsold be a főelemkiválasztást.`);
        for (let i = k + 1; i < n; i++) {
          const l = U[i][k] / U[k][k]; L[i][k] = l; msg.push(`l<sub>${i + 1}${k + 1}</sub> = ${fmt(U[i][k])} / ${fmt(U[k][k])} = ${fmt(l)}`);
          for (let j = k; j < n; j++) U[i][j] -= l * U[k][j]; U[i][k] = 0;
        }
        html += `<h3 style="margin:10px 0 6px">${k + 1}. lépés</h3><p>${msg.join(' · ')}</p>${mtab(U, (i, j) => j === k && i >= k)}`;
      }
      const det = sign * U.reduce((a, r, i) => a * r[i], 1);
      html += `<div style="display:flex;flex-wrap:wrap;gap:24px;margin-top:14px"><div><b>L</b>${mtab(L)}</div><div><b>U</b>${mtab(U)}</div>${piv ? `<div><b>P</b>${mtab(P)}</div>` : ''}</div><p>det A = ${sign < 0 ? '−' : ''}Π u<sub>ii</sub> = <b>${fmt(det)}</b></p>`;
      const b = vec($('#lu-b', el).value);
      if (b.length === n && !b.some(isNaN)) {
        const pb = P.map(r => r.reduce((a, v, j) => a + v * b[j], 0)), y = [], x = [];
        for (let i = 0; i < n; i++) y[i] = pb[i] - L[i].slice(0, i).reduce((a, v, j) => a + v * y[j], 0);
        for (let i = n - 1; i >= 0; i--) { if (Math.abs(U[i][i]) < 1e-14) throw new Error('U szinguláris, nincs egyértelmű megoldás.'); x[i] = (y[i] - U[i].slice(i + 1).reduce((a, v, j) => a + v * x[i + 1 + j], 0)) / U[i][i]; }
        html += `<p>Ly = ${piv ? 'Pb' : 'b'} → y = (${y.map(fmt).join('; ')})<br>Ux = y → <b>x = (${x.map(fmt).join('; ')})</b></p>`;
      }
      o.innerHTML = html;
    } catch (e) { o.textContent = e.message; }
  }
  $('#lu-go', el).onclick = run; $('#lu-p', el).onchange = run; run();
};

// ---------- Horner / Ruffini ----------
T.horner = el => {
  el.innerHTML = `<div class="row">${field('Együtthatók (csökkenő fokszám)', '<input id="ho-a" value="1 0 -2 1" class="mono">')}${field('x<sub>0</sub>', '<input id="ho-x" value="2" style="width:100px">')}<button class="pri" id="ho-go">Számol</button></div><div class="out" id="ho-o"></div>`;
  const poly = c => { const n = c.length - 1; const t = c.map((a, i) => { if (Math.abs(a) < 1e-12) return ''; const p = n - i; const s = a < 0 ? ' − ' : ' + '; const v = Math.abs(a); const cs = v === 1 && p ? '' : fmt(v); return s + cs + (p ? (p === 1 ? 'x' : `x<sup>${p}</sup>`) : ''); }).join('').replace(/^ \+ /, '').replace(/^ − /, '−'); return t || '0'; };
  function run() {
    const o = $('#ho-o', el), a = vec($('#ho-a', el).value), x0 = num($('#ho-x', el).value);
    if (!a.length || a.some(isNaN) || isNaN(x0)) { o.textContent = 'Számokat adj meg.'; return; }
    let cur = a.slice(), rows = [], coef = [];
    while (cur.length) {
      const b = [cur[0]]; for (let i = 1; i < cur.length; i++) b.push(cur[i] + x0 * b[i - 1]);
      rows.push({ src: cur, b }); coef.push(b[b.length - 1]); cur = b.slice(0, -1);
    }
    const n = a.length - 1, fact = k => k <= 1 ? 1 : k * fact(k - 1);
    o.innerHTML = `<p>p(x) = ${poly(a)}, x<sub>0</sub> = ${fmt(x0)}</p>
      <table class="m"><tr><th>Sor</th>${a.map((_, i) => `<th>x<sup>${n - i}</sup></th>`).join('')}</tr>
      ${rows.map((r, k) => `<tr><th>${k + 1}.</th>${r.b.map((v, i) => `<td${i === r.b.length - 1 ? ' style="color:var(--c);font-weight:800"' : ''}>${fmt(v)}</td>`).join('')}${'<td></td>'.repeat(a.length - r.b.length)}</tr>`).join('')}</table>
      <p>Minden sor az előző sor (az utolsó elem nélkül) Horner-sémája, ahol b<sub>k</sub> = a<sub>k</sub> + x<sub>0</sub>·b<sub>k+1</sub>. A kiemelt értékek a Taylor-együtthatók: c<sub>k</sub> = p<sup>(k)</sup>(x<sub>0</sub>)/k!.</p>
      <table class="m kv"><tr><th>p(x<sub>0</sub>)</th><td><b>${fmt(coef[0])}</b></td></tr>
      ${coef.slice(1).map((c, k) => `<tr><th>p<sup>(${k + 1})</sup>(x<sub>0</sub>)</th><td>${fmt(c * fact(k + 1))} (= ${fmt(c)} · ${k + 1}!)</td></tr>`).join('')}
      <tr><th>Hányados q(x)</th><td>${poly(rows[0].b.slice(0, -1))}, tehát p(x) = (x − ${fmt(x0)})·q(x) + ${fmt(coef[0])}</td></tr>
      <tr><th>Eltolt alak</th><td>${coef.map((c, k) => `${fmt(c)}·(x − ${fmt(x0)})<sup>${k}</sup>`).reverse().join(' + ')}</td></tr></table>`;
  }
  $('#ho-go', el).onclick = run; el.addEventListener('keydown', e => { if (e.key === 'Enter') run(); }); run();
};

// ---------- power method ----------
T.power = el => {
  el.innerHTML = `<div class="row">${field('A mátrix', '<textarea id="pw-a" class="mono" rows="3">4 1\n2 3</textarea>')}</div>
  <div class="row">${field('Kezdővektor', '<input id="pw-x" value="1 0" class="mono">')}${field('Lépések', '<input id="pw-k" value="10" style="width:90px">')}<button class="pri" id="pw-go">Számol</button></div><div class="out" id="pw-o"></div>`;
  function run() {
    const o = $('#pw-o', el);
    const A = mat($('#pw-a', el).value), n = A.length; let x = vec($('#pw-x', el).value); const K = Math.min(200, parseInt($('#pw-k', el).value) || 10);
    if (!n || A.some(r => r.length !== n || r.some(isNaN)) || x.length !== n) { o.textContent = 'Négyzetes mátrix és vele egyező méretű kezdővektor kell.'; return; }
    const mv = (M, v) => M.map(r => r.reduce((a, c, j) => a + c * v[j], 0));
    const rows = [];
    for (let k = 1; k <= K; k++) {
      const y = mv(A, x); let m = 0; y.forEach(v => { if (Math.abs(v) > Math.abs(m)) m = v; });
      if (m === 0) { rows.push([k, 'Ax = 0', '', '']); break; }
      const ray = x.reduce((a, v, i) => a + v * y[i], 0) / x.reduce((a, v) => a + v * v, 0);
      x = y.map(v => v / m); rows.push([k, '(' + x.map(fmt).join('; ') + ')', fmt(m), fmt(ray)]);
    }
    const ger = A.map((r, i) => [r[i], r.reduce((a, v, j) => a + (j === i ? 0 : Math.abs(v)), 0)]);
    const n1 = Math.max(...A[0].map((_, j) => A.reduce((a, r) => a + Math.abs(r[j]), 0))), ni = Math.max(...A.map(r => r.reduce((a, v) => a + Math.abs(v), 0)));
    o.innerHTML = `<table class="m"><tr><th>k</th><th>x<sub>k</sub> (∞-normára skálázva)</th><th>λ-becslés (skálázó elem)</th><th>Rayleigh-hányados</th></tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>
    <p><b>Gerschgorin-körök (soronként):</b> ${ger.map(([c, r], i) => `K<sub>${i + 1}</sub>: |z − ${fmt(c)}| ≤ ${fmt(r)}`).join(' · ')}<br>
    <b>Normakorlát:</b> |λ| ≤ ||A||<sub>1</sub> = ${fmt(n1)}, |λ| ≤ ||A||<sub>∞</sub> = ${fmt(ni)}${n === 2 ? `<br><b>2×2 ellenőrzés:</b> trace = ${fmt(A[0][0] + A[1][1])}, det = ${fmt(A[0][0] * A[1][1] - A[0][1] * A[1][0])}` : ''}</p>`;
  }
  $('#pw-go', el).onclick = run; run();
};

// ---------- interpolation ----------
T.interp = el => {
  el.innerHTML = `<div class="row">${field('Pontok (x y soronként)', '<textarea id="ip-p" class="mono" rows="4">0 1\n1 3\n2 2\n3 5</textarea>')}${field('Kiértékelés helye x*', '<input id="ip-x" value="1.5" style="width:110px">')}<button class="pri" id="ip-go">Számol</button></div><div class="out" id="ip-o"></div><svg class="tree" id="ip-s" style="height:260px"></svg>`;
  const pmul = (a, b) => { const r = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => r[i + j] += x * y)); return r; }; // ascending
  const pstr = c => { const t = c.map((a, p) => [a, p]).reverse().filter(([a]) => Math.abs(a) > 1e-12).map(([a, p], i) => { const s = a < 0 ? ' − ' : (i ? ' + ' : ''); const v = Math.abs(a); return s + (v === 1 && p ? '' : fmt(v)) + (p ? (p === 1 ? 'x' : `x<sup>${p}</sup>`) : ''); }).join(''); return t || '0'; };
  function run() {
    const o = $('#ip-o', el), pts = mat($('#ip-p', el).value), xs = num($('#ip-x', el).value);
    if (pts.length < 2 || pts.some(p => p.length < 2 || isNaN(p[0]) || isNaN(p[1]))) { o.textContent = 'Legalább két „x y” pár kell.'; return; }
    const X = pts.map(p => p[0]), Y = pts.map(p => p[1]), n = X.length;
    if (new Set(X).size !== n) { o.textContent = 'Az x értékek legyenek különbözők.'; return; }
    let coef = [0]; const Lv = [];
    for (let i = 0; i < n; i++) {
      let li = [1], den = 1, v = 1;
      for (let j = 0; j < n; j++) if (j !== i) { li = pmul(li, [-X[j], 1]); den *= X[i] - X[j]; v *= (xs - X[j]) / (X[i] - X[j]); }
      Lv.push(v); li = li.map(c => c * Y[i] / den);
      coef = coef.length >= li.length ? coef.map((c, k) => c + (li[k] || 0)) : li.map((c, k) => c + (coef[k] || 0));
    }
    const pval = x => coef.reduce((a, c, k) => a + c * x ** k, 0);
    const sx = X.reduce((a, b) => a + b, 0), sy = Y.reduce((a, b) => a + b, 0), sxx = X.reduce((a, b) => a + b * b, 0), sxy = X.reduce((a, b, i) => a + b * Y[i], 0);
    const den = n * sxx - sx * sx, a = (n * sxy - sx * sy) / den, b = (sy - a * sx) / n;
    const sse = X.reduce((s, x, i) => s + (Y[i] - (a * x + b)) ** 2, 0);
    o.innerHTML = `<p><b>Lagrange-polinom:</b> p(x) = ${pstr(coef)}</p>
      <p>L<sub>i</sub>(x*) értékek: ${Lv.map((v, i) => `L<sub>${i}</sub> = ${fmt(v)}`).join(', ')}<br>p(${fmt(xs)}) = Σ y<sub>i</sub>L<sub>i</sub>(x*) = <b>${fmt(pval(xs))}</b></p>
      <p><b>Legkisebb négyzetes egyenes:</b> y = ${fmt(a)}·x ${b < 0 ? '−' : '+'} ${fmt(Math.abs(b))}, a hibanégyzet-összeg ${fmt(sse)}<br>
      <span class="note">Normálegyenletek: ${fmt(sxx)}a + ${fmt(sx)}b = ${fmt(sxy)}, ${fmt(sx)}a + ${n}b = ${fmt(sy)}</span></p>`;
    const svg = $('#ip-s', el), W = 600, H = 260, mnx = Math.min(...X), mxx = Math.max(...X), padx = (mxx - mnx) * .1 || 1;
    const x0 = mnx - padx, x1 = mxx + padx, samp = []; for (let i = 0; i <= 120; i++) { const x = x0 + (x1 - x0) * i / 120; samp.push([x, pval(x)]); }
    const ys = samp.map(s => s[1]).concat(Y, [a * x0 + b, a * x1 + b]), y0 = Math.min(...ys), y1 = Math.max(...ys), pady = (y1 - y0) * .1 || 1;
    const sxp = x => 30 + (x - x0) / (x1 - x0) * (W - 50), syp = y => H - 20 - (y - (y0 - pady)) / ((y1 + pady) - (y0 - pady)) * (H - 40);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.maxWidth = W + 'px';
    svg.innerHTML = `<path d="${samp.map((s, i) => (i ? 'L' : 'M') + sxp(s[0]).toFixed(1) + ' ' + syp(s[1]).toFixed(1)).join('')}" fill="none" stroke="var(--blue)" stroke-width="2.5"/>
      <line x1="${sxp(x0)}" y1="${syp(a * x0 + b)}" x2="${sxp(x1)}" y2="${syp(a * x1 + b)}" stroke="var(--amber)" stroke-width="2.5" stroke-dasharray="6 4"/>
      ${X.map((x, i) => `<circle cx="${sxp(x)}" cy="${syp(Y[i])}" r="5" fill="currentColor"/>`).join('')}
      <text x="${W - 20}" y="20" text-anchor="end" font-size="13" fill="var(--blue)">Lagrange</text><text x="${W - 20}" y="38" text-anchor="end" font-size="13" fill="var(--amber)">LKN egyenes</text>`;
  }
  $('#ip-go', el).onclick = run; run();
};

// ---------- regex ----------
T.regex = el => {
  el.innerHTML = `<div class="row">${field('Reguláris kifejezés', '<input id="rx-r" value="(c+ab)*(aa)*b(c+ε)" class="mono" style="min-width:260px">')}</div>
  <div class="row">${field('Szavak (soronként, az üres szó: ε)', '<textarea id="rx-w" class="mono" rows="5">abb\nabcaaab\ncabcbc\nacbbac\ncaabc</textarea>')}</div><div class="out" id="rx-o"></div>`;
  function run() {
    const o = $('#rx-o', el), r = $('#rx-r', el).value.replace(/\s/g, '');
    if (!/^[A-Za-z0-9+*()εØ∅]*$/.test(r)) { o.textContent = 'Csak betűk, számjegyek, +, *, zárójelek és ε használható.'; return; }
    let re;
    try { re = new RegExp('^(?:' + r.replace(/[Ø∅]/g, '(?!)').replace(/\+/g, '|').replace(/ε/g, '') + ')$'); } catch (e) { o.textContent = 'Hibás kifejezés (zárójelek?).'; return; }
    const ws = $('#rx-w', el).value.split('\n').map(w => w.trim()).filter((w, i, a) => w || i < a.length - 1);
    o.innerHTML = `<table class="m kv">${ws.map(w => { const word = w === 'ε' ? '' : w; const ok = re.test(word); return `<tr><td class="mono">${esc(w || 'ε')}</td><td><span class="pill ${ok ? 'ok' : 'bad'}">${ok ? 'eleme' : 'nem eleme'}</span></td></tr>`; }).join('')}</table>`;
  }
  el.addEventListener('input', run); run();
};

// ---------- CYK ----------
T.cyk = el => {
  el.innerHTML = `<div class="row">${field('Nyelvtan Chomsky-normálformában', '<textarea id="cy-g" class="mono" rows="5">S -> AB | BC\nA -> BA | a\nB -> CC | b\nC -> AB | a</textarea>')}</div>
  <div class="row">${field('Szó', '<input id="cy-w" value="baaba" class="mono">')}<button class="pri" id="cy-go">Számol</button></div><div class="out" id="cy-o"></div>`;
  function run() {
    const o = $('#cy-o', el);
    const rules = [], term = [];
    let start = null, err = '';
    $('#cy-g', el).value.split('\n').forEach(line => {
      if (!line.trim()) return;
      const m = line.split(/->|→/); if (m.length !== 2) { err = 'Minden sor „A -> …” alakú legyen.'; return; }
      const A = m[0].trim(); if (!start) start = A;
      m[1].split('|').map(s => s.trim()).forEach(alt => {
        const t = alt.match(/[A-Z][0-9']*|[a-z0-9]/g) || [];
        if (t.length === 1 && /^[a-z0-9]$/.test(t[0])) term.push([A, t[0]]);
        else if (t.length === 2 && t.every(x => /^[A-Z]/.test(x))) rules.push([A, t[0], t[1]]);
        else err = `Nem CNF-szabály: ${A} → ${alt}`;
      });
    });
    if (err) { o.textContent = err; return; }
    const w = $('#cy-w', el).value.trim(), n = w.length;
    if (!n) { o.textContent = 'Adj meg egy szót.'; return; }
    const Tb = []; // Tb[len][i] = Set
    Tb[1] = [...w].map(c => new Set(term.filter(r => r[1] === c).map(r => r[0])));
    for (let len = 2; len <= n; len++) {
      Tb[len] = [];
      for (let i = 0; i + len <= n; i++) {
        const s = new Set();
        for (let k = 1; k < len; k++) rules.forEach(([A, B, C]) => { if (Tb[k][i].has(B) && Tb[len - k][i + k].has(C)) s.add(A); });
        Tb[len][i] = s;
      }
    }
    const ok = Tb[n][0].has(start);
    let html = '<table class="m">';
    for (let len = n; len >= 1; len--) html += `<tr><th>${len}</th>${Tb[len].map(s => `<td style="text-align:center">${s.size ? esc([...s].join(',')) : '∅'}</td>`).join('')}${'<td></td>'.repeat(len - 1)}</tr>`;
    html += `<tr><th></th>${[...w].map(c => `<th style="text-align:center">${esc(c)}</th>`).join('')}</tr></table>`;
    o.innerHTML = html + `<p>A legfelső cella ${ok ? 'tartalmazza' : 'nem tartalmazza'} a kezdőszimbólumot (${esc(start)}), tehát a szó <span class="pill ${ok ? 'ok' : 'bad'}">${ok ? 'levezethető' : 'nem vezethető le'}</span>.</p><p class="note">Az i. sor a szó i hosszú részszavaihoz tartozó nemterminálisokat mutatja, balról jobbra a kezdőpozíció szerint.</p>`;
  }
  $('#cy-go', el).onclick = run; run();
};

// ---------- minimax / alpha-beta ----------
T.alphabeta = el => {
  el.innerHTML = `<div class="row">${field('Játékfa zárójelezve, a levelek értékekkel', '<input id="ab-t" value="((3,12,8),(2,4,6),(14,5,2))" class="mono" style="min-width:320px">')}${field('Gyökér', '<select id="ab-r"><option value="1">MAX</option><option value="0">MIN</option></select>')}<button class="pri" id="ab-go">Számol</button></div><div class="out" id="ab-o"></div><svg class="tree" id="ab-s"></svg>`;
  function parse(s) {
    let i = 0; s = s.replace(/\s/g, '');
    function node() {
      if (s[i] === '(') { i++; const ch = [node()]; while (s[i] === ',') { i++; ch.push(node()); } if (s[i] !== ')') throw new Error('Hiányzó „)”.'); i++; return { ch }; }
      const m = s.slice(i).match(/^-?\d+(\.\d+)?/); if (!m) throw new Error('Szám vagy „(” kell a(z) ' + (i + 1) + '. karakternél.'); i += m[0].length; return { v: +m[0] };
    }
    const r = node(); if (i !== s.length) throw new Error('Felesleges karakterek a végén.'); return r;
  }
  function run() {
    const o = $('#ab-o', el), svg = $('#ab-s', el);
    let root; try { root = parse($('#ab-t', el).value); } catch (e) { o.textContent = e.message; svg.innerHTML = ''; return; }
    const mm = (n, max) => n.ch ? (n.mm = (max ? Math.max : Math.min)(...n.ch.map(c => mm(c, !max)))) : (n.mm = n.v);
    const rootMax = $('#ab-r', el).value === '1'; mm(root, rootMax);
    let seen = 0, leaves = 0; const cuts = [];
    const cnt = n => n.ch ? n.ch.forEach(cnt) : leaves++; cnt(root);
    const prune = n => { n.pruned = true; (n.ch || []).forEach(prune); };
    function ab(n, a, b, max) {
      n.vis = true; if (!n.ch) { seen++; return n.v; }
      let v = max ? -Infinity : Infinity;
      for (let i = 0; i < n.ch.length; i++) {
        const cv = ab(n.ch[i], a, b, !max);
        if (max) { v = Math.max(v, cv); if (v >= b) { n.ch.slice(i + 1).forEach(prune); if (i + 1 < n.ch.length) cuts.push(`MAX-csúcs: érték ${v} ≥ β = ${b}, ${n.ch.length - i - 1} gyerek levágva`); break; } a = Math.max(a, v); }
        else { v = Math.min(v, cv); if (v <= a) { n.ch.slice(i + 1).forEach(prune); if (i + 1 < n.ch.length) cuts.push(`MIN-csúcs: érték ${v} ≤ α = ${a}, ${n.ch.length - i - 1} gyerek levágva`); break; } b = Math.min(b, v); }
      }
      return n.ab = v;
    }
    const val = ab(root, -Infinity, Infinity, rootMax);
    const conv = (n, max) => ({ label: n.ch ? (n.pruned ? '' : n.ab) : n.v, sub: n.ch ? (max ? 'max' : 'min') : null, dim: n.pruned, ch: n.ch ? n.ch.map(c => conv(c, !max)) : [] });
    drawTree(svg, conv(root, rootMax));
    o.innerHTML = `<p>Minimax érték: <b>${root.mm}</b> (az alfa-béta ugyanezt adja: ${val}). Kiértékelt levelek: <b>${seen}</b> / ${leaves}.</p>${cuts.length ? `<ul>${cuts.map(c => `<li>${c}</li>`).join('')}</ul>` : '<p>Nem volt vágás ennél a sorrendnél.</p>'}<p class="note">A halvány részfák levágódtak. A belső csúcsokban az alfa-béta által visszaadott érték áll, ez a levágott ágak miatt csak korlát lehet, a gyökérben viszont pontos.</p>`;
  }
  $('#ab-go', el).onclick = run; $('#ab-r', el).onchange = run; run();
};

// ---------- search trees ----------
function makeBST(avl, log) {
  let root = null;
  const ht = n => n ? n.h : 0, upd = n => { n.h = 1 + Math.max(ht(n.l), ht(n.r)); }, bf = n => ht(n.l) - ht(n.r);
  const rotR = a => { const b = a.l; a.l = b.r; b.r = a; upd(a); upd(b); return b; };
  const rotL = a => { const b = a.r; a.r = b.l; b.l = a; upd(a); upd(b); return b; };
  function bal(n) {
    upd(n); if (!avl) return n;
    const f = bf(n);
    if (f > 1) { if (bf(n.l) >= 0) { log(`LL forgatás: jobbra forgatás ${n.k} körül`); return rotR(n); } log(`LR forgatás: balra ${n.l.k} körül, majd jobbra ${n.k} körül`); n.l = rotL(n.l); return rotR(n); }
    if (f < -1) { if (bf(n.r) <= 0) { log(`RR forgatás: balra forgatás ${n.k} körül`); return rotL(n); } log(`RL forgatás: jobbra ${n.r.k} körül, majd balra ${n.k} körül`); n.r = rotR(n.r); return rotL(n); }
    return n;
  }
  function ins(n, k) { if (!n) return { k, l: null, r: null, h: 1 }; if (k < n.k) n.l = ins(n.l, k); else n.r = ins(n.r, k); return bal(n); }
  function delMax(n) { if (!n.r) return n.l; n.r = delMax(n.r); return bal(n); }
  let found;
  function del(n, k) {
    if (!n) return null;
    if (k < n.k) n.l = del(n.l, k); else if (k > n.k) n.r = del(n.r, k);
    else {
      found = true;
      if (!n.l || !n.r) { log(n.l || n.r ? `${k} egy gyerekes: helyettesítés a gyerekével` : `${k} levél: egyszerű törlés`); return n.l || n.r; }
      let p = n.l; while (p.r) p = p.r;
      log(`${k} két gyerekes: helyettesítés a megelőzőjével (${p.k})`);
      n.k = p.k; n.l = delMax(n.l);
    }
    return bal(n);
  }
  return {
    insert(k) { root = ins(root, k); },
    remove(k) { found = false; root = del(root, k); if (!found) log(`${k} nincs a fában`); },
    draw(hl) { const d = n => n ? { label: n.k, hl: n.k === hl, sub: avl ? 'bf ' + bf(n) : null, ch: (n.l || n.r) ? [d(n.l) || { ghost: true }, d(n.r) || { ghost: true }] : [] } : null; return d(root); }
  };
}

function makeRB(log) {
  const NIL = { c: 'B', nil: true }; NIL.l = NIL.r = NIL.p = NIL;
  let root = NIL;
  function rotL(x) { const y = x.r; x.r = y.l; if (y.l !== NIL) y.l.p = x; y.p = x.p; if (x.p === NIL) root = y; else if (x === x.p.l) x.p.l = y; else x.p.r = y; y.l = x; x.p = y; }
  function rotR(x) { const y = x.l; x.l = y.r; if (y.r !== NIL) y.r.p = x; y.p = x.p; if (x.p === NIL) root = y; else if (x === x.p.r) x.p.r = y; else x.p.l = y; y.r = x; x.p = y; }
  function insert(k) {
    let z = { k, c: 'R', l: NIL, r: NIL, p: NIL }, y = NIL, x = root;
    while (x !== NIL) { y = x; x = k < x.k ? x.l : x.r; }
    z.p = y; if (y === NIL) root = z; else if (k < y.k) y.l = z; else y.r = z;
    while (z.p.c === 'R') {
      const left = z.p === z.p.p.l, u = left ? z.p.p.r : z.p.p.l;
      if (u.c === 'R') { log(`1. eset: a nagybácsi (${u.k}) piros, ezért ${z.p.k} és ${u.k} fekete, ${z.p.p.k} piros lesz, és felfelé folytatjuk`); z.p.c = 'B'; u.c = 'B'; z.p.p.c = 'R'; z = z.p.p; }
      else {
        if (z === (left ? z.p.r : z.p.l)) { z = z.p; log(`3. eset${left ? '' : ' (tükrözve)'}: ${left ? 'balra' : 'jobbra'} forgatás ${z.k} körül, ezzel a 2. esetre vezetjük vissza`); left ? rotL(z) : rotR(z); }
        log(`2. eset${left ? '' : ' (tükrözve)'}: ${z.p.k} fekete, ${z.p.p.k} piros, ${left ? 'jobbra' : 'balra'} forgatás ${z.p.p.k} körül`);
        z.p.c = 'B'; z.p.p.c = 'R'; left ? rotR(z.p.p) : rotL(z.p.p);
      }
    }
    if (root.c === 'R') log('a gyökér feketére színeződik');
    root.c = 'B';
  }
  function transplant(u, v) { if (u.p === NIL) root = v; else if (u === u.p.l) u.p.l = v; else u.p.r = v; v.p = u.p; }
  function remove(k) {
    let z = root; while (z !== NIL && z.k !== k) z = k < z.k ? z.l : z.r;
    if (z === NIL) { log(`${k} nincs a fában`); return; }
    let y = z, yc = y.c, x;
    if (z.l === NIL) { x = z.r; transplant(z, z.r); }
    else if (z.r === NIL) { x = z.l; transplant(z, z.l); }
    else {
      y = z.l; while (y.r !== NIL) y = y.r; yc = y.c; x = y.l;
      log(`${k} két gyerekes: helyettesítés a megelőzőjével (${y.k})`);
      if (y.p === z) x.p = y; else { transplant(y, y.l); y.l = z.l; y.l.p = y; }
      transplant(z, y); y.r = z.r; y.r.p = y; y.c = z.c;
    }
    if (yc === 'R') { log('a ténylegesen eltávolított csúcs piros volt, nincs teendő'); return; }
    while (x !== root && x.c === 'B') {
      const left = x === x.p.l; let w = left ? x.p.r : x.p.l;
      const near = () => left ? w.l : w.r, far = () => left ? w.r : w.l;
      if (w.c === 'R') { log(`A eset: a testvér (${w.k}) piros, ezért forgatás ${x.p.k} körül és átszínezés`); w.c = 'B'; x.p.c = 'R'; left ? rotL(x.p) : rotR(x.p); w = left ? x.p.r : x.p.l; }
      if (near().c === 'B' && far().c === 'B') { log(`B eset: a testvér (${w.k}) és gyerekei feketék, ezért ${w.k} piros lesz, és a probléma a szülőre (${x.p.k}) lép`); w.c = 'R'; x = x.p; }
      else {
        if (far().c === 'B') { log(`C eset: a testvér (${w.k}) közeli gyereke piros, ezért forgatás ${w.k} körül és színcsere`); near().c = 'B'; w.c = 'R'; left ? rotR(w) : rotL(w); w = left ? x.p.r : x.p.l; }
        log(`D eset: a testvér (${w.k}) távoli gyereke piros, ezért forgatás ${x.p.k} körül, színcsere, a távoli gyerek fekete lesz`);
        w.c = x.p.c; x.p.c = 'B'; far().c = 'B'; left ? rotL(x.p) : rotR(x.p); x = root;
      }
    }
    if (x.c === 'R' && x !== NIL) log(`${x.k} feketére színeződik`);
    x.c = 'B';
  }
  return {
    insert, remove,
    draw(hl) { const d = n => n === NIL ? null : { label: n.k, color: n.c, hl: n.k === hl, ch: (n.l !== NIL || n.r !== NIL) ? [d(n.l) || { ghost: true }, d(n.r) || { ghost: true }] : [] }; return d(root); }
  };
}

function makeB(m, log) {
  let root = null; const minK = Math.ceil(m / 2) - 1;
  function insert(k) {
    if (!root) { root = { keys: [k], ch: [] }; return; }
    const path = []; let n = root;
    while (n.ch.length) { let i = 0; while (i < n.keys.length && k >= n.keys[i]) i++; path.push([n, i]); n = n.ch[i]; }
    let i = 0; while (i < n.keys.length && k >= n.keys[i]) i++; n.keys.splice(i, 0, k);
    while (n.keys.length >= m) {
      const mi = Math.floor((n.keys.length - 1) / 2), up = n.keys[mi];
      const L = { keys: n.keys.slice(0, mi), ch: n.ch.slice(0, mi + 1) }, R = { keys: n.keys.slice(mi + 1), ch: n.ch.slice(mi + 1) };
      log(`vágás: [${n.keys.join(' ')}] → [${L.keys.join(' ')}] és [${R.keys.join(' ')}], a(z) ${up} felmegy`);
      if (!path.length) { root = { keys: [up], ch: [L, R] }; log('új gyökér jön létre'); break; }
      const [par, j] = path.pop(); par.keys.splice(j, 0, up); par.ch.splice(j, 1, L, R); n = par;
    }
  }
  function remove(k) {
    const path = []; let n = root, i;
    while (n) { i = 0; while (i < n.keys.length && n.keys[i] < k) i++; if (n.keys[i] === k) break; if (!n.ch.length) { n = null; break; } path.push([n, i]); n = n.ch[i]; }
    if (!n) { log(`${k} nincs a fában`); return; }
    if (n.ch.length) {
      path.push([n, i]); let p = n.ch[i]; while (p.ch.length) { path.push([p, p.ch.length - 1]); p = p.ch[p.ch.length - 1]; }
      const pk = p.keys.pop(); log(`${k} belső csúcsban van: helyettesítés a megelőzővel (${pk})`); n.keys[i] = pk; n = p;
    } else n.keys.splice(i, 1);
    while (n !== root && n.keys.length < minK) {
      const [par, j] = path.pop(), L = j > 0 ? par.ch[j - 1] : null, R = j < par.ch.length - 1 ? par.ch[j + 1] : null;
      if (L && L.keys.length > minK) { n.keys.unshift(par.keys[j - 1]); par.keys[j - 1] = L.keys.pop(); if (L.ch.length) n.ch.unshift(L.ch.pop()); log(`alulcsordulás: kölcsönzés a bal szomszédtól (${par.keys[j - 1]} felmegy, ${n.keys[0]} lejön)`); break; }
      if (R && R.keys.length > minK) { n.keys.push(par.keys[j]); par.keys[j] = R.keys.shift(); if (R.ch.length) n.ch.push(R.ch.shift()); log(`alulcsordulás: kölcsönzés a jobb szomszédtól (${par.keys[j]} felmegy, ${n.keys[n.keys.length - 1]} lejön)`); break; }
      if (L) { const s = par.keys[j - 1]; L.keys.push(s, ...n.keys); L.ch.push(...n.ch); par.keys.splice(j - 1, 1); par.ch.splice(j, 1); log(`alulcsordulás: összeolvasztás a bal szomszéddal és a(z) ${s} szülőkulccsal`); }
      else { const s = par.keys[j]; n.keys.push(s, ...R.keys); n.ch.push(...R.ch); par.keys.splice(j, 1); par.ch.splice(j + 1, 1); log(`alulcsordulás: összeolvasztás a jobb szomszéddal és a(z) ${s} szülőkulccsal`); }
      n = par;
    }
    if (root && !root.keys.length) { root = root.ch[0] || null; log('a gyökér kiürült, a fa magassága csökkent'); }
  }
  return { insert, remove, draw() { const d = n => n ? { keys: n.keys.slice(), ch: n.ch.map(d) } : null; return d(root); } };
}

T.tree = (el, sec) => {
  const modes = { bst: 'Bináris keresőfa', avl: 'AVL-fa', rb: 'Piros-fekete fa', b3: '2-3 fa (B-fa, m = 3)', b4: '2-3-4 fa (B-fa, m = 4)', b5: 'B-fa, m = 5' };
  el.innerHTML = `<div class="row">${field('Fa típusa', `<select id="tr-m">${Object.entries(modes).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>`)}
    ${field('Kulcsok (szóközzel, -x törlés)', '<input id="tr-k" class="mono" placeholder="pl. 22 33 68 -33" style="min-width:220px">')}
    <button class="pri" id="tr-ins">Beszúr</button><button id="tr-del">Töröl</button><button id="tr-undo">Visszavon</button><button id="tr-clr">Új fa</button></div>
    <div class="row">${(sec.presets || []).map((p, i) => `<button class="sm" data-pre="${i}">${esc(p.n)}</button>`).join('')}</div>
    <div class="row" style="align-items:center"><button class="sm" id="tr-prev" aria-label="Előző lépés">←</button><span id="tr-step" style="font-weight:600"></span><button class="sm" id="tr-next" aria-label="Következő lépés">→</button></div>
    <svg class="tree" id="tr-s"></svg><div class="out log" id="tr-l"></div>
    <p class="note">B-fánál, ha páros számú kulcs van a túlcsordult csúcsban (pl. 2-3-4 fában 4 kulcs), a bal-középső kulcs megy fel. Ha a gyakorlatvezetőd a jobb-középsőt emeli, az is helyes.</p>`;
  let mode = 'avl', ops = [], snaps = [], cur = 0;
  $('#tr-m', el).value = mode;
  function build() {
    let logs = [];
    const lg = s => logs.push(s);
    const t = mode === 'rb' ? makeRB(lg) : mode[0] === 'b' && mode !== 'bst' ? makeB(+mode[1], lg) : makeBST(mode === 'avl', lg);
    snaps = [{ op: 'kezdet', draw: t.draw(), log: [] }];
    ops.forEach(([d, k]) => { logs = []; d ? t.remove(k) : t.insert(k); snaps.push({ op: (d ? 'töröl ' : 'beszúr ') + k, draw: t.draw(d ? null : k), log: logs }); });
    cur = snaps.length - 1; show();
  }
  function show() {
    const s = snaps[cur];
    drawTree($('#tr-s', el), s.draw);
    $('#tr-step', el).textContent = cur ? `${cur}. lépés / ${snaps.length - 1}: ${s.op}` : 'Üres kezdőállapot';
    const all = snaps.slice(1, cur + 1).map((x, i) => `<div${i === cur - 1 ? ' style="font-weight:600"' : ' style="opacity:.6"'}>${i + 1}. ${esc(x.op)}${x.log.length ? ': ' + x.log.map(esc).join('; ') : ''}</div>`);
    $('#tr-l', el).innerHTML = all.length ? all.reverse().join('') : '<span class="note">Itt jelennek meg a forgatások, átszínezések és vágások.</span>';
  }
  const parse = (s, del) => s.trim().split(/[\s,;]+/).filter(Boolean).map(t => { const d = del || t[0] === '-'; const k = num(t.replace(/^[+-]/, '')); return isNaN(k) ? null : [d, k]; }).filter(Boolean);
  $('#tr-ins', el).onclick = () => { const p = parse($('#tr-k', el).value, false); if (p.length) { ops.push(...p); $('#tr-k', el).value = ''; build(); } };
  $('#tr-del', el).onclick = () => { const p = parse($('#tr-k', el).value, true); if (p.length) { ops.push(...p); $('#tr-k', el).value = ''; build(); } };
  $('#tr-k', el).addEventListener('keydown', e => { if (e.key === 'Enter') $('#tr-ins', el).click(); });
  $('#tr-undo', el).onclick = () => { ops.pop(); build(); };
  $('#tr-clr', el).onclick = () => { ops = []; build(); };
  $('#tr-m', el).onchange = e => { mode = e.target.value; build(); };
  $('#tr-prev', el).onclick = () => { if (cur > 0) { cur--; show(); } };
  $('#tr-next', el).onclick = () => { if (cur < snaps.length - 1) { cur++; show(); } };
  el.addEventListener('click', e => { const b = e.target.closest('[data-pre]'); if (!b) return; const p = sec.presets[+b.dataset.pre]; mode = p.m; $('#tr-m', el).value = mode; ops = parse(p.ops, false); build(); cur = 0; show(); });
  build();
};
}
