/* Portfolio interactions — vanilla JS, no dependencies */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.body.classList.add("is-loading");

  /* ---------- 1. Split hero text into chars ---------- */
  $$("[data-split]").forEach((line, lineIndex) => {
    const text = line.textContent.trim();
    line.textContent = "";
    [...text].forEach((ch, i) => {
      const span = document.createElement("span");
      span.className = "char";
      span.textContent = ch === " " ? "\u00A0" : ch;
      span.style.setProperty("--c", i + lineIndex * 6);
      line.appendChild(span);
    });
  });

  /* ---------- 2. Loader ---------- */
  const loader = $("#loader");
  const loaderCount = $("#loaderCount");
  const loaderBar = $("#loaderBar");
  let loaderDone = false;

  function finishLoad() {
    if (loaderDone) return;
    loaderDone = true;
    loader.classList.add("is-done");
    document.body.classList.remove("is-loading");
    revealInView();
  }

  let seenSite = false;
  try {
    seenSite = sessionStorage.getItem("qm-seen") === "1";
  } catch (err) {
    seenSite = false;
  }

  if (seenSite) {
    // Lần xem sau trong cùng phiên: vào thẳng nội dung
    // (đợi 1 nhịp để các biến reveal phía dưới khởi tạo xong)
    setTimeout(finishLoad, 0);
  } else {
    try {
      sessionStorage.setItem("qm-seen", "1");
    } catch (err) {}

    let progress = 0;
    const tick = setInterval(() => {
      progress = Math.min(100, progress + Math.random() * 14 + 5);
      loaderCount.textContent = Math.floor(progress);
      loaderBar.style.width = progress + "%";
      if (progress >= 100) {
        clearInterval(tick);
        setTimeout(finishLoad, 320);
      }
    }, 120);

    // Đường thoát: không bao giờ để người xem kẹt ở loader
    setTimeout(finishLoad, 5000);
  }

  /* ---------- 3. Typewriter ---------- */
  const roles = ["Frontend Developer", "Motion Designer", "Creative Coder", "UI Engineer"];
  const typeEl = $("#typewriter");
  let roleIndex = 0, charIndex = 0, deleting = false;

  function typeLoop() {
    const word = roles[roleIndex];
    typeEl.textContent = word.slice(0, charIndex);

    if (!deleting && charIndex < word.length) {
      charIndex++;
      setTimeout(typeLoop, 72);
    } else if (!deleting) {
      deleting = true;
      setTimeout(typeLoop, 1800);
    } else if (charIndex > 0) {
      charIndex--;
      setTimeout(typeLoop, 34);
    } else {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      setTimeout(typeLoop, 320);
    }
  }
  setTimeout(typeLoop, 1400);

  /* ---------- 4. Custom cursor ---------- */
  const dot = $("#cursorDot");
  const ring = $("#cursorRing");
  const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const ringPos = { ...mouse };
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (finePointer) {
    window.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      dot.style.transform = `translate(${mouse.x}px, ${mouse.y}px) translate(-50%, -50%)`;
    });

    (function followRing() {
      ringPos.x += (mouse.x - ringPos.x) * 0.16;
      ringPos.y += (mouse.y - ringPos.y) * 0.16;
      ring.style.transform = `translate(${ringPos.x}px, ${ringPos.y}px) translate(-50%, -50%)`;
      requestAnimationFrame(followRing);
    })();

    // Uỷ quyền sự kiện: link được thêm sau khi tải (dự án, mạng xã hội) vẫn có hiệu ứng
    document.addEventListener("mouseover", (e) => {
      const el = e.target.closest("a, button, [data-cursor]");
      if (!el) return;
      ring.classList.add("is-active");
      if (el.dataset.cursor === "view") ring.classList.add("is-view");
    });

    document.addEventListener("mouseout", (e) => {
      if (!e.target.closest("a, button, [data-cursor]")) return;
      ring.classList.remove("is-active", "is-view");
    });
  }

  /* ---------- 4b. Spotlight + hero parallax ---------- */
  const spotlight = $("#spotlight");
  const hero = $(".hero");

  if (finePointer && spotlight) {
    let tx = window.innerWidth / 2, ty = window.innerHeight / 2;
    let sx = tx, sy = ty;

    window.addEventListener("mousemove", (e) => {
      tx = e.clientX;
      ty = e.clientY;
      spotlight.classList.add("is-on");
      if (hero) {
        hero.style.setProperty("--hx", (e.clientX / window.innerWidth - 0.5).toFixed(3));
        hero.style.setProperty("--hy", (e.clientY / window.innerHeight - 0.5).toFixed(3));
      }
    });

    document.addEventListener("mouseleave", () => spotlight.classList.remove("is-on"));

    (function followSpot() {
      sx += (tx - sx) * 0.2;
      sy += (ty - sy) * 0.2;
      spotlight.style.setProperty("--sx", sx.toFixed(1) + "px");
      spotlight.style.setProperty("--sy", sy.toFixed(1) + "px");
      requestAnimationFrame(followSpot);
    })();
  }

  /* ---------- 4c. Link thật: điền URL vào đây ---------- */
  const LINKS = {
    projects: {
      nebula: "demos/nebula.html", /* demo dashboard tự làm */
      pulse: "",
      orbit: "demos/orbit.html", /* demo landing 3D tự làm */
      atelier: ""
    },
    socials: {
      github: "", // để trống thì link tự ẩn
      dribbble: "",
      linkedin: "",
      instagram: ""
    }
  };

  $$("[data-project-link]").forEach((el) => {
    const url = LINKS.projects[el.dataset.projectLink];
    if (url) {
      el.href = url;
      el.target = "_blank";
      el.rel = "noopener";
      el.dataset.cursor = "view";
      el.closest(".project")?.classList.add("has-link");
    } else {
      el.remove();
    }
  });

  $$("[data-social]").forEach((el) => {
    const url = LINKS.socials[el.dataset.social];
    if (url) {
      el.href = url;
      el.target = "_blank";
      el.rel = "noopener";
    } else {
      el.remove();
    }
  });

  /* ---------- 5. Scroll progress + nav state ---------- */
  const scrollBar = $("#scrollBar");
  const nav = $("#nav");

  let lastScroll = 0;
  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    scrollBar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
    nav.classList.toggle("is-scrolled", window.scrollY > 40);
    lastScroll = window.scrollY;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 6. Mobile menu ---------- */
  const burger = $("#burger");
  const mobileMenu = $("#mobileMenu");
  $$("#mobileMenu a").forEach((a, i) => a.style.setProperty("--i", i));

  burger.addEventListener("click", () => {
    const open = mobileMenu.classList.toggle("is-open");
    burger.classList.toggle("is-open", open);
    burger.setAttribute("aria-label", open ? "Đóng menu" : "Mở menu");
  });

  $$("#mobileMenu a").forEach((a) =>
    a.addEventListener("click", () => {
      mobileMenu.classList.remove("is-open");
      burger.classList.remove("is-open");
    })
  );

  /* ---------- 7. Reveal on scroll ---------- */
  const revealEls = $$(".reveal");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          entry.target.style.transitionDelay = (i % 4) * 70 + "ms";
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
  );

  function revealInView() {
    revealEls.forEach((el) => io.observe(el));
  }
  revealInView();

  /* ---------- 8. Counters ---------- */
  const counterIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = +el.dataset.count;
      const start = performance.now();
      const duration = 1600;

      function step(now) {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      counterIO.unobserve(el);
    });
  }, { threshold: 0.7 });

  $$("[data-count]").forEach((el) => counterIO.observe(el));

  /* ---------- 9. Skill bars ---------- */
  const skillIO = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const skill = entry.target;
      const level = skill.dataset.level;
      skill.querySelector(".skill__track span").style.width = level + "%";
      skillIO.unobserve(skill);
    });
  }, { threshold: 0.5 });

  $$(".skill").forEach((el) => skillIO.observe(el));

  /* ---------- 10. Magnetic buttons ---------- */
  if (finePointer) {
    $$("[data-magnetic]").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * 0.22}px, ${y * 0.32}px)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transition = "transform 0.5s cubic-bezier(0.22,1,0.36,1)";
        el.style.transform = "translate(0, 0)";
        setTimeout(() => (el.style.transition = ""), 500);
      });
    });
  }

  /* ---------- 11. 3D tilt cards ---------- */
  if (finePointer && !reduceMotion) {
    $$("[data-tilt]").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${-py * 7}deg) rotateY(${px * 9}deg)`;
        card.style.setProperty("--mx", `${(px + 0.5) * 100}%`);
        card.style.setProperty("--my", `${(py + 0.5) * 100}%`);
      });
      card.addEventListener("mouseleave", () => {
        card.style.transition = "transform 0.7s cubic-bezier(0.22,1,0.36,1)";
        card.style.transform = "perspective(900px) rotateX(0) rotateY(0)";
        setTimeout(() => (card.style.transition = ""), 700);
      });
    });
  }

  /* ---------- 12. Particle constellation ---------- */
  const canvas = $("#particles");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, particles = [], dpr = Math.min(window.devicePixelRatio || 1, 2);
  const pointer = { x: -9999, y: -9999 };

  function makeParticles() {
    const count = W < 700 ? 45 : Math.min(110, Math.round((W * H) / 16000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.5 + 0.4,
      hue: Math.random() > 0.6 ? 188 : 262
    }));
  }

  function resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    // Điện thoại đổi chiều cao liên tục khi thanh địa chỉ ẩn/hiện.
    // Chỉ tạo lại hạt khi đổi chiều rộng, để nền không bị nhảy.
    const widthChanged = width !== W;
    W = width;
    H = height;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (widthChanged || !particles.length) {
      makeParticles();
    } else {
      particles.forEach((p) => {
        if (p.x > W) p.x = Math.random() * W;
        if (p.y > H) p.y = Math.random() * H;
      });
    }

    if (reduceMotion) draw(); // máy tắt hiệu ứng: vẫn vẽ một khung tĩnh
  }

  window.addEventListener("mousemove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  });
  window.addEventListener("mouseleave", () => {
    pointer.x = pointer.y = -9999;
  });

  function draw() {
    if (!reduceMotion) requestAnimationFrame(draw);
    if (document.hidden) return; // tab ẩn: không vẽ, tiết kiệm pin
    if (!W || !H) return;

    ctx.clearRect(0, 0, W, H);

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < -20) p.x = W + 20;
      if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20;
      if (p.y > H + 20) p.y = -20;

      // gentle repulsion from the pointer
      const dx = p.x - pointer.x;
      const dy = p.y - pointer.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 130 && dist > 0.01) {
        const force = (130 - dist) / 130;
        p.x += (dx / dist) * force * 1.6;
        p.y += (dy / dist) * force * 1.6;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.hue}, 100%, 72%, ${0.35 + p.r * 0.15})`;
      ctx.fill();
    });

    // constellation links
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 130) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(139, 92, 255, ${0.16 * (1 - d / 130)})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }

    // pointer glow links
    if (pointer.x > 0) {
      particles.forEach((p) => {
        const d = Math.hypot(p.x - pointer.x, p.y - pointer.y);
        if (d < 190) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = `rgba(56, 232, 255, ${0.22 * (1 - d / 190)})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      });
    }
  }

  // Gộp nhiều lần resize trong một khung hình (điện thoại bắn rất nhiều sự kiện)
  let resizeQueued = false;
  window.addEventListener("resize", () => {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(() => {
      resizeQueued = false;
      resize();
    });
  });

  resize();
  draw();

  /* ---------- 13. Active nav link ---------- */
  const sections = $$("section[id]");
  const navLinks = $$(".nav__link");
  const sectionIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((l) =>
          l.classList.toggle("is-active", l.getAttribute("href") === "#" + entry.target.id)
        );
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => sectionIO.observe(s));

  /* ---------- 14. Copy email ---------- */
  const copyBtn = $("#copyEmail");
  const copyLabel = $("#copyLabel");
  const EMAIL = "quangminhthai2k11@gmail.com";

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(EMAIL);
        copyLabel.textContent = "Đã sao chép!";
        copyBtn.classList.add("is-done");
        setTimeout(() => {
          copyLabel.textContent = "Sao chép email";
          copyBtn.classList.remove("is-done");
        }, 2000);
      } catch (err) {
        // Trình duyệt chặn clipboard: mở mail luôn
        window.location.href = "mailto:" + EMAIL;
      }
    });
  }

  /* ---------- 15. Footer year ---------- */
  $("#year").textContent = new Date().getFullYear();

  /* ---------- 16. Bảo vệ nội dung ---------- */
  // Chỉ làm người sao chép khó chịu. Không chặn được thật: mã trang vẫn tải về máy họ.
  const isTyping = (el) => !!(el && el.closest && el.closest("input, textarea"));

  document.addEventListener("contextmenu", (e) => {
    if (isTyping(e.target)) return;
    e.preventDefault();
  });

  ["copy", "cut"].forEach((type) => {
    document.addEventListener(type, (e) => {
      if (isTyping(e.target)) return;
      e.preventDefault();
    });
  });

  // Ảnh không kéo thả được ra ngoài
  document.addEventListener("dragstart", (e) => {
    if (e.target.tagName === "IMG") e.preventDefault();
  });

  // Chặn phím xem mã nguồn và công cụ dev
  document.addEventListener("keydown", (e) => {
    const key = (e.key || "").toLowerCase();
    const mod = e.ctrlKey || e.metaKey;
    const viewSource = mod && (key === "u" || key === "s");
    const devtools = key === "f12" || (mod && e.shiftKey && (key === "i" || key === "j" || key === "c"));
    if (viewSource || devtools) e.preventDefault();
  });
})();
