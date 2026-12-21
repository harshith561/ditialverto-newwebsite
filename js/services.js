/* =======================================================================
   MODULE 0: HERO HUMAN-PACED TYPEWRITER & BACKSPACE ANIMATION ("SERVICES")
   ======================================================================= */
(function () {
  "use strict";

  var wordEl = document.getElementById("dvServicesTypedWord");
  var cursorEl = document.getElementById("dvServicesTypeCursor");
  if (!wordEl || !cursorEl) return;

  var targetWord = "SERVICES";
  var typeCadence = [190, 165, 220, 180, 240, 175, 205, 195];
  var deleteCadence = [150, 130, 125, 135, 120, 125, 135, 145];

  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) {
    wordEl.textContent = targetWord;
    return;
  }

  var isDeleting = false;
  var timerId = null;

  function createCharSpan(ch) {
    var span = document.createElement("span");
    span.className = "dv-services-char";
    span.textContent = ch;
    return span;
  }

  function setTypingState(active) {
    cursorEl.classList.toggle("is-typing", active);
  }

  function step() {
    var count = wordEl.children.length;

    if (!isDeleting) {
      if (count < targetWord.length) {
        setTypingState(true);
        wordEl.appendChild(createCharSpan(targetWord[count]));
        var typeDelay = typeCadence[count % typeCadence.length];
        timerId = window.setTimeout(step, typeDelay);
      } else {
        setTypingState(false);
        isDeleting = true;
        timerId = window.setTimeout(step, 2600);
      }
    } else {
      if (count > 0) {
        setTypingState(true);
        wordEl.removeChild(wordEl.lastElementChild);
        var delDelay = deleteCadence[(targetWord.length - count) % deleteCadence.length];
        timerId = window.setTimeout(step, delDelay);
      } else {
        setTypingState(false);
        isDeleting = false;
        timerId = window.setTimeout(step, 620);
      }
    }
  }

  // Start clean and type "SERVICES" letter by letter like a real person
  wordEl.textContent = "";
  isDeleting = false;
  timerId = window.setTimeout(step, 420);

  window.addEventListener("beforeunload", function () {
    if (timerId) window.clearTimeout(timerId);
  });
})();

/* =======================================================================
   MODULE 1: SCROLL PROGRESS BAR & BACKGROUND PARALLAX
   ======================================================================= */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var parallaxLayers = document.querySelectorAll("[data-dv-parallax]");
  var parallaxStates = [];
  for (var p = 0; p < parallaxLayers.length; p++) {
    var pEl = parallaxLayers[p];
    parallaxStates.push({
      el: pEl,
      box: pEl.closest("section") || pEl.parentElement || pEl,
      strength: parseFloat(pEl.getAttribute("data-dv-parallax")) || 14,
      current: 0,
      target: 0
    });
  }

  var targetProgress = 0;
  var currentProgress = 0;
  var rafId = 0;

  function measureScrollEffects() {
    var vh = window.innerHeight || 1;
    var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
    var maxScroll = Math.max((document.documentElement.scrollHeight || 0) - vh, 1);
    targetProgress = Math.min(Math.max(scrollY / maxScroll, 0), 1);

    if (!prefersReduced && parallaxStates.length) {
      for (var i = 0; i < parallaxStates.length; i++) {
        var st = parallaxStates[i];
        var rect = st.box.getBoundingClientRect();
        if (rect.bottom < -vh * 0.4 || rect.top > vh * 1.4) continue;
        var centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        st.target = Math.max(Math.min(centerOffset * st.strength, st.strength), -st.strength);
      }
    }
  }

  function tickScrollEffects() {
    rafId = 0;
    var moving = false;

    var pDiff = targetProgress - currentProgress;
    if (Math.abs(pDiff) > 0.0004) {
      currentProgress += pDiff * 0.24;
      moving = true;
    } else {
      currentProgress = targetProgress;
    }
    document.documentElement.style.setProperty("--dv-scroll-p", currentProgress.toFixed(4));

    if (!prefersReduced && parallaxStates.length) {
      for (var j = 0; j < parallaxStates.length; j++) {
        var st = parallaxStates[j];
        var diff = st.target - st.current;
        if (Math.abs(diff) > 0.05) {
          st.current += diff * 0.16;
          moving = true;
        } else {
          st.current = st.target;
        }
        st.el.style.transform = "translate3d(0, " + st.current.toFixed(1) + "px, 0)";
      }
    }

    if (moving) {
      rafId = window.requestAnimationFrame(tickScrollEffects);
    }
  }

  function requestUpdate() {
    measureScrollEffects();
    if (!rafId) {
      rafId = window.requestAnimationFrame(tickScrollEffects);
    }
  }

  measureScrollEffects();
  currentProgress = targetProgress;
  document.documentElement.style.setProperty("--dv-scroll-p", currentProgress.toFixed(4));
  if (!prefersReduced) {
    for (var k = 0; k < parallaxStates.length; k++) {
      parallaxStates[k].current = parallaxStates[k].target;
      parallaxStates[k].el.style.transform = "translate3d(0, " + parallaxStates[k].current.toFixed(1) + "px, 0)";
    }
  }

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate, { passive: true });
})();

