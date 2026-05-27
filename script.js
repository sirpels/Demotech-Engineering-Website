document.addEventListener("DOMContentLoaded", () => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const html = document.documentElement;
  const body = document.body;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const navbar = $("#navbar");
  const loader = $("#loader");
  const loaderFill = $("#loader-fill");
  const backToTop = $("#backToTop");
  const searchToggle = $("#searchToggle");
  const searchBar = $("#searchBar");
  const searchInput = $("#searchInput");
  const searchClose = $("#searchClose");
  const searchResults = $("#searchResults");
  const mobileMenu = $("#mobileMenu");
  const hamburger = $("#hamburger");
  const themeToggle = $("#themeToggle");
  const themeIcon = $("#themeIcon");
  const navTime = $("#navTime");

  const searchableCards = $$('[data-searchable]');
  const navLinks = $$(".nl");
  const mobileLinks = $$(".mob-link");
  const sections = $$('section[id]');

  if (loaderFill) {
    requestAnimationFrame(() => {
      loaderFill.style.width = "100%";
    });
  }

  const hideLoader = () => loader?.classList.add("loader-hidden");
  window.addEventListener("load", () => window.setTimeout(hideLoader, 480));
  window.setTimeout(hideLoader, 2400);

  const updateScrollUi = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;

    navbar?.classList.toggle("scrolled", window.scrollY > 26);
    if (backToTop) backToTop.classList.toggle("show", window.scrollY > 520);
    if ($("#scrollProgress")) $("#scrollProgress").style.width = `${Math.min(progress, 100)}%`;
  };

  updateScrollUi();
  window.addEventListener("scroll", updateScrollUi, { passive: true });

  const navTargets = $$('a[href^="#"]');
  navTargets.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const target = $(targetId);
      if (!target) return;

      event.preventDefault();
      const navHeight = navbar?.offsetHeight || 0;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight + 2;
      window.scrollTo({ top, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  });

  const closeMobileMenu = () => {
    hamburger?.classList.remove("open");
    mobileMenu?.classList.remove("mobile-open");
    mobileMenu?.classList.add("mobile-closed");
    navbar?.classList.remove("menu-active");
    body.classList.remove("menu-open");
    hamburger?.setAttribute("aria-expanded", "false");
  };

  hamburger?.setAttribute("aria-expanded", "false");
  hamburger?.addEventListener("click", () => {
    const willOpen = !mobileMenu?.classList.contains("mobile-open");
    hamburger.classList.toggle("open", willOpen);
    mobileMenu?.classList.toggle("mobile-open", willOpen);
    mobileMenu?.classList.toggle("mobile-closed", !willOpen);
    navbar?.classList.toggle("menu-active", willOpen);
    body.classList.toggle("menu-open", willOpen);
    hamburger.setAttribute("aria-expanded", String(willOpen));
  });

  mobileLinks.forEach((link) => link.addEventListener("click", closeMobileMenu));

  document.addEventListener("click", (event) => {
    const path = event.composedPath ? event.composedPath() : event.path || [];
    const clickedOutsideSearch = searchBar && !path.includes(searchBar) && !path.includes(searchToggle);
    const clickedOutsideMenu = mobileMenu && !path.includes(mobileMenu) && !path.includes(hamburger);

    if (searchBar?.classList.contains("search-open") && clickedOutsideSearch) {
      closeSearch();
    }

    if (mobileMenu?.classList.contains("mobile-open") && clickedOutsideMenu) {
      closeMobileMenu();
    }
  });

  const setTheme = (theme) => {
    html.setAttribute("data-theme", theme);
  };

  setTheme("light");

  const updateLagosTime = () => {
    if (!navTime) return;
    navTime.textContent = new Intl.DateTimeFormat("en-NG", {
      timeZone: "Africa/Lagos",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(new Date());
  };

  updateLagosTime();
  window.setInterval(updateLagosTime, 1000);

  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in-view");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("in-view"));
  }

  const setActiveLink = (id) => {
    [...navLinks, ...mobileLinks].forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
    });
  };

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveLink(visible.target.id);
    }, { threshold: [0.24, 0.4, 0.62], rootMargin: "-18% 0px -62% 0px" });

    sections.forEach((section) => sectionObserver.observe(section));
  }

  const counters = $$(".hstat-num");
  const runCounter = (counter) => {
    if (counter.dataset.counted === "true") return;
    counter.dataset.counted = "true";
    const target = Number.parseInt(counter.dataset.target || "0", 10);
    if (!Number.isFinite(target)) return;
    if (prefersReducedMotion) {
      counter.textContent = target;
      return;
    }
    const duration = 1600;
    const start = performance.now();
    const animate = (time) => {
      const elapsed = Math.min((time - start) / duration, 1);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      counter.textContent = Math.round(target * eased).toLocaleString("en-NG");
      if (elapsed < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  };

  if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        counterObserver.unobserve(entry.target);
      });
    }, { threshold: 0.5 });

    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    counters.forEach(runCounter);
  }

  const getCardTitle = (card) => card.querySelector("h3, h4")?.textContent.trim() || card.textContent.trim().split("\n")[0] || "Demotech result";
  const getCardSection = (card) => card.closest("section")?.id || "home";

  const openSearch = () => {
    searchBar?.classList.remove("search-closed");
    searchBar?.classList.add("search-open");
    navbar?.classList.add("search-active");
    body.classList.add("search-modal-open");
    window.setTimeout(() => searchInput?.focus(), 80);
  };

  const closeSearch = () => {
    searchBar?.classList.remove("search-open");
    searchBar?.classList.add("search-closed");
    navbar?.classList.remove("search-active");
    body.classList.remove("search-modal-open");
    if (searchInput) searchInput.value = "";
    searchableCards.forEach((card) => card.classList.remove("is-search-hidden"));
    renderSearchResults("");
  };

  const renderSearchResults = (query) => {
    if (!searchResults) return;
    searchResults.innerHTML = "";
    if (!query) {
      searchResults.innerHTML = '<div class="search-empty">Type to search services, brands and projects.</div>';
      return;
    }
    const matches = searchableCards.filter((card) => {
      const haystack = `${card.textContent} ${card.dataset.searchable || ""}`.toLowerCase();
      return haystack.includes(query);
    });
    if (!matches.length) {
      searchResults.innerHTML = '<div class="search-empty">No matching services or projects found.</div>';
      return;
    }
    matches.slice(0, 8).forEach((card) => {
      const section = getCardSection(card);
      const item = document.createElement("a");
      item.href = `#${section}`;
      item.className = "search-result-item";
      item.innerHTML = `
        <span><strong>${escapeHtml(getCardTitle(card))}</strong><span>${escapeHtml(section)}</span></span>
        <i class="fas fa-arrow-right" aria-hidden="true"></i>
      `;
      item.addEventListener("click", closeSearch);
      searchResults.appendChild(item);
    });
  };

  searchToggle?.addEventListener("click", openSearch);
  searchClose?.addEventListener("click", closeSearch);
  renderSearchResults("");

  searchInput?.addEventListener("input", () => {
    const query = searchInput.value.trim().toLowerCase();
    renderSearchResults(query);
    searchableCards.forEach((card) => {
      const haystack = `${card.textContent} ${card.dataset.searchable || ""}`.toLowerCase();
      card.classList.toggle("is-search-hidden", Boolean(query) && !haystack.includes(query));
    });
  });

  const filterButtons = $$(".pfbtn");
  const projectCards = $$(".proj-card[data-category]");

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter || "all";
      filterButtons.forEach((item) => item.classList.toggle("active", item === button));
      projectCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-filtered", !matches);
      });
    });
  });

  const quoteForm = $("#quoteForm");
  const estimateIdle = $("#estimateIdle");
  const estimateResult = $("#estimateResult");

  const pricing = {
    split: { label: "Wall Split AC installation", equipment: 520000, install: 95000, maintenance: 45000 },
    cassette: { label: "Cassette AC system", equipment: 1250000, install: 180000, maintenance: 75000 },
    standing: { label: "Standing / Floor AC system", equipment: 1450000, install: 170000, maintenance: 85000 },
    vrv: { label: "VRV / VRF system", equipment: 4500000, install: 950000, maintenance: 320000 },
    central: { label: "Central HVAC system", equipment: 2600000, install: 520000, maintenance: 180000 },
    industrial: { label: "Industrial cooling solution", equipment: 9500000, install: 2200000, maintenance: 650000 },
    ventilation: { label: "Ventilation system", equipment: 850000, install: 320000, maintenance: 90000 },
    duct: { label: "Duct fabrication & installation", equipment: 420000, install: 125000, maintenance: 65000 },
  };

  const projectMultipliers = {
    residential: 1,
    commercial: 1.16,
    industrial: 1.34,
    government: 1.22,
    maintenance: 0.88,
  };

  const budgetMultipliers = {
    low: 0.92,
    mid: 1,
    high: 1.08,
    enterprise: 1.16,
  };

  const formatNaira = (amount) => new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));

  const getSelectedText = (select) => select?.selectedOptions?.[0]?.textContent.trim() || "Not selected";

  const determineInstallationFactor = (text = "") => {
    const normalized = text.toLowerCase();
    if (/roof|high|multi-?storey|complex|commercial|industrial/.test(normalized)) return 1.18;
    if (/standard|existing|flat|simple|routine/.test(normalized)) return 1;
    return 1.05;
  };

  const calculateEstimate = () => {
    const acType = $("#q-ac")?.value;
    const projectType = $("#q-type")?.value;
    const budget = $("#q-budget")?.value;
    const qty = Math.max(1, Number.parseInt($("#q-qty")?.value || "1", 10));
    const installText = $("#q-install")?.value || "";

    const base = pricing[acType] || pricing.split;
    const projectMultiplier = projectMultipliers[projectType] || 1;
    const budgetMultiplier = budgetMultipliers[budget] || 1;
    const installationFactor = determineInstallationFactor(installText);

    const equipment = base.equipment * qty * projectMultiplier * budgetMultiplier;
    const installation = base.install * qty * installationFactor;
    const maintenance = base.maintenance * Math.max(1, Math.ceil(qty / 2)) * projectMultiplier;
    const subtotal = equipment + installation + maintenance;
    const vat = subtotal * 0.075;
    const total = subtotal + vat;
    const lowEstimate = total * 0.92;
    const highEstimate = total * 1.08;

    return {
      base,
      equipment,
      installation,
      maintenance,
      subtotal,
      vat,
      total,
      qty,
      lowEstimate,
      highEstimate,
    };
  };

  const getOrCreatePriceRange = () => {
    let rangeEl = $("#estimatePriceRange");
    if (!rangeEl && estimateResult) {
      rangeEl = document.createElement("div");
      rangeEl.id = "estimatePriceRange";
      rangeEl.className = "est-price-range";
      estimateResult.insertBefore(rangeEl, estimateResult.querySelector(".est-client") || estimateResult.firstChild);
    }
    return rangeEl;
  };

  const renderEstimate = () => {
    if (!quoteForm || !estimateResult) return;
    const estimate = calculateEstimate();

    $("#est-date").textContent = new Intl.DateTimeFormat("en-NG", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Africa/Lagos",
    }).format(new Date());

    $("#est-client-name").textContent = $("#q-name")?.value.trim() || "Prospective Client";
    $("#est-location").textContent = $("#q-location")?.value.trim() || "Nigeria";
    $("#est-proj-type").textContent = getSelectedText($("#q-type"));

    const priceRange = getOrCreatePriceRange();
    if (priceRange) {
      priceRange.textContent = `Estimated price range: ${formatNaira(estimate.lowEstimate)} – ${formatNaira(estimate.highEstimate)}`;
    }

    $("#estItems").innerHTML = `
      <div class="est-item"><span>${escapeHtml(estimate.base.label)} x ${estimate.qty}</span><span>${formatNaira(estimate.equipment)}</span></div>
      <div class="est-item"><span>Professional installation and commissioning</span><span>${formatNaira(estimate.installation)}</span></div>
      <div class="est-item"><span>Recommended maintenance estimate</span><span>${formatNaira(estimate.maintenance)}</span></div>
    `;

    $("#est-subtotal").textContent = formatNaira(estimate.subtotal);
    $("#est-vat").textContent = formatNaira(estimate.vat);
    $("#est-grand").textContent = formatNaira(estimate.total);

    const disclaimer = $(".est-disclaimer p");
    if (disclaimer) {
      disclaimer.innerHTML = "Prices are estimates and may change after site inspection. Final pricing depends on exact requirements, brand selection, and market conditions.";
    }
  };

  ["q-ac", "q-type", "q-budget", "q-qty", "q-install"].forEach((id) => {
    $("#" + id)?.addEventListener("input", () => {
      if (estimateResult && !estimateResult.classList.contains("hidden")) renderEstimate();
    });
  });

  quoteForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateForm(quoteForm)) return;
    renderEstimate();
    estimateIdle?.classList.add("hidden");
    estimateResult?.classList.remove("hidden");
    $("#estimatePriceRange")?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "center" });
  });

  const track = $("#testiTrack");
  const testimonialCards = $$(".testi-card", track || document);
  const prevButton = $("#testiPrev");
  const nextButton = $("#testiNext");
  const dotsWrap = $("#testiDots");
  let testiIndex = 0;

  const cardsPerView = () => {
    if (window.innerWidth <= 760) return 1;
    if (window.innerWidth <= 1080) return 2;
    return 3;
  };

  const maxTestiIndex = () => Math.max(0, testimonialCards.length - cardsPerView());

  const updateTestimonialSlider = () => {
    if (!track || !testimonialCards.length) return;
    testiIndex = Math.min(testiIndex, maxTestiIndex());
    const cardWidth = testimonialCards[0].getBoundingClientRect().width;
    const gap = Number.parseFloat(getComputedStyle(track).gap || "0");
    track.style.transform = `translateX(-${testiIndex * (cardWidth + gap)}px)`;
    $$(".testi-dot", dotsWrap || document).forEach((dot, index) => dot.classList.toggle("active", index === testiIndex));
  };

  if (dotsWrap && testimonialCards.length) {
    for (let index = 0; index <= maxTestiIndex(); index += 1) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "testi-dot";
      dot.setAttribute("aria-label", `Show testimonial ${index + 1}`);
      dot.addEventListener("click", () => {
        testiIndex = index;
        updateTestimonialSlider();
      });
      dotsWrap.appendChild(dot);
    }
  }

  prevButton?.addEventListener("click", () => {
    testiIndex = Math.max(0, testiIndex - 1);
    updateTestimonialSlider();
  });

  nextButton?.addEventListener("click", () => {
    testiIndex = Math.min(maxTestiIndex(), testiIndex + 1);
    updateTestimonialSlider();
  });

  window.addEventListener("resize", updateTestimonialSlider);
  updateTestimonialSlider();
  window.setInterval(() => {
    if (!track || document.hidden || prefersReducedMotion) return;
    testiIndex = testiIndex >= maxTestiIndex() ? 0 : testiIndex + 1;
    updateTestimonialSlider();
  }, 7000);

  const careerForm = $("#careerForm");
  const contactForm = $("#contactForm");

  careerForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateForm(careerForm)) return;
    $("#career-success")?.classList.remove("hidden");
    careerForm.reset();
  });

  contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateForm(contactForm)) return;
    $("#contact-success")?.classList.remove("hidden");
    contactForm.reset();
  });

  function validateForm(form) {
    let isValid = true;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^[+\d][\d\s()-]{7,}$/;

    $$(".error-text", form).forEach((error) => error.remove());
    $$("input, select, textarea", form).forEach((field) => field.classList.remove("field-error"));

    $$("input, select, textarea", form).forEach((field) => {
      const value = field.value.trim();
      let message = "";

      if (field.required && !value) {
        message = "This field is required.";
      } else if (field.type === "email" && value && !emailPattern.test(value)) {
        message = "Enter a valid email address.";
      } else if (field.type === "tel" && value && !phonePattern.test(value)) {
        message = "Enter a valid phone number.";
      } else if (field.type === "number" && value && Number(value) < Number(field.min || 0)) {
        message = `Enter ${field.min || 1} or more.`;
      }

      if (!message) return;
      isValid = false;
      field.classList.add("field-error");
      const error = document.createElement("span");
      error.className = "error-text";
      error.textContent = message;
      field.closest(".fgroup")?.appendChild(error);
    });

    if (!isValid) {
      const firstError = $(".field-error", form);
      firstError?.focus();
    }

    return isValid;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
});
