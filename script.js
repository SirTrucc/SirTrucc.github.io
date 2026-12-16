(function(){

  var root = document.documentElement;

  var btn = document.getElementById('themeToggle');

  var label = document.getElementById('themeLabel');

  var STORAGE_KEY = 'site-theme';



  function safeGet(key){

    try { return localStorage.getItem(key); } catch(e){ return null; }

  }

  function safeSet(key, value){

    try { localStorage.setItem(key, value); } catch(e){ /* storage unavailable, ignore */ }

  }



  function applyTheme(theme){

    if(theme === 'light'){

      root.setAttribute('data-theme', 'light');

      label.textContent = 'light';

    } else {

      root.removeAttribute('data-theme');

      label.textContent = 'dark';

    }

  }



  var saved = safeGet(STORAGE_KEY);

  var prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;

  applyTheme(saved || (prefersLight ? 'light' : 'dark'));



  btn.addEventListener('click', function(){

    var isLight = root.getAttribute('data-theme') === 'light';

    var next = isLight ? 'dark' : 'light';

    applyTheme(next);

    safeSet(STORAGE_KEY, next);

  });

})();



(function(){

  var tabButtons = document.querySelectorAll('.tab-btn');

  var panels = {

    'tabBtn-overview': document.getElementById('tab-overview'),

    'tabBtn-documents': document.getElementById('tab-documents'),

    'tabBtn-publications': document.getElementById('tab-publications'),

    'tabBtn-other': document.getElementById('tab-other')

  };



  function activate(btn){

    tabButtons.forEach(function(b){

      var selected = (b === btn);

      b.setAttribute('aria-selected', selected ? 'true' : 'false');

      var panel = panels[b.id];

      if(panel){

        panel.classList.toggle('active', selected);

        if(selected){ panel.removeAttribute('hidden'); }

        else { panel.setAttribute('hidden', ''); }

      }

    });

  }



  tabButtons.forEach(function(btn){

    btn.addEventListener('click', function(){ activate(btn); });

  });

})();



(function(){

  var filterButtons = document.querySelectorAll('.doc-filter');

  var categories = document.querySelectorAll('.doc-category');



  filterButtons.forEach(function(btn){

    btn.addEventListener('click', function(){

      var target = btn.getAttribute('data-filter');



      filterButtons.forEach(function(b){

        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');

      });



      categories.forEach(function(cat){

        var match = (target === 'all') || (cat.getAttribute('data-category') === target);

        cat.classList.toggle('is-hidden', !match);

      });

    });

  });

})();

