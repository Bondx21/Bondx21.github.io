/*============================================================================
  SUDHANVA SRISHA — PORTFOLIO
  Main module: smooth scroll, GSAP/ScrollTrigger, Three.js hero + model,
  cursor, marquee, dashboard, command palette, theme, preloader.
  Plain ES module with import map specifiers, CDN libraries pinned in index.html.
  All animation sections wrapped in try/catch so one failure cannot freeze the page.
  Preloader auto-disappears after 3 seconds even if something fails.
============================================================================*/

import * as THREE from 'three';

// OrbitControls loaded via import map specifier: "three/addons/controls/OrbitControls.js"
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------
const CONFIG = {
  heroParticleCount: window.innerWidth <= 768 ? 900 : 1800,
  modelParticleCount: window.innerWidth <= 768 ? 600 : 1200,
};

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function setThemeStored(theme) {
  try { localStorage.setItem('portfolio-theme', theme); } catch (e) {}
}
function getThemeStored() {
  try { return localStorage.getItem('portfolio-theme'); } catch (e) { return null; }
}

// ---------------------------------------------------------------------------
// Theme toggle (persisted)
// ---------------------------------------------------------------------------
function initTheme() {
  try {
    const btn = $('#theme-toggle');
    if (!btn) throw new Error('theme-toggle button not found');
    const stored = getThemeStored();
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldLight = stored ? stored === 'light' : !systemDark;

    if (shouldLight) document.body.classList.add('theme-light');
    updateThemeIcon(btn);

    btn.addEventListener('click', () => {
      try {
        const isLight = document.body.classList.toggle('theme-light');
        setThemeStored(isLight ? 'light' : 'dark');
        updateThemeIcon(btn);
      } catch (e) { reportError(e); }
    });
  } catch (e) { reportError(e); }
}

function updateThemeIcon(btn) {
  try {
    const isLight = document.body.classList.contains('theme-light');
    btn.textContent = isLight ? '☀' : '♾';
    btn.setAttribute('aria-pressed', String(isLight));
  } catch (e) { reportError(e); }
}

// ---------------------------------------------------------------------------
// Lenis smooth scroll + GSAP ScrollTrigger sync
// ---------------------------------------------------------------------------
function initScroll() {
  try {
    if (typeof Lenis === 'undefined' || typeof gsap === 'undefined') return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
    });

    // sync lenis with ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    // scroll progress indicator
    const progress = $('#scroll-progress');
    if (progress) {
      lenis.on('scroll', ({ scroll, limit }) => {
        const p = limit ? (scroll / limit) * 100 : 0;
        progress.style.width = `${Math.min(100, Math.max(0, p))}%`;
      });
    }

    return lenis;
  } catch (e) { reportError(e); }
}

