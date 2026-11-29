(function () {
  var NAV = [
    ["home", "index.html", "Home"],
    ["photography", "photography.html", "Photography"],
    ["ai", "ai-creations.html", "AI Creations"],
    ["travel", "travel.html", "Travel Atlas"],
    ["about", "about.html", "About"]
  ];

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("dpix-theme", theme);
    } catch (err) {}
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "light" ? "#f4f1ea" : "#0c1222");
    window.dispatchEvent(new CustomEvent("site-theme", { detail: { theme: theme } }));
  }

  function renderHeader() {
    var root = document.getElementById("site-header");
    if (!root) return;
    var page = document.body.getAttribute("data-page") || "";
    var links = NAV.map(function (item) {
      var current = item[0] === page ? ' aria-current="page"' : "";
      return '<a href="' + item[1] + '"' + current + ">" + item[2] + "</a>";
    }).join("");
    var theme = currentTheme();
    var themeLabel = theme === "light" ? "Switch to dark theme" : "Switch to light theme";
    var themeText = theme === "light" ? "Dark" : "Light";

    root.innerHTML =
      '<div class="nav">' +
        '<a class="brand" href="index.html">300DPIX</a>' +
        '<nav id="nav-menu" class="nav-menu" aria-label="Primary">' + links + "</nav>" +
        '<div class="nav-tools">' +
          '<button type="button" class="text-btn" data-theme-toggle aria-label="' + themeLabel + '">' + themeText + "</button>" +
          '<button type="button" class="nav-toggle" aria-expanded="false" aria-controls="nav-menu">Menu</button>' +
        "</div>" +
      "</div>";

    var toggle = root.querySelector(".nav-toggle");
    var menu = root.querySelector("#nav-menu");
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    var themeBtn = root.querySelector("[data-theme-toggle]");
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "light" ? "dark" : "light";
      applyTheme(next);
      themeBtn.textContent = next === "light" ? "Dark" : "Light";
      themeBtn.setAttribute("aria-label", next === "light" ? "Switch to dark theme" : "Switch to light theme");
    });
  }

  function initProgress() {
    var bar = document.getElementById("scroll-progress");
    function onScroll() {
      var y = window.scrollY || document.documentElement.scrollTop;
      document.body.classList.toggle("is-scrolled", y > 8);
      if (!bar) return;
      var height = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (height > 0 ? y / height : 0) + ")";
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function initReveal() {
    var nodes = document.querySelectorAll(".reveal");
    if (!nodes.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      nodes.forEach(function (node) { node.classList.add("in"); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.16 });
    nodes.forEach(function (node) { observer.observe(node); });
  }

  function initStats() {
    document.querySelectorAll("[data-count]").forEach(function (el) {
      var target = Number(el.getAttribute("data-count"));
      var suffix = el.getAttribute("data-suffix") || "";
      if (!target || reduceMotion) {
        el.textContent = target + suffix;
        return;
      }
      var started = false;
      function run() {
        if (started) return;
        started = true;
        var start = performance.now();
        function tick(now) {
          var t = Math.min(1, (now - start) / 900);
          var eased = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (t < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      }
      if (!("IntersectionObserver" in window)) {
        run();
        return;
      }
      var observer = new IntersectionObserver(function (entries) {
        if (entries.some(function (entry) { return entry.isIntersecting; })) {
          run();
          observer.disconnect();
        }
      }, { threshold: 0.6 });
      observer.observe(el);
    });
  }

  function initParallax() {
    var hero = document.querySelector("[data-parallax]");
    if (!hero || reduceMotion || !window.matchMedia("(pointer: fine)").matches) return;
    var img = hero.querySelector("[data-parallax-img]");
    hero.addEventListener("pointermove", function (event) {
      var rect = hero.getBoundingClientRect();
      var px = (event.clientX - rect.left) / rect.width;
      var py = (event.clientY - rect.top) / rect.height;
      hero.style.setProperty("--mx", (px * 100) + "%");
      hero.style.setProperty("--my", (py * 100) + "%");
      if (img) img.style.transform = "translate(" + ((px - 0.5) * -16) + "px, " + ((py - 0.5) * -12) + "px) scale(1.04)";
    });
    hero.addEventListener("pointerleave", function () {
      if (img) img.style.transform = "";
    });
  }

  function initDragScroll() {
    document.querySelectorAll("[data-drag]").forEach(function (el) {
      var down = false;
      var moved = false;
      var startX = 0;
      var startLeft = 0;
      el.addEventListener("pointerdown", function (event) {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        if (event.target.closest("a, button, input")) return;
        down = true;
        moved = false;
        startX = event.clientX;
        startLeft = el.scrollLeft;
        el.classList.add("is-grabbing");
        el.setPointerCapture(event.pointerId);
      });
      el.addEventListener("pointermove", function (event) {
        if (!down) return;
        var dx = event.clientX - startX;
        if (Math.abs(dx) > 5) moved = true;
        el.scrollLeft = startLeft - dx;
      });
      function end() {
        down = false;
        el.classList.remove("is-grabbing");
      }
      el.addEventListener("pointerup", end);
      el.addEventListener("pointercancel", end);
      el.addEventListener("click", function (event) {
        if (!moved) return;
        event.preventDefault();
        event.stopPropagation();
        moved = false;
      }, true);
      el.addEventListener("keydown", function (event) {
        var behavior = reduceMotion ? "auto" : "smooth";
        if (event.key === "ArrowRight") {
          el.scrollBy({ left: 280, behavior: behavior });
          event.preventDefault();
        } else if (event.key === "ArrowLeft") {
          el.scrollBy({ left: -280, behavior: behavior });
          event.preventDefault();
        }
      });
    });
  }

  function initSwitcher() {
    document.querySelectorAll("[data-switcher]").forEach(function (root) {
      var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
      var panels = Array.prototype.slice.call(root.querySelectorAll('[role="tabpanel"]'));
      if (!tabs.length) return;

      function activate(id) {
        tabs.forEach(function (tab) {
          var on = tab.getAttribute("aria-controls") === id;
          tab.setAttribute("aria-selected", on ? "true" : "false");
          tab.tabIndex = on ? 0 : -1;
        });
        panels.forEach(function (panel) {
          var on = panel.id === id;
          panel.classList.toggle("is-active", on);
          if (on) panel.removeAttribute("hidden");
          else panel.setAttribute("hidden", "");
        });
      }

      tabs.forEach(function (tab, index) {
        tab.addEventListener("click", function () {
          activate(tab.getAttribute("aria-controls"));
        });
        tab.addEventListener("keydown", function (event) {
          if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
          event.preventDefault();
          var dir = event.key === "ArrowRight" ? 1 : -1;
          var next = tabs[(index + dir + tabs.length) % tabs.length];
          next.focus();
          activate(next.getAttribute("aria-controls"));
        });
      });

      var current = tabs.filter(function (tab) {
        return tab.getAttribute("aria-selected") === "true";
      })[0] || tabs[0];
      activate(current.getAttribute("aria-controls"));
    });
  }

  function initYear() {
    var year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  renderHeader();
  initProgress();
  initReveal();
  initStats();
  initParallax();
  initDragScroll();
  initSwitcher();
  initYear();
})();