(function(){

  var NS = 'http://www.w3.org/2000/svg';

  var svg = document.getElementById('mindmap-svg');

  var legend = document.getElementById('legend');

  var resetBtn = document.getElementById('resetBtn');



  if(!svg || !legend) return;



  var R_CENTER = 135;

  var R1 = 280;   // branch node radius

  var R2 = 480;   // leaf node radius

  var ANGLES = [-45, 45, 135, 225, 90];



  var DATA = [

    {

      name: 'Quantum Many-Body Physics',

      color: 'var(--c-quantum)',

      leaves: ['Mathematical Quantum Mechanics', 'Hartree Theory', 'Hartree\u2013Fock\u2013Bogoliubov Theory', 'Local Density Functional Theory', 'Ultracold Atoms and Bose\u2013Einstein Condensates', 'Rotating Bose\u2013Einstein Condensates', 'Self-Gravitating Bose\u2013Einstein Condensates']

    },

    {

      name: 'Nonlinear PDEs',

      color: 'var(--c-pde)',

      leaves: ['Functional Analysis', 'Nonlinear Analysis', 'Fourier Analysis', 'Convex Analysis', 'Real Analysis', 'Calculus of Variations', 'Functional Inequality', 'Ginzburg\u2013Landau Theory', 'Nonlinear Schrödinger Theory', 'Chern\u2013Simons\u2013Schr\u00f6dinger Theory']

    },

    {

      name: 'Bose\u2013Einstein Condensation',

      color: 'var(--c-bec)',

      leaves: ['Gross\u2013Pitaevskii Theory', 'Thomas\u2013Fermi Theory', 'Average-Field\u2013Pauli Theory', 'Superfluidity', 'Quantized Vortices', 'Bose\u2013Einstein Condensate']

    },

    {

      name: 'Mathematical Methods',

      color: 'var(--c-dynamical)',

      leaves: ['Spectral Theory', 'Operator Theory', 'Dynamical Systems', 'Numerical Analysis', 'Scientific Computing', 'Variational Methods', 'Thomas\u2013Fermi Approximation', 'Semi-Classical Analysis', 'Semi-Relativistic Models']

    },

    {

      name: 'Fundamental Particles',

      color: 'var(--c-particles)',

      small: true,

      leaves: ['Bosons', 'Fermions', 'Anyons']

    }

  ];



  function polar(r, deg){

    var rad = deg * Math.PI / 180;

    return { x: r * Math.cos(rad), y: r * Math.sin(rad) };

  }



  function el(tag, attrs){

    var e = document.createElementNS(NS, tag);

    for(var k in attrs){ e.setAttribute(k, attrs[k]); }

    return e;

  }



  function buildLegend(){

    DATA.forEach(function(b){

      var chip = document.createElement('button');

      chip.type = 'button';

      chip.className = 'legend-chip';

      chip.dataset.branch = b.name;

      chip.style.color = b.color;

      var dot = document.createElement('span');

      dot.className = 'dot';

      dot.style.background = b.color;

      chip.appendChild(dot);

      chip.appendChild(document.createTextNode(b.name));

      chip.addEventListener('click', function(){ focusBranch(b.name); });

      legend.appendChild(chip);

    });

  }



  function render(){

    // center node

    var centerGroup = el('g', { class: 'center-node' });

    centerGroup.appendChild(el('circle', { cx:0, cy:0, r:R_CENTER, fill:'none', stroke:'var(--neon)', 'stroke-width':1.5, opacity:0.8 }));

    var t1 = el('text', { x:0, y:-26, 'text-anchor':'middle', 'font-size':16, 'font-weight':600 });

    t1.textContent = 'Theoretical Physics';

    var t2 = el('text', { x:0, y:0, 'text-anchor':'middle', 'font-size':16, 'font-weight':600 });

    t2.textContent = 'Quantum Many-Body Physics';

    var t3 = el('text', { x:0, y:26, 'text-anchor':'middle', 'font-size':16, 'font-weight':600 });

    t3.textContent = 'Bose\u2013Einstein Condensates';

    centerGroup.appendChild(t1);

    centerGroup.appendChild(t2);

    centerGroup.appendChild(t3);

    centerGroup.addEventListener('click', resetFocus);

    svg.appendChild(centerGroup);



    DATA.forEach(function(b, i){

      var angle = ANGLES[i];

      var scale = b.small ? 0.5 : 1;

      var r1 = R1 * scale;

      var r2 = R2 * scale;



      var branchPos = polar(r1, angle);

      var ctrlAngle = angle + (i % 2 === 0 ? 8 : -8);

      var ctrl = polar(r1 * 0.5, ctrlAngle);



      var g = el('g', { class: 'branch-group' });

      g.dataset.branch = b.name;



      var connector = el('path', {

        class: 'connector',

        d: 'M0,0 Q' + ctrl.x.toFixed(1) + ',' + ctrl.y.toFixed(1) + ' ' + branchPos.x.toFixed(1) + ',' + branchPos.y.toFixed(1),

        fill: 'none', stroke: b.color, 'stroke-width': b.small ? 1.5 : 2, opacity: 0.6

      });

      g.appendChild(connector);



      var node = el('circle', { cx: branchPos.x.toFixed(1), cy: branchPos.y.toFixed(1), r: b.small ? 6 : 9, fill: b.color });

      g.appendChild(node);



      var anchor = Math.cos(angle * Math.PI / 180) >= -0.05 ? 'start' : 'end';

      var labelPos = polar(r1 + (b.small ? 14 : 22), angle);

      var labelText = el('text', {

        class: 'branch-label',

        x: labelPos.x.toFixed(1), y: labelPos.y.toFixed(1),

        'text-anchor': anchor, 'dominant-baseline': 'middle',

        'font-size': b.small ? 12 : 16.5, fill: b.color

      });

      labelText.textContent = b.name;

      g.appendChild(labelText);



      var count = b.leaves.length;

      var fan = Math.min(70, count * 10);

      b.leaves.forEach(function(leaf, j){

        var leafAngle = count === 1 ? angle : (angle - fan / 2 + (fan / (count - 1)) * j);

        var leafPos = polar(r2, leafAngle);

        var blendAngle = angle * 0.3 + leafAngle * 0.7;

        var leafCtrl = polar((r1 + r2) / 2 * 0.98, blendAngle);



        var leafGroup = el('g', { class: 'leaf-item' });



        var leafConnector = el('path', {

          class: 'leaf-connector',

          d: 'M' + branchPos.x.toFixed(1) + ',' + branchPos.y.toFixed(1) + ' Q' + leafCtrl.x.toFixed(1) + ',' + leafCtrl.y.toFixed(1) + ' ' + leafPos.x.toFixed(1) + ',' + leafPos.y.toFixed(1),

          fill: 'none', stroke: b.color, 'stroke-width': b.small ? 1 : 1.2, opacity: 0.4

        });

        leafGroup.appendChild(leafConnector);



        var leafDot = el('circle', { cx: leafPos.x.toFixed(1), cy: leafPos.y.toFixed(1), r: b.small ? 3 : 4.5, fill: b.color, opacity: 0.9 });

        leafGroup.appendChild(leafDot);



        var leafAnchor = Math.cos(leafAngle * Math.PI / 180) >= -0.02 ? 'start' : 'end';

        var leafLabelPos = polar(r2 + (b.small ? 8 : 12), leafAngle);

        var leafText = el('text', {

          class: 'leaf-label',

          x: leafLabelPos.x.toFixed(1), y: leafLabelPos.y.toFixed(1),

          'text-anchor': leafAnchor, 'dominant-baseline': 'middle',

          'font-size': b.small ? 10.5 : 13.5

        });

        leafText.textContent = leaf;

        var titleEl = el('title', {});

        titleEl.textContent = leaf;

        leafText.appendChild(titleEl);

        leafGroup.appendChild(leafText);



        g.appendChild(leafGroup);

      });



      g.addEventListener('click', function(ev){

        ev.stopPropagation();

        focusBranch(b.name);

      });



      svg.appendChild(g);

    });

  }



  var currentFocus = null;



  function focusBranch(name){

    var groups = svg.querySelectorAll('.branch-group');

    var chips = legend.querySelectorAll('.legend-chip');



    if(currentFocus === name){

      resetFocus();

      return;

    }



    currentFocus = name;

    groups.forEach(function(g){

      if(g.dataset.branch === name){

        g.classList.add('mm-active');

        g.classList.remove('mm-dim');

      } else {

        g.classList.add('mm-dim');

        g.classList.remove('mm-active');

      }

    });

    chips.forEach(function(c){

      c.classList.toggle('is-active', c.dataset.branch === name);

    });

    if(resetBtn) resetBtn.hidden = false;

  }



  function resetFocus(){

    var groups = svg.querySelectorAll('.branch-group');

    var chips = legend.querySelectorAll('.legend-chip');

    groups.forEach(function(g){ g.classList.remove('mm-active', 'mm-dim'); });

    chips.forEach(function(c){ c.classList.remove('is-active'); });

    currentFocus = null;

    if(resetBtn) resetBtn.hidden = true;

  }



  if(resetBtn) resetBtn.addEventListener('click', resetFocus);



  buildLegend();

  render();

})();