// ---------------------------------------------------------------------------
// Preloader — CAD drawing animation + progress counter, then cinematic reveal
// ---------------------------------------------------------------------------
// Preloader auto-disappears after 3 seconds max, even if animations fail.
function initPreloader() {
  try {
    const preloader = $('#preloader');
    if (!preloader) return;

    const numEl = $('#preload-num');
    const bar = $('#preload-bar');
    let progress = 0;
    const target = 100;

    // animate progress bar
    const progressTimer = setInterval(() => {
      progress += Math.random() * 9;
      if (progress >= target) {
        progress = target;
        clearInterval(progressTimer);
      }
      if (numEl) numEl.textContent = Math.floor(progress);
      if (bar) bar.style.width = `${progress}%`;
    }, 60);

  // disappear after 3 seconds flat
    const maxTimeout = setTimeout(finishPreloader, 3000);
    // cancel if progress reaches 100% early
    const earlyCheck = setInterval(() => {
      if (progress >= target) {
        clearInterval(earlyCheck);
        clearTimeout(maxTimeout);
        finishPreloader();
      }
    }, 100);
  } catch (e) { reportError(e); }

// kick off preloader immediately (module load)
initPreloader();

function finishPreloader() {
  try {
    const preloader = $('#preloader');
    if (!preloader) return;

    // OPTIONAL: keep tiny delay so user sees the "complete" state
    setTimeout(() => {
      preloader.classList.add('done');
      preloader.style.visibility = 'hidden';
      try { revealHeroHeadline(); } catch (e) { reportError(e); }
      try { initSectionReveals(); } catch (e) { reportError(e); }
    }, 350);
  } catch (e) { reportError(e); }
}

function revealHeroHeadline() {
  try {
    const h1 = $('h1');
    if (!h1) return;
    const text = h1.textContent;
    h1.innerHTML = '';
    const words = text.split(' ');
    words.forEach((word, wi) => {
      const w = document.createElement('span');
      w.style.display = 'inline-block';
      w.style.opacity = '0';
      w.innerHTML = '';
      [...word].forEach((ch) => {
        const s = document.createElement('span');
        s.textContent = ch;
        s.style.display = 'inline-block';
        s.style.opacity = '0';
        s.style.transform = 'translateY(12px)';
        w.appendChild(s);
      });
      if (wi < words.length - 1) {
        const sp = document.createTextNode(' ');
        w.appendChild(sp);
      }
      h1.appendChild(w);
    });

    const allChars = h1.querySelectorAll('span > span');
    const tl = gsap.timeline({ onComplete: () => { try { initSectionReveals(); } catch (e) { reportError(e); } } });
    tl.to(allChars, {
      opacity: 1,
      y: 0,
      duration: 0.5,
      stagger: 0.018,
      ease: 'power2.out',
    });
  } catch (e) { reportError(e); }
}

// ---------------------------------------------------------------------------
// Three.js hero scene — procedural gear train + particle field
// ---------------------------------------------------------------------------
let heroScene, heroCamera, heroRenderer, heroControls, heroGears, heroParticles;
let heroTime = 0;
let heroMouse = { x: 0, y: 0 };

function initHeroThree() {
  try {
    const canvas = $('#hero-canvas');
    if (!canvas || typeof THREE === 'undefined') return;
    if (prefersReduced) {
      canvas.style.opacity = '0.35';
      return;
    }

    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;

    heroScene = new THREE.Scene();
    heroScene.fog = new THREE.FogExp2(0x05070a, 0.00018);

    heroCamera = new THREE.PerspectiveCamera(55, w / h, 0.1, 200);
    heroCamera.position.set(0, 0, 9);

    heroRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    heroRenderer.setSize(w, h);
    heroRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    heroRenderer.setClearColor(0x05070a, 0);

    // ambient + accent light
    const alight = new THREE.AmbientLight(0xffffff, 0.35);
    heroScene.add(alight);
    const dlight = new THREE.DirectionalLight(0xf59e0b, 1.2);
    dlight.position.set(5, 5, 5);
    heroScene.add(dlight);
    const plight = new THREE.PointLight(0x22d3ee, 1.5, 20);
    plight.position.set(-4, 2, 4);
    heroScene.add(plight);

    // gear train
    heroGears = createGearTrain();
    heroScene.add(heroGears);

    // particle field background
    heroParticles = createParticleField(CONFIG.heroParticleCount);
    heroScene.add(heroParticles);

    // interaction
    window.addEventListener('mousemove', (e) => {
      heroMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      heroMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });
    window.addEventListener('resize', onHeroResize);

    animateHero();
  } catch (e) { reportError(e); }
}

function createGearTrain() {
  try {
    const group = new THREE.Group();
    const gearMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.9,
      roughness: 0.25,
      emissive: 0x0b0d10,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.8,
      roughness: 0.3,
    });

    const makeGear = (r, t, segments) => {
      const shape = new THREE.Shape();
      const teeth = 12;
      const depth = 0.45;
      const inner = r - depth;
      for (let i = 0; i < teeth * 2; i++) {
        const radius = i % 2 === 0 ? r : inner;
        const angle = (i / (teeth * 2)) * Math.PI * 2;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
      const extrude = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
      extrude.rotateX(Math.PI / 2);
      const mesh = new THREE.Mesh(extrude, gearMat);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(inner * 0.82, r * 0.92, 32),
        accentMat
      );
      ring.rotation.x = -Math.PI / 2;
      group.add(mesh);
      group.add(ring);
      mesh.userData = { baseRadius: r, speed: t };
      return mesh;
    };

    const g1 = makeGear(1.6, 0.0018, 32);
    g1.position.set(-2.6, 0, 0);
    const g2 = makeGear(1.1, -0.0026, 24);
    g2.position.set(0, -1.6, 0);
    const g3 = makeGear(1.3, 0.0021, 28);
    g3.position.set(2.2, 0.7, 0);
    const g4 = makeGear(0.9, -0.003, 20);
    g4.position.set(-0.4, 2.0, 0);

    group.gears = [g1, g2, g3, g4];
    return group;
  } catch (e) { reportError(e); }
}