/* =======================================================================
   MODULE 2: SCROLL-TRIGGERED REVEAL OBSERVER
   ======================================================================= */
(function () {
  "use strict";

  var targets = document.querySelectorAll("[data-dv-reveal]");
  if (!targets.length) return;

  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || typeof window.IntersectionObserver !== "function") {
    targets.forEach(function (el) {
      el.classList.add("is-revealed");
    });
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      var vh = window.innerHeight || document.documentElement.clientHeight || 1;
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
        } else if (entry.boundingClientRect.top > vh + 36 || entry.boundingClientRect.bottom < -36) {
          entry.target.classList.remove("is-revealed");
        }
      });
    },
    { threshold: 0.04 }
  );

  targets.forEach(function (el) {
    observer.observe(el);
  });
})();

/* =======================================================================
   MODULE 3: 11-SERVICE ZIGZAG GALLERY CATEGORY FILTER
   ======================================================================= */
(function () {
  "use strict";

  var filterButtons = document.querySelectorAll("[data-service-filter]");
  var galleryList = document.getElementById("servicesGalleryList");
  var items = document.querySelectorAll(".dv-services-gallery-item");
  if (!filterButtons.length || !galleryList || !items.length) return;

  function applyFilter(category) {
    galleryList.classList.toggle("is-filtered-view", category !== "all");

    filterButtons.forEach(function (btn) {
      var isMatch = btn.getAttribute("data-service-filter") === category;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
    });

    items.forEach(function (item) {
      var itemCat = item.getAttribute("data-service-category");
      var show = category === "all" || itemCat === category;
      item.classList.toggle("is-filtered-out", !show);
      if (show) {
        item.classList.remove("is-entering");
        void item.offsetWidth;
        item.classList.add("is-entering", "is-revealed");
      }
    });
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyFilter(btn.getAttribute("data-service-filter") || "all");
    });
  });

  // Route unbuilt service card placeholder links cleanly to the Connect CTA instead of broken # hashes
  var connectSection = document.getElementById("services-connect");
  document.querySelectorAll('a[href^="#service-"][href$="-placeholder"]').forEach(function (cardLink) {
    cardLink.addEventListener("click", function (event) {
      event.preventDefault();
      if (connectSection && typeof connectSection.scrollIntoView === "function") {
        var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        connectSection.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      }
    });
  });
})();

/* =======================================================================
   SHARED HELPER: LAZY-LOAD VIDEO SOURCES ON DEMAND
   ======================================================================= */
function dvLoadVideoSource(videoEl) {
  if (!videoEl || videoEl.getAttribute("data-dv-loaded") === "true") return;
  videoEl.playsInline = true;
  videoEl.setAttribute("playsinline", "");
  videoEl.setAttribute("webkit-playsinline", "");
  var sources = videoEl.querySelectorAll("source[data-src]");
  for (var i = 0; i < sources.length; i++) {
    sources[i].setAttribute("src", sources[i].getAttribute("data-src"));
    sources[i].removeAttribute("data-src");
  }
  videoEl.setAttribute("data-dv-loaded", "true");
  if (typeof videoEl.load === "function") videoEl.load();
}

/* =======================================================================
   MODULE 4: SECTION 05 COLLABORATION VIDEO (LAZY-LOAD + VIEWPORT AUTOPLAY)
   ======================================================================= */
