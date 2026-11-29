(function () {
  var mapEl = document.getElementById("map");
  var listEl = document.getElementById("place-list");
  if (!mapEl || !listEl || !window.DPIX || typeof L === "undefined") return;

  var places = window.DPIX.places;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var markers = {};
  var activeId = "";
  var tileLayer = null;

  var map = L.map(mapEl, { scrollWheelZoom: true });

  function tilesFor(theme) {
    var dark = theme !== "light";
    return L.tileLayer(
      dark
        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
      {
        attribution: "&copy; OpenStreetMap &copy; CARTO",
        subdomains: "abcd",
        maxZoom: 19
      }
    );
  }

  function useTiles(theme) {
    if (tileLayer) map.removeLayer(tileLayer);
    tileLayer = tilesFor(theme);
    tileLayer.addTo(map);
  }

  useTiles(document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");
  window.addEventListener("site-theme", function (event) {
    useTiles(event.detail.theme);
  });

  function icon(on) {
    return L.divIcon({
      className: "pin-wrap",
      html: '<span class="pin' + (on ? " is-active" : "") + '"></span>',
      iconSize: [18, 18],
      iconAnchor: [9, 9]
    });
  }

  places.forEach(function (place) {
    var marker = L.marker([place.lat, place.lng], { icon: icon(false) });
    marker.bindPopup("<strong>" + place.name + "</strong><br>" + place.region);
    marker.on("click", function () { select(place.id, { fly: true, hash: true }); });
    marker.addTo(map);
    markers[place.id] = marker;
  });

  function paintMarkers() {
    places.forEach(function (place) {
      markers[place.id].setIcon(icon(place.id === activeId));
    });
  }

  function renderList() {
    listEl.replaceChildren();
    places.forEach(function (place, index) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "place" + (place.id === activeId ? " is-active" : "");
      button.setAttribute("aria-current", place.id === activeId ? "true" : "false");
      var name = document.createElement("strong");
      name.textContent = place.name;
      var region = document.createElement("span");
      region.textContent = place.region;
      button.appendChild(name);
      button.appendChild(region);
      button.addEventListener("click", function () {
        select(place.id, { fly: true, hash: true });
      });
      button.addEventListener("keydown", function (event) {
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        var dir = event.key === "ArrowDown" ? 1 : -1;
        var next = places[(index + dir + places.length) % places.length];
        select(next.id, { fly: true, hash: true, focus: true });
      });
      listEl.appendChild(button);
    });
  }

  function select(id, options) {
    var place = places.filter(function (item) { return item.id === id; })[0];
    if (!place) return;
    activeId = id;
    paintMarkers();
    renderList();
    var marker = markers[id];
    if (options.fly) {
      map.flyTo([place.lat, place.lng], 10, { duration: reduceMotion ? 0 : 0.85 });
    } else {
      map.setView([place.lat, place.lng], 10);
    }
    marker.openPopup();
    if (options.hash) history.replaceState(null, "", "#" + id);
    if (options.focus) {
      var current = listEl.querySelector(".is-active");
      if (current) current.focus();
    }
    var status = document.getElementById("atlas-status");
    if (status) status.textContent = "Showing " + place.name + ", " + place.region + ".";
  }

  function showAll() {
    activeId = "";
    paintMarkers();
    renderList();
    map.closePopup();
    var bounds = L.latLngBounds(places.map(function (place) {
      return [place.lat, place.lng];
    }));
    map.fitBounds(bounds, { padding: [48, 48] });
    history.replaceState(null, "", location.pathname);
    var status = document.getElementById("atlas-status");
    if (status) status.textContent = "Showing all " + places.length + " places.";
  }

  var fit = document.getElementById("fit-places");
  if (fit) fit.addEventListener("click", showAll);

  var hash = (location.hash || "").replace("#", "");
  var start = places.filter(function (place) { return place.id === hash; })[0];
  renderList();
  paintMarkers();
  if (start) select(start.id, { fly: false, hash: false });
  else showAll();

  window.addEventListener("resize", function () { map.invalidateSize(); });
  setTimeout(function () { map.invalidateSize(); }, 200);
})();
