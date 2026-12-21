(function () {
  "use strict";

  /* -------------------------------------------------------------------
     1. Configurable Form Endpoint
        Leave empty ("") until a verified backend or form service URL
        is connected. Never fabricate delivery success when empty.
     ------------------------------------------------------------------- */
  var FORM_ENDPOINT = "";

  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -------------------------------------------------------------------
     1b. Hero Video Reduced-Motion & Error Fallback Handling
     ------------------------------------------------------------------- */
  var heroVideo = document.getElementById("dv-hero-video");

  if (heroVideo) {
    if (prefersReducedMotion) {
      heroVideo.pause();
      heroVideo.classList.add("hidden");
    } else {
      heroVideo.playsInline = true;
      heroVideo.setAttribute("playsinline", "");
      heroVideo.setAttribute("webkit-playsinline", "");
      heroVideo.addEventListener("error", function () {
        heroVideo.classList.add("hidden");
      });
      var playPromise = heroVideo.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () { });
      }
    }
  }

  /* -------------------------------------------------------------------
     1c. Subtle Interactive Cursor Spotlight in Hero (Desktop Pointer)
     ------------------------------------------------------------------- */
  var heroContainer = document.getElementById("contact-hero");
  var heroSpotlight = document.getElementById("dv-hero-spotlight");
  var hasFinePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  if (heroContainer && heroSpotlight && hasFinePointer && !prefersReducedMotion) {
    var targetX = 0;
    var targetY = 0;
    var currentX = 0;
    var currentY = 0;
    var spotlightRaf = 0;

    function animateSpotlight() {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      heroSpotlight.style.transform =
        "translate3d(" + currentX.toFixed(1) + "px, " + currentY.toFixed(1) + "px, 0)";

      if (Math.abs(targetX - currentX) > 0.4 || Math.abs(targetY - currentY) > 0.4) {
        spotlightRaf = window.requestAnimationFrame(animateSpotlight);
      } else {
        spotlightRaf = 0;
      }
    }

    heroContainer.addEventListener("mousemove", function (event) {
      var rect = heroContainer.getBoundingClientRect();
      targetX = event.clientX - rect.left;
      targetY = event.clientY - rect.top;

      if (!heroSpotlight.classList.contains("dv-contact-hero-spotlight-visible")) {
        currentX = targetX;
        currentY = targetY;
        heroSpotlight.classList.add("dv-contact-hero-spotlight-visible");
      }

      if (!spotlightRaf) {
        spotlightRaf = window.requestAnimationFrame(animateSpotlight);
      }
    });

    heroContainer.addEventListener("mouseleave", function () {
      heroSpotlight.classList.remove("dv-contact-hero-spotlight-visible");
    });
  }

  /* -------------------------------------------------------------------
     2. Fixed Top Scroll Progress Indicator (Transform-Based)
     ------------------------------------------------------------------- */
  var progressEl = document.getElementById("dv-contact-progress");
  var progressTicking = false;

  function updateScrollProgress() {
    progressTicking = false;
    if (!progressEl) return;

    var scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

    progressEl.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    progressEl.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!progressTicking) {
        progressTicking = true;
        window.requestAnimationFrame(updateScrollProgress);
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", updateScrollProgress, { passive: true });
  updateScrollProgress();

  /* -------------------------------------------------------------------
     3. Hero Scroll Indicator Interaction
     ------------------------------------------------------------------- */
  var scrollBtn = document.getElementById("dv-contact-scroll-btn");
  var infoSection = document.getElementById("contact-info");

  if (scrollBtn && infoSection) {
    scrollBtn.addEventListener("click", function (event) {
      event.preventDefault();
      infoSection.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start"
      });
    });
  }

  /* -------------------------------------------------------------------
     4. Intersection Observer Scroll Reveals (Repeats on Every Scroll)
     ------------------------------------------------------------------- */
  var heroSection = document.getElementById("contact-hero");
  var revealItems = document.querySelectorAll("[data-dv-reveal]");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    if (heroSection) {
      heroSection.classList.add("dv-contact-hero-active");
    }
    for (var i = 0; i < revealItems.length; i++) {
      revealItems[i].classList.add("dv-contact-revealed");
    }
  } else {
    if (heroSection) {
      var heroObserver = new IntersectionObserver(
        function (entries) {
          for (var h = 0; h < entries.length; h++) {
            if (entries[h].isIntersecting) {
              heroSection.classList.add("dv-contact-hero-active");
            } else {
              heroSection.classList.remove("dv-contact-hero-active");
            }
          }
        },
        {
          root: null,
          threshold: 0
        }
      );
      heroObserver.observe(heroSection);
    }

    var revealObserver = new IntersectionObserver(
      function (entries) {
        var vh = window.innerHeight || document.documentElement.clientHeight || 1;
        for (var j = 0; j < entries.length; j++) {
          var entry = entries[j];
          if (
            entry.isIntersecting &&
            (entry.intersectionRatio >= 0.04 ||
              entry.boundingClientRect.height > vh * 0.85)
          ) {
            entry.target.classList.add("dv-contact-revealed");
          } else if (
            !entry.isIntersecting &&
            (entry.boundingClientRect.top > vh + 36 || entry.boundingClientRect.bottom < -36)
          ) {
            entry.target.classList.remove("dv-contact-revealed");
          }
        }
      },
      {
        root: null,
        threshold: [0, 0.04]
      }
    );

    for (var k = 0; k < revealItems.length; k++) {
      revealObserver.observe(revealItems[k]);
    }
  }

  /* -------------------------------------------------------------------
     5. Contact Form Validation & Submission Handling
     ------------------------------------------------------------------- */
  var formEl = document.getElementById("dv-contact-form");
  var nameInput = document.getElementById("dv-field-name");
  var emailInput = document.getElementById("dv-field-email");
  var subjectInput = document.getElementById("dv-field-subject");
  var messageInput = document.getElementById("dv-field-message");
  var consentInput = document.getElementById("dv-field-consent");

  var nameError = document.getElementById("dv-error-name");
  var emailError = document.getElementById("dv-error-email");
  var consentError = document.getElementById("dv-error-consent");
  var submitBtn = document.getElementById("dv-submit-btn");
  var submitLabel = document.getElementById("dv-submit-btn-label");
  var formStatus = document.getElementById("dv-form-status");

  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setFieldError(inputEl, errorEl, message) {
    if (!inputEl || !errorEl) return;
    if (message) {
      errorEl.textContent = message;
      errorEl.classList.remove("hidden");
      inputEl.setAttribute("aria-invalid", "true");
      if (inputEl.type !== "checkbox") {
        inputEl.classList.add("border-red-500", "focus:border-red-500", "focus:ring-red-500/15");
        inputEl.classList.remove("border-dv-aubergine/15", "focus:border-dv-iris", "focus:ring-dv-iris/15");
      }
    } else {
      errorEl.textContent = "";
      errorEl.classList.add("hidden");
      inputEl.removeAttribute("aria-invalid");
      if (inputEl.type !== "checkbox") {
        inputEl.classList.remove("border-red-500", "focus:border-red-500", "focus:ring-red-500/15");
        inputEl.classList.add("border-dv-aubergine/15", "focus:border-dv-iris", "focus:ring-dv-iris/15");
      }
    }
  }

  function showFormStatus(type, message) {
    if (!formStatus) return;
    formStatus.className = "rounded-2xl border px-4 py-3.5 text-xs sm:text-sm font-medium leading-relaxed";

    if (type === "success") {
      formStatus.classList.add("border-dv-iris/35", "bg-dv-iris/10", "text-dv-aubergine");
    } else if (type === "info") {
      formStatus.classList.add("border-dv-aubergine/15", "bg-dv-aubergine/[0.04]", "text-dv-aubergine");
    } else {
      formStatus.classList.add("border-red-200", "bg-red-50", "text-red-700");
    }

    formStatus.textContent = message;
  }

  function validateForm() {
    var isValid = true;
    var firstInvalid = null;

    var nameVal = nameInput ? nameInput.value.trim() : "";
    var emailVal = emailInput ? emailInput.value.trim() : "";
    var consentChecked = consentInput ? consentInput.checked : false;

    if (!nameVal) {
      setFieldError(nameInput, nameError, "Please enter your name.");
      isValid = false;
      if (!firstInvalid) firstInvalid = nameInput;
    } else {
      setFieldError(nameInput, nameError, "");
    }

    if (!emailVal) {
      setFieldError(emailInput, emailError, "Please enter your email address.");
      isValid = false;
      if (!firstInvalid) firstInvalid = emailInput;
    } else if (!EMAIL_PATTERN.test(emailVal)) {
      setFieldError(emailInput, emailError, "Please enter a valid email address.");
      isValid = false;
      if (!firstInvalid) firstInvalid = emailInput;
    } else {
      setFieldError(emailInput, emailError, "");
    }

    if (!consentChecked) {
      setFieldError(consentInput, consentError, "Please confirm your consent before submitting.");
      isValid = false;
      if (!firstInvalid) firstInvalid = consentInput;
    } else {
      setFieldError(consentInput, consentError, "");
    }

    if (firstInvalid && typeof firstInvalid.focus === "function") {
      firstInvalid.focus();
    }

    return isValid;
  }

  if (nameInput) {
    nameInput.addEventListener("input", function () {
      if (nameInput.value.trim()) setFieldError(nameInput, nameError, "");
    });
  }

  if (emailInput) {
    emailInput.addEventListener("input", function () {
      var val = emailInput.value.trim();
      if (val && EMAIL_PATTERN.test(val)) setFieldError(emailInput, emailError, "");
    });
  }

  if (consentInput) {
    consentInput.addEventListener("change", function () {
      if (consentInput.checked) setFieldError(consentInput, consentError, "");
    });
  }

  if (formEl) {
    formEl.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!validateForm()) {
        showFormStatus("error", "Please complete the required fields highlighted above.");
        return;
      }

      var payload = {
        name: nameInput ? nameInput.value.trim() : "",
        email: emailInput ? emailInput.value.trim() : "",
        subject: subjectInput ? subjectInput.value.trim() : "",
        message: messageInput ? messageInput.value.trim() : "",
        consent: Boolean(consentInput && consentInput.checked)
      };

      if (!FORM_ENDPOINT) {
        showFormStatus(
          "info",
          "Your details are validated, but message delivery is not yet active because no backend form endpoint has been configured."
        );
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = "SENDING...";

      fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(payload)
      })
        .then(function (response) {
          if (!response.ok) {
            throw new Error("Submission failed with status " + response.status);
          }
          formEl.reset();
          showFormStatus(
            "success",
            "Thank you. Your inquiry has been sent to DigitalVerto."
          );
        })
        .catch(function () {
          showFormStatus(
            "error",
            "Unable to submit your message right now. Please try again later."
          );
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
          if (submitLabel) submitLabel.textContent = "SEND MESSAGE \u2192";
        });
    });
  }
})();