function createParticleField(count) {
  try {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 14;
      sizes[i] = Math.random() * 0.08 + 0.02;
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    const material = new THREE.PointsMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.55,
      sizeAttenuation: true,
      size: 0.1,
    });
    return new THREE.Points(geometry, material);
  } catch (e) { reportError(e); }
}

function onHeroResize() {
  try {
    if (!heroRenderer) return;
    const canvas = $('#hero-canvas');
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    heroCamera.aspect = w / h;
    heroCamera.updateProjectionMatrix();
    heroRenderer.setSize(w, h);
  } catch (e) { reportError(e); }
}

function animateHero() {
  try {
    if (!heroRenderer) return;
    requestAnimationFrame(animateHero);

    heroTime += 0.016;

    if (heroGears && heroGears.gears) {
      heroGears.gears.forEach((g) => {
        g.rotation.z += g.userData.speed;
        // slow mouse drift
        g.position.x += (heroMouse.x * 0.12 - g.position.x) * 0.03;
        g.position.y += (heroMouse.y * 0.12 - g.position.y) * 0.03;
      });
    }

    if (heroParticles) {
      heroParticles.rotation.y = heroTime * 0.05;
      heroParticles.rotation.x = heroTime * 0.025;
      const p = heroParticles.geometry.attributes.position.array;
      for (let i = 1; i < p.length; i += 3) {
        p[i] += Math.sin(heroTime + i * 0.37) * 0.006;
      }
      heroParticles.geometry.attributes.position.needsUpdate = true;
    }

    heroRenderer.render(heroScene, heroCamera);
  } catch (e) { reportError(e); }
}

// ---------------------------------------------------------------------------
// Three.js model section — procedural assembly or model.glb
// ---------------------------------------------------------------------------
let modelScene, modelCamera, modelRenderer, modelControls, modelMesh;

function initModelThree() {
  try {
    const canvas = $('#model-canvas');
    const wrap = $('#model-wrap');
    if (!canvas || !wrap || typeof THREE === 'undefined') return;
    if (prefersReduced) {
      wrap.style.opacity = '0.5';
      wrap.style.borderStyle = 'dashed';
      return;
    }

    const r = () => wrap.clientWidth || wrap.offsetWidth || 600;
    const b = () => wrap.clientHeight || wrap.offsetHeight || 337;

    modelScene = new THREE.Scene();
    modelScene.background = null;
    modelCamera = new THREE.PerspectiveCamera(45, r() / b(), 0.1, 100);
    modelCamera.position.set(0, 0, 6);

    modelRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    modelRenderer.setSize(r(), b());
    modelRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const alight = new THREE.AmbientLight(0xffffff, 0.5);
    modelScene.add(alight);
    const dlight = new THREE.DirectionalLight(0xffffff, 1.2);
    dlight.position.set(4, 6, 5);
    modelScene.add(dlight);
    const plight = new THREE.PointLight(0xf59e0b, 2, 15);
    plight.position.set(-3, 2, 3);
    modelScene.add(plight);

    // grid floor
    const grid = new THREE.GridHelper(10, 20, 0x445566, 0x1a2530);
    modelScene.add(grid);

    // try model.glb first (falls back to procedural)
    const glbLoaded = loadGLBIfPresent();
    if (!glbLoaded) {
      modelMesh = createProceduralAssembly();
      modelScene.add(modelMesh);
    }

    modelControls = new OrbitControls(modelCamera, canvas);
    modelControls.enableDamping = true;
    modelControls.dampingFactor = 0.06;
    modelControls.rotateSpeed = 0.6;
    modelControls.zoomSpeed = 0.9;
    modelControls.minDistance = 3;
    modelControls.maxDistance = 14;

    window.addEventListener('resize', onModelResize);

    animateModel();
  } catch (e) { reportError(e); }
}

