(function () {
  var root = document.getElementById("gallery");
  if (!root || !window.DPIX) return;

  var key = root.getAttribute("data-gallery");
  var items = window.DPIX[key];
  if (!items || !items.length) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var categories = [];
  items.forEach(function (item) {
    if (categories.indexOf(item.category) === -1) categories.push(item.category);
  });

  var filter = "all";
  var query = "";
  var openIndex = -1;
  var lastFocus = null;

  root.innerHTML =
    '<div class="toolbar">' +
      '<div class="filters" role="toolbar" aria-label="Filter by category"></div>' +
      '<div class="toolbar-search">' +
        '<label class="search"><span class="sr-only">Search this collection</span>' +
          '<input type="search" placeholder="Search frames" autocomplete="off">' +
        "</label>" +
        '<button type="button" class="text-btn" data-random>Random frame</button>' +
      "</div>" +
    "</div>" +
    '<p class="result-count" aria-live="polite"></p>' +
    '<div class="shots"></div>' +
    '<p class="empty" hidden>Nothing matches that search.</p>';

  var filterBar = root.querySelector(".filters");
  var grid = root.querySelector(".shots");
  var empty = root.querySelector(".empty");
  var count = root.querySelector(".result-count");
  var search = root.querySelector("input");
  var buttons = [];

  function addFilter(slug, label) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "chip";
    button.textContent = label;
    button.setAttribute("aria-pressed", slug === filter ? "true" : "false");
    button.addEventListener("click", function () {
      setFilter(slug, true);
    });
    filterBar.appendChild(button);
    buttons.push({ slug: slug, button: button });
  }

  addFilter("all", "All");
  categories.forEach(function (category) {
    var sample = items.filter(function (item) { return item.category === category; })[0];
    addFilter(sample.slug, category);
  });

  var dialog = document.createElement("div");
  dialog.className = "lightbox";
  dialog.id = "lightbox";
  dialog.hidden = true;
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-labelledby", "lb-title");
  dialog.innerHTML =
    '<div class="lb-top">' +
      '<div><p id="lb-title"></p><p id="lb-count"></p></div>' +
      '<button type="button" data-lb="close">Close</button>' +
    "</div>" +
    '<div class="lb-stage">' +
      '<button type="button" data-lb="prev" aria-label="Previous frame">Previous</button>' +
      '<img id="lb-img" alt="">' +
      '<button type="button" data-lb="next" aria-label="Next frame">Next</button>' +
    "</div>" +
    '<p id="lb-caption"></p>';
  document.body.appendChild(dialog);

  var lbTitle = dialog.querySelector("#lb-title");
  var lbCount = dialog.querySelector("#lb-count");
  var lbCaption = dialog.querySelector("#lb-caption");
  var lbImg = dialog.querySelector("#lb-img");

  function visibleItems() {
    var q = query.trim().toLowerCase();
    return items.filter(function (item) {
      var categoryOk = filter === "all" || item.slug === filter;
      if (!categoryOk) return false;
      if (!q) return true;
      return (item.title + " " + item.category + " " + item.caption).toLowerCase().indexOf(q) !== -1;
    });
  }

  function setFilter(slug, updateHash) {
    filter = slug;
    buttons.forEach(function (entry) {
      entry.button.setAttribute("aria-pressed", entry.slug === slug ? "true" : "false");
    });
    if (updateHash) {
      var next = slug === "all" ? location.pathname + location.search : "#" + slug;
      history.replaceState(null, "", next);
    }
    render();
  }

  function render() {
    var list = visibleItems();
    grid.replaceChildren();
    list.forEach(function (item, index) {
      var figure = document.createElement("figure");
      figure.className = "shot" + (item.wide ? " wide" : "");
      var button = document.createElement("button");
      button.type = "button";
      button.className = "shot-open";
      button.setAttribute("aria-label", "Open " + item.title);
      var img = document.createElement("img");
      img.src = item.src;
      img.alt = item.alt;
      img.loading = "lazy";
      button.appendChild(img);
      var meta = document.createElement("span");
      meta.className = "shot-meta";
      var kicker = document.createElement("span");
      kicker.textContent = item.category;
      var title = document.createElement("strong");
      title.textContent = item.title;
      meta.appendChild(kicker);
      meta.appendChild(title);
      button.appendChild(meta);
      button.addEventListener("click", function () { openAt(index, button); });
      figure.appendChild(button);
      grid.appendChild(figure);
    });
    empty.hidden = list.length !== 0;
    var noun = list.length === 1 ? "frame" : "frames";
    count.textContent = list.length + " " + noun;
  }

  function show(index) {
    var list = visibleItems();
    if (!list.length) return;
    openIndex = (index + list.length) % list.length;
    var item = list[openIndex];
    lbTitle.textContent = item.title;
    lbCount.textContent = (openIndex + 1) + " / " + list.length;
    lbCaption.textContent = item.category + " — " + item.caption;
    lbImg.src = item.src;
    lbImg.alt = item.alt;
  }

  function setPageInert(on) {
    ["site-header", "main", "site-footer"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.inert = on;
    });
  }

  function openAt(index, opener) {
    lastFocus = opener || document.activeElement;
    dialog.hidden = false;
    document.body.classList.add("lock");
    setPageInert(true);
    show(index);
    dialog.querySelector('[data-lb="close"]').focus();
  }

  function close() {
    dialog.hidden = true;
    document.body.classList.remove("lock");
    setPageInert(false);
    openIndex = -1;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function step(delta) {
    if (dialog.hidden) return;
    show(openIndex + delta);
  }

  dialog.addEventListener("click", function (event) {
    var action = event.target.closest("[data-lb]");
    if (!action) {
      if (event.target === dialog) close();
      return;
    }
    if (action.getAttribute("data-lb") === "close") close();
    if (action.getAttribute("data-lb") === "prev") step(-1);
    if (action.getAttribute("data-lb") === "next") step(1);
  });

  document.addEventListener("keydown", function (event) {
    if (!dialog.hidden) {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
      if (event.key === "Tab") trapFocus(event);
      return;
    }
    if (event.key === "/" && document.activeElement !== search) {
      event.preventDefault();
      search.focus();
    }
  });

  function trapFocus(event) {
    var focusable = dialog.querySelectorAll("button, [href], input");
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  var swipeX = null;
  dialog.querySelector(".lb-stage").addEventListener("pointerdown", function (event) {
    swipeX = event.clientX;
  });
  dialog.querySelector(".lb-stage").addEventListener("pointerup", function (event) {
    if (swipeX == null) return;
    var dx = event.clientX - swipeX;
    swipeX = null;
    if (Math.abs(dx) < 40) return;
    step(dx < 0 ? 1 : -1);
  });

  search.addEventListener("input", function () {
    query = search.value;
    render();
  });

  root.querySelector("[data-random]").addEventListener("click", function (event) {
    var list = visibleItems();
    if (!list.length) return;
    var index = Math.floor(Math.random() * list.length);
    openAt(index, event.currentTarget);
  });

  var hash = (location.hash || "").replace("#", "").toLowerCase();
  var fromHash = buttons.some(function (entry) { return entry.slug === hash; }) ? hash : "all";
  setFilter(fromHash, false);
  if (reduceMotion) dialog.style.scrollBehavior = "auto";
})();
