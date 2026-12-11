(() => {
  document.documentElement.classList.add("js-on");
  // reveal elements (footer companies) when they scroll into view
  const rev = [...document.querySelectorAll(".reveal")];
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in-view"); io.unobserve(e.target); }
    }), {threshold: .25});
    rev.forEach(n => io.observe(n));
  } else rev.forEach(n => n.classList.add("in-view"));
  const SHOULDER = {x: 92 / 140, y: 80 / 180};   // arm pivot inside the robot svg
  const REST = 70;                                // relaxed arm angle (deg)
  const NAMES = {steel: "The Bharat Steel", tech: "The Bharat Tech"};
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const robots = [...document.querySelectorAll(".robot")];
  let current = null;

  // what each robot says when nobody is hovering
  const GREET = {
    steel: "Hi! I am the Steel guide. Need strong steel for your project? Click \"Visit website\" and I will show you.",
    tech:  "Hello! I am the Tech guide. Want a website or software? Click \"Visit website\" and I will show you."
  };
  // what a robot says when it points at something
  function lineFor(el) {
    const kind = el.dataset.point;
    if (el.dataset.msg) return el.dataset.msg;
    if (el.id && el.id.startsWith("visit-"))
      return `This is the way! Click here to visit the ${NAMES[kind]} website.`;
    if (kind === "steel") return "Looking for steel? Click The Bharat Steel here and I will take you there.";
    if (kind === "tech")  return "Need a website or software? Click The Bharat Tech here and I will take you there.";
    return "Click here and I will take you there.";
  }

  robots.forEach(r => {
    const b = document.createElement("div");
    b.className = "robot-bubble"; b.setAttribute("aria-live", "polite");
    r.parentElement.appendChild(b); r._bubble = b; r._msg = "";
  });
  const primary = robots[0];   // answers for targets that belong to no company (Home, Contact...)

  function say(r, text) {
    if (r._msg === text) return;
    r._msg = text; clearInterval(r._t);
    const b = r._bubble; b.textContent = ""; b.classList.add("show");
    if (reduce) { b.textContent = text; return; }
    r.classList.remove("nodding"); void r.getBoundingClientRect(); r.classList.add("nodding");
    r.classList.add("talking");
    let i = 0;
    r._t = setInterval(() => {
      b.textContent = text.slice(0, ++i);
      if (i >= text.length) { clearInterval(r._t); r.classList.remove("talking"); }
    }, 16);
  }

  const setAngle = (r, a) => { r.querySelector(".arm").style.transform = `rotate(${a}deg)`; };
  const look = (r, dx, dy) => {   // eyes and head turn toward what the robot points at
    const c = v => Math.max(-1, Math.min(1, v));
    r.querySelector(".eyes").style.transform = `translate(${c(dx / 250) * 3}px, ${c(dy / 250) * 2}px)`;
    r.querySelector(".head").style.transform = `rotate(${c(dx / 400) * 7}deg)`;
  };

  function vectorTo(r, el) {
    const rb = r.getBoundingClientRect(), tb = el.getBoundingClientRect();
    const sx = rb.left + rb.width * SHOULDER.x, sy = rb.top + rb.height * SHOULDER.y;
    return [tb.left + tb.width / 2 - sx, tb.top + tb.height / 2 - sy];
  }

  function rest(r) {
    const el = r.dataset.cta && document.querySelector(r.dataset.cta);
    if (el) { const [dx, dy] = vectorTo(r, el); setAngle(r, Math.atan2(dy, dx) * 180 / Math.PI); look(r, dx, dy); }
    else { setAngle(r, REST); look(r, 0, 0); }
    say(r, GREET[r.dataset.kind] || "");
  }

  function responders(el) {
    const kind = el.dataset.point;
    const own = robots.filter(r => r.dataset.kind === kind || r.dataset.any);
    return own.length ? own : [primary];
  }

  function aim(el) {
    responders(el).forEach(r => {
      const [dx, dy] = vectorTo(r, el);
      setAngle(r, Math.atan2(dy, dx) * 180 / Math.PI);
      look(r, dx, dy);
    });
  }

  function pointAt(el) {
    current = el;
    document.querySelectorAll(".pointed").forEach(n => n.classList.remove("pointed"));
    el.classList.add("pointed");
    aim(el);
    responders(el).forEach(r => say(r, lineFor(el)));
  }

  function release() {
    current = null;
    document.querySelectorAll(".pointed").forEach(n => n.classList.remove("pointed"));
    robots.forEach(rest);
  }

  document.querySelectorAll("[data-point]").forEach(el => {
    el.addEventListener("mouseenter", () => pointAt(el));
    el.addEventListener("focus", () => pointAt(el));
    el.addEventListener("mouseleave", release);
    el.addEventListener("blur", release);
    el.addEventListener("click", e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      pointAt(el);                       // robot points and speaks first, then we go
      const url = el.href, newTab = el.target === "_blank";
      setTimeout(() => newTab ? window.open(url, "_blank", "noopener") : (location.href = url), 750);
    });
  });

  // touch screens have no hover: point when the user touches a target
  document.addEventListener("touchstart", e => {
    const t = e.target.closest("[data-point]");
    if (t) pointAt(t);
  }, {passive: true});

  const refresh = () => { if (current) aim(current); else robots.forEach(r => { const el = r.dataset.cta && document.querySelector(r.dataset.cta); if (el) { const [dx, dy] = vectorTo(r, el); setAngle(r, Math.atan2(dy, dx) * 180 / Math.PI); } }); };
  window.addEventListener("resize", refresh);
  window.addEventListener("scroll", refresh, {passive: true});
  window.addEventListener("load", () => robots.forEach(r => { r._msg = ""; rest(r); }));
  robots.forEach(r => setTimeout(() => rest(r), 500));

  // mobile menu
  const btn = document.querySelector(".menu-btn"), nav = document.getElementById("mainnav");
  if (btn && nav) {
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
    });
  }
})();
