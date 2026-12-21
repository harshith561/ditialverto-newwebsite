/* =========================================================================
   SECTION 1: SCROLL-LINKED HERO, CARD EXPANSION & PORTRAIT REVEAL
   ========================================================================= */
(function () {
  "use strict";

  var hero = document.getElementById("dvHomeHero");
  var collageRow = document.querySelector(".dv-home-collage-row");
  var bottomBar = document.getElementById("dvHomeBottomBar");
  var statement = document.getElementById("dvHomeStatement");

  if (!hero || !collageRow) return;

  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) {
    hero.style.setProperty("--dv-hero-p", "0");
    hero.style.setProperty("--dv-expand-p", "1");
    hero.style.setProperty("--dv-bar-p", "1");
    if (statement) statement.style.setProperty("--dv-statement-p", "1");
    return;
  }

  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  var currentHeroP = 0;
  var targetHeroP = 0;
  var currentExpandP = 0;
  var targetExpandP = 0;
  var currentBarP = 0;
  var targetBarP = 0;
  var currentStmtP = 0;
  var targetStmtP = 0;
  var currentPageP = 0;
  var targetPageP = 0;
  var rafId = null;

  function measureTargets() {
    var viewportH = window.innerHeight || 1;
    var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    var maxScroll = Math.max((document.documentElement.scrollHeight || 0) - viewportH, 1);

    targetHeroP = clamp(scrollY / Math.max(viewportH * 0.75, 1), 0, 1);
    targetPageP = clamp(scrollY / maxScroll, 0, 1);

    var rRect = collageRow.getBoundingClientRect();
    var expandStart = viewportH * 0.68;
    var expandEnd = viewportH * 0.34;
    targetExpandP = clamp((expandStart - rRect.top) / Math.max(expandStart - expandEnd, 1), 0, 1);

    if (bottomBar) {
      var bRect = bottomBar.getBoundingClientRect();
      var barStart = viewportH * 1.04;
      var barEnd = viewportH * 0.80;
      targetBarP = clamp((barStart - bRect.top) / Math.max(barStart - barEnd, 1), 0, 1);
    }

    if (statement) {
      var sRect = statement.getBoundingClientRect();
      var stmtStart = viewportH * 0.96;
      var stmtEnd = viewportH * 0.52;
      targetStmtP = clamp((stmtStart - sRect.top) / Math.max(stmtStart - stmtEnd, 1), 0, 1);
    }
  }

  function applyProgress(heroP, expandP, barP, stmtP, pageP) {
    hero.style.setProperty("--dv-hero-p", heroP.toFixed(4));
    hero.style.setProperty("--dv-expand-p", easeOutCubic(expandP).toFixed(4));
    hero.style.setProperty("--dv-bar-p", easeOutCubic(barP).toFixed(4));
    if (statement) statement.style.setProperty("--dv-statement-p", easeOutCubic(stmtP).toFixed(4));
    document.documentElement.style.setProperty("--dv-scroll-p", pageP.toFixed(4));
  }

  function tick() {
    rafId = null;
    var speed = 0.14;
    currentHeroP += (targetHeroP - currentHeroP) * speed;
    currentExpandP += (targetExpandP - currentExpandP) * speed;
    currentBarP += (targetBarP - currentBarP) * speed;
    currentStmtP += (targetStmtP - currentStmtP) * speed;
    currentPageP += (targetPageP - currentPageP) * 0.22;

    if (Math.abs(targetHeroP - currentHeroP) < 0.0005) currentHeroP = targetHeroP;
    if (Math.abs(targetExpandP - currentExpandP) < 0.0005) currentExpandP = targetExpandP;
    if (Math.abs(targetBarP - currentBarP) < 0.0005) currentBarP = targetBarP;
    if (Math.abs(targetStmtP - currentStmtP) < 0.0005) currentStmtP = targetStmtP;
    if (Math.abs(targetPageP - currentPageP) < 0.0005) currentPageP = targetPageP;

    applyProgress(currentHeroP, currentExpandP, currentBarP, currentStmtP, currentPageP);

    if (
      currentHeroP !== targetHeroP ||
      currentExpandP !== targetExpandP ||
      currentBarP !== targetBarP ||
      currentStmtP !== targetStmtP ||
      currentPageP !== targetPageP
    ) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function scheduleUpdate() {
    measureTargets();
    if (!rafId) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  // Auto-fit oversized wordmark horizontally so it never clips at any viewport width
  var wordWrap = hero.querySelector(".dv-home-wordmark-wrap");
  var wordmark = document.getElementById("dvHomeHeroTitle");

  function fitWordmark() {
    if (!wordWrap || !wordmark) return;
    wordmark.style.setProperty("--dv-word-scale", "1");
    var available = wordWrap.clientWidth;
    var natural = wordmark.scrollWidth;
    if (available > 0 && natural > available) {
      wordmark.style.setProperty("--dv-word-scale", (available / natural).toFixed(4));
    }
  }

  fitWordmark();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitWordmark);
  }
  measureTargets();
  currentHeroP = targetHeroP;
  currentExpandP = targetExpandP;
  currentBarP = targetBarP;
  currentStmtP = targetStmtP;
  currentPageP = targetPageP;
  applyProgress(currentHeroP, currentExpandP, currentBarP, currentStmtP, currentPageP);

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", function () {
    fitWordmark();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fitWordmark);
    }
    scheduleUpdate();
  }, { passive: true });
})();