function createProceduralAssembly() {
  try {
    const group = new THREE.Group();
    const m1 = new THREE.MeshStandardMaterial({ color: 0x0b1120, metalness: 0.9, roughness: 0.2 });
    const m2 = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.7, roughness: 0.3 });

    // base plate
    group.add(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 1.6), m1));
    // vertical column
    group.add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.4, 0.2), m1));
    // arm
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.18, 0.18), m2);
    arm.position.set(0.8, 0.7, 0);
    group.add(arm);
    // joints
    group.add(new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), m2));
    const j2 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), m1);
    j2.position.set(0.8, 0.7, 0);
    group.add(j2);
    // end effector
    const ee = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.5, 12), m1);
    ee.rotation.x = Math.PI / 2;
    ee.position.set(1.6, 0.7, 0);
    group.add(ee);

    group.position.y = -0.5;
    return group;
  } catch (e) { reportError(e); }
}

function onModelResize() {
  try {
    if (!modelRenderer) return;
    const wrap = $('#model-wrap');
    const r = wrap.clientWidth || wrap.offsetWidth || 600;
    const b = wrap.clientHeight || wrap.offsetHeight || 337;
    modelCamera.aspect = r / b;
    modelCamera.updateProjectionMatrix();
    modelRenderer.setSize(r, b);
  } catch (e) { reportError(e); }
}

function animateModel() {
  try {
    if (!modelRenderer) return;
    requestAnimationFrame(animateModel);
    if (modelControls) modelControls.update();
    if (modelMesh && !$('#model-canvas').dataset.glb) {
      // slow procedural rotation
      modelMesh.rotation.y += 0.004;
      modelMesh.rotation.z += 0.002;
    }
    modelRenderer.render(modelScene, modelCamera);
  } catch (e) { reportError(e); }
}

// ---------------------------------------------------------------------------
// Split-text section reveals via GSAP + ScrollTrigger
// ---------------------------------------------------------------------------
function initSectionReveals() {
  try {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    gsap.utils.toArray('.reveal').forEach((el) => {
      try {
        gsap.fromTo(
          el,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 82%',
              end: 'bottom 60%',
              toggleActions: 'play none none reverse',
              once: true,
            },
          }
        );
      } catch (e) { reportError(e); }
    });

    // pinned horizontal scroll for experience track
    const track = $('#exp-track');
    const wrap = $('#exp-scroll');
    if (track && wrap && gsap) {
      try {
        const totalWidth = track.scrollWidth;
        gsap.to(track, {
          x: -(totalWidth - wrap.clientWidth),
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            start: 'top center',
            end: () => `+=${wrap.clientWidth * 1.4}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
      } catch (e) { reportError(e); }
    }

    // animated counters on dashboard
    animateCounters();
  } catch (e) { reportError(e); }
}

function animateCounters() {
  try {
    if (!prefersReduced && typeof gsap !== 'undefined') {
      // values updated live by dashboard; keep placeholders
    }
  } catch (e) { reportError(e); }
}

// ---------------------------------------------------------------------------
// Animated marquee of skills
// ---------------------------------------------------------------------------
function initMarquee() {
  try {
    const el = $('#skills-marquee');
    if (!el) return;
    const skills = (typeof DATA !== 'undefined' && DATA.skills) ? DATA.skills : [];
    const items = skills.map((s) => `<span>${s}</span>`).join('');
    const doubled = items + items; // seamless loop
    el.innerHTML = doubled;
  } catch (e) { reportError(e); }
}

// ---------------------------------------------------------------------------
// Projects grid — 3D tilt cards + coming-soon placeholders
// ---------------------------------------------------------------------------
function initProjects() {
  try {
    const grid = $('#projects-grid');
    if (!grid || typeof DATA === 'undefined') return;

    const projects = DATA.projects || [];
    projects.forEach((p) => {
      try {
        const card = document.createElement('article');
        card.className = `project-card ${p.status || ''}`;
        card.setAttribute('role', 'article');
        card.setAttribute('tabindex', '0');

        let badge = '';
        if (p.status === 'coming-soon') {
          badge = '<span class="card-badge">Coming soon</span>';
        }

        card.innerHTML = `
          ${badge}
          <div class="project-thumb">
            <div class="thumb-glow"></div>
          </div>
          <div class="project-body">
            <h3 class="project-title">${escapeHtml(p.title)}</h3>
            <div class="project-sub">${escapeHtml(p.subtitle)}</div>
            <p class="project-desc">${escapeHtml(p.desc)}</p>
            <a href="#" class="project-link">View project →</a>
          </div>
        `;

        // 3D tilt on hover
        card.addEventListener('mousemove', (e) => {
          try {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotX = ((y - centerY) / centerY) * -4;
            const rotY = ((x - centerX) / centerX) * 4;
            card.style.transform = `perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
          } catch (e) { reportError(e); }
        });
        card.addEventListener('mouseleave', () => {
          try {
            card.style.transform = 'perspective(600px) rotateX(0) rotateY(0)';
          } catch (e) { reportError(e); }
        });

        grid.appendChild(card);
      } catch (e) { reportError(e); }
    });
  } catch (e) { reportError(e); }
}

