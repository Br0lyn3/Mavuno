(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");

  function store(key, value) {
    try {
      if (value === undefined) { return localStorage.getItem(key); }
      localStorage.setItem(key, value);
    } catch (e) { /* storage may be blocked */ }
    return null;
  }

  /* 1. Dark mode button: remembers the choice */
  var themeBtn = document.getElementById("theme-toggle");
  function setDark(dark) {
    if (dark) { root.setAttribute("data-theme", "dark"); } else { root.removeAttribute("data-theme"); }
    if (themeBtn) { themeBtn.setAttribute("aria-pressed", String(dark)); }
  }
  var saved = store("mavuno-theme");
  setDark(saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches);
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var dark = themeBtn.getAttribute("aria-pressed") !== "true";
      setDark(dark);
      store("mavuno-theme", dark ? "dark" : "light");
    });
  }

  /* 2. Mobile menu: aria-expanded, Menu/Close label, Escape closes it */
  var menuBtn = document.getElementById("menu-toggle");
  var nav = document.getElementById("site-nav");
  var wide = window.matchMedia("(min-width: 48em)");
  function setMenu(open) {
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "Close" : "Menu";
    nav.hidden = !open;
  }
  if (menuBtn && nav) {
    setMenu(wide.matches);
    var onResize = function () { setMenu(wide.matches); };
    if (wide.addEventListener) { wide.addEventListener("change", onResize); } else { wide.addListener(onResize); }
    menuBtn.addEventListener("click", function () {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !wide.matches && menuBtn.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menuBtn.focus();
      }
    });
  }

  /* 3. Order form (contact page only) */
  var form = document.getElementById("orderForm");
  if (!form) { return; }

  var summary = document.getElementById("errorSummary");
  var heading = document.getElementById("error-heading");
  var list = document.getElementById("errorList");
  var status = document.getElementById("formAlert");
  var dialog = document.getElementById("confirmDialog");
  var closeBtn = document.getElementById("dialog-close");

  /* Pre-select a product when the visitor came from an "Order Now" button */
  var wanted = new URLSearchParams(window.location.search).get("produce");
  var select = document.getElementById("produce");
  if (wanted) {
    Array.prototype.forEach.call(select.options, function (opt) {
      if (opt.value === wanted) { select.value = wanted; }
    });
  }

  var rules = {
    fullname: function (v) { return v.trim().length >= 2 ? "" : "Enter your full name"; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Enter a full email address, like name@example.com"; },
    phone: function (v) { return /^\+?[0-9\s-]{9,15}$/.test(v.trim()) ? "" : "Enter a phone number with 9 to 15 digits"; },
    produce: function (v) { return v ? "" : "Choose a product"; },
    quantity: function (v) { return /\d/.test(v) ? "" : "Enter a quantity, like 5 bunches or 2 crates"; }
  };

  function check(id) {
    var input = document.getElementById(id);
    var message = rules[id](input.value);
    var out = document.getElementById(id + "-error");
    out.textContent = message;
    out.hidden = !message;
    if (message) { input.setAttribute("aria-invalid", "true"); } else { input.removeAttribute("aria-invalid"); }
    return message;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.textContent = "";
    list.textContent = "";
    var count = 0;
    Object.keys(rules).forEach(function (id) {
      var message = check(id);
      if (!message) { return; }
      count += 1;
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = "#" + id;
      a.textContent = message;
      a.addEventListener("click", function (ev) { ev.preventDefault(); document.getElementById(id).focus(); });
      li.appendChild(a);
      list.appendChild(li);
    });

    if (count) {
      heading.textContent = count === 1 ? "There is 1 problem" : "There are " + count + " problems";
      summary.hidden = false;
      summary.focus();
      return;
    }

    summary.hidden = true;
    var box = document.createElement("div");
    box.className = "success-box";
    var title = document.createElement("strong");
    title.textContent = "Order received";
    var text = document.createElement("p");
    text.textContent = "Thank you. We will call you to confirm your order. This is a demo, so no data was sent.";
    box.appendChild(title);
    box.appendChild(text);
    status.appendChild(box);
    form.reset();
    if (dialog && typeof dialog.showModal === "function") { dialog.showModal(); }
  });

  /* Re-check a field when the visitor leaves it, once it has had an error */
  Object.keys(rules).forEach(function (id) {
    document.getElementById(id).addEventListener("blur", function () {
      if (this.hasAttribute("aria-invalid")) { check(id); }
    });
  });

  /* Confirmation dialog: Close button, Escape and a click on the backdrop */
  if (dialog && closeBtn) {
    closeBtn.addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) { dialog.close(); } });
  }
})();