/* =========================================================================
   SECTION 2: MOBILE COLLAGE CARD REVEAL OBSERVER
   ========================================================================= */
(function () {
  "use strict";

  var cards = document.querySelectorAll(".dv-home-collage-card");
  if (!cards.length) return;

  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || typeof window.IntersectionObserver !== "function") {
    cards.forEach(function (card) {
      card.classList.add("is-visible");
    });
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      var vh = window.innerHeight || document.documentElement.clientHeight || 1;
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        } else if (entry.boundingClientRect.top > vh + 36 || entry.boundingClientRect.bottom < -36) {
          entry.target.classList.remove("is-visible");
        }
      });
    },
    { threshold: 0.05 }
  );

  cards.forEach(function (card) {
    observer.observe(card);
  });
})();

/* =========================================================================
   SECTION 3 & 9: COUNT-UP STATS (0 -> target on entering each section, reset on leaving)
   ========================================================================= */
(function () {
  "use strict";

  var DURATION = 1800;
  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function format(el, value) {
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var suffix = el.getAttribute("data-suffix") || "";
    el.textContent = value.toFixed(decimals) + suffix;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function initCountUpSection(sectionId) {
    var section = document.getElementById(sectionId);
    if (!section) return;

    var counters = section.querySelectorAll(".dv-home-count");
    if (!counters.length) return;
    if (prefersReduced || typeof window.IntersectionObserver !== "function") return; // keep final numbers in the HTML

    var rafs = [];

    function reset() {
      rafs.forEach(function (id) { window.cancelAnimationFrame(id); });
      rafs = [];
      counters.forEach(function (el) { format(el, 0); });
    }

    function run() {
      reset();
      counters.forEach(function (el, i) {
        var target = parseFloat(el.getAttribute("data-count-to")) || 0;
        var startTime = null;

        function step(now) {
          if (startTime === null) startTime = now;
          var t = Math.min((now - startTime) / DURATION, 1);
          format(el, target * easeOutCubic(t));
          if (t < 1) {
            rafs[i] = window.requestAnimationFrame(step);
          } else {
            format(el, target);
          }
        }

        rafs[i] = window.requestAnimationFrame(step);
      });
    }

    reset();

    var isRunning = false;
    var observer = new IntersectionObserver(
      function (entries) {
        var vh = window.innerHeight || document.documentElement.clientHeight || 1;
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !isRunning) {
            isRunning = true;
            run();
          } else if (
            !entry.isIntersecting &&
            isRunning &&
            (entry.boundingClientRect.top > vh + 24 || entry.boundingClientRect.bottom < -24)
          ) {
            isRunning = false;
            reset();
          }
        });
      },
      { threshold: 0.02 }
    );

    observer.observe(section);
  }

  initCountUpSection("dvHomeStatement");
  initCountUpSection("dvHomeConnect");
})();

