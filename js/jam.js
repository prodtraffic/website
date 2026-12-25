// The traffic jam on the home page: a 16-step beat maker.
// Every sound is made from scratch right here, so change the numbers and see what happens.
{
  // ---- Things that are fun to change ----
  const startSpeed = 92;                       // beats per minute
  const hornNotes = [220, 261.6, 293.7, 329.6, 392, 329.6, 293.7, 261.6]; // horn pitches, in order
  // One row per vehicle. x means parked, - means empty.
  const startPattern = {
    truck: "x-----x-x-------",
    car:   "----x-------x--x",
    moped: "x-x-x-x-x-xxx-x-",
    taxi:  "---x--x----x--x-",
  };
  const vehicles = {
    truck: { sound: "kick",  art: `<path class="beam" d="M57 11 L96 2 V32 L57 23Z" fill="#fff6d6" fill-opacity=".34"/><rect x="1" y="5" width="41" height="24" rx="2" fill="#d9d6e0"/><path d="M11 5v24M21 5v24M31 5v24" stroke="#a7a2b3" stroke-width="1.5"/><rect x="44" y="7" width="14" height="20" rx="3" fill="#8a8496"/><rect x="51" y="9" width="4" height="16" rx="1.5" fill="#0b0910"/><path d="M1.5 9v4M1.5 21v4" stroke="#ff2b3d" stroke-width="2.5"/>` },
    car:   { sound: "snare", art: `<path class="beam" d="M57 11 L96 2 V32 L57 23Z" fill="#fff6d6" fill-opacity=".34"/><path d="M4 9 L14 5.5 H36 L52 8 L57 13 V21 L52 26 L36 28.5 H14 L4 25Z" fill="#8f3dff"/><path d="M40 9.5 L31 12 V22 L40 24.5 Q43 17 40 9.5Z" fill="#0b0910"/><path d="M28 12 H20 L14 10.5 V23.5 L20 22 H28Z" fill="#4b1291"/><path d="M50 9.5 L55 13 M50 24.5 L55 21" stroke="#fff" stroke-width="2"/><path d="M4 11v4M4 19v4" stroke="#ff2b3d" stroke-width="2.5"/>` },
    moped: { sound: "hat",   art: `<path class="beam" d="M57 11 L96 2 V32 L57 23Z" fill="#fff6d6" fill-opacity=".34"/><rect x="10" y="14.5" width="40" height="5" rx="2.5" fill="#5d5669"/><rect x="17" y="11.5" width="22" height="11" rx="5" fill="#ff4fa0"/><circle cx="27" cy="17" r="6.5" fill="#f3eff8"/><path d="M42 8v18" stroke="#f3eff8" stroke-width="2.5" stroke-linecap="round"/>` },
    taxi:  { sound: "horn",  art: `<path class="beam" d="M57 11 L96 2 V32 L57 23Z" fill="#fff6d6" fill-opacity=".34"/><rect x="4" y="6" width="52" height="22" rx="6" fill="#ffb224"/><rect x="17" y="8.5" width="24" height="17" rx="3" fill="#0b0910"/><rect x="21" y="8.5" width="14" height="17" fill="#ffb224"/><rect x="25" y="11" width="6" height="12" rx="1" fill="#fff"/><path d="M54 10v4M54 20v4" stroke="#fff" stroke-width="2.5"/><path d="M5 10v4M5 20v4" stroke="#ff2b3d" stroke-width="2.5"/>` },
  };
  // ---------------------------------------

  const names = Object.keys(vehicles), $ = (q) => document.querySelector(q);
  const read = (p) => names.map((n) => [...p[n]].map((c) => c === "x"));
  let grid = read(startPattern), speed = startSpeed;
  try { // pick up where this browser left off
    const s = JSON.parse(localStorage.getItem("jam"));
    if (s && s.grid.length === 4 && s.grid.every((r) => r.length === 16)) { grid = s.grid; speed = s.speed || speed; }
  } catch {}
  const save = () => { try { localStorage.setItem("jam", JSON.stringify({ grid, speed })); } catch {} };

  // Draw the road
  const cells = names.map((n, l) => Array.from({ length: 16 }, (_, s) => {
    const b = document.createElement("button");
    b.type = "button";
    b.style.cssText = `--l:${l + 1};--s:${s + 1}`;
    b.className = (l === 3 ? "last " : "") + (s % 4 === 0 ? "beat" : "");
    b.setAttribute("aria-label", `${n}, space ${s + 1}`);
    b.innerHTML = `<svg viewBox="0 0 60 34" aria-hidden="true">${vehicles[n].art}</svg>`;
    b.addEventListener("click", () => {
      grid[l][s] = !grid[l][s];
      paint(); save();
      if (grid[l][s] && !playing) { wake(); play[vehicles[n].sound](ctx.currentTime + .01, s); bump(b); }
    });
    $("#lanes").append(b);
    return b;
  }));
  const paint = () => {
    cells.forEach((row, l) => row.forEach((b, s) => b.setAttribute("aria-pressed", grid[l][s])));
    $("#speed").textContent = speed;
  };
  const bump = (b) => { b.classList.remove("honk"); void b.offsetWidth; b.classList.add("honk"); };

  // Sounds
  let ctx, out, noise;
  const wake = () => {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      out = ctx.createDynamicsCompressor(); out.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    ctx.resume();
  };
  const fade = (t, loud, long) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(loud, t);
    g.gain.exponentialRampToValueAtTime(.001, t + long);
    g.connect(out);
    return g;
  };
  const tone = (t, type, hz, long, to) => {
    const o = ctx.createOscillator();
    o.type = type; o.frequency.setValueAtTime(hz, t);
    o.connect(to); o.start(t); o.stop(t + long);
    return o;
  };
  const hiss = (t, kind, hz, loud, long) => {
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    n.buffer = noise; f.type = kind; f.frequency.value = hz;
    n.connect(f).connect(fade(t, loud, long)); n.start(t); n.stop(t + long);
  };
  const play = {
    kick: (t) => tone(t, "sine", 150, .32, fade(t, .95, .32)).frequency.exponentialRampToValueAtTime(42, t + .12),
    snare: (t) => { hiss(t, "highpass", 1400, .42, .17); tone(t, "triangle", 190, .1, fade(t, .4, .1)); },
    hat: (t) => hiss(t, "highpass", 7500, .2, .05),
    horn: (t, s) => {
      const f = ctx.createBiquadFilter(), hz = hornNotes[s % hornNotes.length];
      f.type = "lowpass"; f.frequency.value = 1700; f.connect(fade(t, .15, .28));
      tone(t, "sawtooth", hz, .28, f); tone(t, "square", hz * 1.5, .28, f);
    },
  };

  // Play the road, left to right, forever
  let playing = false, step = 0, next = 0, timer, queue = [];
  const plan = () => {
    while (next < ctx.currentTime + .12) {
      const s = step, t = next;
      names.forEach((n, l) => grid[l][s] && play[vehicles[n].sound](t, s));
      queue.push([t, s]);
      next += 60 / speed / 4;
      step = (step + 1) % 16;
    }
  };
  const light = (s) => cells.forEach((row, l) => row.forEach((b, i) => {
    b.classList.toggle("now", i === s);
    if (i === s && grid[l][i]) bump(b);
  }));
  const watch = () => {
    if (!playing) return;
    let s = null;
    while (queue.length && queue[0][0] <= ctx.currentTime) s = queue.shift()[1];
    if (s !== null) light(s);
    requestAnimationFrame(watch);
  };
  const setPlaying = (on) => {
    playing = on;
    clearInterval(timer);
    const b = $("#light");
    b.className = "light " + (on ? "go" : "red");
    b.setAttribute("aria-label", on ? "Stop the beat" : "Play the beat");
    b.querySelector("b").textContent = on ? "Stop" : "Go";
    if (!on) return light(-1);
    wake(); step = 0; queue = []; next = ctx.currentTime + .06;
    plan(); timer = setInterval(plan, 25); watch();
  };

  $("#light").addEventListener("click", () => setPlaying(!playing));
  document.addEventListener("visibilitychange", () => document.hidden && playing && setPlaying(false));
  const setSpeed = (by) => { speed = Math.min(180, Math.max(50, speed + by)); paint(); save(); };
  $("#slower").addEventListener("click", () => setSpeed(-4));
  $("#faster").addEventListener("click", () => setSpeed(4));
  $("#clear").addEventListener("click", () => { grid = grid.map((r) => r.map(() => false)); paint(); save(); });
  $("#rush").addEventListener("click", () => {
    const odds = [.28, .2, .55, .25];
    grid = grid.map((r, l) => r.map((_, s) => (l === 0 && s === 0) || (l === 1 && s % 8 === 4) || Math.random() < odds[l] * (s % 2 ? .6 : 1)));
    paint(); save();
  });
  paint();
}
