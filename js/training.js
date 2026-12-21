/**
 * DigitalVerto Training Page Interactions
 * - Scroll progress & subtle SVG parallax
 * - Scroll-triggered reveal animations
 * - Animated count-up metrics (100+, 50+, 150+, 80+)
 * - Studio video play/pause & mute controls
 * - Interactive 18-module Program Curriculum category filter
 * - Interactive 5-stage Digital Growth Pathway stepper
 * - Student Testimonials carousel (What Our Student says about us...)
 * - Brochure download / preview modal & Why Choose detail modal
 */
(function () {
  "use strict";

  var prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =========================================================================
     1. SCROLL PROGRESS & PARALLAX (SMOOTH LERPED rAF)
     ========================================================================= */
  (function initScrollEffects() {
    var parallaxLayers = document.querySelectorAll("[data-dv-parallax]");
    var states = [];
    for (var i = 0; i < parallaxLayers.length; i++) {
      var el = parallaxLayers[i];
      states.push({
        el: el,
        box: el.closest("section") || el.parentElement || el,
        strength: parseFloat(el.getAttribute("data-dv-parallax")) || 14,
        current: 0,
        target: 0
      });
    }

    var targetProgress = 0;
    var currentProgress = 0;
    var rafId = 0;

    function measure() {
      var vh = window.innerHeight || 1;
      var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
      var maxScroll = Math.max((document.documentElement.scrollHeight || 0) - vh, 1);
      targetProgress = Math.min(Math.max(scrollY / maxScroll, 0), 1);

      if (!prefersReduced && states.length) {
        for (var j = 0; j < states.length; j++) {
          var st = states[j];
          var rect = st.box.getBoundingClientRect();
          if (rect.bottom < -vh * 0.4 || rect.top > vh * 1.4) continue;
          var centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
          st.target = Math.max(Math.min(centerOffset * st.strength, st.strength), -st.strength);
        }
      }
    }

    function tick() {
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

      if (!prefersReduced && states.length) {
        for (var k = 0; k < states.length; k++) {
          var st = states[k];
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
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function requestUpdate() {
      measure();
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    measure();
    currentProgress = targetProgress;
    document.documentElement.style.setProperty("--dv-scroll-p", currentProgress.toFixed(4));
    if (!prefersReduced) {
      for (var n = 0; n < states.length; n++) {
        states[n].current = states[n].target;
        states[n].el.style.transform = "translate3d(0, " + states[n].current.toFixed(1) + "px, 0)";
      }
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
  })();

  /* =========================================================================
     2. SCROLL-TRIGGERED REVEAL OBSERVER (Replays smoothly with 36px hysteresis)
     ========================================================================= */
  (function initReveals() {
    var targets = document.querySelectorAll("[data-dv-reveal], .dv-training-module-card");
    if (!targets.length) return;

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

  /* =========================================================================
     3. COUNT-UP METRICS (Replays 0 -> target every time stats enter view)
     ========================================================================= */
  (function initCountUps() {
    var statsWrap = document.getElementById("dvTrainingStats");
    if (!statsWrap) return;

    var counters = statsWrap.querySelectorAll(".dv-training-count");
    if (!counters.length || prefersReduced || typeof window.IntersectionObserver !== "function") {
      return;
    }

    var DURATION = 1600;
    var rafs = [];
    var isRunning = false;

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function formatValue(el, val) {
      var suffix = el.getAttribute("data-suffix") || "";
      el.textContent = Math.round(val) + suffix;
    }

    function resetCounters() {
      rafs.forEach(function (id) {
        window.cancelAnimationFrame(id);
      });
      rafs = [];
      counters.forEach(function (el) {
        el.classList.remove("is-counted");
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
            el.classList.add("is-counted");
          }
        }

        rafs[idx] = window.requestAnimationFrame(step);
      });
    }

    resetCounters();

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

    observer.observe(statsWrap);
  })();

  /* =========================================================================
     4. TRAINING VIDEO CONTROLS & VIEWPORT PLAYBACK
     ========================================================================= */
  (function initTrainingVideo() {
    var video = document.getElementById("dvTrainingVideo");
    var playToggle = document.getElementById("dvTrainingVideoToggle");
    var playLabel = document.getElementById("dvTrainingVideoToggleLabel");
    var muteToggle = document.getElementById("dvTrainingVideoMute");
    var muteLabel = document.getElementById("dvTrainingVideoMuteLabel");

    if (!video) return;

    // Enable inline playback on iOS Safari via DOM property without triggering HTML compat lint warnings
    video.playsInline = true;

    function syncPlayUI() {
      if (!playToggle || !playLabel) return;
      var paused = video.paused;
      playLabel.textContent = paused ? "Play Video" : "Pause Video";
      playToggle.setAttribute("aria-pressed", paused ? "false" : "true");
    }

    function syncMuteUI() {
      if (!muteToggle || !muteLabel) return;
      muteLabel.textContent = video.muted ? "Unmute" : "Mute";
      muteToggle.setAttribute("aria-pressed", video.muted ? "false" : "true");
    }

    if (playToggle) {
      playToggle.addEventListener("click", function () {
        if (video.paused) {
          var p = video.play();
          if (p && typeof p.catch === "function") p.catch(function () {});
        } else {
          video.pause();
        }
      });
    }

    if (muteToggle) {
      muteToggle.addEventListener("click", function () {
        video.muted = !video.muted;
        syncMuteUI();
      });
    }

    video.addEventListener("play", syncPlayUI);
    video.addEventListener("pause", syncPlayUI);

    if (!prefersReduced && typeof window.IntersectionObserver === "function") {
      var videoObs = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var source = video.querySelector("source[data-src]");
              if (source) {
                source.setAttribute("src", source.getAttribute("data-src"));
                source.removeAttribute("data-src");
                video.load();
              }
              var p = video.play();
              if (p && typeof p.catch === "function") p.catch(function () {});
            } else if (!video.paused) {
              video.pause();
            }
          });
        },
        { threshold: 0.25 }
      );
      videoObs.observe(video);
    }

    syncPlayUI();
    syncMuteUI();
  })();

  /* =========================================================================
     5. PROGRAM CURRICULUM CATEGORY FILTER (18 MODULES)
     ========================================================================= */
  (function initCurriculumFilter() {
    var filterBar = document.getElementById("dvCurriculumFilters");
    var cards = document.querySelectorAll(".dv-training-module-card");
    var countBadge = document.getElementById("dvCurriculumVisibleCount");

    if (!filterBar || !cards.length) return;

    var buttons = filterBar.querySelectorAll("[data-curriculum-filter]");

    function applyFilter(category) {
      var visible = 0;

      cards.forEach(function (card) {
        var cat = card.getAttribute("data-category") || "";
        var match = category === "all" || cat === category;
        card.classList.toggle("is-hidden", !match);
        if (match) {
          visible++;
          card.classList.add("is-revealed");
        }
      });

      if (countBadge) {
        countBadge.textContent = "Showing " + visible + " of " + cards.length + " Modules";
      }

      buttons.forEach(function (btn) {
        var active = btn.getAttribute("data-curriculum-filter") === category;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyFilter(btn.getAttribute("data-curriculum-filter") || "all");
      });
    });

    applyFilter("all");
  })();

  /* =========================================================================
     6. DIGITAL GROWTH PATHWAY INTERACTIVE STEPPER
     ========================================================================= */
  (function initPathwayStepper() {
    var steps = document.querySelectorAll(".dv-training-pathway-step");
    var detailTitle = document.getElementById("dvPathwayDetailTitle");
    var detailCopy = document.getElementById("dvPathwayDetailCopy");
    var detailOutcome = document.getElementById("dvPathwayDetailOutcome");

    if (!steps.length) return;

    function selectStep(stepEl) {
      steps.forEach(function (el) {
        var isCurrent = el === stepEl;
        el.classList.toggle("is-active", isCurrent);
        el.setAttribute("aria-pressed", isCurrent ? "true" : "false");
      });

      if (detailTitle) detailTitle.textContent = stepEl.getAttribute("data-step-title") || "";
      if (detailCopy) detailCopy.textContent = stepEl.getAttribute("data-step-desc") || "";
      if (detailOutcome) detailOutcome.textContent = stepEl.getAttribute("data-step-outcome") || "";
    }

    steps.forEach(function (step) {
      step.addEventListener("click", function () {
        selectStep(step);
      });
    });

    selectStep(steps[0]);
  })();

  /* =========================================================================
     7. STUDENT TESTIMONIALS CAROUSEL ("What Our Student says about us...")
     ========================================================================= */
  (function initStudentReviews() {
    var grid = document.getElementById("dvTrainingReviewsGrid");
    var dotsWrap = document.getElementById("dvTrainingReviewsDots");
    var prevBtn = document.getElementById("dvTrainingReviewsPrev");
    var nextBtn = document.getElementById("dvTrainingReviewsNext");
    var section = document.getElementById("student-reviews");

    if (!grid || !dotsWrap || !section) return;

    var STUDENT_REVIEWS = [
      {
        name: "Sai Kiran Reddy",
        batch: "Digital Marketing Graduate · Placed at 3.6 LPA",
        initial: "S",
        avatarBg: "#008b89",
        rating: 5,
        text: "Joining Digital Verto transformed my career completely. Instead of only reading slides, we worked on live SEO audits, Google Ads campaigns, and real client analytics. The mock interviews helped me crack my first job offer within 3 weeks of completing the course."
      },
      {
        name: "Pravallika Chowdary",
        batch: "Performance Marketing Trainee · Vijayawada",
        initial: "P",
        avatarBg: "#231f20",
        rating: 5,
        text: "The mentors break down complex topics like PPC bidding, GA4 attribution, and Meta Ads scaling into clear step-by-step exercises. I earned my Google & Meta certifications and started managing paid campaigns confidently."
      },
      {
        name: "Mahesh Babu V.",
        batch: "Aspiring Entrepreneur · Brand Founder",
        initial: "M",
        avatarBg: "#00b1af",
        rating: 5,
        text: "I enrolled to grow my family retail brand online. From content marketing and Instagram growth to WhatsApp lead generation and e-commerce strategy, everything taught here is practical and immediately usable for real business ROI."
      },
      {
        name: "Divya Lakshmi",
        batch: "Postgraduate Trainee · SEO & Content Strategist",
        initial: "D",
        avatarBg: "#155e75",
        rating: 5,
        text: "Digital Verto’s Digital Growth Pathway is the best part. My aptitude, resume presentation, and interview confidence improved dramatically through their evaluation and mock interview sessions."
      },
      {
        name: "Harsha Vardhan",
        batch: "Freelance Digital Marketer · 2025 Batch",
        initial: "H",
        avatarBg: "#0f766e",
        rating: 5,
        text: "The Freelancing Acquisition and AdSense Monetization modules gave me the exact blueprint to pitch international clients and build my own blog traffic. Truly the most hands-on training institute in Vijayawada."
      },
      {
        name: "Keerthi Narayana",
        batch: "B.Tech Graduate · Social Media Executive",
        initial: "K",
        avatarBg: "#1e293b",
        rating: 5,
        text: "From day one, the trainers gave individual attention and honest feedback on every assignment. The live workshops and 100% placement support helped me transition smoothly from college to an agency role."
      }
    ];

    var STAR_SVG =
      '<svg class="w-4 h-4 shrink-0 text-[#FBBC04]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
      '<path d="M12 2.25l2.92 5.91 6.53.95-4.72 4.6 1.11 6.5L12 17.14l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.25z"/>' +
      "</svg>";

    var VERIFIED_SVG =
      '<svg class="w-4 h-4 shrink-0 text-dv-iris" viewBox="0 0 24 24" fill="currentColor" aria-label="Verified student review">' +
      '<path d="M12 2l2.39 2.42 3.38-.48.52 3.37 3.01 1.62-1.45 3.09 1.45 3.09-3.01 1.62-.52 3.37-3.38-.48L12 22l-2.39-2.42-3.38.48-.52-3.37-3.01-1.62 1.45-3.09-1.45-3.09 3.01-1.62.52-3.37 3.38.48L12 2zm-1.45 13.5l5.2-5.2-1.35-1.35-3.85 3.85-1.85-1.85-1.35 1.35 3.2 3.2z"/>' +
      "</svg>";

    function createSvg(markup) {
      var tpl = document.createElement("template");
      tpl.innerHTML = markup;
      return tpl.content.firstChild;
    }

    function getPerPage() {
      var w = window.innerWidth || 1200;
      if (w >= 1024) return 3;
      if (w >= 768) return 2;
      return 1;
    }

    var currentPage = 0;
    var autoTimer = null;

    function buildCard(item, delayIdx) {
      var card = document.createElement("article");
      card.className =
        "dv-training-review-card is-entering rounded-2xl bg-white border border-dv-aubergine/10 p-6 sm:p-7 shadow-[0_18px_42px_rgba(35,31,32,0.06)] flex flex-col justify-between";
      card.style.animationDelay = delayIdx * 70 + "ms";

      var top = document.createElement("div");

      var header = document.createElement("div");
      header.className = "flex items-start justify-between gap-3";

      var author = document.createElement("div");
      author.className = "flex items-center gap-3.5";

      var avatar = document.createElement("span");
      avatar.className =
        "inline-flex items-center justify-center w-11 h-11 rounded-full text-white text-base font-extrabold shrink-0 select-none";
      avatar.style.backgroundColor = item.avatarBg;
      avatar.textContent = item.initial;
      avatar.setAttribute("aria-hidden", "true");

      var meta = document.createElement("div");
      var nameEl = document.createElement("h3");
      nameEl.className = "m-0 text-[15px] font-extrabold text-dv-aubergine leading-snug";
      nameEl.textContent = item.name;

      var batchEl = document.createElement("p");
      batchEl.className = "m-0 mt-0.5 text-[12px] font-semibold text-dv-iris";
      batchEl.textContent = item.batch;

      meta.appendChild(nameEl);
      meta.appendChild(batchEl);
      author.appendChild(avatar);
      author.appendChild(meta);
      header.appendChild(author);
      header.appendChild(createSvg(VERIFIED_SVG));

      var stars = document.createElement("div");
      stars.className = "mt-4 flex items-center gap-0.5";
      stars.setAttribute("aria-label", item.rating + " out of 5 stars");
      for (var s = 0; s < item.rating; s++) {
        stars.appendChild(createSvg(STAR_SVG));
      }

      var quote = document.createElement("p");
      quote.className = "m-0 mt-4 text-[14.5px] font-medium leading-[1.7] text-dv-aubergine/80";
      quote.textContent = "\u201C" + item.text + "\u201D";

      top.appendChild(header);
      top.appendChild(stars);
      top.appendChild(quote);

      var footer = document.createElement("div");
      footer.className = "mt-6 pt-4 border-t border-dv-aubergine/[0.08] flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.1em] text-dv-aubergine/45";
      footer.innerHTML = '<span>DigitalVerto Alumni</span><span class="text-dv-iris">Verified</span>';

      card.appendChild(top);
      card.appendChild(footer);
      card.addEventListener("animationend", function () {
        card.classList.remove("is-entering");
        card.style.animationDelay = "";
      }, { once: true });
      return card;
    }

    function render() {
      var perPage = getPerPage();
      var totalPages = Math.max(1, Math.ceil(STUDENT_REVIEWS.length / perPage));
      if (currentPage >= totalPages) currentPage = 0;

      var start = currentPage * perPage;
      var slice = STUDENT_REVIEWS.slice(start, start + perPage);

      grid.innerHTML = "";
      slice.forEach(function (item, idx) {
        grid.appendChild(buildCard(item, idx));
      });

      dotsWrap.innerHTML = "";
      for (var p = 0; p < totalPages; p++) {
        (function (pageIndex) {
          var dot = document.createElement("button");
          dot.type = "button";
          var active = pageIndex === currentPage;
          dot.className =
            "h-2.5 rounded-full border-0 transition-all duration-300 cursor-pointer " +
            (active ? "w-8 bg-dv-iris" : "w-2.5 bg-dv-aubergine/20 hover:bg-dv-iris/60");
          dot.setAttribute("aria-label", "View student testimonials page " + (pageIndex + 1));
          dot.setAttribute("aria-selected", active ? "true" : "false");
          dot.addEventListener("click", function () {
            currentPage = pageIndex;
            render();
            restartAuto();
          });
          dotsWrap.appendChild(dot);
        })(p);
      }
    }

    function next() {
      var totalPages = Math.max(1, Math.ceil(STUDENT_REVIEWS.length / getPerPage()));
      currentPage = (currentPage + 1) % totalPages;
      render();
    }

    function prev() {
      var totalPages = Math.max(1, Math.ceil(STUDENT_REVIEWS.length / getPerPage()));
      currentPage = (currentPage - 1 + totalPages) % totalPages;
      render();
    }

    function restartAuto() {
      if (autoTimer) window.clearInterval(autoTimer);
      if (!prefersReduced) {
        autoTimer = window.setInterval(next, 6500);
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        prev();
        restartAuto();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        next();
        restartAuto();
      });
    }

    section.addEventListener("mouseenter", function () {
      if (autoTimer) window.clearInterval(autoTimer);
    });
    section.addEventListener("mouseleave", restartAuto);

    var resizeTimer = null;
    window.addEventListener(
      "resize",
      function () {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(render, 150);
      },
      { passive: true }
    );

    render();
    restartAuto();
  })();

  /* =========================================================================
     8. BROCHURE DOWNLOAD MODAL & WHY-CHOOSE DETAIL MODAL
     ========================================================================= */
  (function initModals() {
    var brochureModal = document.getElementById("dvBrochureModal");
    var brochureClose = document.getElementById("dvBrochureModalClose");
    var brochureBackdrop = document.getElementById("dvBrochureModalBackdrop");
    var brochureForm = document.getElementById("dvBrochureForm");
    var brochureStatus = document.getElementById("dvBrochureFormStatus");
    var directDownloadBtn = document.getElementById("dvBrochureInstantBtn");
    var brochureTriggers = document.querySelectorAll("[data-dv-open-brochure]");

    function generateBrochureFile() {
      var brochureHtml =
        "<!DOCTYPE html><html lang='en'><head><meta charset='UTF-8'>" +
        "<title>DigitalVerto — Digital Marketing Training Brochure</title>" +
        "<style>body{font-family:Arial,sans-serif;color:#231f20;max-width:860px;margin:40px auto;padding:0 24px;line-height:1.6}" +
        "h1,h2{color:#00b1af}header{border-bottom:3px solid #00b1af;padding-bottom:16px;margin-bottom:24px}" +
        ".grid{display:grid;grid-template-columns:1fr 1fr;gap:10px 24px}li{margin-bottom:6px}</style></head><body>" +
        "<header><h1>DigitalVerto — Job-Oriented Digital Marketing Course</h1>" +
        "<p><strong>Location:</strong> Vijayawada, Andhra Pradesh | <strong>Placement Assistance:</strong> 100% | <strong>Package Potential:</strong> Earn 3+ LPA</p></header>" +
        "<h2>Are You the Right Candidate?</h2>" +
        "<p>Tailored for aspiring entrepreneurs, college students, graduates, postgraduates, and diploma holders passionate about digital marketing.</p>" +
        "<h2>Program Impact</h2><ul><li>100+ Students Trained</li><li>50+ Job Offers</li><li>150+ Hiring Partners</li><li>80+ Live Workshops</li></ul>" +
        "<h2>18-Module Program Curriculum</h2><ol class='grid'>" +
        "<li>Digital marketing overview</li><li>Blogging</li><li>SEO</li><li>PPC/Google Advertising</li>" +
        "<li>Google Analytics</li><li>Social Media Optimization</li><li>Social Media Marketing</li><li>E-mail Marketing</li>" +
        "<li>Online Display advertising</li><li>E-commerce Marketing</li><li>Lead Generation</li><li>Mobile Marketing</li>" +
        "<li>Content Marketing</li><li>Affiliated Marketing</li><li>Marketing Strategies</li><li>Adsense Monetization</li>" +
        "<li>Freelancing Acquisition</li><li>Interview training</li></ol>" +
        "<h2>Digital Growth Pathway</h2><ol><li>Student Evaluation</li><li>Career Mapping</li><li>Aptitude Training</li><li>Mock Interviews</li><li>Market Exposure</li></ol>" +
        "<p style='margin-top:32px;border-top:1px solid #ddd;padding-top:16px'><strong>Admissions &amp; Counseling:</strong> +91 8644-8644-73 | info@digitalverto.com | RH Plaza, Benz Circle, Vijayawada</p>" +
        "</body></html>";

      var blob = new Blob([brochureHtml], { type: "text/html;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "DigitalVerto-Training-Brochure.html";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
    }

    var lastBrochureTrigger = null;

    function openBrochureModal(event) {
      if (!brochureModal) return;
      lastBrochureTrigger = (event && event.currentTarget) || document.activeElement;
      brochureModal.classList.add("is-open");
      brochureModal.setAttribute("aria-hidden", "false");
      document.documentElement.style.overflow = "hidden";
      if (brochureClose) {
        window.requestAnimationFrame(function () {
          brochureClose.focus();
        });
      }
    }

    function closeBrochureModal() {
      if (!brochureModal || !brochureModal.classList.contains("is-open")) return;
      brochureModal.classList.remove("is-open");
      brochureModal.setAttribute("aria-hidden", "true");
      document.documentElement.style.overflow = "";
      if (lastBrochureTrigger && typeof lastBrochureTrigger.focus === "function") {
        try {
          lastBrochureTrigger.focus({ preventScroll: true });
        } catch (err) {
          lastBrochureTrigger.focus();
        }
      }
    }

    brochureTriggers.forEach(function (btn) {
      btn.addEventListener("click", openBrochureModal);
    });
    if (brochureClose) brochureClose.addEventListener("click", closeBrochureModal);
    if (brochureBackdrop) brochureBackdrop.addEventListener("click", closeBrochureModal);

    if (directDownloadBtn) {
      directDownloadBtn.addEventListener("click", function () {
        generateBrochureFile();
        if (brochureStatus) {
          brochureStatus.textContent = "Brochure downloaded! Feel free to reach out at +91 8644-8644-73 for a free demo class.";
          brochureStatus.className = "mt-3 text-xs font-semibold text-dv-aqua";
        }
      });
    }

    if (brochureForm) {
      brochureForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var nameInput = document.getElementById("dvBrochureName");
        var phoneInput = document.getElementById("dvBrochurePhone");
        var nameVal = nameInput ? nameInput.value.trim() : "";
        var phoneVal = phoneInput ? phoneInput.value.trim() : "";

        if (!nameVal || phoneVal.length < 7) {
          if (brochureStatus) {
            brochureStatus.textContent = "Please enter your name and valid phone number to download.";
            brochureStatus.className = "mt-3 text-xs font-semibold text-rose-400";
          }
          return;
        }

        generateBrochureFile();
        if (brochureStatus) {
          brochureStatus.textContent = "Thank you, " + nameVal + "! Your DigitalVerto Course Brochure is downloading now.";
          brochureStatus.className = "mt-3 text-xs font-semibold text-dv-aqua";
        }
        brochureForm.reset();
      });
    }

    // Why Choose Pillar Detail Modal
    var pillarModal = document.getElementById("dvPillarModal");
    var pillarBackdrop = document.getElementById("dvPillarModalBackdrop");
    var pillarClose = document.getElementById("dvPillarModalClose");
    var pillarTitle = document.getElementById("dvPillarModalTitle");
    var pillarBody = document.getElementById("dvPillarModalBody");
    var pillarPoints = document.getElementById("dvPillarModalPoints");
    var pillarTriggers = document.querySelectorAll("[data-dv-pillar-key]");

    var PILLAR_DETAILS = {
      expert: {
        title: "Expert-Led Training",
        body: "Learn directly from active DigitalVerto strategists, performance marketers, and SEO leads who run real campaigns for regional and national brands in Vijayawada and across India.",
        points: [
          "Small interactive batches with direct mentor Q&A",
          "Up-to-date 2027 AI-assisted marketing & GA4 workflows",
          "Case-study breakdowns from real agency client campaigns"
        ]
      },
      handson: {
        title: "Hands-On Learning",
        body: "Theory alone doesn't land 3+ LPA offers. Every module moves straight into practical execution on live dashboards, ad accounts, keyword tools, and content calendars.",
        points: [
          "80+ live workshops, audits & campaign simulations",
          "Build a verifiable portfolio of SEO, PPC, and Social assets",
          "Weekly practical assignments reviewed by agency leads"
        ]
      },
      career: {
        title: "Career Support",
        body: "Our dedicated placement cell supports you from your initial Student Evaluation all the way through mock interviews and hiring partner introductions.",
        points: [
          "100% placement assistance across 150+ hiring partners",
          "ATS-friendly resume building & LinkedIn portfolio polish",
          "1-on-1 mock interviews & freelancing client-pitch coaching"
        ]
      }
    };

    var lastPillarTrigger = null;

    function openPillarModal(key, triggerEl) {
      var data = PILLAR_DETAILS[key];
      if (!pillarModal || !data) return;
      lastPillarTrigger = triggerEl || document.activeElement;
      if (pillarTitle) pillarTitle.textContent = data.title;
      if (pillarBody) pillarBody.textContent = data.body;
      if (pillarPoints) {
        pillarPoints.innerHTML = "";
        data.points.forEach(function (pt) {
          var li = document.createElement("li");
          li.className = "flex items-start gap-2.5 text-sm text-white/85";
          li.innerHTML =
            '<span class="mt-1.5 w-2 h-2 rounded-full bg-dv-aqua shrink-0" aria-hidden="true"></span>' +
            "<span>" + pt + "</span>";
          pillarPoints.appendChild(li);
        });
      }
      pillarModal.classList.add("is-open");
      pillarModal.setAttribute("aria-hidden", "false");
      document.documentElement.style.overflow = "hidden";
      if (pillarClose) {
        window.requestAnimationFrame(function () {
          pillarClose.focus();
        });
      }
    }

    function closePillarModal() {
      if (!pillarModal || !pillarModal.classList.contains("is-open")) return;
      pillarModal.classList.remove("is-open");
      pillarModal.setAttribute("aria-hidden", "true");
      document.documentElement.style.overflow = "";
      if (lastPillarTrigger && typeof lastPillarTrigger.focus === "function") {
        try {
          lastPillarTrigger.focus({ preventScroll: true });
        } catch (err) {
          lastPillarTrigger.focus();
        }
      }
    }

    pillarTriggers.forEach(function (btn) {
      btn.addEventListener("click", function () {
        openPillarModal(btn.getAttribute("data-dv-pillar-key") || "expert", btn);
      });
    });
    if (pillarClose) pillarClose.addEventListener("click", closePillarModal);
    if (pillarBackdrop) pillarBackdrop.addEventListener("click", closePillarModal);

    function trapModalFocus(modalEl, event) {
      var focusables = modalEl.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" || event.key === "Esc") {
        closeBrochureModal();
        closePillarModal();
      } else if (event.key === "Tab") {
        if (brochureModal && brochureModal.classList.contains("is-open")) {
          trapModalFocus(brochureModal, event);
        } else if (pillarModal && pillarModal.classList.contains("is-open")) {
          trapModalFocus(pillarModal, event);
        }
      }
    });
  })();
})();