/* =========================================================================
   SECTION 4: WORK CARD REVEAL OBSERVER (replays every time a card enters view)
   ========================================================================= */
(function () {
  "use strict";

  var cards = document.querySelectorAll(".dv-home-work-card");
  if (!cards.length) return;

  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || typeof window.IntersectionObserver !== "function") {
    cards.forEach(function (card) { card.classList.add("is-visible"); });
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      var vh = window.innerHeight || document.documentElement.clientHeight || 1;
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        } else if (entry.boundingClientRect.top > vh + 36 || entry.boundingClientRect.bottom < -36) {
          entry.target.classList.remove("is-visible");
        }
      });
    },
    { threshold: 0.04 }
  );

  cards.forEach(function (card) { observer.observe(card); });
})();

/* =========================================================================
   SECTION 2 - 9: SITE-WIDE RESPONSIVE SCROLL-REVEAL OBSERVER
   ========================================================================= */
(function () {
  "use strict";

  var targets = document.querySelectorAll(
    "[data-dv-reveal], .dv-home-service-card, .dv-home-showreel-head, .dv-home-showreel-frame, .dv-home-clients-head, .dv-home-client-tile, .dv-home-faq-head, .dv-home-faq-item"
  );
  if (!targets.length) return;

  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || typeof window.IntersectionObserver !== "function") {
    targets.forEach(function (el) {
      el.classList.add("is-visible", "is-inview");
    });
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      var vh = window.innerHeight || document.documentElement.clientHeight || 1;
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible", "is-inview");
        } else if (entry.boundingClientRect.top > vh + 36 || entry.boundingClientRect.bottom < -36) {
          entry.target.classList.remove("is-visible", "is-inview");
        }
      });
    },
    { threshold: 0.04 }
  );

  targets.forEach(function (el) { observer.observe(el); });
})();

/* =========================================================================
   SECTION 7: DYNAMIC GOOGLE REVIEWS CAROUSEL
   ========================================================================= */