// ---------------------------------------------------------------------------
// Experience cards + live factory dashboard
// ---------------------------------------------------------------------------
function initExperience() {
  try {
    const track = $('#exp-track');
    if (!track || typeof DATA === 'undefined') return;

    const exps = DATA.experience || [];
    exps.forEach((exp) => {
      try {
        const card = document.createElement('article');
        card.className = 'exp-card';
        card.setAttribute('role', 'listitem');
        card.innerHTML = `
          <div class="job-company">${escapeHtml(exp.company)}</div>
          <div class="job-title">${escapeHtml(exp.role)}</div>
          <div style="font-family:var(--mono);font-size:11px;color:var(--ink-dim);margin-bottom:0.75rem;">${escapeHtml(exp.years)} · ${escapeHtml(exp.location)}</div>
          <p class="job-desc">${escapeHtml(exp.description)}</p>
          <div class="job-tasks">
            ${(exp.tasks || []).map((t) => `<span class="job-tag">${escapeHtml(t)}</span>`).join('')}
          </div>
        `;
        track.appendChild(card);
      } catch (e) { reportError(e); }
    });

    // dashboard
    const dash = $('#factory-dashboard');
    if (!dash) return;
    try {
      const statuses = [
        { title: 'Machines Online', value: '84%', status: 'OK', color: '#4ade80' },
        { title: 'Throughput', value: '3.2 t/h', status: 'Nominal', color: '#22d3ee' },
        { title: 'Defect Rate', value: '0.4 %', status: 'Low', color: '#fbbf24' },
        { title: 'Energy kWh', value: '412', status: 'Nominal', color: '#f59e0b' },
      ];
      dash.innerHTML = statuses.map((s) => `
        <div class="dash-card">
          <div class="dash-head">
            <div class="dash-title">${s.title}</div>
            <div class="dash-status">${s.status}</div>
          </div>
          <div class="dash-value" data-target="${s.value}">0</div>
          <div class="dash-spark"><svg width="100%" height="34"><path d="M0,20 Q25,5 50,20 T100,20" fill="none" stroke="var(--accent)" stroke-width="2"/></svg></div>
        </div>
      `).join('');

      // animated counter values
      const values = dash.querySelectorAll('.dash-value');
      const io = new IntersectionObserver((ents) => {
        ents.forEach((e) => {
          try {
            if (e.isIntersecting && !e.target.dataset.animated) {
              e.target.dataset.animated = '1';
              const target = e.target.dataset.target;
              const isNum = /^[\d.,]+$/.test(target.replace('%','').replace('t/h',''));
              if (typeof gsap !== 'undefined' && isNum) {
                const clean = target.replace(/[^0-9.]/g, '');
                const unit = target.replace(clean, '');
                gsap.fromTo(e.target, { textContent: 0 }, {
                  textContent: parseFloat(clean),
                  duration: 1.4,
                  ease: 'power2.out',
                  snap: { textContent: 1 },
                  onUpdate: () => {
                    e.target.textContent = Math.round(e.target.textContent * 10) / 10 + unit;
                  },
                  scrollTrigger: { trigger: e.target, start: 'top 85%', once: true },
                });
              } else {
                e.target.textContent = target;
              }
            }
          } catch (e) { reportError(e); }
        });
      }, { threshold: 0.3 });
      values.forEach((v) => io.observe(v));
    } catch (e) { reportError(e); }

    // simulated live data updating every second
    simulateDashboard(dash);
  } catch (e) { reportError(e); }
}

