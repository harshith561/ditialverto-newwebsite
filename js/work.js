(function () {
  "use strict";

  if (!document.querySelector('meta[name="theme-color"]')) {
    const themeMeta = document.createElement("meta");
    themeMeta.name = "theme-color";
    themeMeta.content = "#00b1af";
    document.head.appendChild(themeMeta);
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // 1. Top Scroll Progress Bar (--dv-scroll-p) & Section Scroll Parallax
  const heroSection = document.getElementById("hero");
  const expSection = document.getElementById("experience");

  let targetScrollP = 0;
  let currentScrollP = 0;
  let targetHeroP = 0;
  let currentHeroP = 0;
  let targetExpP = 0;
  let currentExpP = 0;
  let scrollRafId = 0;

  function measureScrollProgress() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - document.documentElement.clientHeight
    );
    targetScrollP = Math.min(1, Math.max(0, scrollTop / maxScroll));

    if (heroSection && !prefersReducedMotion.matches) {
      const heroHeight = Math.max(1, heroSection.offsetHeight || 600);
      targetHeroP = Math.min(1, Math.max(0, scrollTop / heroHeight));
    } else {
      targetHeroP = 0;
    }

    if (expSection && !prefersReducedMotion.matches) {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const rect = expSection.getBoundingClientRect();
      const centerOffset = (vh * 0.5 - (rect.top + rect.height * 0.5)) / Math.max(1, vh);
      targetExpP = Math.min(1, Math.max(-1, centerOffset));
    } else {
      targetExpP = 0;
    }
  }

  function applyWorkProgress() {
    document.documentElement.style.setProperty("--dv-scroll-p", currentScrollP.toFixed(4));
    document.documentElement.style.setProperty("--dv-hero-p", currentHeroP.toFixed(4));
    document.documentElement.style.setProperty("--dv-exp-p", currentExpP.toFixed(4));
  }

  function tickScrollProgress() {
    scrollRafId = 0;
    const speed = 0.16;
    currentScrollP += (targetScrollP - currentScrollP) * 0.24;
    currentHeroP += (targetHeroP - currentHeroP) * speed;
    currentExpP += (targetExpP - currentExpP) * speed;

    if (Math.abs(targetScrollP - currentScrollP) < 0.0005) currentScrollP = targetScrollP;
    if (Math.abs(targetHeroP - currentHeroP) < 0.0005) currentHeroP = targetHeroP;
    if (Math.abs(targetExpP - currentExpP) < 0.0005) currentExpP = targetExpP;

    applyWorkProgress();

    if (
      currentScrollP !== targetScrollP ||
      currentHeroP !== targetHeroP ||
      currentExpP !== targetExpP
    ) {
      scrollRafId = window.requestAnimationFrame(tickScrollProgress);
    }
  }

  function updateScrollProgress() {
    measureScrollProgress();
    if (!scrollRafId) {
      scrollRafId = window.requestAnimationFrame(tickScrollProgress);
    }
  }

  measureScrollProgress();
  currentScrollP = targetScrollP;
  currentHeroP = targetHeroP;
  currentExpP = targetExpP;
  applyWorkProgress();

  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  window.addEventListener("resize", updateScrollProgress, { passive: true });

  // 2. IntersectionObserver Reveal Animations ([data-dv-reveal]) — Replay Every Screen Entry
  const revealNodes = document.querySelectorAll("[data-dv-reveal]");
  const hoverReadyTimerMap = new WeakMap();

  function revealElement(el) {
    if (el.classList.contains("is-revealed")) return;
    el.classList.add("is-revealed");
    if (
      el.classList.contains("dv-work-stat-card") ||
      el.classList.contains("dv-work-hero-copy") ||
      el.classList.contains("dv-work-hero-collage")
    ) {
      const prevTimer = hoverReadyTimerMap.get(el);
      if (prevTimer) window.clearTimeout(prevTimer);
      const timer = window.setTimeout(function () {
        if (el.classList.contains("dv-work-stat-card")) {
          el.classList.add("is-hover-ready");
        }
        if (
          el.classList.contains("dv-work-hero-copy") ||
          el.classList.contains("dv-work-hero-collage")
        ) {
          el.classList.add("is-scroll-ready");
        }
        hoverReadyTimerMap.delete(el);
      }, 950);
      hoverReadyTimerMap.set(el, timer);
    }
  }

  function resetRevealElement(el) {
    if (!el.classList.contains("is-revealed")) return;
    const prevTimer = hoverReadyTimerMap.get(el);
    if (prevTimer) {
      window.clearTimeout(prevTimer);
      hoverReadyTimerMap.delete(el);
    }
    el.classList.remove("is-revealed", "is-hover-ready", "is-scroll-ready");
  }

  if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
    revealNodes.forEach(function (el) {
      revealElement(el);
    });
  } else {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        const vh = window.innerHeight || document.documentElement.clientHeight || 1;
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            revealElement(entry.target);
          } else if (entry.boundingClientRect.top > vh + 36 || entry.boundingClientRect.bottom < -36) {
            resetRevealElement(entry.target);
          }
        });
      },
      { threshold: 0.04 }
    );

    revealNodes.forEach(function (el) {
      revealObserver.observe(el);
    });

    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        const vh = window.innerHeight || document.documentElement.clientHeight;
        revealNodes.forEach(function (el) {
          if (heroSection && heroSection.contains(el)) {
            const rect = el.getBoundingClientRect();
            if (rect.top < vh && rect.bottom > 0) {
              revealElement(el);
            }
          }
        });
        window.setTimeout(function () {
          document
            .querySelectorAll(".dv-work-hero-copy, .dv-work-hero-collage")
            .forEach(function (el) {
              el.classList.add("is-scroll-ready");
            });
        }, 950);
      });
    });
  }

  // 2b. Scroll-Triggered Number Count-Up (0 to target, resets when leaving section)
  const countNodes = document.querySelectorAll("[data-count-target]");
  const countRafMap = new WeakMap();

  function resetCounter(el) {
    if (!el) return;
    const prevRaf = countRafMap.get(el);
    if (prevRaf) {
      window.cancelAnimationFrame(prevRaf);
      countRafMap.delete(el);
    }
    el.setAttribute("data-counted", "false");
    const suffix = el.getAttribute("data-count-suffix") || "";
    el.textContent = "0" + suffix;
  }

  function animateCounter(el) {
    if (!el || el.getAttribute("data-counted") === "true") return;
    el.setAttribute("data-counted", "true");
    const target = parseInt(el.getAttribute("data-count-target") || "0", 10);
    const suffix = el.getAttribute("data-count-suffix") || "";

    if (prefersReducedMotion.matches || target <= 0) {
      el.textContent = target + suffix;
      return;
    }

    const prevRaf = countRafMap.get(el);
    if (prevRaf) {
      window.cancelAnimationFrame(prevRaf);
    }

    const duration = 1200;
    const startTime = performance.now();

    function tick(now) {
      if (el.getAttribute("data-counted") !== "true") return;
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.round(eased * target);
      el.textContent = current + suffix;
      if (t < 1) {
        const rafId = window.requestAnimationFrame(tick);
        countRafMap.set(el, rafId);
      } else {
        el.textContent = target + suffix;
        countRafMap.delete(el);
      }
    }

    el.textContent = "0" + suffix;
    const rafId = window.requestAnimationFrame(tick);
    countRafMap.set(el, rafId);
  }

  if (countNodes.length) {
    if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
      countNodes.forEach(animateCounter);
    } else {
      countNodes.forEach(resetCounter);

      const countObserver = new IntersectionObserver(
        function (entries) {
          const vh = window.innerHeight || document.documentElement.clientHeight || 1;
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
            } else if (entry.boundingClientRect.top > vh + 24 || entry.boundingClientRect.bottom < -24) {
              resetCounter(entry.target);
            }
          });
        },
        { threshold: 0.08 }
      );

      countNodes.forEach(function (el) {
        countObserver.observe(el);
      });
    }
  }

  // 3. Hero Reel Video Accessibility, Inline Playback & Reduced Motion Handling
  document.querySelectorAll("video").forEach(function (vid) {
    vid.playsInline = true;
    vid.setAttribute("playsinline", "");
  });

  const heroVideo = document.getElementById("hero-reel-video");

  if (heroVideo) {
    if (prefersReducedMotion.matches) {
      heroVideo.pause();
    } else {
      heroVideo.muted = true;
      heroVideo.play().catch(function () { });
    }
  }

  // 4. Category Filtering (6 Filters, Accessible aria-pressed, Smooth State)
  const filterButtons = Array.prototype.slice.call(
    document.querySelectorAll(".dv-work-filter-btn")
  );
  const projectCards = Array.prototype.slice.call(
    document.querySelectorAll("#portfolio-grid .dv-work-card")
  );
  const galleryStatus = document.getElementById("gallery-status");

  const categoryDisplayNames = {
    all: "all",
    branding: "Branding and design",
    "digital-marketing": "Digital Marketing",
    "political-marketing": "Digital Marketing For Politicians",
    "event-marketing": "Event Marketing",
    "web-design": "Web design"
  };

  function pauseGalleryVideos(exceptCard) {
    projectCards.forEach(function (card) {
      if (card === exceptCard) return;
      const video = card.querySelector(".dv-work-gallery-video");
      const btn = card.querySelector("[data-video-toggle]");
      if (video && !video.paused) {
        video.pause();
        card.classList.remove("is-playing");
        if (btn) {
          btn.setAttribute("aria-pressed", "false");
          const icon = btn.querySelector(".dv-video-icon");
          const label = btn.querySelector(".dv-video-label");
          if (icon) icon.textContent = "\u25B6";
          if (label) label.textContent = "Play Preview";
        }
      }
    });
  }

  function applyFilter(selectedFilter) {
    filterButtons.forEach(function (btn) {
      const isActive = btn.getAttribute("data-filter") === selectedFilter;
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");

      if (isActive) {
        btn.classList.add(
          "bg-dv-iris",
          "text-dv-white",
          "border-dv-iris",
          "shadow-sm",
          "shadow-dv-iris/25"
        );
        btn.classList.remove(
          "bg-dv-white",
          "text-dv-aubergine",
          "border-dv-aubergine/15"
        );
      } else {
        btn.classList.remove(
          "bg-dv-iris",
          "text-dv-white",
          "border-dv-iris",
          "shadow-sm",
          "shadow-dv-iris/25"
        );
        btn.classList.add(
          "bg-dv-white",
          "text-dv-aubergine",
          "border-dv-aubergine/15"
        );
      }
    });

    let visibleCount = 0;

    projectCards.forEach(function (card) {
      const category = card.getAttribute("data-category");
      const matches = selectedFilter === "all" || category === selectedFilter;

      card.classList.remove("dv-work-card-entering", "dv-work-card-single");

      if (matches) {
        visibleCount += 1;
        card.classList.remove("dv-work-card-hidden");
        revealElement(card);
        if (selectedFilter !== "all") {
          card.classList.add("dv-work-card-single");
        }
        // Trigger CSS entrance animation cleanly on next frame
        card.getBoundingClientRect();
        if (!prefersReducedMotion.matches) {
          card.classList.add("dv-work-card-entering");
        }
      } else {
        const video = card.querySelector(".dv-work-gallery-video");
        if (video && !video.paused) {
          video.pause();
        }
        card.classList.remove("is-playing");
        card.classList.add("dv-work-card-hidden");
      }
    });

    if (galleryStatus) {
      const label = categoryDisplayNames[selectedFilter] || selectedFilter;
      galleryStatus.textContent =
        selectedFilter === "all"
          ? "Showing all " + visibleCount + " DigitalVerto projects"
          : "Showing " + visibleCount + " project" + (visibleCount === 1 ? "" : "s") + " in " + label;
    }
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const filter = btn.getAttribute("data-filter");
      applyFilter(filter);
    });
  });

  // 5. Controlled Click-to-Play Gallery Videos
  projectCards.forEach(function (card) {
    const video = card.querySelector(".dv-work-gallery-video");
    const mediaFrame = card.querySelector(".dv-work-media-frame");
    if (!video || !mediaFrame) return;

    mediaFrame.addEventListener("click", function () {
      if (video.paused) {
        pauseGalleryVideos(card);
        video.play().catch(function () { });
        card.classList.add("is-playing");
      } else {
        video.pause();
        card.classList.remove("is-playing");
      }
    });
  });

  // 6. Placeholder Case Study Modal Interaction
  const modal = document.getElementById("project-modal");
  const modalMediaContainer = document.getElementById("modal-media-container");
  const modalService = document.getElementById("modal-project-service");
  const modalClient = document.getElementById("modal-project-client");
  const modalTitle = document.getElementById("modal-project-title");
  const modalSummary = document.getElementById("modal-project-summary");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalDismissBtn = document.getElementById("modal-dismiss-btn");
  let lastTriggerBtn = null;

  function openProjectModal(card, triggerEl) {
    if (!modal || !card) return;
    lastTriggerBtn = triggerEl || null;

    const title = card.getAttribute("data-title") || "";
    const client = card.getAttribute("data-client") || "";
    const service = card.getAttribute("data-service") || "";
    const summary = card.getAttribute("data-summary") || "";
    const mediaType = card.getAttribute("data-media-type") || "image";
    const mediaSrc = card.getAttribute("data-media-src") || "";
    const mediaPoster = card.getAttribute("data-media-poster") || "";

    if (modalTitle) modalTitle.textContent = title;
    if (modalClient) modalClient.textContent = client;
    if (modalService) modalService.textContent = service;
    if (modalSummary) modalSummary.textContent = summary;

    if (modalMediaContainer) {
      modalMediaContainer.replaceChildren();
      if (mediaType === "video") {
        const vid = document.createElement("video");
        vid.className = "w-full h-full object-cover";
        vid.controls = true;
        vid.muted = true;
        vid.playsInline = true;
        vid.loop = true;
        if (mediaPoster) vid.poster = mediaPoster;
        const source = document.createElement("source");
        source.src = mediaSrc;
        source.type = "video/mp4";
        vid.appendChild(source);
        modalMediaContainer.appendChild(vid);
        if (!prefersReducedMotion.matches) {
          vid.play().catch(function () { });
        }
      } else {
        const img = document.createElement("img");
        img.className = "w-full h-full object-cover";
        img.src = mediaSrc;
        img.alt = title + " preview";
        modalMediaContainer.appendChild(img);
      }
    }

    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.classList.add("overflow-hidden");
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function closeProjectModal() {
    if (!modal) return;
    if (modalMediaContainer) {
      const vid = modalMediaContainer.querySelector("video");
      if (vid && !vid.paused) vid.pause();
      modalMediaContainer.replaceChildren();
    }
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.body.classList.remove("overflow-hidden");
    if (lastTriggerBtn && typeof lastTriggerBtn.focus === "function") {
      lastTriggerBtn.focus();
    }
  }

  document.querySelectorAll("[data-open-project]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const projectId = btn.getAttribute("data-open-project");
      const targetCard = document.querySelector(
        '.dv-work-card[data-project-id="' + projectId + '"]'
      );
      openProjectModal(targetCard, btn);
    });
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeProjectModal);
  if (modalDismissBtn) modalDismissBtn.addEventListener("click", closeProjectModal);
  if (modal) {
    modal.addEventListener("click", function (event) {
      if (event.target === modal) closeProjectModal();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && modal && !modal.classList.contains("hidden")) {
      closeProjectModal();
    }
  });
})();
