/* TERN project page: clip lightbox, benchmark filter, BibTeX copy. */

(function () {
  "use strict";

  const dialog = document.querySelector("dialog.lb");
  const video = dialog ? dialog.querySelector("video") : null;
  const titleEl = dialog ? dialog.querySelector(".lb-title") : null;
  const metaEl = dialog ? dialog.querySelector(".lb-meta") : null;
  const descEl = dialog ? dialog.querySelector(".lb-desc") : null;

  function openClip(link) {
    if (!dialog || !video) return;
    titleEl.textContent = link.dataset.title || "";
    metaEl.textContent = link.dataset.meta || "";
    descEl.textContent = link.dataset.desc || "";
    descEl.hidden = !link.dataset.desc;
    video.src = link.dataset.video;
    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute("open", "");
    document.body.style.overflow = "hidden";
    video.play().catch(function () {});
  }

  function closeDialog() {
    if (!dialog) return;
    if (video) {
      video.pause();
      video.removeAttribute("src");
      video.load();
    }
    if (dialog.close) dialog.close();
    else dialog.removeAttribute("open");
    document.body.style.overflow = "";
  }

  document.addEventListener("click", function (event) {
    const link = event.target.closest("a[data-video]");
    if (link) {
      event.preventDefault();
      openClip(link);
      return;
    }
    if (event.target.closest(".lb-close")) closeDialog();
  });

  if (dialog) {
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) closeDialog();
    });
    dialog.addEventListener("close", function () {
      if (video) { video.pause(); video.removeAttribute("src"); video.load(); }
      document.body.style.overflow = "";
    });
  }

  // benchmark filter (only the clip filters carry data-filter; the leaderboard
  // tabs share the .filters styling but must not run this handler)
  const filters = Array.from(document.querySelectorAll(".filters button[data-filter]"));
  const clips = Array.from(document.querySelectorAll("[data-bench]"));
  filters.forEach(function (button) {
    button.addEventListener("click", function () {
      const key = button.dataset.filter;
      if (!key) return;
      filters.forEach(function (b) { b.setAttribute("aria-pressed", String(b === button)); });
      clips.forEach(function (clip) {
        clip.hidden = key !== "all" && clip.dataset.bench !== key;
      });
    });
  });

  // leaderboard: switch benchmark split
  const lbTabs = Array.from(document.querySelectorAll(".lb-tabs button"));
  const lbPanels = Array.from(document.querySelectorAll(".lb-panel"));
  lbTabs.forEach(function (button) {
    button.addEventListener("click", function () {
      lbTabs.forEach(function (b) { b.setAttribute("aria-pressed", String(b === button)); });
      lbPanels.forEach(function (panel) { panel.hidden = panel.dataset.split !== button.dataset.split; });
    });
  });

  // header hairline once the page moves
  const header = document.getElementById("site-header");
  if (header) {
    const onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // only one overview video plays at a time
  const overviewVideos = Array.from(document.querySelectorAll(".video-card video"));
  overviewVideos.forEach(function (video) {
    video.addEventListener("play", function () {
      overviewVideos.forEach(function (other) {
        if (other !== video && !other.paused) other.pause();
      });
    });
  });

  // count-up on first view
  const counters = Array.from(document.querySelectorAll("[data-count]"));
  if (counters.length) {
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const run = function (el) {
      const target = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.dec || "0", 10);
      const started = performance.now();
      const step = function (now) {
        const k = Math.min((now - started) / 900, 1);
        const eased = 1 - Math.pow(1 - k, 3);
        el.textContent = (target * eased).toFixed(dec);
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if (reduceMotion || !("IntersectionObserver" in window)) {
      counters.forEach(function (el) { el.textContent = parseFloat(el.dataset.count).toFixed(parseInt(el.dataset.dec || "0", 10)); });
    } else {
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { run(entry.target); io.unobserve(entry.target); }
        });
      }, { threshold: 0.4 });
      counters.forEach(function (el) { io.observe(el); });
    }
  }

  // BibTeX copy
  const copy = document.querySelector(".copy");
  if (copy) {
    copy.addEventListener("click", function () {
      const source = document.querySelector("#bibtex").textContent;
      const done = function () {
        copy.textContent = "Copied";
        setTimeout(function () { copy.textContent = "Copy"; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(source).then(done, function () {});
      } else {
        const area = document.createElement("textarea");
        area.value = source;
        document.body.appendChild(area);
        area.select();
        try { document.execCommand("copy"); done(); } catch (error) {}
        area.remove();
      }
    });
  }
})();