(function () {
  const timeEl = document.getElementById("live-time");
  const dateEl = document.getElementById("live-date");
  const timezoneEl = document.getElementById("live-timezone");
  const utcEl = document.getElementById("live-utc");
  if (!timeEl || !dateEl) return;

  const timezone = "Asia/Ho_Chi_Minh";
  const timeFormatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
  });
  const dateFormatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone, weekday: "long", day: "2-digit", month: "long", year: "numeric"
  });
  const offsetFormatter = new Intl.DateTimeFormat("en", {
    timeZone: timezone, timeZoneName: "longOffset"
  });

  function updateClock() {
    const now = new Date();
    const iso = now.toISOString();
    timeEl.dateTime = iso;
    timeEl.textContent = timeFormatter.format(now);
    dateEl.dateTime = iso;
    dateEl.textContent = dateFormatter.format(now).toUpperCase();
    if (timezoneEl) timezoneEl.textContent = timezone.toUpperCase();
    if (utcEl) {
      const zonePart = offsetFormatter.formatToParts(now).find(part => part.type === "timeZoneName");
      utcEl.textContent = zonePart ? zonePart.value.replace("GMT", "UTC") : "UTC+07:00";
    }
  }

  function scheduleNextUpdate() {
    updateClock();
    window.setTimeout(scheduleNextUpdate, 1000 - (Date.now() % 1000));
  }
  scheduleNextUpdate();
})();