(function () {
  "use strict";

  var grid = document.getElementById("dvReviewsGrid");
  var dotsWrap = document.getElementById("dvReviewsDots");
  var prevBtn = document.getElementById("dvReviewsPrev");
  var nextBtn = document.getElementById("dvReviewsNext");
  var section = document.getElementById("dvHomeReviews");

  if (!grid || !dotsWrap || !prevBtn || !nextBtn || !section) return;

  var GOOGLE_REVIEWS_URL =
    "https://www.google.com/search?sca_esv=417d38d31a7a82ae&rlz=1C1ONGR_enIN1136IN1136&sxsrf=AE3TifPNwSQrGuuJvcXB_bpCNE35W6i3AQ:1750743496430&kgmid=/g/11qmmf72th&q=Digital+Verto&shndl=30&shem=lcuae,uaasie&source=sh/x/loc/uni/m1/1&kgs=84198a451c43d5a7";

  var DV_GOOGLE_REVIEWS = [
    {
      name: "Rajendra Saini",
      time: "1 year ago",
      initial: "R",
      avatarBg: "#0d524c",
      rating: 5,
      text: "Digital verto is the most efficient web design company in vijaywada- they completely revamped our offline store and gave it a modern user- first interface"
    },
    {
      name: "K. R. Varma",
      time: "4 months ago",
      initial: "K",
      avatarBg: "#1a73e8",
      rating: 5,
      text: "Digital Verto didn\u2019t just rebrand One Stop Tax Filers\u2014they built an aggressive acquisition machine. Our customer conversion rate rose 142% within the first 90 days after launch."
    },
    {
      name: "S. Naidu",
      time: "7 months ago",
      initial: "S",
      avatarBg: "#00897b",
      rating: 5,
      text: "Their agility in the 2024 political campaign war room was unmatched. Fast-turnaround creatives and micro-targeted digital narratives gave us clear tactical advantage every election week."
    },
    {
      name: "Vikram Aditya",
      time: "5 months ago",
      initial: "V",
      avatarBg: "#231f20",
      rating: 5,
      text: "For our concert tour with Sid Sriram, Digital Verto orchestrated a stadium ticket blitz that sold out in under 72 hours. Their video reels generated raw, organic buzz."
    },
    {
      name: "Ananya Reddy",
      time: "2 months ago",
      initial: "A",
      avatarBg: "#5e35b1",
      rating: 5,
      text: "From SEO and paid ads to our custom brand packaging, Digital Verto handles everything seamlessly under one roof. Transparent weekly reporting and genuine ROI."
    },
    {
      name: "Karthik Rao",
      time: "3 weeks ago",
      initial: "K",
      avatarBg: "#00b1af",
      rating: 5,
      text: "Best creative and digital marketing team we have worked with in Vijayawada. Their reels doubled our local footfall and qualified online inquiries within weeks."
    }
  ];

  var GOOGLE_G_SVG =
    '<svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.88Z"/>' +
    '<path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.27v3.1A12 12 0 0 0 12 24Z"/>' +
    '<path fill="#FBBC05" d="M5.28 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.27a12 12 0 0 0 0 10.78l4.01-3.1Z"/>' +
    '<path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.61l4.01 3.1C6.23 6.86 8.88 4.75 12 4.75Z"/>' +
    "</svg>";

  var STAR_SVG =
    '<svg class="w-4 h-4 shrink-0 text-[#FBBC04]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M12 2.25l2.92 5.91 6.53.95-4.72 4.6 1.11 6.5L12 17.14l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.25z"/>' +
    "</svg>";

  var VERIFIED_SVG =
    '<svg class="w-4 h-4 shrink-0 ml-1" viewBox="0 0 24 24" aria-label="Verified Google review">' +
    '<path fill="#1A73E8" d="M22.5 12c0 1.12-.77 2.09-1.85 2.43.39 1.07.06 2.27-.8 2.97-.86.7-2.1.68-2.96-.03-.35 1.07-1.35 1.83-2.5 1.83-.92 0-1.76-.48-2.23-1.26-.47.78-1.31 1.26-2.23 1.26-1.15 0-2.15-.76-2.5-1.83-.86.71-2.1.73-2.96.03-.86-.7-1.19-1.9-.8-2.97C2.27 14.09 1.5 13.12 1.5 12c0-1.12.77-2.09 1.85-2.43-.39-1.07-.06-2.27.8-2.97.86-.7 2.1-.68 2.96.03.35-1.07 1.35-1.83 2.5-1.83.92 0 1.76.48 2.23 1.26.47-.78 1.31-1.26 2.23-1.26 1.15 0 2.15.76 2.5 1.83.86-.71 2.1-.73 2.96-.03.86.7 1.19 1.9.8 2.97 1.08.34 1.85 1.31 1.85 2.43z"/>' +
    '<path fill="#ffffff" d="M10.45 15.65l-3.1-3.1 1.35-1.35 1.75 1.75 4.85-4.85 1.35 1.35-6.2 6.2z"/>' +
    "</svg>";

  function createSvgNode(svgMarkup) {
    var template = document.createElement("template");
    template.innerHTML = svgMarkup;
    return template.content.firstChild;
  }

  function getPerPage() {
    var w = window.innerWidth || 1200;
    if (w >= 1024) return 3;
    if (w >= 768) return 2;
    return 1;
  }

  var currentPage = 0;
  var autoTimer = null;
  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function buildCard(review, delayIndex) {
    var card = document.createElement("article");
    card.className =
      "dv-home-review-card is-entering rounded-2xl bg-dv-white border border-dv-aubergine/10 p-6 sm:p-7 shadow-[0_18px_42px_rgba(35,31,32,0.07)] flex flex-col justify-between";
    card.style.animationDelay = (delayIndex * 70) + "ms";

    var topWrap = document.createElement("div");

    // Header: Avatar + Name/Time on left, Google G link on right
    var header = document.createElement("div");
    header.className = "flex items-start justify-between gap-3";

    var authorWrap = document.createElement("div");
    authorWrap.className = "flex items-center gap-3.5";

    var avatar = document.createElement("span");
    avatar.className =
      "inline-flex items-center justify-center w-11 h-11 rounded-full text-dv-white text-[17px] font-bold shrink-0 select-none";
    avatar.style.backgroundColor = review.avatarBg;
    avatar.textContent = review.initial;
    avatar.setAttribute("aria-hidden", "true");

    var meta = document.createElement("div");
    var nameEl = document.createElement("h3");
    nameEl.className = "m-0 text-[15px] font-bold leading-[1.25] text-dv-aubergine";
    nameEl.textContent = review.name;

    var timeEl = document.createElement("p");
    timeEl.className = "m-0 mt-0.5 text-[12.5px] font-medium text-dv-aubergine/55";
    timeEl.textContent = review.time;

    meta.appendChild(nameEl);
    meta.appendChild(timeEl);
    authorWrap.appendChild(avatar);
    authorWrap.appendChild(meta);

    var googleBadgeLink = document.createElement("a");
    googleBadgeLink.href = GOOGLE_REVIEWS_URL;
    googleBadgeLink.target = "_blank";
    googleBadgeLink.rel = "noopener noreferrer";
    googleBadgeLink.className = "shrink-0 p-1 rounded-full transition-transform duration-300 hover:scale-110";
    googleBadgeLink.setAttribute("aria-label", "View review on Google");
    googleBadgeLink.appendChild(createSvgNode(GOOGLE_G_SVG));

    header.appendChild(authorWrap);
    header.appendChild(googleBadgeLink);

    // Stars + Verified Checkmark row
    var starsRow = document.createElement("div");
    starsRow.className = "mt-4 flex items-center gap-0.5";
    starsRow.setAttribute("aria-label", review.rating + " out of 5 stars");
    for (var s = 0; s < review.rating; s++) {
      starsRow.appendChild(createSvgNode(STAR_SVG));
    }
    starsRow.appendChild(createSvgNode(VERIFIED_SVG));

    // Review Copy
    var body = document.createElement("p");
    body.className = "m-0 mt-3.5 text-[14.5px] font-medium leading-[1.65] text-dv-aubergine/85";
    body.textContent = review.text;

    topWrap.appendChild(header);
    topWrap.appendChild(starsRow);
    topWrap.appendChild(body);

    // Card Footer Link
    var footer = document.createElement("div");
    footer.className = "mt-5 pt-4 border-t border-dv-aubergine/[0.08] flex items-center justify-between";

    var verifiedLabel = document.createElement("span");
    verifiedLabel.className = "text-[10.5px] font-bold uppercase tracking-[0.1em] text-dv-aubergine/45";
    verifiedLabel.textContent = "Google Review";

    var readMoreLink = document.createElement("a");
    readMoreLink.href = GOOGLE_REVIEWS_URL;
    readMoreLink.target = "_blank";
    readMoreLink.rel = "noopener noreferrer";
    readMoreLink.className =
      "text-[11px] font-bold uppercase tracking-[0.08em] text-dv-iris no-underline transition-colors duration-200 hover:text-dv-aubergine";
    readMoreLink.textContent = "Read on Google \u2197";

    footer.appendChild(verifiedLabel);
    footer.appendChild(readMoreLink);

    card.appendChild(topWrap);
    card.appendChild(footer);
    return card;
  }

  function render() {
    var perPage = getPerPage();
    var totalPages = Math.max(1, Math.ceil(DV_GOOGLE_REVIEWS.length / perPage));
    if (currentPage >= totalPages) currentPage = 0;
    if (currentPage < 0) currentPage = totalPages - 1;

    var start = currentPage * perPage;
    var items = DV_GOOGLE_REVIEWS.slice(start, start + perPage);

    grid.textContent = "";
    items.forEach(function (review, idx) {
      grid.appendChild(buildCard(review, idx));
    });

    dotsWrap.textContent = "";
    for (var p = 0; p < totalPages; p++) {
      (function (pageIndex) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "dv-home-review-dot" + (pageIndex === currentPage ? " is-active" : "");
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-controls", "dvReviewsGrid");
        dot.setAttribute("aria-selected", pageIndex === currentPage ? "true" : "false");
        dot.setAttribute("aria-label", "Show review page " + (pageIndex + 1));
        dot.addEventListener("click", function () {
          currentPage = pageIndex;
          render();
          restartAuto();
        });
        dotsWrap.appendChild(dot);
      })(p);
    }
  }

  function goNext() {
    var perPage = getPerPage();
    var totalPages = Math.max(1, Math.ceil(DV_GOOGLE_REVIEWS.length / perPage));
    currentPage = (currentPage + 1) % totalPages;
    render();
  }

  function goPrev() {
    var perPage = getPerPage();
    var totalPages = Math.max(1, Math.ceil(DV_GOOGLE_REVIEWS.length / perPage));
    currentPage = (currentPage - 1 + totalPages) % totalPages;
    render();
  }

  function stopAuto() {
    if (autoTimer) {
      window.clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  function restartAuto() {
    stopAuto();
    if (prefersReduced) return;
    autoTimer = window.setInterval(goNext, 6000);
  }

  prevBtn.addEventListener("click", function () {
    goPrev();
    restartAuto();
  });

  nextBtn.addEventListener("click", function () {
    goNext();
    restartAuto();
  });

  // Touch swipe support on mobile/tablet
  var touchStartX = null;
  grid.addEventListener("touchstart", function (e) {
    if (e.touches && e.touches.length === 1) {
      touchStartX = e.touches[0].clientX;
    }
  }, { passive: true });

  grid.addEventListener("touchend", function (e) {
    if (touchStartX === null || !e.changedTouches || !e.changedTouches.length) return;
    var dx = e.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(dx) > 45) {
      if (dx < 0) goNext();
      else goPrev();
      restartAuto();
    }
  }, { passive: true });

  section.addEventListener("mouseenter", stopAuto);
  section.addEventListener("mouseleave", restartAuto);
  section.addEventListener("focusin", stopAuto);
  section.addEventListener("focusout", restartAuto);

  var lastPerPage = getPerPage();
  window.addEventListener("resize", function () {
    var nextPerPage = getPerPage();
    if (nextPerPage !== lastPerPage) {
      lastPerPage = nextPerPage;
      currentPage = 0;
      render();
    }
  }, { passive: true });

  render();
  restartAuto();
})();

