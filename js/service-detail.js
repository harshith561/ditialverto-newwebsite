/* ==========================================================================
   DigitalVerto — Master Individual Service Page JavaScript
   File: js/service-detail.js
   Responsibilities:
     1. Scroll reading progress bar (--dv-svc-scroll-p)
     2. Subtle parallax orbs (--dv-svc-py)
     3. Scroll-triggered reveals ([data-dv-reveal]) with fallback
     4. Animated process timeline progress fill & active step highlighting
     5. Mid-page cinematic video (lazy load, mobile-safe muted autoplay,
        reduced-motion fallback, error fallback to poster, play/pause control)
     6. Accessible FAQ accordion with smooth CSS-grid transitions
   ========================================================================== */

(function () {
  "use strict";

  var prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Scroll Progress Bar, Orb Parallax & Process Timeline Progress
     ------------------------------------------------------------------------ */
  var parallaxEls = Array.prototype.slice.call(
    document.querySelectorAll("[data-dv-parallax]")
  );
  var timelineSection = document.getElementById("service-process");
  var timelineSteps = timelineSection
    ? Array.prototype.slice.call(timelineSection.querySelectorAll(".dv-svc-step"))
    : [];

  var ticking = false;

  function updateScrollEffects() {
    ticking = false;
    var vh = window.innerHeight || document.documentElement.clientHeight || 1;
    var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    var maxScroll = Math.max(
      (document.documentElement.scrollHeight || 0) - vh,
      1
    );
    var progress = Math.min(Math.max(scrollY / maxScroll, 0), 1);
    document.documentElement.style.setProperty(
      "--dv-svc-scroll-p",
      progress.toFixed(4)
    );

    if (!prefersReduced && parallaxEls.length) {
      for (var i = 0; i < parallaxEls.length; i++) {
        var el = parallaxEls[i];
        var box = el.closest("section") || el.parentElement || el;
        var rect = box.getBoundingClientRect();
        if (rect.bottom < -vh * 0.5 || rect.top > vh * 1.5) continue;
        var strength = parseFloat(el.getAttribute("data-dv-parallax")) || 28;
        var offset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        var y = Math.max(Math.min(offset * strength, strength), -strength);
        el.style.setProperty("--dv-svc-py", y.toFixed(1) + "px");
      }
    }

    if (timelineSection && timelineSteps.length) {
      if (prefersReduced) {
        timelineSection.style.setProperty("--dv-svc-timeline-p", "1");
        timelineSteps.forEach(function (step) {
          step.classList.add("is-active");
        });
      } else {
        var tRect = timelineSection.getBoundingClientRect();
        var start = vh * 0.85;
        var end = vh * 0.25;
        var span = Math.max(tRect.height * 0.65 + (start - end), 1);
        var ratio = Math.min(Math.max((start - tRect.top) / span, 0), 1);
        timelineSection.style.setProperty(
          "--dv-svc-timeline-p",
          ratio.toFixed(3)
        );
        var activeCount = Math.ceil(ratio * timelineSteps.length);
        for (var s = 0; s < timelineSteps.length; s++) {
          timelineSteps[s].classList.toggle("is-active", s < activeCount);
        }
      }
    }
  }

  function requestScrollTick() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollEffects);
    }
  }

  updateScrollEffects();
  window.addEventListener("scroll", requestScrollTick, { passive: true });
  window.addEventListener("resize", requestScrollTick, { passive: true });

  /* ------------------------------------------------------------------------
     2. Scroll-Triggered Reveal Animations
     ------------------------------------------------------------------------ */
  var revealTargets = Array.prototype.slice.call(
    document.querySelectorAll("[data-dv-reveal]")
  );

  if (revealTargets.length) {
    if (prefersReduced || typeof window.IntersectionObserver !== "function") {
      revealTargets.forEach(function (el) {
        el.classList.add("is-revealed");
      });
    } else {
      var revealObserver = new IntersectionObserver(
        function (entries) {
          var vh = window.innerHeight || document.documentElement.clientHeight || 1;
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
            } else if (
              entry.boundingClientRect.top > vh + 36 ||
              entry.boundingClientRect.bottom < -36
            ) {
              entry.target.classList.remove("is-revealed");
            }
          });
        },
        { threshold: 0.04 }
      );

      revealTargets.forEach(function (el) {
        revealObserver.observe(el);
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. Mid-Page Cinematic Video (Normal Flow, Lazy-Loaded, Mobile-Friendly)
     ------------------------------------------------------------------------ */
  var videoSection = document.getElementById("service-video");
  var videoEl = document.getElementById("dvSvcBgVideo");
  var videoToggle = document.getElementById("dvSvcVideoToggle");
  var pauseIcon = document.getElementById("dvSvcPauseIcon");
  var playIcon = document.getElementById("dvSvcPlayIcon");

  if (videoSection && videoEl) {
    var userPaused = false;
    var hasLoaded = false;

    videoEl.muted = true;
    videoEl.defaultMuted = true;
    videoEl.playsInline = true;
    videoEl.setAttribute("muted", "");
    videoEl.setAttribute("playsinline", "");
    videoEl.setAttribute("webkit-playsinline", "");

    function syncVideoUI(isPaused) {
      if (!videoToggle || !pauseIcon || !playIcon) return;
      pauseIcon.classList.toggle("dv-svc-icon-hidden", isPaused);
      playIcon.classList.toggle("dv-svc-icon-hidden", !isPaused);
      videoToggle.setAttribute("aria-pressed", isPaused ? "true" : "false");
      videoToggle.setAttribute(
        "aria-label",
        isPaused ? "Play background video" : "Pause background video"
      );
    }

    function showPosterFallback() {
      videoEl.classList.add("is-hidden");
      syncVideoUI(true);
    }

    function loadSources() {
      if (hasLoaded) return;
      hasLoaded = true;
      var sources = videoEl.querySelectorAll("source[data-src]");
      for (var i = 0; i < sources.length; i++) {
        sources[i].setAttribute("src", sources[i].getAttribute("data-src"));
        sources[i].removeAttribute("data-src");
      }
      if (typeof videoEl.load === "function") {
        videoEl.load();
      }
    }

    function playSafe() {
      loadSources();
      if (typeof videoEl.play === "function") {
        var promise = videoEl.play();
        if (promise && typeof promise.then === "function") {
          promise
            .then(function () {
              videoEl.classList.remove("is-hidden");
              syncVideoUI(false);
            })
            .catch(function () {
              showPosterFallback();
            });
        }
      }
    }

    videoEl.addEventListener("error", showPosterFallback);
    videoEl.addEventListener("play", function () {
      videoEl.classList.remove("is-hidden");
      syncVideoUI(false);
    });
    videoEl.addEventListener("pause", function () {
      syncVideoUI(true);
    });

    if (prefersReduced) {
      showPosterFallback();
    } else if (typeof window.IntersectionObserver === "function") {
      syncVideoUI(true);
      var videoObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              if (!userPaused) {
                playSafe();
              }
            } else if (!videoEl.paused) {
              videoEl.pause();
            }
          });
        },
        { rootMargin: "280px 0px", threshold: 0.05 }
      );
      videoObserver.observe(videoSection);
    } else {
      playSafe();
    }

    if (videoToggle) {
      videoToggle.addEventListener("click", function () {
        if (videoEl.paused || videoEl.classList.contains("is-hidden")) {
          userPaused = false;
          playSafe();
        } else {
          userPaused = true;
          videoEl.pause();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. Accessible FAQ Accordion (Smooth CSS Grid Animation)
     ------------------------------------------------------------------------ */
  var faqItems = Array.prototype.slice.call(
    document.querySelectorAll(".dv-svc-faq-item")
  );

  if (faqItems.length) {
    faqItems.forEach(function (item) {
      var trigger = item.querySelector(".dv-svc-faq-trigger");
      var panel = item.querySelector(".dv-svc-faq-panel");
      if (!trigger || !panel) return;

      trigger.addEventListener("click", function () {
        var willOpen = !item.classList.contains("is-open");

        // Close siblings for clean single-open reading flow
        faqItems.forEach(function (other) {
          if (other === item) return;
          other.classList.remove("is-open");
          var otherTrigger = other.querySelector(".dv-svc-faq-trigger");
          var otherPanel = other.querySelector(".dv-svc-faq-panel");
          if (otherTrigger) otherTrigger.setAttribute("aria-expanded", "false");
          if (otherPanel) otherPanel.setAttribute("aria-hidden", "true");
        });

        item.classList.toggle("is-open", willOpen);
        trigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
        panel.setAttribute("aria-hidden", willOpen ? "false" : "true");
      });
    });
  }
  /* ------------------------------------------------------------------------
     5. Interactive Sync: What We Offer Gallery <-> Right-Side Content List
     ------------------------------------------------------------------------ */
  var offerPairs = Array.prototype.slice.call(
    document.querySelectorAll("[data-offer-idx]")
  );

  if (offerPairs.length) {
    function setActiveOffer(idx) {
      offerPairs.forEach(function (el) {
        el.classList.toggle(
          "is-highlighted",
          idx !== null && el.getAttribute("data-offer-idx") === idx
        );
      });
    }

    offerPairs.forEach(function (el) {
      var idx = el.getAttribute("data-offer-idx");
      el.addEventListener("mouseenter", function () {
        setActiveOffer(idx);
      });
      el.addEventListener("mouseleave", function () {
        setActiveOffer(null);
      });
      el.addEventListener("focusin", function () {
        setActiveOffer(idx);
      });
      el.addEventListener("focusout", function () {
        setActiveOffer(null);
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Creator Reel Gallery (Autoplay, Lazy Load & Per-Card Pause/Play)
     ------------------------------------------------------------------------ */
  var reelCards = Array.prototype.slice.call(
    document.querySelectorAll(".dv-svc-reel-card")
  );

  if (reelCards.length) {
    reelCards.forEach(function (card) {
      var video = card.querySelector(".dv-svc-reel-video");
      var toggle = card.querySelector(".dv-svc-reel-toggle");
      var statusEl = card.querySelector(".dv-svc-reel-status");
      if (!video) return;

      var iconPause = toggle ? toggle.querySelector(".dv-svc-icon-pause") : null;
      var iconPlay = toggle ? toggle.querySelector(".dv-svc-icon-play") : null;
      var sourcesLoaded = false;
      var userPaused = false;

      // Apply inline playback properties dynamically for cross-browser compatibility
      video.playsInline = true;
      video.setAttribute("playsinline", "");
      video.setAttribute("webkit-playsinline", "");

      function loadReelSources() {
        if (sourcesLoaded) return;
        sourcesLoaded = true;
        var sources = video.querySelectorAll("source[data-src]");
        Array.prototype.forEach.call(sources, function (src) {
          src.setAttribute("src", src.getAttribute("data-src"));
          src.removeAttribute("data-src");
        });
        video.load();
      }

      function syncReelUI(isPaused) {
        if (toggle) {
          toggle.setAttribute("aria-pressed", isPaused ? "true" : "false");
          toggle.setAttribute("aria-label", isPaused ? "Play reel" : "Pause reel");
        }
        if (iconPause) {
          iconPause.classList.toggle("dv-svc-icon-hidden", isPaused);
        }
        if (iconPlay) {
          iconPlay.classList.toggle("dv-svc-icon-hidden", !isPaused);
        }
        if (statusEl) {
          statusEl.textContent = isPaused ? "Paused" : "Playing";
        }
      }

      function showReelPoster() {
        loadReelSources();
        syncReelUI(true);
      }

      function playReelSafe() {
        loadReelSources();
        if (typeof video.play === "function") {
          var p = video.play();
          if (p && typeof p.then === "function") {
            p.then(function () {
              video.classList.remove("is-hidden");
              syncReelUI(false);
            }).catch(function () {
              showReelPoster();
            });
          }
        }
      }

      video.addEventListener("error", showReelPoster);
      video.addEventListener("play", function () {
        video.classList.remove("is-hidden");
        syncReelUI(false);
      });
      video.addEventListener("pause", function () {
        syncReelUI(true);
      });

      if (prefersReduced) {
        showReelPoster();
      } else if (typeof window.IntersectionObserver === "function") {
        syncReelUI(true);
        var reelObserver = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                if (!userPaused) playReelSafe();
              } else if (!video.paused) {
                video.pause();
              }
            });
          },
          { rootMargin: "180px 0px", threshold: 0.1 }
        );
        reelObserver.observe(card);
      } else {
        playReelSafe();
      }

      if (toggle) {
        toggle.addEventListener("click", function () {
          if (video.paused || video.classList.contains("is-hidden")) {
            userPaused = false;
            playReelSafe();
          } else {
            userPaused = true;
            video.pause();
          }
        });
      }
    });
  }
})();