(function () {
  "use strict";

  var section = document.getElementById("services-about");
  var card = document.getElementById("dvAboutVideoCard");
  var video = document.getElementById("dvAboutCollabVideo");
  var toggleBtn = document.getElementById("dvAboutVideoToggle");
  var pauseIcon = document.getElementById("dvAboutPauseIcon");
  var playIcon = document.getElementById("dvAboutPlayIcon");

  if (!card || !video || !toggleBtn || !pauseIcon || !playIcon) return;

  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var userPaused = false;
  video.muted = true;
  video.playsInline = true;

  function syncUI(isPaused) {
    card.classList.toggle("is-paused", isPaused);
    pauseIcon.classList.toggle("hidden", isPaused);
    playIcon.classList.toggle("hidden", !isPaused);
    toggleBtn.setAttribute("aria-pressed", isPaused ? "true" : "false");
    toggleBtn.setAttribute("aria-label", isPaused ? "Play collaboration video" : "Pause collaboration video");
  }

  function playSafe() {
    dvLoadVideoSource(video);
    if (typeof video.play === "function") {
      var playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {
          syncUI(true);
        });
      }
    }
  }

  if (prefersReduced) {
    video.pause();
    syncUI(true);
  } else if (section && typeof window.IntersectionObserver === "function") {
    syncUI(true);
    var aboutVideoObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            dvLoadVideoSource(video);
            if (!userPaused) {
              playSafe();
              syncUI(false);
            }
          } else if (!video.paused) {
            video.pause();
          }
        });
      },
      { rootMargin: "350px 0px", threshold: 0.01 }
    );
    aboutVideoObserver.observe(section);
  } else {
    playSafe();
    syncUI(false);
  }

  toggleBtn.addEventListener("click", function () {
    if (video.paused) {
      userPaused = false;
      playSafe();
      syncUI(false);
    } else {
      userPaused = true;
      video.pause();
      syncUI(true);
    }
  });

  video.addEventListener("pause", function () {
    syncUI(true);
  });

  video.addEventListener("play", function () {
    syncUI(false);
  });
})();

/* =======================================================================
   MODULE 6: SECTION 05 REPLAYABLE COUNT-UP STATS (0 -> TARGET ON SCROLL)
   ======================================================================= */
(function () {
  "use strict";

  var section = document.getElementById("services-about");
  if (!section) return;

  var counters = section.querySelectorAll(".dv-services-count");
  if (!counters.length) return;

  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || typeof window.IntersectionObserver !== "function") return;

  var DURATION = 1600;
  var rafs = [];

  function formatValue(el, value) {
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var suffix = el.getAttribute("data-suffix") || "";
    el.textContent = value.toFixed(decimals) + suffix;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function resetCounters() {
    rafs.forEach(function (id) {
      window.cancelAnimationFrame(id);
    });
    rafs = [];
    counters.forEach(function (el) {
      formatValue(el, 0);
    });
  }

  function runCounters() {
    resetCounters();
    counters.forEach(function (el, idx) {
      var target = parseFloat(el.getAttribute("data-count-to")) || 0;
      var startTime = null;

      function step(now) {
        if (startTime === null) startTime = now;
        var t = Math.min((now - startTime) / DURATION, 1);
        formatValue(el, target * easeOutCubic(t));
        if (t < 1) {
          rafs[idx] = window.requestAnimationFrame(step);
        } else {
          formatValue(el, target);
        }
      }

      rafs[idx] = window.requestAnimationFrame(step);
    });
  }

  resetCounters();

  var isRunning = false;
  var observer = new IntersectionObserver(
    function (entries) {
      var vh = window.innerHeight || document.documentElement.clientHeight || 1;
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !isRunning) {
          isRunning = true;
          runCounters();
        } else if (
          !entry.isIntersecting &&
          isRunning &&
          (entry.boundingClientRect.top > vh + 24 || entry.boundingClientRect.bottom < -24)
        ) {
          isRunning = false;
          resetCounters();
        }
      });
    },
    { threshold: 0.04 }
  );

  observer.observe(section);
})();

/* =======================================================================
   MODULE 7: SECTION 06 CONNECT BACKGROUND VIDEO (VIEWPORT-AWARE MUTED LOOP)
   ======================================================================= */
(function () {
  "use strict";

  var section = document.getElementById("services-connect");
  var bgVideo = document.getElementById("dvConnectBgVideo");
  if (!section || !bgVideo) return;

  bgVideo.muted = true;
  bgVideo.playsInline = true;

  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) {
    bgVideo.pause();
    return;
  }

  function playSafe() {
    dvLoadVideoSource(bgVideo);
    if (typeof bgVideo.play === "function") {
      var p = bgVideo.play();
      if (p && typeof p.catch === "function") p.catch(function () { });
    }
  }

  if (typeof window.IntersectionObserver === "function") {
    var videoObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            playSafe();
          } else if (!bgVideo.paused) {
            bgVideo.pause();
          }
        });
      },
      { rootMargin: "350px 0px", threshold: 0.01 }
    );
    videoObserver.observe(section);
  } else {
    playSafe();
  }
})();
