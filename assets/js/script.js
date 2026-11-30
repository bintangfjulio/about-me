"use strict";

(function () {
  var root = document.documentElement;

  /* ---------- Theme toggle ---------- */
  var themeBtn = document.getElementById("theme-toggle");
  themeBtn.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch (e) {}
  });

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.getElementById("menu-toggle");
  var links = document.getElementById("nav-links");

  function closeMenu() {
    links.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  }

  menuBtn.addEventListener("click", function () {
    var open = links.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  links.addEventListener("click", function (e) {
    if (e.target.closest("a")) closeMenu();
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".nav")) closeMenu();
  });

  /* ---------- In-page scrolling (back to top + nav links) ---------- */
  // Native smooth scrolling and "#hash" jumps are unreliable on many mobile
  // browsers (the animation can be cancelled midway, or a hash that already
  // matches does nothing). So every in-page link uses one manual animation.
  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var rafId = 0;

  function cancelScroll() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function scrollToY(targetY) {
    cancelScroll();
    var maxY = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    targetY = Math.min(Math.max(0, targetY), maxY);

    var startY = window.pageYOffset;
    var dist = targetY - startY;

    if (reduceMotion || Math.abs(dist) < 2) {
      window.scrollTo(0, targetY);
      return;
    }

    var duration = Math.min(900, Math.max(350, Math.abs(dist) * 0.35));
    var t0 = null;

    function ease(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function step(now) {
      if (t0 === null) t0 = now;
      var p = Math.min(1, (now - t0) / duration);
      window.scrollTo(0, startY + dist * ease(p));
      rafId = p < 1 ? requestAnimationFrame(step) : 0;
    }
    rafId = requestAnimationFrame(step);
  }

  // Let the user take over: any manual scroll input stops the animation.
  ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (ev) {
    window.addEventListener(ev, cancelScroll, { passive: true });
  });

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;

    var hash = a.getAttribute("href");
    if (!hash || hash.length < 2) return;

    var target = hash === "#home" ? null : document.querySelector(hash);
    if (hash !== "#home" && !target) return;

    e.preventDefault();
    closeMenu();
    scrollToY(
      target ? target.getBoundingClientRect().top + window.pageYOffset : 0,
    );
  });

  /* ---------- Scroll spy ---------- */
  var spyLinks = Array.prototype.slice.call(
    document.querySelectorAll("[data-spy]"),
  );
  var sections = spyLinks
    .map(function (a) {
      return document.querySelector(a.getAttribute("href"));
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            spyLinks.forEach(function (a) {
              a.classList.toggle(
                "active",
                a.getAttribute("href") === "#" + entry.target.id,
              );
            });
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach(function (s) {
      spy.observe(s);
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var items = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );

    items.forEach(function (el, i) {
      // light stagger for siblings in grids
      el.style.transitionDelay = (i % 4) * 70 + "ms";
      io.observe(el);
    });
  } else {
    items.forEach(function (el) {
      el.classList.add("in");
    });
  }

  /* ---------- Footer year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
})();
