(function () {
  var cfg = window.FIZHA_CONFIG;
  var store = window.FizhaStore;
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!reducedMotion) {
    document.documentElement.classList.add("js-animations");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getCurrentPage() {
    var path = window.location.pathname || "";
    var file = path.split("/").pop();
    if (!file || file === "") return "index.html";
    return file.toLowerCase();
  }

  function handleImageError(img) {
    if (!img || img.getAttribute("data-fallback-applied") === "true") return;
    img.setAttribute("data-fallback-applied", "true");
    img.classList.add("hidden");

    var parent = img.parentElement;
    if (!parent) return;
    if (window.getComputedStyle(parent).position === "static") {
      parent.classList.add("relative");
    }
    if (parent.querySelector(".img-fallback-box")) return;

    var title = img.getAttribute("data-fallback-title") || img.getAttribute("alt") || cfg.brandName;
    var isCompact = img.getAttribute("data-fallback-size") === "compact";

    var box = document.createElement("div");
    box.className = isCompact
      ? "img-fallback-box absolute inset-0 flex items-center justify-center p-1 text-center"
      : "img-fallback-box absolute inset-0 flex flex-col items-center justify-center p-4 text-center";

    if (isCompact) {
      box.innerHTML = '<span class="font-serif text-xs font-semibold text-deep-pink-dark">FH</span>';
    } else {
      box.innerHTML =
        '<div class="w-11 h-11 rounded-full bg-white/85 border border-soft-pink/70 flex items-center justify-center font-serif text-lg font-semibold text-deep-pink-dark mb-2.5 shadow-sm">FH</div>' +
        '<p class="font-serif text-base sm:text-lg font-semibold text-ink leading-snug max-w-[90%]">' +
        escapeHtml(title) +
        "</p>" +
        '<span class="text-[10px] uppercase tracking-[0.18em] text-deep-pink-dark mt-1.5">Fizha\'s Heaven</span>';
    }

    parent.appendChild(box);
  }

  function resetImageFrame(img, newSrc, newAlt) {
    if (!img) return;
    img.removeAttribute("data-fallback-applied");
    img.classList.remove("hidden");
    var parent = img.parentElement;
    if (parent) {
      var existing = parent.querySelector(".img-fallback-box");
      if (existing) existing.remove();
    }
    if (newAlt) {
      img.alt = newAlt;
      img.setAttribute("data-fallback-title", newAlt);
    }
    img.src = newSrc;
  }

  function bindImageFallbacks(root) {
    (root || document).querySelectorAll("img").forEach(function (img) {
      if (img.getAttribute("data-fb-bound") !== "true") {
        img.setAttribute("data-fb-bound", "true");
        img.addEventListener("error", function () {
          handleImageError(img);
        });
      }
      if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) {
        handleImageError(img);
      }
    });
  }

  window.FizhaHandleImgError = handleImageError;

  var ICONS = {
    whatsapp:
      '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.03 2C6.5 2 2 6.48 2 12c0 1.97.57 3.88 1.65 5.52L2.5 22l4.6-1.13A9.97 9.97 0 0 0 12.03 22C17.55 22 22 17.52 22 12S17.55 2 12.03 2zm5.77 14.12c-.24.68-1.42 1.3-1.97 1.38-.52.08-1.18.12-1.9-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.38-5.15-4.58-.15-.2-1.23-1.64-1.23-3.13 0-1.49.78-2.22 1.06-2.52.28-.3.61-.38.81-.38.2 0 .41.01.58.02.19.01.44-.07.69.53.26.62.88 2.15.96 2.31.08.16.13.34.03.54-.1.2-.15.33-.3.51-.15.18-.31.4-.45.54-.15.15-.3.31-.13.61.18.3.78 1.29 1.67 2.08 1.15 1.02 2.11 1.34 2.41 1.49.3.15.48.13.66-.08.18-.21.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.5.22.57.35.07.13.07.75-.17 1.43z"/></svg>',
    instagram:
      '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
    search:
      '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    searchLg:
      '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    check:
      '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    menu:
      '<svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>',
    close:
      '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    closeSm:
      '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    home:
      '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>',
    shop:
      '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
    sparkles:
      '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z"/><path d="M5 18l.8 2 .2.2 2 .8-2 .8-.2.2-.8 2-.8-2-.2-.2-2-.8 2-.8.2-.2.8-2z"/></svg>',
    about:
      '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    globe:
      '<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    chevronDown:
      '<svg class="w-4 h-4 transition-transform duration-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>',
    eye:
      '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
  };

  // Shared Search State across Navbar & Shop
  var currentSearchQuery = "";
  var shopSearchListeners = [];

  function subscribeShopSearch(cb) {
    if (typeof cb === "function") shopSearchListeners.push(cb);
  }

  function setSearchQuery(query, sourceInputId) {
    currentSearchQuery = String(query || "");
    ["desktop-search-input", "mobile-search-input"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && id !== sourceInputId && el.value !== currentSearchQuery) {
        el.value = currentSearchQuery;
      }
    });
    updateClearButtons();
    shopSearchListeners.forEach(function (cb) {
      cb(currentSearchQuery);
    });
  }

  function updateClearButtons() {
    var hasText = currentSearchQuery.length > 0;
    ["desktop-search-clear", "mobile-search-clear"].forEach(function (id) {
      var btn = document.getElementById(id);
      if (!btn) return;
      btn.classList.toggle("hidden", !hasText);
      btn.classList.toggle("flex", hasText);
    });
  }

  function renderSearchDropdownHtml(query) {
    var trimmed = String(query || "").trim();
    if (!trimmed) return "";
    var matches = store.searchProducts(trimmed, 6);
    if (matches.length === 0) {
      return (
        '<div class="px-4 py-4 text-xs sm:text-sm text-ink/75 text-center">' +
        "No products found for &lsquo;<span class=\"font-semibold text-ink\">" +
        escapeHtml(trimmed) +
        "</span>&rsquo;" +
        "</div>"
      );
    }

    return (
      '<div class="divide-y divide-soft-pink/25 max-h-80 overflow-y-auto">' +
      matches
        .map(function (p) {
          return (
            '<a href="product.html?id=' +
            p.id +
            '" class="flex items-center gap-3 px-3.5 py-2.5 hover:bg-blush/70 transition-colors">' +
            '  <div class="relative w-11 aspect-[4/5] rounded-xl bg-blush overflow-hidden shrink-0 border border-soft-pink/40">' +
            '    <img src="' +
            escapeHtml(p.images[0]) +
            '" alt="' +
            escapeHtml(p.name) +
            '" loading="lazy" data-fallback-size="compact" data-fallback-title="' +
            escapeHtml(p.name) +
            '" onerror="window.FizhaHandleImgError(this)" class="w-full h-full object-cover">' +
            "  </div>" +
            '  <div class="min-w-0 flex-1">' +
            '    <p class="font-serif text-base font-semibold text-ink truncate leading-tight">' +
            escapeHtml(p.name) +
            "</p>" +
            '    <p class="text-[11px] text-ink/60">' +
            escapeHtml(p.category) +
            "</p>" +
            "  </div>" +
            '  <span class="text-xs font-semibold text-deep-pink-dark shrink-0">' +
            store.formatPrice(p.price) +
            "</span>" +
            "</a>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function renderNavbar() {
    var headerEl = document.getElementById("site-header");
    if (!headerEl) return;

    var current = getCurrentPage();
    var navItems = [
      { label: "Home", href: "index.html", matches: ["index.html"] },
      { label: "Shop", href: "shop.html", matches: ["shop.html", "product.html"] },
      { label: "Custom Orders", href: "custom-orders.html", matches: ["custom-orders.html"] },
      { label: "About", href: "about.html", matches: ["about.html"] },
      { label: "Contact", href: "contact.html", matches: ["contact.html"] },
    ];

    var waGenericUrl = store.getWhatsAppUrl(
      "Hi Fizha's Heaven! I would love to inquire about your handmade bags and floral jewelry."
    );

    var desktopLinksHtml = navItems
      .map(function (item) {
        var active = item.matches.indexOf(current) !== -1;
        return (
          '<a href="' +
          item.href +
          '" class="nav-link-underline text-sm font-medium tracking-wide whitespace-nowrap transition-colors ' +
          (active ? "is-active text-deep-pink-dark font-semibold" : "text-ink/80 hover:text-deep-pink-dark") +
          '"' +
          (active ? ' aria-current="page"' : "") +
          ">" +
          item.label +
          "</a>"
        );
      })
      .join("");

    var mobileLinksHtml = navItems
      .map(function (item) {
        var active = item.matches.indexOf(current) !== -1;
        return (
          '<a href="' +
          item.href +
          '" class="flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-colors ' +
          (active ? "bg-blush text-deep-pink-dark font-semibold" : "text-ink hover:bg-blush/60") +
          '">' +
          "<span>" +
          item.label +
          "</span>" +
          '<span class="text-xs text-deep-pink">&rarr;</span>' +
          "</a>"
        );
      })
      .join("");

    headerEl.className = "site-navbar sticky top-0 z-40";
    headerEl.innerHTML =
      '<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">' +
      '  <div class="nav-inner flex items-center justify-between gap-3 lg:gap-4">' +
      '    <a href="index.html" class="flex items-center gap-2.5 sm:gap-3 group shrink-0" aria-label="Fizha\'s Heaven Home">' +
      '      <img src="assets/images/logo.png" alt="Fizha\'s Heaven circular pink monogram logo" loading="lazy" class="nav-logo rounded-full object-cover shadow-sm ring-2 ring-white">' +
      "      <div>" +
      '        <span class="font-serif text-lg sm:text-2xl font-semibold tracking-tight text-ink block leading-none">Fizha\'s Heaven</span>' +
      '        <span class="hidden sm:block text-[10px] tracking-[0.2em] uppercase text-deep-pink-dark font-medium mt-1">Beads &amp; Blooms</span>' +
      "      </div>" +
      "    </a>" +
      '    <nav class="hidden md:flex items-center gap-4 lg:gap-7" aria-label="Primary navigation">' +
      desktopLinksHtml +
      "    </nav>" +
      '    <div class="hidden md:flex items-center gap-2.5 lg:gap-3 shrink-0">' +
      '      <div id="desktop-search-wrap" class="relative w-44 lg:w-56 xl:w-64">' +
      '        <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-deep-pink-dark">' +
      ICONS.search +
      "</span>" +
      '        <input id="desktop-search-input" type="text" autocomplete="off" placeholder="Search bags, jewelry..." aria-label="Search products" class="w-full rounded-full border border-soft-pink/70 bg-white/90 pl-9 pr-8 py-2 text-xs text-ink placeholder:text-ink/45 focus:outline-none focus:ring-2 focus:ring-deep-pink focus:bg-white transition-colors">' +
      '        <button type="button" id="desktop-search-clear" class="hidden absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-blush hover:bg-soft-pink/70 text-ink items-center justify-center transition-colors" aria-label="Clear search">' +
      ICONS.closeSm +
      "</button>" +
      '        <div id="desktop-search-dropdown" class="hidden absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-soft-pink/60 search-results-dropdown overflow-hidden z-50" role="region" aria-label="Search results"></div>' +
      "      </div>" +
      '      <a href="' +
      waGenericUrl +
      '" target="_blank" rel="noopener noreferrer" class="boutique-btn inline-flex items-center gap-2 rounded-full bg-deep-pink hover:bg-deep-pink-dark text-white text-xs font-semibold px-4 lg:px-5 py-2.5 shadow-sm whitespace-nowrap">' +
      ICONS.whatsapp +
      '<span class="hidden lg:inline">Order on WhatsApp</span><span class="lg:hidden">WhatsApp</span>' +
      "      </a>" +
      "    </div>" +
      '    <div class="flex md:hidden items-center gap-2">' +
      '      <button type="button" id="mobile-search-toggle" class="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/85 border border-soft-pink/60 text-ink hover:bg-white transition-colors" aria-label="Search products" aria-expanded="false" aria-controls="mobile-search-bar">' +
      ICONS.searchLg +
      "      </button>" +
      '      <a href="' +
      waGenericUrl +
      '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center w-9 h-9 rounded-full bg-deep-pink text-white shadow-sm" aria-label="Order on WhatsApp">' +
      ICONS.whatsapp +
      "      </a>" +
      '      <button type="button" id="mobile-menu-toggle" class="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/85 border border-soft-pink/60 text-ink hover:bg-white transition-colors" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-nav-drawer">' +
      ICONS.menu +
      "      </button>" +
      "    </div>" +
      "  </div>" +
      "</div>" +
      '<div id="mobile-search-bar" class="hidden md:hidden bg-white border-t border-soft-pink/40 px-4 py-3 shadow-sm">' +
      '  <div class="relative">' +
      '    <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-deep-pink-dark">' +
      ICONS.search +
      "</span>" +
      '    <input id="mobile-search-input" type="text" autocomplete="off" placeholder="Search bags, flowers, jewelry, colors..." aria-label="Search products on mobile" class="w-full rounded-full border border-soft-pink/70 bg-blush/40 pl-10 pr-10 py-2.5 text-sm text-ink placeholder:text-ink/45 focus:outline-none focus:ring-2 focus:ring-deep-pink focus:bg-white transition-colors">' +
      '    <button type="button" id="mobile-search-clear" class="hidden absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-blush text-ink items-center justify-center" aria-label="Clear mobile search">' +
      ICONS.closeSm +
      "</button>" +
      "  </div>" +
      '  <div id="mobile-search-dropdown" class="hidden mt-2 bg-white rounded-2xl border border-soft-pink/60 search-results-dropdown overflow-hidden"></div>' +
      "</div>" +
      '<div id="mobile-nav-drawer" class="hidden md:hidden bg-white border-t border-soft-pink/40 shadow-lg">' +
      '  <nav class="px-4 py-4 space-y-1.5" aria-label="Mobile menu">' +
      mobileLinksHtml +
      '    <div class="pt-3 mt-3 border-t border-soft-pink/30 grid grid-cols-2 gap-2">' +
      '      <a href="shop.html?category=Bags" class="text-center text-xs font-medium py-2.5 px-3 rounded-xl bg-blush text-ink">Bags</a>' +
      '      <a href="shop.html?category=Jewelry" class="text-center text-xs font-medium py-2.5 px-3 rounded-xl bg-blush text-ink">Jewelry</a>' +
      '      <a href="shop.html?category=Flowers" class="text-center text-xs font-medium py-2.5 px-3 rounded-xl bg-blush text-ink">Flowers</a>' +
      '      <a href="shop.html?category=Accessories" class="text-center text-xs font-medium py-2.5 px-3 rounded-xl bg-blush text-ink">Accessories</a>' +
      "    </div>" +
      '    <div class="pt-2 flex flex-col gap-2">' +
      '      <a href="' +
      waGenericUrl +
      '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-2 w-full rounded-full bg-deep-pink text-white text-sm font-semibold py-2.5 px-4">' +
      ICONS.whatsapp +
      "<span>Order on WhatsApp</span>" +
      "      </a>" +
      '      <a href="' +
      cfg.instagramUrl +
      '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-2 w-full rounded-full border border-soft-pink text-deep-pink-dark text-sm font-medium py-2 px-4">' +
      ICONS.instagram +
      "<span>" +
      cfg.instagramHandle +
      "</span>" +
      "      </a>" +
      "    </div>" +
      "  </nav>" +
      "</div>";

    var toggleBtn = document.getElementById("mobile-menu-toggle");
    var drawer = document.getElementById("mobile-nav-drawer");
    var mobileSearchToggle = document.getElementById("mobile-search-toggle");
    var mobileSearchBar = document.getElementById("mobile-search-bar");

    function closeMobileMenu() {
      if (!drawer || drawer.classList.contains("hidden")) return;
      drawer.classList.add("hidden");
      toggleBtn.setAttribute("aria-expanded", "false");
      toggleBtn.innerHTML = ICONS.menu;
    }

    function closeMobileSearchBar() {
      if (!mobileSearchBar || mobileSearchBar.classList.contains("hidden")) return;
      mobileSearchBar.classList.add("hidden");
      if (mobileSearchToggle) mobileSearchToggle.setAttribute("aria-expanded", "false");
    }

    if (toggleBtn && drawer) {
      toggleBtn.addEventListener("click", function () {
        var isHidden = drawer.classList.contains("hidden");
        if (isHidden) {
          closeMobileSearchBar();
          drawer.classList.remove("hidden");
          toggleBtn.setAttribute("aria-expanded", "true");
          toggleBtn.innerHTML = ICONS.close;
        } else {
          closeMobileMenu();
        }
      });

      drawer.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", closeMobileMenu);
      });
    }

    if (mobileSearchToggle && mobileSearchBar) {
      mobileSearchToggle.addEventListener("click", function () {
        var isHidden = mobileSearchBar.classList.contains("hidden");
        if (isHidden) {
          closeMobileMenu();
          mobileSearchBar.classList.remove("hidden");
          mobileSearchToggle.setAttribute("aria-expanded", "true");
          var mInput = document.getElementById("mobile-search-input");
          if (mInput) mInput.focus();
        } else {
          closeMobileSearchBar();
        }
      });
    }

    function bindSearchBox(inputId, clearId, dropdownId, containerEl) {
      var input = document.getElementById(inputId);
      var clearBtn = document.getElementById(clearId);
      var dropdown = document.getElementById(dropdownId);
      if (!input || !dropdown) return;

      function updateDropdown() {
        var val = input.value || "";
        if (!val.trim()) {
          dropdown.innerHTML = "";
          dropdown.classList.add("hidden");
          return;
        }
        dropdown.innerHTML = renderSearchDropdownHtml(val);
        dropdown.classList.remove("hidden");
        bindImageFallbacks(dropdown);
      }

      input.addEventListener("input", function () {
        setSearchQuery(input.value, inputId);
        updateDropdown();
      });

      input.addEventListener("focus", function () {
        if (input.value.trim()) updateDropdown();
      });

      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          var q = input.value.trim();
          if (!q) return;
          var matches = store.searchProducts(q, 1);
          if (matches.length > 0) {
            window.location.href = "product.html?id=" + matches[0].id;
          } else {
            updateDropdown();
          }
        } else if (e.key === "Escape") {
          dropdown.classList.add("hidden");
          if (inputId === "mobile-search-input") closeMobileSearchBar();
        }
      });

      if (clearBtn) {
        clearBtn.addEventListener("click", function () {
          input.value = "";
          setSearchQuery("", "");
          updateDropdown();
          input.focus();
        });
      }

      document.addEventListener("click", function (e) {
        if (containerEl && !containerEl.contains(e.target)) {
          dropdown.classList.add("hidden");
        }
      });
    }

    bindSearchBox(
      "desktop-search-input",
      "desktop-search-clear",
      "desktop-search-dropdown",
      document.getElementById("desktop-search-wrap")
    );
    bindSearchBox(
      "mobile-search-input",
      "mobile-search-clear",
      "mobile-search-dropdown",
      mobileSearchBar
    );

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeMobileMenu();
        closeMobileSearchBar();
      }
    });

    // Sticky scroll state
    function handleScroll() {
      if (window.scrollY > 24) {
        headerEl.classList.add("is-scrolled");
      } else {
        headerEl.classList.remove("is-scrolled");
      }
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
  }

  function renderMobileBottomBar() {
    if (document.getElementById("mobile-bottom-bar")) return;
    var current = getCurrentPage();
    var waGenericUrl = store.getWhatsAppUrl(
      "Hi Fizha's Heaven! I'd like to inquire about placing an order."
    );

    var tabs = [
      { label: "Home", href: "index.html", icon: ICONS.home, active: current === "index.html", external: false },
      { label: "Shop", href: "shop.html", icon: ICONS.shop, active: current === "shop.html" || current === "product.html", external: false },
      { label: "Custom", href: "custom-orders.html", icon: ICONS.sparkles, active: current === "custom-orders.html", external: false },
      { label: "WhatsApp", href: waGenericUrl, icon: ICONS.whatsapp, active: false, external: true },
      { label: "About", href: "about.html", icon: ICONS.about, active: current === "about.html", external: false },
    ];

    var nav = document.createElement("nav");
    nav.id = "mobile-bottom-bar";
    nav.className =
      "md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-soft-pink/50 shadow-[0_-6px_24px_rgba(17,17,17,0.08)]";
    nav.setAttribute("aria-label", "Mobile quick navigation");

    nav.innerHTML =
      '<div class="grid grid-cols-5 items-center max-w-md mx-auto">' +
      tabs
        .map(function (t) {
          var attrs = t.external ? ' target="_blank" rel="noopener noreferrer"' : "";
          var colorCls = t.active
            ? "text-deep-pink-dark font-semibold"
            : "text-ink/70 hover:text-deep-pink-dark";
          var barIndicator = t.active
            ? '<span class="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-deep-pink"></span>'
            : "";
          return (
            '<a href="' +
            t.href +
            '"' +
            attrs +
            ' class="relative flex flex-col items-center justify-center py-2.5 gap-1 text-[11px] transition-colors ' +
            colorCls +
            '"' +
            (t.active ? ' aria-current="page"' : "") +
            ">" +
            barIndicator +
            t.icon +
            "<span>" +
            t.label +
            "</span>" +
            "</a>"
          );
        })
        .join("") +
      "</div>";

    document.body.appendChild(nav);
    document.body.classList.add("pb-20", "md:pb-0");
  }

  function renderFooter() {
    var footerEl = document.getElementById("site-footer");
    if (!footerEl) return;

    var waGenericUrl = store.getWhatsAppUrl(
      "Hi Fizha's Heaven! I would love to order or ask about worldwide shipping."
    );

    var quickLinks = [
      { label: "Home", href: "index.html" },
      { label: "Shop All", href: "shop.html" },
      { label: "Bags", href: "shop.html?category=Bags" },
      { label: "Jewelry", href: "shop.html?category=Jewelry" },
      { label: "Flowers", href: "shop.html?category=Flowers" },
      { label: "Accessories", href: "shop.html?category=Accessories" },
      { label: "Custom Orders", href: "custom-orders.html" },
      { label: "About Us", href: "about.html" },
      { label: "Contact", href: "contact.html" },
    ];

    var quickLinksListHtml = quickLinks
      .map(function (l) {
        return (
          '<li><a href="' +
          l.href +
          '" class="text-sm text-ink/75 hover:text-deep-pink-dark transition-colors">' +
          l.label +
          "</a></li>"
        );
      })
      .join("");

    footerEl.className = "bg-white border-t border-soft-pink/50 text-ink";
    footerEl.innerHTML =
      '<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10">' +
      '  <div class="hidden md:grid md:grid-cols-12 gap-8 pb-10 border-b border-soft-pink/35">' +
      '    <div class="md:col-span-4 space-y-4">' +
      '      <a href="index.html" class="inline-flex items-center gap-3">' +
      '        <img src="assets/images/logo.png" alt="Fizha\'s Heaven circular pink monogram logo" loading="lazy" class="w-12 h-12 rounded-full object-cover ring-2 ring-blush shadow-sm">' +
      "        <div>" +
      '          <p class="font-serif text-2xl font-semibold leading-none">Fizha\'s Heaven</p>' +
      '          <p class="text-xs text-deep-pink-dark font-medium mt-1">' +
      escapeHtml(cfg.tagline) +
      "</p>" +
      "        </div>" +
      "      </a>" +
      '      <p class="text-sm text-ink/70 leading-relaxed max-w-sm">' +
      "        Handcrafted custom beaded bags, floral jewelry, and bespoke boutique accessories made to celebrate your most memorable occasions." +
      "      </p>" +
      "    </div>" +
      '    <div class="md:col-span-3">' +
      '      <h3 class="font-serif text-lg font-semibold mb-4 text-ink">Quick Links</h3>' +
      '      <ul class="grid grid-cols-2 gap-x-4 gap-y-2">' +
      quickLinksListHtml +
      "      </ul>" +
      "    </div>" +
      '    <div class="md:col-span-3 space-y-3">' +
      '      <h3 class="font-serif text-lg font-semibold mb-4 text-ink">Contact</h3>' +
      '      <p class="text-sm text-ink/75">Phone: <a href="' +
      cfg.phoneHref +
      '" class="font-medium text-ink hover:text-deep-pink-dark">' +
      cfg.phoneDisplay +
      "</a></p>" +
      '      <p class="text-sm text-ink/75">Email: <a href="mailto:' +
      cfg.emailPlaceholder +
      '" class="font-medium text-ink hover:text-deep-pink-dark">' +
      cfg.emailPlaceholder +
      "</a></p>" +
      '      <div class="pt-1">' +
      '        <a href="' +
      waGenericUrl +
      '" target="_blank" rel="noopener noreferrer" class="boutique-btn inline-flex items-center gap-2 rounded-full bg-deep-pink hover:bg-deep-pink-dark text-white text-xs font-semibold px-4 py-2">' +
      ICONS.whatsapp +
      "<span>Chat on WhatsApp</span>" +
      "        </a>" +
      "      </div>" +
      "    </div>" +
      '    <div class="md:col-span-2 space-y-4">' +
      '      <h3 class="font-serif text-lg font-semibold mb-4 text-ink">Follow &amp; Shipping</h3>' +
      '      <a href="' +
      cfg.instagramUrl +
      '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 text-sm font-medium text-deep-pink-dark hover:underline">' +
      ICONS.instagram +
      "<span>" +
      cfg.instagramHandle +
      "</span>" +
      "      </a>" +
      '      <div class="rounded-2xl bg-blush p-3.5 border border-soft-pink/50">' +
      '        <div class="flex items-center gap-2 text-deep-pink-dark font-semibold text-xs mb-1">' +
      ICONS.globe +
      "<span>Worldwide</span>" +
      "        </div>" +
      '        <p class="text-xs text-ink/75 leading-relaxed">Shipping all over the world in protective boutique packaging.</p>' +
      "      </div>" +
      "    </div>" +
      "  </div>" +
      '  <div class="md:hidden space-y-5 pb-6 border-b border-soft-pink/35">' +
      '    <div class="flex items-center gap-3">' +
      '      <img src="assets/images/logo.png" alt="Fizha\'s Heaven circular pink monogram logo" loading="lazy" class="w-11 h-11 rounded-full object-cover ring-2 ring-blush">' +
      "      <div>" +
      '        <p class="font-serif text-xl font-semibold leading-none">Fizha\'s Heaven</p>' +
      '        <p class="text-xs text-deep-pink-dark mt-1">' +
      escapeHtml(cfg.tagline) +
      "</p>" +
      "      </div>" +
      "    </div>" +
      '    <div class="divide-y divide-soft-pink/35 border-y border-soft-pink/35">' +
      '      <div class="footer-accordion-item">' +
      '        <button type="button" class="footer-accordion-trigger w-full flex items-center justify-between py-3.5 text-left font-serif text-lg font-semibold" aria-expanded="false">' +
      "          <span>Quick Links</span>" +
      '          <span class="accordion-icon text-deep-pink-dark">' +
      ICONS.chevronDown +
      "</span>" +
      "        </button>" +
      '        <div class="footer-accordion-panel hidden pb-4">' +
      '          <ul class="grid grid-cols-2 gap-2">' +
      quickLinksListHtml +
      "          </ul>" +
      "        </div>" +
      "      </div>" +
      '      <div class="footer-accordion-item">' +
      '        <button type="button" class="footer-accordion-trigger w-full flex items-center justify-between py-3.5 text-left font-serif text-lg font-semibold" aria-expanded="false">' +
      "          <span>Contact</span>" +
      '          <span class="accordion-icon text-deep-pink-dark">' +
      ICONS.chevronDown +
      "</span>" +
      "        </button>" +
      '        <div class="footer-accordion-panel hidden pb-4 space-y-2 text-sm text-ink/80">' +
      '          <p>Phone: <a href="' +
      cfg.phoneHref +
      '" class="font-medium text-ink underline">' +
      cfg.phoneDisplay +
      "</a></p>" +
      '          <p>Email: <a href="mailto:' +
      cfg.emailPlaceholder +
      '" class="font-medium text-ink">' +
      cfg.emailPlaceholder +
      "</a></p>" +
      '          <a href="' +
      waGenericUrl +
      '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 mt-1 rounded-full bg-deep-pink text-white text-xs font-semibold px-4 py-2">' +
      ICONS.whatsapp +
      "<span>Order on WhatsApp</span>" +
      "</a>" +
      "        </div>" +
      "      </div>" +
      '      <div class="footer-accordion-item">' +
      '        <button type="button" class="footer-accordion-trigger w-full flex items-center justify-between py-3.5 text-left font-serif text-lg font-semibold" aria-expanded="false">' +
      "          <span>Follow Us</span>" +
      '          <span class="accordion-icon text-deep-pink-dark">' +
      ICONS.chevronDown +
      "</span>" +
      "        </button>" +
      '        <div class="footer-accordion-panel hidden pb-4 space-y-2 text-sm">' +
      '          <a href="' +
      cfg.instagramUrl +
      '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 text-deep-pink-dark font-medium">' +
      ICONS.instagram +
      "<span>Instagram " +
      cfg.instagramHandle +
      "</span>" +
      "</a>" +
      '          <p class="text-xs text-ink/70">Shipping all over the world</p>' +
      "        </div>" +
      "      </div>" +
      "    </div>" +
      '    <div class="rounded-2xl bg-blush px-4 py-3 flex items-center gap-2.5 text-xs text-ink/80">' +
      '      <span class="text-deep-pink-dark">' +
      ICONS.globe +
      "</span>" +
      "      <span><strong>Shipping all over the world</strong> &mdash; packed safely with care.</span>" +
      "    </div>" +
      "  </div>" +
      '  <div class="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink/60 text-center sm:text-left">' +
      "    <p>&copy; " +
      new Date().getFullYear() +
      " Fizha's Heaven. All rights reserved.</p>" +
      "    <p>Handmade Custom Bags &amp; Floral Jewelry &bull; Worldwide Delivery</p>" +
      "  </div>" +
      "</div>";

    footerEl.querySelectorAll(".footer-accordion-trigger").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var panel = btn.nextElementSibling;
        var icon = btn.querySelector(".accordion-icon svg");
        var expanded = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", expanded ? "false" : "true");
        if (panel) panel.classList.toggle("hidden", expanded);
        if (icon) icon.style.transform = expanded ? "rotate(0deg)" : "rotate(180deg)";
      });
    });
  }

  function createProductCardHtml(product) {
    var quickViewClasses =
      "opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100";

    var dots = (product.colors || [])
      .slice(0, 4)
      .map(function (c) {
        return (
          '<span class="inline-block w-3 h-3 rounded-full border border-ink/20" style="background-color:' +
          store.getColorHex(c) +
          '" title="' +
          escapeHtml(c) +
          '"></span>'
        );
      })
      .join("");

    var altText = product.name + " - handmade " + product.category.toLowerCase() + " by Fizha's Heaven";

    return (
      '<article class="boutique-card group bg-white rounded-3xl border border-soft-pink/40 overflow-hidden shadow-sm flex flex-col reveal">' +
      '  <div class="product-img-frame relative aspect-[4/5] bg-blush overflow-hidden">' +
      '    <a href="product.html?id=' +
      product.id +
      '" class="block w-full h-full relative" aria-label="View ' +
      escapeHtml(product.name) +
      '">' +
      '      <img src="' +
      escapeHtml(product.images[0]) +
      '" alt="' +
      escapeHtml(altText) +
      '" data-fallback-title="' +
      escapeHtml(product.name) +
      '" loading="lazy" onerror="window.FizhaHandleImgError(this)" class="boutique-card-image w-full h-full object-cover">' +
      "    </a>" +
      '    <span class="absolute top-3 left-3 inline-flex items-center px-3 py-1 rounded-full text-[11px] font-medium bg-white/90 text-deep-pink-dark backdrop-blur-sm shadow-sm">' +
      escapeHtml(product.category) +
      "</span>" +
      '    <div class="absolute inset-x-3 bottom-3 transition-opacity duration-200 ' +
      quickViewClasses +
      '">' +
      '      <button type="button" data-quick-view="' +
      product.id +
      '" class="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-white/95 hover:bg-deep-pink text-ink hover:text-white text-xs font-semibold py-2 px-3 shadow-md border border-soft-pink/60 transition-colors">' +
      ICONS.eye +
      "<span>Quick View</span>" +
      "      </button>" +
      "    </div>" +
      "  </div>" +
      '  <div class="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-2">' +
      "    <div>" +
      '      <a href="product.html?id=' +
      product.id +
      '" class="block">' +
      '        <h3 class="font-serif text-lg sm:text-xl font-semibold text-ink group-hover:text-deep-pink-dark transition-colors leading-snug">' +
      escapeHtml(product.name) +
      "</h3>" +
      "      </a>" +
      "    </div>" +
      '    <div class="flex items-center justify-between pt-1">' +
      '      <p class="text-sm sm:text-base font-semibold text-deep-pink-dark">' +
      store.formatPrice(product.price) +
      "</p>" +
      '      <div class="flex items-center gap-1.5" aria-label="Available colors">' +
      dots +
      "      </div>" +
      "    </div>" +
      "  </div>" +
      "</article>"
    );
  }

  function ensureQuickViewModal() {
    if (document.getElementById("quick-view-modal")) return;
    var modal = document.createElement("div");
    modal.id = "quick-view-modal";
    modal.className = "hidden fixed inset-0 z-50 items-center justify-center p-4 bg-ink/50 modal-overlay";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "qv-title");
    modal.innerHTML =
      '<div class="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-soft-pink/50 overflow-hidden max-h-[90vh] overflow-y-auto">' +
      '  <button type="button" id="qv-close-btn" class="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-9 h-9 rounded-full bg-blush hover:bg-soft-pink text-ink transition-colors" aria-label="Close quick view">' +
      ICONS.close +
      "  </button>" +
      '  <div id="qv-body" class="grid md:grid-cols-2 gap-6 p-5 sm:p-7"></div>' +
      "</div>";
    document.body.appendChild(modal);

    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeQuickView();
    });

    document.getElementById("qv-close-btn").addEventListener("click", closeQuickView);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.classList.contains("hidden")) {
        closeQuickView();
      }
    });
  }

  function closeQuickView() {
    var modal = document.getElementById("quick-view-modal");
    if (!modal) return;
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.body.style.overflow = "";
  }

  function openQuickView(productId) {
    ensureQuickViewModal();
    var product = store.getProductByIdOrSlug(productId);
    if (!product) return;

    var modal = document.getElementById("quick-view-modal");
    var body = document.getElementById("qv-body");
    var waMsg =
      "Hi Fizha's Heaven! I'd like to order *" +
      product.name +
      "* (" +
      store.formatPrice(product.price) +
      "). Please share availability and shipping details.";

    var thumbs = (product.images || [])
      .map(function (img, idx) {
        return (
          '<button type="button" data-qv-thumb="' +
          escapeHtml(img) +
          '" class="relative w-16 h-20 rounded-xl overflow-hidden border-2 bg-blush ' +
          (idx === 0 ? "border-deep-pink" : "border-soft-pink/40") +
          '">' +
          '<img src="' +
          escapeHtml(img) +
          '" alt="' +
          escapeHtml(product.name) +
          " photo " +
          (idx + 1) +
          '" loading="lazy" data-fallback-size="compact" data-fallback-title="' +
          escapeHtml(product.name) +
          '" onerror="window.FizhaHandleImgError(this)" class="w-full h-full object-cover">' +
          "</button>"
        );
      })
      .join("");

    var colorBadges = (product.colors || [])
      .map(function (c) {
        return (
          '<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blush text-xs font-medium text-ink">' +
          '<span class="w-2.5 h-2.5 rounded-full border border-ink/20" style="background-color:' +
          store.getColorHex(c) +
          '"></span>' +
          escapeHtml(c) +
          "</span>"
        );
      })
      .join("");

    body.innerHTML =
      '<div class="space-y-3">' +
      '  <div class="product-img-frame relative aspect-[4/5] rounded-2xl bg-blush overflow-hidden">' +
      '    <img id="qv-main-image" src="' +
      escapeHtml(product.images[0]) +
      '" alt="' +
      escapeHtml(product.name) +
      " - " +
      escapeHtml(product.category) +
      '" loading="lazy" data-fallback-title="' +
      escapeHtml(product.name) +
      '" onerror="window.FizhaHandleImgError(this)" class="w-full h-full object-cover">' +
      "  </div>" +
      '  <div class="flex items-center gap-2">' +
      thumbs +
      "  </div>" +
      "</div>" +
      '<div class="flex flex-col justify-between space-y-5 pt-2">' +
      '  <div class="space-y-3">' +
      '    <span class="inline-block px-3 py-1 rounded-full bg-blush text-deep-pink-dark text-xs font-semibold uppercase tracking-wider">' +
      escapeHtml(product.category) +
      "</span>" +
      '    <h2 id="qv-title" class="font-serif text-3xl font-semibold text-ink leading-tight">' +
      escapeHtml(product.name) +
      "</h2>" +
      '    <p class="text-xl font-semibold text-deep-pink-dark">' +
      store.formatPrice(product.price) +
      "</p>" +
      '    <p class="text-sm text-ink/75 leading-relaxed">' +
      escapeHtml(product.description) +
      "</p>" +
      '    <div class="pt-1 space-y-2 text-xs text-ink/80">' +
      "      <p><strong>Material:</strong> " +
      escapeHtml(product.material) +
      "</p>" +
      "      <p><strong>Size:</strong> " +
      escapeHtml(product.size) +
      "</p>" +
      "    </div>" +
      '    <div class="flex flex-wrap gap-2 pt-1">' +
      colorBadges +
      "    </div>" +
      "  </div>" +
      '  <div class="space-y-2.5 pt-2">' +
      '    <a href="' +
      store.getWhatsAppUrl(waMsg) +
      '" target="_blank" rel="noopener noreferrer" class="boutique-btn w-full inline-flex items-center justify-center gap-2 rounded-full bg-deep-pink hover:bg-deep-pink-dark text-white text-sm font-semibold py-3 px-5 shadow-sm">' +
      ICONS.whatsapp +
      "<span>Order on WhatsApp</span>" +
      "    </a>" +
      '    <a href="product.html?id=' +
      product.id +
      '" class="boutique-btn w-full inline-flex items-center justify-center rounded-full border border-soft-pink hover:bg-blush text-ink text-sm font-medium py-2.5 px-5">' +
      "View Full Product Details" +
      "    </a>" +
      "  </div>" +
      "</div>";

    body.querySelectorAll("[data-qv-thumb]").forEach(function (thumbBtn) {
      thumbBtn.addEventListener("click", function () {
        var imgSrc = thumbBtn.getAttribute("data-qv-thumb");
        var mainImg = document.getElementById("qv-main-image");
        if (mainImg && imgSrc) resetImageFrame(mainImg, imgSrc, product.name);
        body.querySelectorAll("[data-qv-thumb]").forEach(function (b) {
          b.classList.remove("border-deep-pink");
          b.classList.add("border-soft-pink/40");
        });
        thumbBtn.classList.remove("border-soft-pink/40");
        thumbBtn.classList.add("border-deep-pink");
      });
    });

    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.style.overflow = "hidden";
    bindImageFallbacks(modal);
  }

  function bindQuickViewTriggers(root) {
    var scope = root || document;
    scope.querySelectorAll("[data-quick-view]").forEach(function (btn) {
      if (btn.getAttribute("data-qv-bound") === "true") return;
      btn.setAttribute("data-qv-bound", "true");
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        openQuickView(btn.getAttribute("data-quick-view"));
      });
    });
  }

  var revealObserver = null;
  function initScrollReveal(root) {
    var targets = (root || document).querySelectorAll(".reveal");
    if (!targets.length) return;

    if (reducedMotion || !("IntersectionObserver" in window)) {
      targets.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
      );
    }

    targets.forEach(function (el) {
      if (!el.classList.contains("is-visible")) {
        revealObserver.observe(el);
      }
    });
  }

  // Page Initializers
  function initHomePage() {
    var featuredGrid = document.getElementById("featured-products-grid");
    if (featuredGrid) {
      var featured = store.getFeaturedProducts(6);
      featuredGrid.innerHTML = featured
        .map(function (p) {
          return createProductCardHtml(p);
        })
        .join("");
      bindQuickViewTriggers(featuredGrid);
      bindImageFallbacks(featuredGrid);
      initScrollReveal(featuredGrid);
    }

    var slider = document.getElementById("testimonials-slider");
    if (slider) {
      var slides = Array.prototype.slice.call(slider.querySelectorAll("[data-testimonial-slide]"));
      var dots = Array.prototype.slice.call(slider.querySelectorAll("[data-testimonial-dot]"));
      var prevBtn = document.getElementById("testimonial-prev");
      var nextBtn = document.getElementById("testimonial-next");
      var activeIndex = 0;
      var timerId = null;

      function showSlide(index) {
        activeIndex = (index + slides.length) % slides.length;
        slides.forEach(function (s, idx) {
          var isCurrent = idx === activeIndex;
          s.classList.toggle("hidden", !isCurrent);
          s.setAttribute("aria-hidden", isCurrent ? "false" : "true");
        });
        dots.forEach(function (d, idx) {
          var isCurrent = idx === activeIndex;
          d.classList.toggle("bg-deep-pink", isCurrent);
          d.classList.toggle("w-7", isCurrent);
          d.classList.toggle("bg-soft-pink", !isCurrent);
          d.classList.toggle("w-2.5", !isCurrent);
          d.setAttribute("aria-current", isCurrent ? "true" : "false");
        });
      }

      function startAutoRotate() {
        if (reducedMotion || slides.length <= 1) return;
        stopAutoRotate();
        timerId = window.setInterval(function () {
          showSlide(activeIndex + 1);
        }, 5000);
      }

      function stopAutoRotate() {
        if (timerId) {
          window.clearInterval(timerId);
          timerId = null;
        }
      }

      if (prevBtn) {
        prevBtn.addEventListener("click", function () {
          showSlide(activeIndex - 1);
          startAutoRotate();
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          showSlide(activeIndex + 1);
          startAutoRotate();
        });
      }
      dots.forEach(function (dot, idx) {
        dot.addEventListener("click", function () {
          showSlide(idx);
          startAutoRotate();
        });
      });

      slider.addEventListener("mouseenter", stopAutoRotate);
      slider.addEventListener("mouseleave", startAutoRotate);
      slider.addEventListener("focusin", stopAutoRotate);
      slider.addEventListener("focusout", startAutoRotate);

      showSlide(0);
      startAutoRotate();
    }
  }

  function isDarkSwatch(colorName) {
    var darkList = ["Black", "Navy", "Purple", "Green", "Red", "Rose"];
    return darkList.indexOf(colorName) !== -1;
  }

  function initShopPage() {
    var grid = document.getElementById("shop-products-grid");
    if (!grid) return;

    var allProducts = store.getAllProducts();
    var countEl = document.getElementById("shop-results-count");
    var emptyEl = document.getElementById("shop-empty-state");
    var emptyTitleEl = emptyEl ? emptyEl.querySelector("h2") : null;
    var sortSelect = document.getElementById("shop-sort-select");
    var priceRange = document.getElementById("shop-price-range");
    var priceValueLabel = document.getElementById("shop-price-value");
    var colorContainer = document.getElementById("shop-color-filters");
    var resetBtns = document.querySelectorAll("[data-reset-filters]");
    var categoryInputs = Array.prototype.slice.call(
      document.querySelectorAll('input[name="shop-category"]')
    );

    var selectedColors = [];

    // Mobile filter drawer controls
    var filterSidebar = document.getElementById("shop-filter-drawer");
    var filterOverlay = document.getElementById("shop-filter-backdrop");
    var openFilterBtn = document.getElementById("open-shop-filters");
    var closeFilterBtn = document.getElementById("close-shop-filters");

    function setFilterDrawer(open) {
      if (!filterSidebar || !filterOverlay) return;
      if (open) {
        filterOverlay.classList.remove("hidden");
        filterSidebar.classList.remove("-translate-x-full");
        document.body.style.overflow = "hidden";
      } else {
        filterOverlay.classList.add("hidden");
        filterSidebar.classList.add("-translate-x-full");
        document.body.style.overflow = "";
      }
    }

    if (openFilterBtn) {
      openFilterBtn.addEventListener("click", function () {
        setFilterDrawer(true);
      });
    }
    if (closeFilterBtn) {
      closeFilterBtn.addEventListener("click", function () {
        setFilterDrawer(false);
      });
    }
    if (filterOverlay) {
      filterOverlay.addEventListener("click", function () {
        setFilterDrawer(false);
      });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setFilterDrawer(false);
    });

    // Build Color Swatch Filter Grid
    function renderColorSwatches() {
      if (!colorContainer) return;
      var colors = store.getAvailableColors();
      colorContainer.innerHTML = colors
        .map(function (colorName) {
          var isSelected = selectedColors.indexOf(colorName) !== -1;
          var hex = store.getColorHex(colorName);
          var checkColor = isDarkSwatch(colorName) ? "text-white" : "text-ink";
          var borderClass =
            colorName === "White" || colorName === "Pearl"
              ? "border-ink/25"
              : "border-soft-pink/70";
          return (
            '<button type="button" data-color-swatch="' +
            escapeHtml(colorName) +
            '" aria-pressed="' +
            (isSelected ? "true" : "false") +
            '" aria-label="Filter by color ' +
            escapeHtml(colorName) +
            '" class="group flex flex-col items-center gap-1.5 text-center focus:outline-none">' +
            '  <span class="color-swatch-btn w-8 h-8 rounded-full border flex items-center justify-center ' +
            borderClass +
            (isSelected ? " is-selected" : "") +
            '" style="background-color:' +
            hex +
            '">' +
            (isSelected ? '<span class="' + checkColor + '">' + ICONS.check + "</span>" : "") +
            "  </span>" +
            '  <span class="text-[11px] leading-tight ' +
            (isSelected ? "font-semibold text-deep-pink-dark" : "text-ink/75 group-hover:text-ink") +
            '">' +
            escapeHtml(colorName) +
            "</span>" +
            "</button>"
          );
        })
        .join("");

      colorContainer.querySelectorAll("[data-color-swatch]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var color = btn.getAttribute("data-color-swatch");
          var idx = selectedColors.indexOf(color);
          if (idx === -1) {
            selectedColors.push(color);
          } else {
            selectedColors.splice(idx, 1);
          }
          renderColorSwatches();
          applyFilters();
        });
      });
    }

    // Pre-select category from ?category=...
    var params = new URLSearchParams(window.location.search);
    var initialCategory = params.get("category");
    if (initialCategory) {
      categoryInputs.forEach(function (input) {
        if (input.value.toLowerCase() === initialCategory.trim().toLowerCase()) {
          input.checked = true;
        }
      });
    }

    var minCatalogPrice = Math.min.apply(
      null,
      allProducts.map(function (p) {
        return p.price;
      })
    );
    var maxCatalogPrice = Math.max.apply(
      null,
      allProducts.map(function (p) {
        return p.price;
      })
    );
    var sliderFloor = Math.max(0, Math.floor(minCatalogPrice / 500) * 500);
    var sliderCeiling = Math.ceil(maxCatalogPrice / 500) * 500;
    var minLabelEl = document.getElementById("shop-price-min-label");
    var maxLabelEl = document.getElementById("shop-price-max-label");
    if (minLabelEl) minLabelEl.textContent = store.formatPrice(sliderFloor);
    if (maxLabelEl) maxLabelEl.textContent = store.formatPrice(sliderCeiling);
    if (priceRange) {
      priceRange.min = String(sliderFloor);
      priceRange.max = String(sliderCeiling);
      priceRange.value = String(sliderCeiling);
    }

    function applyFilters() {
      var selectedCats = categoryInputs
        .filter(function (c) {
          return c.checked;
        })
        .map(function (c) {
          return c.value;
        });

      var maxPrice = priceRange ? Number(priceRange.value) : sliderCeiling;
      if (priceValueLabel) {
        priceValueLabel.textContent = "Up to " + store.formatPrice(maxPrice);
      }

      var filtered = allProducts.filter(function (p) {
        var matchesCat = selectedCats.length === 0 || selectedCats.indexOf(p.category) !== -1;
        var matchesColor =
          selectedColors.length === 0 ||
          (p.colors || []).some(function (c) {
            return selectedColors.indexOf(c) !== -1;
          });
        var matchesPrice = p.price <= maxPrice;
        var matchesSearch = store.matchesSearchQuery(p, currentSearchQuery);
        return matchesCat && matchesColor && matchesPrice && matchesSearch;
      });

      var sortMode = sortSelect ? sortSelect.value : "newest";
      if (sortMode === "price-asc") {
        filtered.sort(function (a, b) {
          return a.price - b.price;
        });
      } else if (sortMode === "price-desc") {
        filtered.sort(function (a, b) {
          return b.price - a.price;
        });
      } else {
        filtered.sort(function (a, b) {
          return a.id - b.id;
        });
      }

      if (countEl) {
        countEl.textContent =
          "Showing " + filtered.length + (filtered.length === 1 ? " product" : " products");
      }

      if (filtered.length === 0) {
        grid.innerHTML = "";
        grid.classList.add("hidden");
        if (emptyTitleEl) {
          var q = currentSearchQuery.trim();
          emptyTitleEl.textContent = q
            ? "No products found for '" + q + "'"
            : "No products found";
        }
        if (emptyEl) emptyEl.classList.remove("hidden");
      } else {
        grid.classList.remove("hidden");
        if (emptyEl) emptyEl.classList.add("hidden");
        grid.innerHTML = filtered
          .map(function (p) {
            return createProductCardHtml(p);
          })
          .join("");
        bindQuickViewTriggers(grid);
        bindImageFallbacks(grid);
        initScrollReveal(grid);
      }
    }

    categoryInputs.forEach(function (inp) {
      inp.addEventListener("change", applyFilters);
    });
    if (priceRange) priceRange.addEventListener("input", applyFilters);
    if (sortSelect) sortSelect.addEventListener("change", applyFilters);

    resetBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        categoryInputs.forEach(function (inp) {
          inp.checked = false;
        });
        selectedColors = [];
        renderColorSwatches();
        if (priceRange) priceRange.value = String(sliderCeiling);
        if (sortSelect) sortSelect.value = "newest";
        setSearchQuery("", "");
        ["desktop-search-dropdown", "mobile-search-dropdown"].forEach(function (id) {
          var dd = document.getElementById(id);
          if (dd) dd.classList.add("hidden");
        });
        applyFilters();
      });
    });

    subscribeShopSearch(function () {
      applyFilters();
    });

    renderColorSwatches();
    applyFilters();
  }

  function initProductPage() {
    var container = document.getElementById("product-detail-container");
    if (!container) return;

    var params = new URLSearchParams(window.location.search);
    var idParam = params.get("id");
    var product = idParam
      ? store.getProductByIdOrSlug(idParam)
      : store.getAllProducts()[0];

    if (!product) {
      document.title = "Product Not Found | Fizha's Heaven";
      container.innerHTML =
        '<div class="max-w-xl mx-auto text-center py-16 px-6 bg-white rounded-3xl border border-soft-pink/50 shadow-sm">' +
        '  <p class="text-xs font-semibold uppercase tracking-[0.2em] text-deep-pink-dark mb-2">Fizha\'s Heaven</p>' +
        '  <h1 class="font-serif text-4xl font-semibold text-ink mb-3">Product Not Found</h1>' +
        '  <p class="text-sm text-ink/75 mb-7">We could not find the piece you were looking for. Explore our handcrafted custom bags, flowers, and jewelry in the shop.</p>' +
        '  <a href="shop.html" class="boutique-btn inline-flex items-center justify-center rounded-full bg-deep-pink hover:bg-deep-pink-dark text-white text-sm font-semibold px-7 py-3">Back to Shop</a>' +
        "</div>";
      var relWrap = document.getElementById("related-products-section");
      if (relWrap) relWrap.classList.add("hidden");
      return;
    }

    document.title = product.name + " | Fizha's Heaven";
    var selectedColor = (product.colors && product.colors[0]) || "";

    function buildWhatsAppOrderLink() {
      var msg =
        "Hi Fizha's Heaven! I would like to order:\n" +
        "• Product: " +
        product.name +
        "\n• Category: " +
        product.category +
        "\n• Price: " +
        store.formatPrice(product.price) +
        (selectedColor ? "\n• Preferred Color: " + selectedColor : "") +
        "\n\nPlease let me know the delivery timeline and payment steps.";
      return store.getWhatsAppUrl(msg);
    }

    var thumbsHtml = (product.images || [])
      .map(function (img, idx) {
        return (
          '<button type="button" data-pd-thumb="' +
          escapeHtml(img) +
          '" class="relative w-20 aspect-[4/5] rounded-2xl overflow-hidden border-2 bg-blush transition-all ' +
          (idx === 0 ? "border-deep-pink ring-2 ring-soft-pink/50" : "border-soft-pink/40 opacity-80 hover:opacity-100") +
          '" aria-label="Show image ' +
          (idx + 1) +
          ' of ' +
          escapeHtml(product.name) +
          '">' +
          '<img src="' +
          escapeHtml(img) +
          '" alt="' +
          escapeHtml(product.name) +
          " gallery photo " +
          (idx + 1) +
          '" loading="lazy" data-fallback-size="compact" data-fallback-title="' +
          escapeHtml(product.name) +
          '" onerror="window.FizhaHandleImgError(this)" class="w-full h-full object-cover">' +
          "</button>"
        );
      })
      .join("");

    var colorButtonsHtml = (product.colors || [])
      .map(function (color, idx) {
        return (
          '<button type="button" data-pd-color="' +
          escapeHtml(color) +
          '" class="inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-medium transition-all ' +
          (idx === 0
            ? "border-deep-pink bg-blush text-deep-pink-dark font-semibold"
            : "border-soft-pink/60 bg-white text-ink hover:bg-blush/50") +
          '">' +
          '<span class="w-3.5 h-3.5 rounded-full border border-ink/20" style="background-color:' +
          store.getColorHex(color) +
          '"></span>' +
          "<span>" +
          escapeHtml(color) +
          "</span>" +
          "</button>"
        );
      })
      .join("");

    var mainAlt = product.name + " - handmade " + product.category.toLowerCase() + " by Fizha's Heaven";

    container.innerHTML =
      '<nav class="text-xs text-ink/65 mb-6 flex flex-wrap items-center gap-2" aria-label="Breadcrumb">' +
      '  <a href="index.html" class="hover:text-deep-pink-dark">Home</a>' +
      "  <span>/</span>" +
      '  <a href="shop.html" class="hover:text-deep-pink-dark">Shop</a>' +
      "  <span>/</span>" +
      '  <a href="shop.html?category=' +
      encodeURIComponent(product.category) +
      '" class="hover:text-deep-pink-dark">' +
      escapeHtml(product.category) +
      "</a>" +
      "  <span>/</span>" +
      '  <span class="text-ink font-medium">' +
      escapeHtml(product.name) +
      "</span>" +
      "</nav>" +
      '<div class="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">' +
      '  <div class="lg:col-span-6 space-y-4">' +
      '    <div class="product-img-frame relative aspect-[4/5] rounded-3xl bg-white border border-soft-pink/50 overflow-hidden shadow-sm">' +
      '      <img id="pd-main-image" src="' +
      escapeHtml(product.images[0]) +
      '" alt="' +
      escapeHtml(mainAlt) +
      '" loading="lazy" data-fallback-title="' +
      escapeHtml(product.name) +
      '" onerror="window.FizhaHandleImgError(this)" class="w-full h-full object-cover">' +
      "    </div>" +
      '    <div class="flex items-center gap-3">' +
      thumbsHtml +
      "    </div>" +
      "  </div>" +
      '  <div class="lg:col-span-6 bg-white rounded-3xl border border-soft-pink/45 p-6 sm:p-8 lg:p-10 shadow-sm space-y-6">' +
      '    <div class="space-y-2.5">' +
      '      <span class="inline-flex items-center px-3 py-1 rounded-full bg-blush text-deep-pink-dark text-xs font-semibold uppercase tracking-wider">' +
      escapeHtml(product.category) +
      "</span>" +
      '      <h1 class="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-ink leading-tight">' +
      escapeHtml(product.name) +
      "</h1>" +
      '      <p class="text-2xl font-semibold text-deep-pink-dark">' +
      store.formatPrice(product.price) +
      "</p>" +
      "    </div>" +
      '    <p class="text-sm sm:text-base text-ink/80 leading-relaxed">' +
      escapeHtml(product.description) +
      "</p>" +
      '    <div class="space-y-2.5">' +
      '      <p class="text-xs font-semibold uppercase tracking-wider text-ink/70">Select Color: <span id="pd-selected-color-label" class="text-deep-pink-dark">' +
      escapeHtml(selectedColor) +
      "</span></p>" +
      '      <div class="flex flex-wrap gap-2.5">' +
      colorButtonsHtml +
      "      </div>" +
      "    </div>" +
      '    <div class="grid sm:grid-cols-2 gap-4 py-4 border-y border-soft-pink/35 text-sm">' +
      '      <div>' +
      '        <p class="text-xs font-semibold uppercase tracking-wider text-ink/60 mb-1">Material</p>' +
      '        <p class="text-ink/85">' +
      escapeHtml(product.material) +
      "</p>" +
      "      </div>" +
      "      <div>" +
      '        <p class="text-xs font-semibold uppercase tracking-wider text-ink/60 mb-1">Size &amp; Dimensions</p>' +
      '        <p class="text-ink/85">' +
      escapeHtml(product.size) +
      "</p>" +
      "      </div>" +
      "    </div>" +
      '    <div class="space-y-3">' +
      '      <a id="pd-whatsapp-btn" href="' +
      buildWhatsAppOrderLink() +
      '" target="_blank" rel="noopener noreferrer" class="boutique-btn w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-deep-pink hover:bg-deep-pink-dark text-white text-sm sm:text-base font-semibold py-3.5 px-6 shadow-md">' +
      ICONS.whatsapp +
      "<span>Order on WhatsApp</span>" +
      "      </a>" +
      '      <a href="custom-orders.html" class="boutique-btn w-full inline-flex items-center justify-center rounded-full border border-soft-pink hover:bg-blush text-ink text-sm font-medium py-3 px-6">' +
      "Want custom colors or sizing? Request a Custom Order" +
      "      </a>" +
      '      <div class="flex items-center justify-center gap-2 text-xs text-ink/70 pt-1">' +
      '        <span class="text-deep-pink-dark">' +
      ICONS.globe +
      "</span>" +
      "        <span>Shipping all over the world &bull; Handcrafted to order</span>" +
      "      </div>" +
      "    </div>" +
      "  </div>" +
      "</div>";

    container.querySelectorAll("[data-pd-thumb]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var mainImg = document.getElementById("pd-main-image");
        if (mainImg) resetImageFrame(mainImg, btn.getAttribute("data-pd-thumb"), product.name);
        container.querySelectorAll("[data-pd-thumb]").forEach(function (b) {
          b.classList.remove("border-deep-pink", "ring-2", "ring-soft-pink/50");
          b.classList.add("border-soft-pink/40", "opacity-80");
        });
        btn.classList.remove("border-soft-pink/40", "opacity-80");
        btn.classList.add("border-deep-pink", "ring-2", "ring-soft-pink/50");
      });
    });

    container.querySelectorAll("[data-pd-color]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectedColor = btn.getAttribute("data-pd-color") || "";
        var labelEl = document.getElementById("pd-selected-color-label");
        if (labelEl) labelEl.textContent = selectedColor;
        var waBtn = document.getElementById("pd-whatsapp-btn");
        if (waBtn) waBtn.href = buildWhatsAppOrderLink();

        container.querySelectorAll("[data-pd-color]").forEach(function (b) {
          b.classList.remove("border-deep-pink", "bg-blush", "text-deep-pink-dark", "font-semibold");
          b.classList.add("border-soft-pink/60", "bg-white", "text-ink");
        });
        btn.classList.remove("border-soft-pink/60", "bg-white", "text-ink");
        btn.classList.add("border-deep-pink", "bg-blush", "text-deep-pink-dark", "font-semibold");
      });
    });

    bindImageFallbacks(container);

    var relatedGrid = document.getElementById("related-products-grid");
    if (relatedGrid) {
      var related = store.getRelatedProducts(product, 4);
      relatedGrid.innerHTML = related
        .map(function (p) {
          return createProductCardHtml(p);
        })
        .join("");
      bindQuickViewTriggers(relatedGrid);
      bindImageFallbacks(relatedGrid);
      initScrollReveal(relatedGrid);
    }
  }

  function initCustomOrderPage() {
    var form = document.getElementById("custom-order-form");
    if (!form) return;

    var fileInput = document.getElementById("co-image");
    var previewWrap = document.getElementById("co-image-preview-wrap");
    var previewImg = document.getElementById("co-image-preview");
    var fileNameEl = document.getElementById("co-image-name");
    var errorEl = document.getElementById("co-form-error");
    var successEl = document.getElementById("co-form-success");

    if (fileInput) {
      fileInput.addEventListener("change", function () {
        var file = fileInput.files && fileInput.files[0];
        if (!file) {
          if (previewWrap) previewWrap.classList.add("hidden");
          return;
        }
        if (fileNameEl) fileNameEl.textContent = file.name;
        if (previewWrap) previewWrap.classList.remove("hidden");
        if (previewImg && file.type && file.type.indexOf("image/") === 0) {
          var reader = new FileReader();
          reader.onload = function (ev) {
            previewImg.src = ev.target.result;
          };
          reader.readAsDataURL(file);
        }
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (errorEl) errorEl.classList.add("hidden");
      if (successEl) successEl.classList.add("hidden");

      var name = (document.getElementById("co-name").value || "").trim();
      var phone = (document.getElementById("co-phone").value || "").trim();
      var type = (document.getElementById("co-type").value || "Bag").trim();
      var desc = (document.getElementById("co-description").value || "").trim();
      var refFile = fileInput && fileInput.files && fileInput.files[0] ? fileInput.files[0].name : "";

      if (!name || !phone || !desc) {
        if (errorEl) {
          errorEl.textContent = "Please fill in your name, phone number, and custom order description.";
          errorEl.classList.remove("hidden");
        }
        return;
      }

      var msg =
        "Hi Fizha's Heaven! I'd like to request a Custom Order:\n" +
        "• Name: " +
        name +
        "\n• Phone: " +
        phone +
        "\n• Product Type: " +
        type +
        "\n• Description: " +
        desc +
        (refFile ? "\n• Reference Image: " + refFile + " (I will attach this photo in WhatsApp chat)" : "") +
        "\n\nLooking forward to confirming the design and quote!";

      var waUrl = store.getWhatsAppUrl(msg);
      if (successEl) {
        successEl.innerHTML =
          '<p class="font-semibold text-ink">WhatsApp is opening with your custom request!</p>' +
          '<p class="text-xs text-ink/75 mt-1">If it did not open automatically, <a href="' +
          waUrl +
          '" target="_blank" rel="noopener noreferrer" class="underline text-deep-pink-dark font-semibold">click here to send on WhatsApp</a>.' +
          (refFile ? " Please attach your reference image (" + escapeHtml(refFile) + ") directly inside the chat." : "") +
          "</p>";
        successEl.classList.remove("hidden");
      }

      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderNavbar();
    renderMobileBottomBar();
    renderFooter();
    initScrollReveal(document);
    initHomePage();
    initShopPage();
    initProductPage();
    initCustomOrderPage();
    bindImageFallbacks(document);
  });
})();