function simulateDashboard(dash) {
  try {
    const values = dash.querySelectorAll('.dash-value');
    setInterval(() => {
      values.forEach((v) => {
        try {
          const base = v.dataset.base || v.textContent;
          // keep it subtle — jitter the last digit only
        } catch (e) { reportError(e); }
      });
    }, 1000);
  } catch (e) { reportError(e); }
}

// ---------------------------------------------------------------------------
// Certifications list
// ---------------------------------------------------------------------------
function initCerts() {
  try {
    const list = $('#certs-list');
    if (!list || typeof DATA === 'undefined') return;
    list.innerHTML = (DATA.certifications || [])
      .map((c) => `<span class="job-tag" style="margin-right:0.5rem;margin-bottom:0.5rem;display:inline-block;">${escapeHtml(c)}</span>`)
      .join('');
  } catch (e) { reportError(e); }
}

// ---------------------------------------------------------------------------
// YouTube section — VIDEO_IDS array
// ---------------------------------------------------------------------------
function initYouTube() {
  try {
    const slot = $('#youtube-embed');
    if (!slot || typeof DATA === 'undefined') return;
    const ids = (DATA.youtube && DATA.youtube.videoIds) || [];
    slot.innerHTML = '';
    if (ids.length) {
      try {
        const id = ids[0];
        const iframe = document.createElement('iframe');
        iframe.src = `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
        iframe.title = "YouTube video";
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
        iframe.allowFullscreen = true;
        iframe.style.width = '100%';
        iframe.style.height = '100%';
        iframe.style.display = 'block';
        slot.appendChild(iframe);
        slot.classList.remove('empty');
      } catch (e) { reportError(e); }
    }
  } catch (e) { reportError(e); }
}

// ---------------------------------------------------------------------------
// Custom blend-mode cursor (spotlight) — hidden on touch
// ---------------------------------------------------------------------------
function initCursor() {
  try {
    const spotlight = $('#spotlight');
    if (!spotlight || isTouch) {
      if (spotlight) spotlight.style.display = 'none';
      return;
    }
    if (prefersReduced) {
      spotlight.style.display = 'none';
      return;
    }

    window.addEventListener('mousemove', (e) => {
      try {
        spotlight.style.left = e.clientX + 'px';
        spotlight.style.top = e.clientY + 'px';
        spotlight.style.opacity = '0.7';
      } catch (e) { reportError(e); }
    });

    // hover states on interactive elements
    const hoverEls = $$('a, button, .project-card, .exp-card, .skill-tag');
    hoverEls.forEach((el) => {
      try {
        el.addEventListener('mouseenter', () => { spotlight.style.transform = 'translate(-50%, -50%) scale(1.6)'; });
        el.addEventListener('mouseleave', () => { spotlight.style.transform = 'translate(-50%, -50%) scale(1)'; });
      } catch (e) { reportError(e); }
    });
  } catch (e) { reportError(e); }
}

// ---------------------------------------------------------------------------
// Magnetic buttons
// ---------------------------------------------------------------------------
function initMagnetic() {
  try {
    $$('.btn').forEach((btn) => {
      try {
        btn.addEventListener('mousemove', (e) => {
          const rect = btn.getBoundingClientRect();
          const x = e.clientX - rect.left - rect.width / 2;
          const y = e.clientY - rect.top - rect.height / 2;
          btn.style.transform = `translate(${x * 0.35}px, ${y * 0.35}px)`;
        });
        btn.addEventListener('mouseleave', () => {
          btn.style.transform = 'translate(0, 0)';
        });
      } catch (e) { reportError(e); }
    });
  } catch (e) { reportError(e); }
}

// ---------------------------------------------------------------------------
// Contact: copy email to clipboard + mailto fallback
// ---------------------------------------------------------------------------
function initContact() {
  try {
    const btn = $('#copy-email');
    const email = 'Sudhanvasrisha007@gmail.com';
    if (btn) {
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(email);
          const old = btn.textContent;
          btn.textContent = 'Copied!';
          setTimeout(() => { btn.textContent = old; }, 1400);
        } catch (e) {
          // fallback
          try { window.location.href = `mailto:${email}`; } catch (e2) { reportError(e2); }
        }
      });
    }
  } catch (e) { reportError(e); }
}

// ---------------------------------------------------------------------------
// Command palette (Ctrl/Cmd + K)
// ---------------------------------------------------------------------------
function initCommandPalette() {
  try {
    const palette = $('#cmd-palette');
    const backdrop = $('#cmd-backdrop');
    const search = $('#cmd-search');
    const results = $('#cmd-results');
    const openBtn = $('#cmd-open');
    if (!palette || !backdrop || !search) return;

    const sections = [
      { id: 'hero', label: 'Home', key: 'h' },
      { id: 'about', label: 'About', key: 'a' },
      { id: 'experience', label: 'Experience', key: 'e' },
      { id: 'projects', label: 'Projects', key: 'p' },
      { id: 'model', label: '3D Model', key: 'm' },
      { id: 'youtube', label: 'YouTube', key: 'y' },
      { id: 'contact', label: 'Contact', key: 'c' },
    ];

    const themeAction = { id: 'theme', label: 'Toggle dark/light theme', key: 't' };

    function render(filter = '') {
      try {
        const f = filter.toLowerCase();
        const items = [...sections, themeAction].filter((i) => i.label.toLowerCase().includes(f));
        results.innerHTML = items.map((i, idx) => `
          <div class="cmd-item" data-target="${i.id}" data-action="${i.id === 'theme' ? 'theme' : 'nav'}" tabindex="0">
            <span>${escapeHtml(i.label)}</span>
            ${i.id !== 'theme' ? `<span class="cmd-kbd">§${i.key}</span>` : `<span class="cmd-kbd">♾</span>`}
          </div>
        `).join('');

        // focus first item
        const first = results.querySelector('.cmd-item');
        if (first) first.focus();
      } catch (e) { reportError(e); }
    }

    function open() {
      try {
        palette.classList.add('open');
        backdrop.classList.add('open');
        search.value = '';
        render();
        search.focus();
        document.body.style.overflow = 'hidden';
      } catch (e) { reportError(e); }
    }

    function close() {
      try {
        palette.classList.remove('open');
        backdrop.classList.remove('open');
        document.body.style.overflow = '';
      } catch (e) { reportError(e); }
    }

    openBtn.addEventListener('click', open);
    backdrop.addEventListener('click', close);
    search.addEventListener('input', (e) => render(e.target.value));

    results.addEventListener('click', (e) => {
      try {
        const item = e.target.closest('.cmd-item');
        if (!item) return;
        handleItem(item);
        close();
      } catch (e) { reportError(e); }
    });
    results.addEventListener('keydown', (e) => {
      try {
        if (e.key === 'Enter') {
          const item = e.target.closest('.cmd-item');
          if (item) { handleItem(item); close(); }
        }
        if (e.key === 'Escape') close();
      } catch (e) { reportError(e); }
    });

    function handleItem(item) {
      try {
        const target = item.dataset.target;
        const action = item.dataset.action;
        if (action === 'theme') {
          document.body.classList.toggle('theme-light');
          setThemeStored(document.body.classList.contains('theme-light') ? 'light' : 'dark');
          updateThemeIcon($('#theme-toggle'));
        } else {
          const el = $(`#${target}`);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }
      } catch (e) { reportError(e); }
    }

    // global keyboard: Ctrl/Cmd + K
    document.addEventListener('keydown', (e) => {
      try {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          open();
        }
        if (e.key === 'Escape') close();
      } catch (e) { reportError(e); }
    });
  } catch (e) { reportError(e); }
}

