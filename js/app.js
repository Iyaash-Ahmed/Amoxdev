/* ============================================================
   AmoxDev — app.js
   Theme toggle · custom cursor · magnetic buttons · reveals ·
   navbar · counters · tilt · contact form · toast
   ============================================================ */
(function () {
  "use strict";

  const root = document.documentElement;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Theme toggle (persisted in localStorage) ---------- */
  const THEME_KEY = "amoxdev-theme";

  function applyTheme(theme) {
    root.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }

  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme) {
    root.dataset.theme = savedTheme;
  } else if (window.matchMedia("(prefers-color-scheme: light)").matches) {
    root.dataset.theme = "light";
  }

  $("#theme-toggle").addEventListener("click", () => {
    applyTheme(root.dataset.theme === "dark" ? "light" : "dark");
  });

  /* ---------- Preloader ---------- */
  (function preloader() {
    const el = $("#preloader");
    if (!el) return;

    if (reducedMotion) {
      el.remove();
      return;
    }

    document.body.classList.add("loading");
    const fill = $("#preloader-fill");
    const count = $("#preloader-count");
    const MIN_TIME = 1500; // let the animation breathe even on instant loads
    const start = performance.now();

    let loaded = document.readyState === "complete";
    window.addEventListener("load", () => (loaded = true), { once: true });

    let progress = 0;
    (function tick() {
      // Creep toward 90% while assets load, then race to 100%
      const target = loaded ? 100 : 90;
      progress = Math.min(progress + (target - progress) * 0.05 + 0.2, 100);
      fill.style.width = progress + "%";
      count.textContent = Math.floor(progress) + "%";

      if (progress >= 99.5 && performance.now() - start >= MIN_TIME) {
        fill.style.width = "100%";
        count.textContent = "100%";
        setTimeout(finish, 300);
      } else {
        requestAnimationFrame(tick);
      }
    })();

    function finish() {
      el.classList.add("done");
      document.body.classList.remove("loading");
      // Let the page know it can start its entrance animations
      document.dispatchEvent(new Event("amox:ready"));
      setTimeout(() => el.remove(), 1000);
    }
  })();

  /* ---------- Starfield background ---------- */
  (function starfield() {
    const canvas = $("#stars");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const DPR = Math.min(window.devicePixelRatio || 1, 2);

    let W = 0, H = 0;
    let stars = [];
    let meteors = [];
    let nextMeteor = 2000 + Math.random() * 4000;
    let parallaxX = 0, parallaxY = 0, targetPX = 0, targetPY = 0;

    function resize() {
      W = innerWidth;
      H = innerHeight;
      canvas.width = W * DPR;
      canvas.height = H * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      buildStars();
    }

    function buildStars() {
      const count = Math.min(Math.floor((W * H) / 4500), 420);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 0.4 + Math.random() * 1.1,
        bright: Math.random() < 0.08,          // a few standout glowing stars
        base: 0.25 + Math.random() * 0.75,     // base brightness
        phase: Math.random() * Math.PI * 2,    // twinkle offset
        twinkle: 0.4 + Math.random() * 1.6,    // twinkle speed
        depth: 0.2 + Math.random() * 0.8,      // parallax layer
        amp: 4 + Math.random() * 14,           // up/down float distance
        bobSpeed: 0.15 + Math.random() * 0.5,  // up/down float speed
        bobPhase: Math.random() * Math.PI * 2, // so dots don't move in sync
      }));
    }

    function spawnMeteor() {
      const fromLeft = Math.random() < 0.5;
      meteors.push({
        x: fromLeft ? -60 : Math.random() * W,
        y: fromLeft ? Math.random() * H * 0.4 : -40,
        vx: 6 + Math.random() * 5,
        vy: 3 + Math.random() * 3,
        life: 1,
      });
    }

    function starColor() {
      return root.dataset.theme === "light" ? "40, 45, 80" : "255, 255, 255";
    }

    let last = performance.now();
    function frame(now) {
      const dt = Math.min(now - last, 50);
      last = now;
      const t = now / 1000;
      const rgb = starColor();
      const lightMode = root.dataset.theme === "light";

      // Ease parallax toward mouse position
      parallaxX += (targetPX - parallaxX) * 0.04;
      parallaxY += (targetPY - parallaxY) * 0.04;

      ctx.clearRect(0, 0, W, H);

      for (const s of stars) {
        // Floating motion: bob up & down with a light sideways sway
        const bob = Math.sin(t * s.bobSpeed * 2 + s.bobPhase) * s.amp;
        const sway = Math.cos(t * s.bobSpeed + s.bobPhase) * s.amp * 0.35;

        const a = s.base * (0.5 + 0.5 * Math.sin(t * s.twinkle + s.phase));
        const alpha = lightMode ? a * 0.5 : a;
        const x = s.x + sway + parallaxX * s.depth;
        const y = s.y + bob + parallaxY * s.depth;

        if (s.bright && !lightMode) {
          ctx.fillStyle = `rgba(${rgb}, ${alpha * 0.18})`;
          ctx.beginPath();
          ctx.arc(x, y, s.r * 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shooting stars
      nextMeteor -= dt;
      if (nextMeteor <= 0) {
        spawnMeteor();
        nextMeteor = 3500 + Math.random() * 6000;
      }
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx * (dt / 16.7);
        m.y += m.vy * (dt / 16.7);
        m.life -= 0.012 * (dt / 16.7);
        if (m.life <= 0 || m.x > W + 80 || m.y > H + 80) {
          meteors.splice(i, 1);
          continue;
        }
        const tail = 14;
        const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * tail, m.y - m.vy * tail);
        grad.addColorStop(0, `rgba(${rgb}, ${0.85 * m.life})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * tail, m.y - m.vy * tail);
        ctx.stroke();
      }

      requestAnimationFrame(frame);
    }

    window.addEventListener("resize", resize);
    if (finePointer) {
      window.addEventListener("mousemove", (e) => {
        targetPX = (e.clientX / W - 0.5) * -24;
        targetPY = (e.clientY / H - 0.5) * -16;
      });
    }

    resize();
    if (reducedMotion) {
      // Static sky: draw one frame's worth of stars, no animation loop
      const rgb = starColor();
      for (const s of stars) {
        ctx.fillStyle = `rgba(${rgb}, ${s.base})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      requestAnimationFrame(frame);
    }
  })();

  /* ---------- Custom cursor + spotlight ---------- */
  const dot = $(".cursor-dot");
  const ring = $(".cursor-ring");
  const spotlight = $(".spotlight");

  if (finePointer && !reducedMotion) {
    let mx = innerWidth / 2, my = innerHeight / 3;
    let rx = mx, ry = my;

    window.addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
      spotlight.style.setProperty("--mx", mx + "px");
      spotlight.style.setProperty("--my", my + "px");
    });

    (function animateRing() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(animateRing);
    })();

    // Grow the ring over interactive elements (works for dynamic content too)
    const HOVER_SEL = "a, button, .chip, .project-card, input, textarea, select, label";
    document.addEventListener("mouseover", (e) => {
      if (e.target.closest(HOVER_SEL)) ring.classList.add("is-hover");
    });
    document.addEventListener("mouseout", (e) => {
      if (e.target.closest(HOVER_SEL)) ring.classList.remove("is-hover");
    });
  } else {
    dot.remove();
    ring.remove();
  }

  /* ---------- Magnetic buttons ---------- */
  function makeMagnetic(el) {
    const strength = 0.35;
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transition = "transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)";
      el.style.transform = "";
      setTimeout(() => (el.style.transition = ""), 500);
    });
  }

  if (finePointer && !reducedMotion) {
    $$("[data-magnetic]").forEach(makeMagnetic);
    // Expose for dynamically rendered elements (project cards / modal)
    window.__makeMagnetic = makeMagnetic;
  }

  /* ---------- 3D tilt effect ---------- */
  function makeTilt(el) {
    if (!finePointer || reducedMotion) return;
    const MAX = 8;
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${-py * MAX}deg) rotateY(${px * MAX}deg) translateY(-4px)`;
    });
    el.addEventListener("mouseleave", () => {
      el.style.transition = "transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)";
      el.style.transform = "";
      setTimeout(() => (el.style.transition = ""), 600);
    });
  }
  $$("[data-tilt]").forEach(makeTilt);
  window.__makeTilt = makeTilt;

  /* ---------- Scroll reveal ---------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  function startReveals() {
    $$(".reveal").forEach((el) => revealObserver.observe(el));
  }
  // Hold the entrance animations until the preloader curtain lifts
  if (document.body.classList.contains("loading")) {
    document.addEventListener("amox:ready", startReveals, { once: true });
  } else {
    startReveals();
  }

  /* ---------- Animated counters ---------- */
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const duration = 1400;
        const start = performance.now();
        (function tick(now) {
          const p = Math.min((now - start) / duration, 1);
          el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(tick);
        })(start);
        counterObserver.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );
  $$(".stat-num").forEach((el) => counterObserver.observe(el));

  /* ---------- My Stack: replayable scroll reveal + click pop ---------- */
  const stackRows = $$(".stack-items");

  // Stagger delay per pill within its row
  stackRows.forEach((row) => {
    $$(".tech-pill", row).forEach((pill, i) => {
      pill.style.setProperty("--d", (i * 0.055).toFixed(3) + "s");
    });
  });

  // Unlike .reveal, this observer keeps watching — the animation replays
  // every time the row scrolls back into view (down OR up)
  const stackObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        $$(".tech-pill", entry.target).forEach((pill) => {
          pill.classList.toggle("in", entry.isIntersecting);
        });
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -20px 0px" }
  );
  stackRows.forEach((row) => stackObserver.observe(row));

  // Click → bouncy pop animation
  document.addEventListener("click", (e) => {
    const pill = e.target.closest(".tech-pill");
    if (!pill) return;
    pill.classList.remove("pop");
    void pill.offsetWidth; // restart the animation
    pill.classList.add("pop");
    pill.addEventListener("animationend", () => pill.classList.remove("pop"), { once: true });
  });

  /* ---------- Navbar: scrolled state + active link + mobile menu ---------- */
  const navbar = $("#navbar");
  const navLinks = $("#nav-links");
  const hamburger = $("#hamburger");

  function onScroll() {
    navbar.classList.toggle("scrolled", window.scrollY > 40);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  hamburger.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    hamburger.classList.toggle("open", open);
    hamburger.setAttribute("aria-expanded", String(open));
  });

  navLinks.addEventListener("click", (e) => {
    if (e.target.matches(".nav-link")) {
      navLinks.classList.remove("open");
      hamburger.classList.remove("open");
      hamburger.setAttribute("aria-expanded", "false");
    }
  });

  // Highlight the nav link of the section in view
  const sections = $$("main section[id]");
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        $$(".nav-link").forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => sectionObserver.observe(s));

  /* ---------- Hero parallax ---------- */
  const heroVisual = $(".hero-visual");
  if (heroVisual && finePointer && !reducedMotion) {
    $(".hero").addEventListener("mousemove", (e) => {
      const x = (e.clientX / innerWidth - 0.5) * 18;
      const y = (e.clientY / innerHeight - 0.5) * 14;
      heroVisual.style.transform = `translate(${x}px, ${y}px)`;
    });
  }

  /* ---------- Toast ---------- */
  const toast = $("#toast");
  let toastTimer;
  window.showToast = function (msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3500);
  };

  /* ---------- Contact form (opens the visitor's email app) ---------- */
  $("#contact-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#cf-name").value.trim();
    const email = $("#cf-email").value.trim();
    const message = $("#cf-message").value.trim();
    const subject = encodeURIComponent(`Project inquiry from ${name}`);
    const body = encodeURIComponent(`Hi AmoxDev,\n\n${message}\n\n— ${name}\n${email}`);
    window.location.href = `mailto:iyaashahmed7@gmail.com?subject=${subject}&body=${body}`;
    window.showToast("Opening your email app… 📨");
  });

  /* ---------- Footer year ---------- */
  $("#year").textContent = new Date().getFullYear();
})();