/* =========================================================================
   SECTION 8: FAQ ACCORDION
   ========================================================================= */
(function () {
  "use strict";

  var list = document.getElementById("dvFaqList");
  if (!list) return;

  var items = list.querySelectorAll(".dv-home-faq-item");
  if (!items.length) return;

  function setItemState(item, open) {
    var btn = item.querySelector(".dv-home-faq-trigger");
    var panel = item.querySelector(".dv-home-faq-panel");
    if (!btn || !panel) return;
    item.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    panel.setAttribute("aria-hidden", open ? "false" : "true");
  }

  items.forEach(function (item) {
    var btn = item.querySelector(".dv-home-faq-trigger");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var isCurrentlyOpen = item.classList.contains("is-open");
      items.forEach(function (other) {
        if (other !== item) setItemState(other, false);
      });
      setItemState(item, !isCurrentlyOpen);
    });
  });
})();

/* =========================================================================
   SECTION 9: CONTINUOUS SCROLL-LINKED IMAGE ZOOM
   Smoothly zooms showcase images (1.00 -> 1.14) as they scroll through view
   ========================================================================= */
(function () {
  "use strict";

  var zoomEls = document.querySelectorAll("[data-dv-scroll-zoom]");
  if (!zoomEls.length) return;

  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) return;

  var states = [];
  for (var i = 0; i < zoomEls.length; i++) {
    var el = zoomEls[i];
    var box = el.closest("figure, section") || el.parentElement || el;
    states.push({ el: el, box: box, current: 0, target: 0 });
  }

  var rafId = null;

  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  function measure() {
    var vh = window.innerHeight || 1;
    for (var j = 0; j < states.length; j++) {
      var st = states[j];
      var rect = st.box.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > vh + 120) continue;
      st.target = clamp((vh - rect.top) / Math.max(vh + rect.height, 1), 0, 1);
    }
  }

  function tick() {
    rafId = null;
    var moving = false;
    var speed = 0.12;

    for (var k = 0; k < states.length; k++) {
      var st = states[k];
      var diff = st.target - st.current;
      if (Math.abs(diff) > 0.0005) {
        st.current += diff * speed;
        moving = true;
      } else {
        st.current = st.target;
      }
      st.el.style.setProperty("--dv-img-p", st.current.toFixed(4));
    }

    if (moving) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function onScroll() {
    measure();
    if (!rafId) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  measure();
  for (var n = 0; n < states.length; n++) {
    states[n].current = states[n].target;
    states[n].el.style.setProperty("--dv-img-p", states[n].current.toFixed(4));
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
})();

/* =========================================================================
   SECTION 10: MODULAR BACKGROUND SCROLL PARALLAX
   Lightweight, rAF-throttled scroll depth for [data-dv-parallax] layers
   ========================================================================= */
(function () {
  "use strict";

  function initBackgroundParallax(selector) {
    var layers = document.querySelectorAll(selector);
    if (!layers.length) return;

    var motionQuery = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery && motionQuery.matches) return;

    var states = [];
    for (var i = 0; i < layers.length; i++) {
      var el = layers[i];
      var box = el.closest("section") || el.parentElement || el;
      var strength = parseFloat(el.getAttribute("data-dv-parallax")) || 16;
      states.push({ el: el, box: box, strength: strength, current: 0, target: 0 });
    }

    var rafId = 0;

    function measure() {
      var vh = window.innerHeight || 900;
      for (var i = 0; i < states.length; i++) {
        var st = states[i];
        var rect = st.box.getBoundingClientRect();
        if (rect.bottom < -vh * 0.4 || rect.top > vh * 1.4) continue;
        var centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        st.target = Math.max(Math.min(centerOffset * st.strength, st.strength), -st.strength);
      }
    }

    function tick() {
      rafId = 0;
      var moving = false;
      for (var i = 0; i < states.length; i++) {
        var st = states[i];
        var diff = st.target - st.current;
        if (Math.abs(diff) > 0.05) {
          st.current += diff * 0.16;
          moving = true;
        } else {
          st.current = st.target;
        }
        st.el.style.transform = "translate3d(0, " + st.current.toFixed(1) + "px, 0)";
      }
      if (moving) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function requestTick() {
      measure();
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    measure();
    for (var n = 0; n < states.length; n++) {
      states[n].current = states[n].target;
      states[n].el.style.transform = "translate3d(0, " + states[n].current.toFixed(1) + "px, 0)";
    }

    window.addEventListener("scroll", requestTick, { passive: true });
    window.addEventListener("resize", requestTick, { passive: true });
  }

  initBackgroundParallax("[data-dv-parallax]");
})();
