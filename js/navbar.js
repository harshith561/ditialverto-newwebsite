/**
 * DigitalVerto Navbar & Slide-Over Overlay Interactions
 * Independent vanilla JavaScript.
 */
(function () {
  "use strict";

  function initDvNavbar() {
    var root = document.getElementById("dvNavbarRoot");
    var topBar = root ? root.querySelector(".dv-navbar-bar") : null;
    var toggleBtn = document.getElementById("dvNavbarToggle");
    var closeBtn = document.getElementById("dvNavbarClose");
    var overlay = document.getElementById("dvNavbarOverlay");
    var drawer = document.getElementById("dvNavbarDrawer");
    var backdrop = document.getElementById("dvNavbarBackdrop");
    var topLogoImg = document.getElementById("dvNavbarLogoImg");
    var drawerLogoImg = document.getElementById("dvNavbarDrawerLogoImg");
    var menuLabel = toggleBtn ? toggleBtn.querySelector(".dv-navbar-menu-label") : null;
    var servicesItem = document.getElementById("dvNavbarServicesItem");
    var servicesToggle = document.getElementById("dvNavbarServicesToggle");
    var servicesMenu = document.getElementById("dvNavbarServicesMenu");

    if (!root || !topBar || !toggleBtn || !closeBtn || !overlay || !drawer || !backdrop) {
      return;
    }

    if (root.getAttribute("data-dv-initialized") === "true") {
      return;
    }
    root.setAttribute("data-dv-initialized", "true");

    // Optional single-point logo configuration via data-dv-logo-src on #dvNavbarRoot
    var configuredLogoSrc = root.getAttribute("data-dv-logo-src");
    if (configuredLogoSrc) {
      if (topLogoImg) topLogoImg.setAttribute("src", configuredLogoSrc);
      if (drawerLogoImg) drawerLogoImg.setAttribute("src", configuredLogoSrc);
    } else if (topLogoImg && drawerLogoImg && !drawerLogoImg.getAttribute("src")) {
      // Sync drawer logo from top navbar logo if drawer src is left empty
      drawerLogoImg.setAttribute("src", topLogoImg.getAttribute("src") || "");
    }

    var isOpen = false;
    var lastFocusedElement = null;

    function setServicesExpanded(expanded) {
      if (!servicesItem || !servicesToggle || !servicesMenu) return;
      servicesItem.classList.toggle("is-expanded", expanded);
      servicesToggle.setAttribute("aria-expanded", expanded ? "true" : "false");
      servicesMenu.setAttribute("aria-hidden", expanded ? "false" : "true");
    }

    if (servicesToggle) {
      servicesToggle.addEventListener("click", function () {
        var expanded = servicesToggle.getAttribute("aria-expanded") === "true";
        setServicesExpanded(!expanded);
      });
    }

    function getFocusableElements() {
      return Array.prototype.slice.call(
        drawer.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter(function (el) {
        return el.offsetParent !== null && window.getComputedStyle(el).visibility !== "hidden";
      });
    }

    function openMenu() {
      if (isOpen) return;
      isOpen = true;
      lastFocusedElement = document.activeElement;

      root.classList.add("is-open");
      overlay.classList.add("is-open");
      overlay.setAttribute("aria-hidden", "false");
      topBar.setAttribute("aria-hidden", "true");
      if ("inert" in topBar) topBar.inert = true;
      toggleBtn.setAttribute("aria-expanded", "true");
      toggleBtn.setAttribute("aria-label", "Close navigation menu");
      if (menuLabel) menuLabel.textContent = "CLOSE";

      // Prevent background page scrolling while overlay is open
      document.documentElement.classList.add("dv-navbar-scroll-locked");
      document.body.classList.add("dv-navbar-scroll-locked");

      // Move keyboard focus cleanly into the drawer
      window.requestAnimationFrame(function () {
        closeBtn.focus();
      });
    }

    function closeMenu(restoreFocus) {
      if (!isOpen) return;
      isOpen = false;

      root.classList.remove("is-open");
      overlay.classList.remove("is-open");
      overlay.setAttribute("aria-hidden", "true");
      topBar.removeAttribute("aria-hidden");
      if ("inert" in topBar) topBar.inert = false;
      toggleBtn.setAttribute("aria-expanded", "false");
      toggleBtn.setAttribute("aria-label", "Open navigation menu");
      if (menuLabel) menuLabel.textContent = "MENU";

      // Restore background scrolling
      document.documentElement.classList.remove("dv-navbar-scroll-locked");
      document.body.classList.remove("dv-navbar-scroll-locked");

      // Reset expandable Services dropdown cleanly on close
      setServicesExpanded(false);

      if (restoreFocus !== false) {
        var targetFocus = lastFocusedElement && typeof lastFocusedElement.focus === "function"
          ? lastFocusedElement
          : toggleBtn;
        try {
          targetFocus.focus({ preventScroll: true });
        } catch (err) {
          targetFocus.focus();
        }
      }
    }

    // Open / Close button triggers
    toggleBtn.addEventListener("click", function () {
      if (isOpen) {
        closeMenu(true);
      } else {
        openMenu();
      }
    });

    closeBtn.addEventListener("click", function () {
      closeMenu(true);
    });

    // Clicking outside the drawer on the backdrop scrim closes the overlay
    backdrop.addEventListener("click", function () {
      closeMenu(true);
    });

    // Close menu on Escape and trap Tab focus inside the open drawer
    document.addEventListener("keydown", function (event) {
      if (!isOpen) return;

      if (event.key === "Escape" || event.key === "Esc") {
        event.preventDefault();
        closeMenu(true);
        return;
      }

      if (event.key === "Tab") {
        var focusable = getFocusableElements();
        if (!focusable.length) return;

        var first = focusable[0];
        var last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    // Update active state & close drawer when selecting primary or service sub-links
    var navLinks = drawer.querySelectorAll('[data-dv-nav-link="true"]');
    var subLinks = drawer.querySelectorAll('[data-dv-sub-link="true"]');
    var servicesMainLink = servicesItem ? servicesItem.querySelector('[data-dv-nav-link="true"]') : null;

    function clearActiveLinks() {
      navLinks.forEach(function (item) {
        item.classList.remove("is-active");
      });
      subLinks.forEach(function (item) {
        item.classList.remove("is-active");
      });
    }

    navLinks.forEach(function (link) {
      link.addEventListener("click", function (event) {
        var href = link.getAttribute("href") || "";
        if (href === "#") event.preventDefault();
        clearActiveLinks();
        link.classList.add("is-active");
        closeMenu(href.charAt(0) === "#");
      });
    });

    subLinks.forEach(function (link) {
      link.addEventListener("click", function (event) {
        var href = link.getAttribute("href") || "";
        if (href === "#") event.preventDefault();
        clearActiveLinks();
        link.classList.add("is-active");
        if (servicesMainLink) {
          servicesMainLink.classList.add("is-active");
        }
        closeMenu(href.charAt(0) === "#");
      });
    });

    // Close drawer when clicking utility, logo, or mobile CRM links inside drawer
    var closeOnClickLinks = drawer.querySelectorAll('[data-dv-close-on-click="true"]');
    closeOnClickLinks.forEach(function (link) {
      link.addEventListener("click", function (event) {
        var href = link.getAttribute("href") || "";
        if (href === "#") event.preventDefault();
        closeMenu(href.charAt(0) === "#");
      });
    });

    // Fixed navbar visibility: visible at top & on scroll up, hidden on scroll down
    var lastScrollY = Math.max(window.pageYOffset || document.documentElement.scrollTop || 0, 0);
    var scrollTicking = false;

    function updateNavbarScrollState() {
      scrollTicking = false;
      var currentY = Math.max(window.pageYOffset || document.documentElement.scrollTop || 0, 0);

      topBar.classList.toggle("is-scrolled", currentY > 16);

      if (isOpen || currentY <= 40) {
        topBar.classList.remove("is-hidden");
        lastScrollY = currentY;
        return;
      }

      var delta = currentY - lastScrollY;
      if (delta > 6 && currentY > 80) {
        topBar.classList.add("is-hidden");
      } else if (delta < -4) {
        topBar.classList.remove("is-hidden");
      }

      lastScrollY = currentY;
    }

    window.addEventListener("scroll", function () {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateNavbarScrollState);
      }
    }, { passive: true });

    updateNavbarScrollState();

    // Cursor-reactive radiant glass sheen on top navbar
    var navCanHover = !window.matchMedia || window.matchMedia("(hover: hover)").matches;
    var navReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (navCanHover && !navReducedMotion) {
      var navRaf = null;
      var navMouseX = 0;
      var navMouseY = 0;

      function updateNavGlow() {
        navRaf = null;
        var rect = topBar.getBoundingClientRect();
        topBar.style.setProperty("--dv-nx", (navMouseX - rect.left).toFixed(1) + "px");
        topBar.style.setProperty("--dv-ny", (navMouseY - rect.top).toFixed(1) + "px");
      }

      topBar.addEventListener("mousemove", function (event) {
        navMouseX = event.clientX;
        navMouseY = event.clientY;
        topBar.classList.add("is-pointer-active");
        if (!navRaf) {
          navRaf = window.requestAnimationFrame(updateNavGlow);
        }
      }, { passive: true });

      topBar.addEventListener("mouseleave", function () {
        topBar.classList.remove("is-pointer-active");
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initDvNavbar);
  } else {
    initDvNavbar();
  }
})();
