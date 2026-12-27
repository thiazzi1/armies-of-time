// NET.JS: joins phones to the big screen. You shouldn't need to change anything below the first four lines.
const GAME = 'armies-of-time'; // change this: letters, numbers and dashes. Must be different from every other game
const VERSION = 3;             // add 1 whenever old and new pages couldn't play together
const SLOTS = 4;               // how many games can be running in the world at once
const MAX = 3;                 // players per game

const Net = (() => {
  const opts = window.NETOPT || {}, idOf = i => `${GAME}-v${VERSION}-${i}`;
  const send = (c, m) => { try { if (c && c.open) c.send(m); } catch {} };
  // The quick line. Lost messages are skipped, not waited for, so one bad moment of wifi doesn't freeze everybody.
  const quick = (c, got) => { try { const d = c.peerConnection.createDataChannel('quick', { negotiated: true, id: 900, ordered: false, maxRetransmits: 0 }); d.onmessage = e => got(JSON.parse(e.data)); return d; } catch { return null; } };
  const quickSend = (d, m) => { try { if (d && d.readyState === 'open') { if (d.bufferedAmount < 24000) d.send(JSON.stringify(m)); return true; } } catch {} return false; };
  const online = p => { p.on('disconnected', () => setTimeout(() => { if (!p.destroyed) p.reconnect(); }, 1500)); };

  // ---------- the big screen ----------
  let conns = [];
  function host(h, slot = +sessionStorage.getItem('slot') || 0, tries = 0) { // h: { open(), info(), join(token, name) -> player number or -1, input(n, data), away(n, isAway) }
    const p = new Peer(idOf(slot), opts); let opened = false; online(p);
    p.on('open', () => { if (!opened) { opened = true; sessionStorage.setItem('slot', slot); h.open(); } });
    addEventListener('pagehide', () => p.destroy());
    p.on('error', e => { if (opened) return; p.destroy(); const mine = sessionStorage.getItem('slot') === String(slot) && tries < 15; /* after a reload, wait for our old place to come free */ setTimeout(() => host(h, e.type === 'unavailable-id' && !mine ? (slot + 1) % SLOTS : slot, tries + 1), 1000); });
    p.on('connection', c => {
      const x = { c, n: -1, heard: Date.now(), away: false, quickAt: 0, useQuick: false }; conns.push(x);
      const input = m => { x.heard = Date.now(); if (x.n >= 0 && m.t === 'input') h.input(x.n, m.d); };
      c.on('open', () => send(c, { t: 'info', ...h.info() }));
      c.on('data', m => {
        x.heard = Date.now();
        if (m.t === 'join') { const n = h.join(String(m.token), String(m.name || 'Player').slice(0, 12)); if (n < 0) return send(c, { t: 'full' }); conns.forEach(y => { if (y !== x && y.n === n) y.n = -1; }); x.n = n; x.away = false; if (!x.d) x.d = quick(c, m => { x.quickAt = Date.now(); input(m); }); send(c, { t: 'in', me: n }); }
        else if (m.t === 'hi') { x.useQuick = m.quick; if (x.away && x.n >= 0) { x.away = false; h.away(x.n, false); } }
        else input(m);
      });
      c.on('close', () => { conns = conns.filter(y => y !== x); if (x.n >= 0) h.away(x.n, true); });
    });
    if (host.timer) return; host.timer = setInterval(() => { for (const x of conns) { if (x.n < 0) { send(x.c, { t: 'info', ...h.info() }); continue; } send(x.c, { t: 'hi', quick: Date.now() - x.quickAt < 2500 }); if (!x.away && Date.now() - x.heard > 6000) { x.away = true; h.away(x.n, true); } } }, 1000);
  }
  const tell = (n, m) => conns.forEach(x => { if (x.n >= 0 && (n === 'all' || x.n === n)) send(x.c, m); }); // must arrive: scores, "game over", explosions
  const state = make => conns.forEach(x => { if (x.n < 0) return; const m = make(x.n); if (x.useQuick && quickSend(x.d, m)) return; quickSend(x.d, { t: 'probe' }); if (!(x.c.dataChannel && x.c.dataChannel.bufferedAmount > 16000)) send(x.c, m); }); // where everybody is, 15 to 20 times a second

  // ---------- the phones ----------
  let peer = null, found = new Map(), link = null, line = null, heard = 0, quickAt = 0, hostHearsQuick = false, joined = null;
  let token = localStorage.getItem(GAME + '-token'); if (!token) localStorage.setItem(GAME + '-token', token = Math.random().toString(36).slice(2) + Date.now().toString(36));
  function find(show) { // show(list) is called whenever the list of open games changes
    peer = new Peer(opts); online(peer); peer.on('error', () => {});
    const look = () => { if (joined || !peer.open) return; for (let i = 0; i < SLOTS; i++) { const f = found.get(i); if (f && (f.c.open || Date.now() - f.at < 6000)) continue; if (f) f.c.close(); const c = peer.connect(idOf(i), { reliable: true }), me = { c, at: Date.now(), info: null }; found.set(i, me); c.on('data', m => { if (m.t === 'info') { me.info = m; me.seen = Date.now(); list(); } }); c.on('close', () => { if (found.get(i) === me) found.delete(i); list(); }); } };
    const list = () => { if (!joined) show([...found].filter(([, f]) => f.info && f.c.open).map(([slot, f]) => ({ slot, ...f.info }))); };
    peer.on('open', look); setInterval(look, 1500);
  }
  function join(slot, name, h) { // h: { in(n), msg(m), quiet(isQuiet), full() }
    joined = { slot, name, h }; const f = found.get(slot); found.forEach((g, i) => { if (i !== slot) g.c.close(); }); use(f.c);
    let dialled = Date.now(); setInterval(() => { send(link, { t: 'hi', quick: Date.now() - quickAt < 1500 }); quickSend(line, { t: 'probe' }); const q = Date.now() - heard; h.quiet(q > 2000); if (q > 4000 && Date.now() - dialled > 4000) { dialled = Date.now(); const c = peer.connect(idOf(slot), { reliable: true }); c.on('open', () => use(c)); } }, 700);
  }
  function use(c) {
    if (link && link !== c) link.close(); link = c; heard = Date.now(); hostHearsQuick = false; quickAt = 0; const h = joined.h;
    line = quick(c, m => { if (link !== c) return; heard = quickAt = Date.now(); if (m.t !== 'probe') h.msg(m); });
    c.on('data', m => { if (link !== c) return; heard = Date.now(); if (m.t === 'in') h.in(m.me); else if (m.t === 'full') h.full(); else if (m.t === 'hi') hostHearsQuick = m.quick; else if (m.t === 'info') send(c, { t: 'join', token, name: joined.name }); else h.msg(m); });
    send(c, { t: 'join', token, name: joined.name });
  }
  const input = (d, important) => { const m = { t: 'input', d }; if (important || !hostHearsQuick || !quickSend(line, m)) send(link, m); }; // important: button presses. Not important: stick position
  return { host, tell, state, find, join, input };
})();