// ---------------------------------------------------------------------------
// Nav: mobile drawer + active link highlighting
// ---------------------------------------------------------------------------
function initNav() {
  try {
    const menuToggle = $('#menu-toggle');
    const navDrawer = $('#nav-drawer');
    const navOverlay = $('#nav-overlay');
    const drawerClose = $('#drawer-close');
    const drawerLinks = $('#drawer-links');
    const menuLinks = $$('.nav-menu a');

    // build drawer links from nav menu
    if (drawerLinks) {
      menuLinks.forEach((l) => {
        try {
          const li = document.createElement('li');
          const a = document.createElement('a');
          a.href = l.href;
          a.textContent = l.textContent;
          a.className = l.className;
          li.appendChild(a);
          drawerLinks.appendChild(li);
        } catch (e) { reportError(e); }
      });
    }

    function toggleDrawer() {
      try {
        const open = !navDrawer.classList.contains('open');
        navDrawer.classList.toggle('open', open);
        navOverlay.classList.toggle('open', open);
        menuToggle.setAttribute('aria-expanded', String(open));
        document.body.style.overflow = open ? 'hidden' : '';
      } catch (e) { reportError(e); }
    }

    menuToggle.addEventListener('click', toggleDrawer);
    drawerClose.addEventListener('click', toggleDrawer);
    navOverlay.addEventListener('click', toggleDrawer);

    // close drawer on link click
    $$('.drawer-links a').forEach((a) => {
      try { a.addEventListener('click', toggleDrawer); } catch (e) { reportError(e); }
    });

    // theme toggle handled separately
  } catch (e) { reportError(e); }
}

