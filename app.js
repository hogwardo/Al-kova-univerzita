(function () {
  var doc = document;
  var body = doc.body;
  var root = doc.documentElement;
  if (!body) return;

  var storage = window.localStorage;
  var fileName = (location.pathname || "").split(/[\\/]/).pop() || "index";

  var state = {
    font: parseFloat(storage.getItem("alik-font") || "1"),
    contrast: storage.getItem("alik-contrast") === "on",
    compact: storage.getItem("alik-compact") === "on",
    motion: storage.getItem("alik-motion") === "off",
    focus: storage.getItem("alik-focus") === "on",
    dim: storage.getItem("alik-dim") === "on"
  };

  function setAttr(name, on) {
    if (on) body.setAttribute("data-" + name, "on");
    else body.removeAttribute("data-" + name);
  }

  function applyState() {
    root.style.setProperty("--font-scale", state.font.toFixed(2));
    setAttr("contrast", state.contrast);
    setAttr("compact", state.compact);
    setAttr("motion", state.motion);
    setAttr("focus", state.focus);
    setAttr("dim", state.dim);
  }

  function saveState() {
    storage.setItem("alik-font", String(state.font));
    storage.setItem("alik-contrast", state.contrast ? "on" : "off");
    storage.setItem("alik-compact", state.compact ? "on" : "off");
    storage.setItem("alik-motion", state.motion ? "off" : "on");
    storage.setItem("alik-focus", state.focus ? "on" : "off");
    storage.setItem("alik-dim", state.dim ? "on" : "off");
  }

  applyState();

  function toast(message) {
    var stack = doc.querySelector(".toast-stack");
    if (!stack) {
      stack = doc.createElement("div");
      stack.className = "toast-stack";
      body.appendChild(stack);
    }
    var el = doc.createElement("div");
    el.className = "toast";
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(function () {
      el.classList.add("out");
      setTimeout(function () { el.remove(); }, 300);
    }, 2200);
  }

  var toolbox = doc.createElement("div");
  toolbox.className = "toolbox";
  toolbox.innerHTML = [
    "<button data-tool=\"font-minus\" title=\"Menší písmo\">A-</button>",
    "<button data-tool=\"font-plus\" title=\"Větší písmo\">A+</button>",
    "<span class=\"tool-divider\"></span>",
    "<button data-tool=\"contrast\" title=\"Vyšší kontrast\">Kontrast</button>",
    "<button data-tool=\"compact\" title=\"Kompaktní režim\">Kompakt</button>",
    "<button data-tool=\"motion\" title=\"Méně pohybu\">Klid</button>",
    "<button data-tool=\"focus\" title=\"Soustředění\">Fokus</button>",
    "<button data-tool=\"dim\" title=\"Ztlumit pozadí\">Ztlumit</button>",
    "<span class=\"tool-divider\"></span>",
    "<button data-tool=\"share\" title=\"Kopírovat odkaz\">Sdílet</button>",
    "<button data-tool=\"print\" title=\"Tisk\">Tisk</button>",
    "<button data-tool=\"top\" title=\"Nahoru\">Nahoru</button>"
  ].join("");
  body.appendChild(toolbox);

  function syncButtons() {
    var map = {
      contrast: state.contrast,
      compact: state.compact,
      motion: state.motion,
      focus: state.focus,
      dim: state.dim
    };
    Object.keys(map).forEach(function (key) {
      var btn = toolbox.querySelector("[data-tool=\"" + key + "\"]");
      if (btn) btn.classList.toggle("active", map[key]);
    });
  }

  syncButtons();

  toolbox.addEventListener("click", function (e) {
    var btn = e.target.closest("button");
    if (!btn) return;
    var tool = btn.getAttribute("data-tool");
    if (tool === "font-plus") {
      state.font = Math.min(1.2, state.font + 0.1);
    } else if (tool === "font-minus") {
      state.font = Math.max(0.85, state.font - 0.1);
    } else if (tool === "contrast") {
      state.contrast = !state.contrast;
    } else if (tool === "compact") {
      state.compact = !state.compact;
    } else if (tool === "motion") {
      state.motion = !state.motion;
    } else if (tool === "focus") {
      state.focus = !state.focus;
    } else if (tool === "dim") {
      state.dim = !state.dim;
    } else if (tool === "share") {
      var text = location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          toast("Odkaz zkopírován.");
        }).catch(function () {
          prompt("Zkopíruj odkaz:", text);
        });
      } else {
        prompt("Zkopíruj odkaz:", text);
      }
      return;
    } else if (tool === "print") {
      window.print();
      return;
    } else if (tool === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    applyState();
    saveState();
    syncButtons();
  });

  var progress = doc.createElement("div");
  progress.className = "scroll-progress";
  progress.innerHTML = "<span></span>";
  body.appendChild(progress);
  var progressBar = progress.firstElementChild;

  function updateProgress() {
    var max = doc.documentElement.scrollHeight - window.innerHeight;
    var value = max > 0 ? (window.scrollY / max) * 100 : 0;
    progressBar.style.width = value.toFixed(2) + "%";
    var topBtn = toolbox.querySelector("[data-tool=\"top\"]");
    if (topBtn) topBtn.style.display = window.scrollY > 220 ? "inline-flex" : "none";
  }
  window.addEventListener("scroll", updateProgress);
  updateProgress();

  var offline = doc.createElement("div");
  offline.className = "offline-banner";
  offline.textContent = "Jste offline – některé funkce mohou být omezené.";
  body.appendChild(offline);

  function updateOnline() {
    offline.classList.toggle("show", !navigator.onLine);
    if (!navigator.onLine) toast("Jste offline.");
  }
  window.addEventListener("online", updateOnline);
  window.addEventListener("offline", updateOnline);
  updateOnline();

  var activeFile = (location.pathname || "").split(/[\\/]/).pop();
  if (activeFile) {
    doc.querySelectorAll("nav.signs a").forEach(function (a) {
      var href = (a.getAttribute("href") || "").split(/[\\/]/).pop();
      if (href && href === activeFile) a.classList.add("is-active");
    });
  }

  var searchInput = doc.querySelector(".search input");
  if (searchInput) {
    var searchForm = searchInput.closest(".search");
    var searchStatus = doc.createElement("div");
    searchStatus.className = "search-status";
    searchForm.appendChild(searchStatus);

    var clearBtn = doc.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "search-clear";
    clearBtn.textContent = "Vyčistit";
    searchForm.appendChild(clearBtn);

    var searchTags = doc.querySelectorAll(".search-tags span");
    searchTags.forEach(function (tag) {
      tag.addEventListener("click", function () {
        searchInput.value = tag.textContent.trim();
        searchInput.dispatchEvent(new Event("input"));
      });
    });

    var targets = [];
    [
      ".catalog-item",
      ".card",
      ".page-card",
      ".schedule-item",
      ".activity-row",
      ".note-list li",
      ".panel",
      ".stat",
      ".day"
    ].forEach(function (sel) {
      doc.querySelectorAll(sel).forEach(function (el) {
        if (!el.dataset.searchText) {
          el.dataset.searchText = el.textContent.trim();
        }
        el.classList.add("search-item");
        targets.push(el);
      });
    });

    function applySearch() {
      var term = searchInput.value.trim().toLowerCase();
      var matches = 0;
      targets.forEach(function (el) {
        var text = (el.dataset.searchText || "").toLowerCase();
        var hit = term && text.indexOf(term) !== -1;
        el.classList.toggle("is-hidden", term && !hit);
        el.classList.toggle("is-hit", !!hit);
        if (hit) matches++;
      });
      if (term) {
        searchStatus.textContent = "Nalezeno: " + matches;
      } else {
        searchStatus.textContent = "";
      }
    }

    searchInput.addEventListener("input", applySearch);
    clearBtn.addEventListener("click", function () {
      searchInput.value = "";
      applySearch();
    });
  }

  var favKey = "alik-favs:" + fileName;
  var favs = [];
  try { favs = JSON.parse(storage.getItem(favKey) || "[]"); } catch (e) { favs = []; }

  function saveFavs() {
    storage.setItem(favKey, JSON.stringify(favs));
  }

  function makeFavButton(el) {
    var label = (el.dataset.searchText || el.textContent || "").trim();
    if (!label) return;
    if (el.querySelector(".fav-toggle")) return;
    var id = label.slice(0, 80);
    var btn = doc.createElement("button");
    btn.className = "fav-toggle";
    btn.type = "button";
    btn.textContent = "★";
    el.classList.add("fav-target");
    if (favs.find(function (f) { return f.id === id; })) {
      el.classList.add("is-fav");
      btn.classList.add("active");
    }
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      var existing = favs.findIndex(function (f) { return f.id === id; });
      if (existing >= 0) {
        favs.splice(existing, 1);
        el.classList.remove("is-fav");
        btn.classList.remove("active");
        toast("Odebráno z oblíbených.");
      } else {
        favs.push({ id: id, label: label });
        el.classList.add("is-fav");
        btn.classList.add("active");
        toast("Uloženo do oblíbených.");
      }
      saveFavs();
      renderFavorites();
    });
    el.appendChild(btn);
  }

  function renderFavorites() {
    var mainCol = doc.querySelector(".main-col");
    if (!mainCol) return;
    var section = doc.querySelector(".favorites");
    if (!section) {
      section = doc.createElement("section");
      section.className = "favorites";
      section.innerHTML = "<h3>Oblíbené</h3><div class=\"favorites-list\"></div>";
      var feature = mainCol.querySelector(".feature");
      if (feature && feature.nextElementSibling) {
        mainCol.insertBefore(section, feature.nextElementSibling);
      } else {
        mainCol.insertBefore(section, mainCol.firstChild);
      }
    }
    var list = section.querySelector(".favorites-list");
    list.innerHTML = "";
    if (!favs.length) {
      section.classList.add("is-hidden");
      return;
    }
    section.classList.remove("is-hidden");
    favs.slice(0, 8).forEach(function (f) {
      var item = doc.createElement("div");
      item.className = "favorites-item";
      item.textContent = f.label;
      list.appendChild(item);
    });
  }

  doc.querySelectorAll(".catalog-item, .page-card, .card").forEach(makeFavButton);
  renderFavorites();

  doc.querySelectorAll(".panel, .catalog, .schedule, .page-links, .favorites").forEach(function (section) {
    var h3 = section.querySelector("h3");
    if (!h3 || section.querySelector(".section-toggle")) return;
    var head = doc.createElement("div");
    head.className = "section-head";
    h3.parentNode.insertBefore(head, h3);
    head.appendChild(h3);
    var toggle = doc.createElement("button");
    toggle.type = "button";
    toggle.className = "section-toggle";
    toggle.textContent = "Sbalit";
    head.appendChild(toggle);
    toggle.addEventListener("click", function () {
      var collapsed = section.getAttribute("data-collapsed") === "true";
      section.setAttribute("data-collapsed", collapsed ? "false" : "true");
      toggle.textContent = collapsed ? "Sbalit" : "Rozbalit";
    });
  });

  var questionForm = doc.querySelector(".question-form");
  if (questionForm) {
    var textarea = questionForm.querySelector("textarea");
    var select = questionForm.querySelector("select");
    var input = questionForm.querySelector("input[type='text']");
    var counter = doc.createElement("div");
    counter.className = "char-counter";
    questionForm.appendChild(counter);
    var draftKey = "alik-question-draft:" + fileName;

    function updateCounter() {
      var len = textarea.value.length;
      counter.textContent = len + "/500";
    }

    function saveDraft() {
      var data = {
        t: textarea.value,
        s: select ? select.value : "",
        i: input ? input.value : ""
      };
      storage.setItem(draftKey, JSON.stringify(data));
    }

    var saved = storage.getItem(draftKey);
    if (saved) {
      try {
        var data = JSON.parse(saved);
        if (textarea && data.t) textarea.value = data.t;
        if (select && data.s) select.value = data.s;
        if (input && data.i) input.value = data.i;
      } catch (e) { }
    }
    updateCounter();
    textarea.addEventListener("input", function () {
      updateCounter();
      saveDraft();
    });
    if (select) select.addEventListener("change", saveDraft);
    if (input) input.addEventListener("input", saveDraft);

    questionForm.addEventListener("submit", function (e) {
      e.preventDefault();
      toast("Dotaz odeslán. Odpovíme co nejdříve.");
      storage.removeItem(draftKey);
      questionForm.reset();
      updateCounter();
    });
  }

  var nextItem = null;
  var now = new Date();
  doc.querySelectorAll(".schedule-item span").forEach(function (span) {
    var match = span.textContent.match(/(\\d{1,2}):(\\d{2})/);
    if (!match) return;
    var h = parseInt(match[1], 10);
    var m = parseInt(match[2], 10);
    var d = new Date(now);
    d.setHours(h, m, 0, 0);
    if (d < now) d.setDate(d.getDate() + 1);
    var item = span.closest(".schedule-item");
    if (!nextItem || d < nextItem.time) {
      nextItem = { el: item, time: d };
    }
  });
  if (nextItem && nextItem.el) {
    nextItem.el.classList.add("next");
  }

  doc.querySelectorAll(".mini-calendar .day").forEach(function (day) {
    var b = day.querySelector("b");
    var num = b ? parseInt(b.textContent, 10) : NaN;
    if (!isNaN(num) && num === now.getDate()) {
      day.classList.add("today");
    }
  });

  doc.addEventListener("keydown", function (e) {
    if (!e.altKey) return;
    if (e.key.toLowerCase() === "k") {
      var input = doc.querySelector(".search input");
      if (input) {
        input.focus();
        input.select();
      }
    }
    if (e.key.toLowerCase() === "f") {
      state.focus = !state.focus;
      applyState();
      saveState();
      syncButtons();
    }
    if (e.key.toLowerCase() === "t") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });
})();