/* ===== Dynamic background: slowly floating mathematics & physics formulas ===== */
(function () {
  var canvas = document.getElementById("math-bg");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var root = document.documentElement;

  var FORMULAS = [
    // Quantum mechanics
    "iħ ∂ψ/∂t = Ĥψ", "Ĥψ = Eψ", "[x̂, p̂] = iħ", "ΔxΔp ≥ ħ/2", "−ħ²/2m ψ″ + Vψ = Eψ",
    "Eₙ = ħω(n + ½)", "[a, a†] = 1", "Ĥ = ħω(a†a + ½)", "a|n⟩ = √n |n−1⟩", "ψ(x,t) = A e^{i(kx − ωt)}",
    "λ = h/p", "E = ħω", "σₓσ_y = iσ_z", "∂ₜρ̂ = −(i/ħ)[Ĥ, ρ̂]", "Tr(ρ̂²) ≤ 1",
    "∫|ψ|² dx = 1", "|⟨u,v⟩|² ≤ ⟨u,u⟩⟨v,v⟩", "⟨x_f| e^{−iĤt/ħ} |x_i⟩", "Yₗᵐ(θ,φ)",
    // BEC / many-body
    "iħ ∂ₜψ = (−ħ²∇²/2m + V + g|ψ|²)ψ", "μψ = (−ħ²∇²/2m + V + g|ψ|²)ψ",
    "⟨n⟩ = 1/(e^{β(ε−μ)} − 1)", "Z = Σ e^{−βEᵢ}", "S = k_B ln Ω", "dS ≥ δQ/T",
    "f(v) ∝ v² e^{−mv²/2k_BT}", "Tc = (2πħ²/mk_B)(n/ζ(3/2))^{2/3}",
    // Field theory & relativity
    "(iγ^μ ∂_μ − m)ψ = 0", "(□ + m²)φ = 0", "ℒ = −¼ F_μν F^μν + ψ̄(iD̸ − m)ψ", "∂_μ J^μ = 0",
    "Z = ∫𝒟φ e^{iS[φ]/ħ}", "G_μν + Λg_μν = (8πG/c⁴) T_μν", "ds² = −c²dt² + dx² + dy² + dz²",
    "E² = (pc)² + (mc²)²", "E = mc²",
    // Classical mechanics & electromagnetism
    "δ∫ L dt = 0", "d/dt(∂L/∂q̇) − ∂L/∂q = 0", "H = Σ pᵢq̇ᵢ − L", "{q, p} = 1", "L = T − V",
    "∇·E = ρ/ε₀", "∇·B = 0", "∇×E = −∂B/∂t", "∇×B = μ₀J + μ₀ε₀ ∂E/∂t",
    // PDEs & fluids
    "∂²u/∂t² = c²∇²u", "∂u/∂t = α∇²u", "∇²φ = 0", "−∇²φ = ρ/ε₀", "∂ρ/∂t + ∇·(ρv) = 0",
    "ρ(∂v/∂t + v·∇v) = −∇p + μ∇²v + f", "u(x,t) = Σ bₙ sin(nπx/L) e^{−n²π²αt/L²}",
    "∫ u Δv = −∫ ∇u·∇v", "u ∈ H¹₀(Ω)", "‖u‖_{L²}² = ∫ |u|² dx",
    // Special functions & ODEs
    "x²y″ + xy′ + (x² − n²)y = 0", "(1 − x²)y″ − 2xy′ + n(n+1)y = 0", "y″ − 2xy′ + 2ny = 0",
    // Analysis, algebra, number theory
    "e^{iπ} + 1 = 0", "∫_{−∞}^{∞} e^{−x²} dx = √π", "ζ(s) = Σ_{n≥1} n^{−s}", "Σ 1/n² = π²/6",
    "Γ(z) = ∫₀^∞ t^{z−1} e^{−t} dt", "f̂(ξ) = ∫ f(x) e^{−2πixξ} dx", "f(x) = Σ cₙ e^{inx}",
    "∮_C f(z) dz = 2πi Σ Res f", "∂u/∂x = ∂v/∂y,  ∂u/∂y = −∂v/∂x", "∫_M dω = ∫_{∂M} ω",
    "lim_{n→∞} (1 + 1/n)ⁿ = e", "Σ_{k≥0} xᵏ/k! = eˣ", "det(A − λI) = 0", "π(x) ~ x / ln x"
  ];

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, dpr = 1;
  var items = [], bag = [];
  var rgb = "136,146,160", maxAlpha = 0.17;
  var lastT = 0, rafId = 0;

  function rand(a, b) { return a + Math.random() * (b - a); }

  // Draw formulas from a shuffled "bag" so the same one doesn't repeat until all have appeared
  function nextFormula() {
    if (!bag.length) {
      bag = FORMULAS.slice();
      for (var i = bag.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = bag[i]; bag[i] = bag[j]; bag[j] = tmp;
      }
    }
    return bag.pop();
  }

  function readTheme() {
    var cs = getComputedStyle(root);
    var c = cs.getPropertyValue("--formula-rgb").trim();
    var a = parseFloat(cs.getPropertyValue("--formula-alpha"));
    if (c) rgb = c;
    if (!isNaN(a)) maxAlpha = a;
  }

  function spawn(it, anywhere) {
    it.text = nextFormula();
    it.size = rand(15, 30);
    ctx.font = "italic " + it.size + "px Georgia, 'Times New Roman', serif";
    it.w = ctx.measureText(it.text).width;
    it.x = rand(-it.w * 0.3, Math.max(0, W - it.w * 0.7));
    it.vy = (Math.random() < 0.5 ? -1 : 1) * rand(5, 16);      // px/s, up or down
    it.vx = rand(-1.5, 1.5);                                    // very slight sideways drift
    it.a = rand(0.45, 1);                                       // relative opacity
    if (anywhere) it.y = rand(0, H);
    else it.y = it.vy < 0 ? H + it.size * 2 : -it.size * 2;     // enter from the edge it moves away from
    return it;
  }

  function targetCount() {
    return Math.max(12, Math.min(38, Math.round((W * H) / 48000)));
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    var n = targetCount();
    while (items.length < n) items.push(spawn({}, true));
    if (items.length > n) items.length = n;
    draw();
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.textBaseline = "middle";
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      ctx.font = "italic " + it.size + "px Georgia, 'Times New Roman', serif";
      ctx.fillStyle = "rgba(" + rgb + "," + (it.a * maxAlpha).toFixed(3) + ")";
      ctx.fillText(it.text, it.x, it.y);
    }
  }

  function tick(t) {
    var dt = Math.min((t - lastT) / 1000 || 0, 0.1);
    lastT = t;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      it.y += it.vy * dt;
      it.x += it.vx * dt;
      var gone = it.vy < 0 ? it.y < -it.size * 2 : it.y > H + it.size * 2;
      if (gone) spawn(it, false);
    }
    draw();
    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (reduceMotion || rafId) return;
    lastT = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  // Re-read colours whenever the theme toggle changes data-theme on <html>
  new MutationObserver(function () { readTheme(); draw(); })
    .observe(root, { attributes: true, attributeFilter: ["data-theme"] });

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 150);
  });

  readTheme();
  resize();
  start();
})();