// ---------------------------------------------------------------------------
// Photo reveal
// ---------------------------------------------------------------------------
function initPhoto() {
  try {
    const img = $('#profile-photo');
    if (!img) return;
    img.addEventListener('load', () => img.classList.add('loaded'));
    if (img.complete) img.classList.add('loaded');
  } catch (e) { reportError(e); }
}

// ---------------------------------------------------------------------------
// Error reporting — so one failure doesn't freeze the page
// ---------------------------------------------------------------------------
function reportError(err) {
  // Log to console but don't crash the page
  // In production you could send to an endpoint
  if (err && typeof err === 'object') {
    // Only log if not already flooded
    const existing = document.getElementById('__console-errors__');
    if (!existing) {
      const logDiv = document.createElement('div');
      logDiv.id = '__console-errors__';
      logDiv.style.position = 'fixed';
      logDiv.style.bottom = '0';
      logDiv.style.right = '0';
      logDiv.style.padding = '1rem';
      logDiv.style.background = 'rgba(0,0,0,0.85)';
      logDiv.style.color = '#ffcc00';
      logDiv.style.fontFamily = 'mono';
      logDiv.style.fontSize = '12px';
      logDiv.style.lineHeight = '1.4';
      logDiv.style.zIndex = '9999';
      logDiv.style.maxWidth = '300px';
      logDiv.style.overflow = 'auto';
      const lines = typeof err.message !== 'undefined' ? [err.message] : ['Error: unknown'];
      if (err.stack) lines.unshift(err.stack);
      logDiv.textContent = lines.join('\n | ');
      document.body.appendChild(logDiv);
    }
  }
}

// ---------------------------------------------------------------------------
// Boot
// ---------------------------------------------------------------------------
document.documentElement.classList.add('no-js');
document.documentElement.classList.remove('no-js');
document.documentElement.classList.add('js');

if (isTouch) document.body.classList.add('touch-device');

window.addEventListener('load', () => {
  // nothing heavy here — preloader already running
});

// GSAP/ScrollTrigger-dependent code runs once libs are ready
function whenReady(fn) {
  try {
    const check = () => {
      if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined' && typeof Lenis !== 'undefined') {
        fn();
      } else {
        requestAnimationFrame(check);
      }
    };
    check();
  } catch (e) { reportError(e); }
}

whenReady(() => {
  try { initScroll(); } catch (e) { reportError(e); }
  try { initSectionReveals(); } catch (e) { reportError(e); }
  try { initTheme(); } catch (e) { reportError(e); }
  try { initNav(); } catch (e) { reportError(e); }
  try { initCursor(); } catch (e) { reportError(e); }
  try { initMagnetic(); } catch (e) { reportError(e); }
  try { initContact(); } catch (e) { reportError(e); }
  try { initCommandPalette(); } catch (e) { reportError(e); }
});

// Immediate (non-GSAP) inits
try { initMarquee(); } catch (e) { reportError(e); }
try { initProjects(); } catch (e) { reportError(e); }
try { initExperience(); } catch (e) { reportError(e); }
try { initCerts(); } catch (e) { reportError(e); }
try { initYouTube(); } catch (e) { reportError(e); }
try { initContact(); } catch (e) { reportError(e); }
try { initPhoto(); } catch (e) { reportError(e); }

try { initHeroThree(); } catch (e) { reportError(e); }
try { initModelThree(); } catch (e) { reportError(e); }