/* ===== Analog clock: mirrors the digital time text exactly ===== */
(function () {
  var timeEl = document.getElementById("live-time");
  var box = document.getElementById("analog-clock");
  var hourH = document.getElementById("ac-hour");
  var minH = document.getElementById("ac-minute");
  var secH = document.getElementById("ac-second");
  if (!timeEl || !box || !hourH || !minH || !secH) return;

  var last = { h: null, m: null, s: null };

  // Keep angles increasing so a hand never spins backwards when it passes 12
  function unwrap(prev, ang) {
    if (prev === null) return ang;
    while (ang < prev) ang += 360;
    return ang;
  }

  function sync() {
    // Read the very text shown next to the clock (HH:MM:SS) so both always agree
    var mt = /(\d{2}):(\d{2}):(\d{2})/.exec(timeEl.textContent);
    if (!mt) return;
    var h = +mt[1] % 12, m = +mt[2], s = +mt[3];

    var sa = unwrap(last.s, s * 6);
    var ma = unwrap(last.m, m * 6 + s * 0.1);
    var ha = unwrap(last.h, h * 30 + m * 0.5);
    last.s = sa; last.m = ma; last.h = ha;

    secH.style.transform = "rotate(" + sa + "deg)";
    minH.style.transform = "rotate(" + ma + "deg)";
    hourH.style.transform = "rotate(" + ha + "deg)";
  }

  // First render without animation so the hands don't sweep in from 12
  box.classList.add("no-anim");
  sync();
  void box.offsetWidth;
  box.classList.remove("no-anim");

  // Update whenever the digital text changes (same tick, same value)
  new MutationObserver(sync).observe(timeEl, { childList: true, characterData: true, subtree: true });
})();