(function () {
  'use strict';

  /* ---------------------------------------------------------------------
     1. CONFIGURABLE PLACEHOLDER DESTINATIONS
     Update these URLs when connecting existing pages later.
     --------------------------------------------------------------------- */
  const DV_ABOUT_CONFIG = {
    ceoProfileUrl: 'https://prasadnaik.me/',
    finalCtaUrl: 'contact.html'
  };

  /* ---------------------------------------------------------------------
     2. PLACEHOLDER PORTRAIT GENERATOR & TEAM DATA ARRAY (17 MEMBERS)
     Replace each `image` value with `'images/member-XX.jpg'` one by one.
     --------------------------------------------------------------------- */
  function createTeamPlaceholderSvg(memberNumber) {
    const num = String(memberNumber).padStart(2, '0');
    const svg =
      "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 800'>" +
      "<defs>" +
      "<linearGradient id='bg' x1='0' y1='0' x2='1' y2='1'>" +
      "<stop offset='0%' stop-color='#231f20'/>" +
      "<stop offset='100%' stop-color='#0d1010'/>" +
      "</linearGradient>" +
      "</defs>" +
      "<rect width='600' height='800' fill='url(#bg)'/>" +
      "<circle cx='300' cy='275' r='92' fill='#00b1af' fill-opacity='0.22' stroke='#3de0dd' stroke-width='2'/>" +
      "<path d='M135 675 C135 495 465 495 465 675' fill='#00b1af' fill-opacity='0.18' stroke='#00b1af' stroke-width='2'/>" +
      "<text x='300' y='735' text-anchor='middle' fill='#ffffff' fill-opacity='0.78' font-family='Montserrat,sans-serif' font-size='18' font-weight='700' letter-spacing='3'>MEMBER " + num + "</text>" +
      "</svg>";
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  const DV_TEAM_MEMBERS = [
    { id: 1, name: 'B. Prasad Naik', designation: 'Founder / CEO', image: 'assets/images/team-prasad-naik.png' },
    { id: 2, name: 'J. Simhachalam', designation: 'Chief Operating Officer', image: 'assets/images/team-simhachalam.png' },
    { id: 3, name: 'D. Divya', designation: 'Sr. Digital Marketing Executive', image: 'assets/images/team-divya.png' },
    { id: 4, name: 'P. Pavan', designation: 'Developer', image: 'assets/images/team-pavan.webp' },
    { id: 5, name: 'K. Charan', designation: 'Digital Marketing Executive', image: 'assets/images/team-charan.webp' },
    { id: 6, name: 'V. Sujitha', designation: 'Graphic Designer', image: 'assets/images/team-sujitha.png' },
    { id: 7, name: 'T. Jayanth Kumar', designation: 'Full Stack - Developer', image: 'assets/images/team-jayanth-kumar.webp' },
    { id: 8, name: 'V. Durga Prasad', designation: 'Software Developer', image: 'assets/images/team-durga-prasad.png' },
    { id: 9, name: 'P. Yuvaraju', designation: 'Software Developer', image: 'assets/images/team-yuvaraju.png' },
    { id: 10, name: 'A. Suresh Gopi', designation: 'Digital Marketing Analyst', image: 'assets/images/team-suresh-gopi.webp' },
    { id: 11, name: 'B. Sharif', designation: 'Digital Marketing Analyst', image: 'assets/images/team-sharif.webp' },
    { id: 12, name: 'K. Charchitha', designation: 'Digital Marketing Analyst', image: 'assets/images/team-charchitha.webp' },
    { id: 13, name: 'SK. Zeenath', designation: 'Digital Marketing Analyst', image: 'assets/images/team-zeenath.png' },
    { id: 14, name: 'K. Anand', designation: 'Jr - Web Developer', image: 'assets/images/team-anand.webp' },
    { id: 15, name: 'P. Sri Harshini', designation: 'Digital Marketing Analyst', image: 'assets/images/team-sri-harshini.png' },
    { id: 16, name: 'B. Harshith Sai', designation: 'Software Developer', image: 'assets/images/team-harshith.jpeg' },
    { id: 17, name: 'Ameer Shaik', designation: 'Digital Marketing Executive', image: 'assets/images/team-ameer-shaik.png' }
  ];

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------------
     3. CONFIGURABLE LINKS & SMOOTH SCROLL
     --------------------------------------------------------------------- */
  function initLinksAndScroll() {
    document.querySelectorAll('[data-dv-ceo-link]').forEach(function (el) {
      el.setAttribute('href', DV_ABOUT_CONFIG.ceoProfileUrl);
    });

    document.querySelectorAll('[data-dv-cta-link]').forEach(function (el) {
      el.setAttribute('href', DV_ABOUT_CONFIG.finalCtaUrl);
    });

    document.querySelectorAll('[data-dv-scroll-target]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const selector = btn.getAttribute('data-dv-scroll-target');
        const target = selector ? document.querySelector(selector) : null;
        if (target) {
          target.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start'
          });
        }
      });
    });
  }

  /* ---------------------------------------------------------------------
     4. TOP SCROLL PROGRESS BAR
     --------------------------------------------------------------------- */
  function initScrollProgress() {
    const bar = document.getElementById('dv-scroll-progress');
    if (!bar) return;

    let ticking = false;
    function updateProgress() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;
      bar.style.transform = 'scaleX(' + progress + ')';
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    }, { passive: true });

    updateProgress();
  }

  /* ---------------------------------------------------------------------
     5. SCROLL REVEAL ANIMATIONS (IntersectionObserver)
     --------------------------------------------------------------------- */
  function initScrollReveals() {
    const elements = document.querySelectorAll(
      '.dv-about-reveal, .dv-about-reveal-left, .dv-about-reveal-right, .dv-about-reveal-scale, .dv-about-track-reveal'
    );
    if (!elements.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      elements.forEach(function (el) {
        el.classList.add('dv-about-reveal-visible');
      });
      return;
    }

    const observer = new IntersectionObserver(function (entries) {
      const vh = window.innerHeight || document.documentElement.clientHeight || 1;
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('dv-about-reveal-visible');
        } else if (entry.boundingClientRect.top > vh + 36 || entry.boundingClientRect.bottom < -36) {
          entry.target.classList.remove('dv-about-reveal-visible');
        }
      });
    }, {
      threshold: 0.04
    });

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ---------------------------------------------------------------------
     6. SECTION 08 – 20-MEMBER TEAM PORTRAIT CAROUSEL
     --------------------------------------------------------------------- */
  function initTeamCarousel() {
    const carousel = document.getElementById('dv-team-carousel');
    const stage = document.getElementById('dv-team-stage');
    const dotsWrap = document.getElementById('dv-team-dots');
    const prevBtn = document.getElementById('dv-team-prev');
    const nextBtn = document.getElementById('dv-team-next');
    const metaEl = document.getElementById('dv-team-meta');
    const nameEl = document.getElementById('dv-team-name');
    const roleEl = document.getElementById('dv-team-role');

    if (!carousel || !stage || !dotsWrap || !DV_TEAM_MEMBERS.length) return;

    const total = DV_TEAM_MEMBERS.length;
    let activeIndex = 0;
    const slots = [];
    const dots = [];

    const SLOT_STATE_CLASSES = [
      'dv-about-carousel-slot-active',
      'dv-about-carousel-slot-prev-1',
      'dv-about-carousel-slot-next-1',
      'dv-about-carousel-slot-prev-2',
      'dv-about-carousel-slot-next-2',
      'dv-about-carousel-slot-prev-3',
      'dv-about-carousel-slot-next-3',
      'dv-about-carousel-slot-hidden'
    ];

    // Build portrait slots and pagination dots
    DV_TEAM_MEMBERS.forEach(function (member, idx) {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'dv-about-carousel-slot dv-about-carousel-slot-hidden block p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-dv-aqua';
      slot.setAttribute('aria-label', 'View ' + member.name + ', ' + member.designation);

      const img = document.createElement('img');
      img.src = member.image || createTeamPlaceholderSvg(member.id);
      img.alt = member.name + ' portrait';
      img.loading = 'lazy';
      img.className = 'block w-full h-full object-cover object-top pointer-events-none select-none';
      img.addEventListener('error', function () {
        const fallback = createTeamPlaceholderSvg(member.id);
        if (img.src !== fallback) {
          img.src = fallback;
        }
      });

      const caption = document.createElement('span');
      caption.className = 'dv-about-carousel-caption';
      caption.setAttribute('aria-hidden', 'true');

      const slotName = document.createElement('span');
      slotName.className = 'block text-sm sm:text-base font-extrabold uppercase tracking-tight text-white truncate';
      slotName.textContent = member.name;

      const slotRole = document.createElement('span');
      slotRole.className = 'block text-[11px] font-semibold uppercase tracking-[0.14em] text-dv-aqua truncate mt-0.5';
      slotRole.textContent = member.designation;

      caption.appendChild(slotName);
      caption.appendChild(slotRole);

      slot.appendChild(img);
      slot.appendChild(caption);
      slot.addEventListener('click', function () {
        if (idx !== activeIndex) {
          setActiveMember(idx);
          restartAutoplay();
        }
      });

      stage.appendChild(slot);
      slots.push(slot);

      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'dv-about-carousel-dot cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-dv-aqua';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', 'Team member ' + (idx + 1) + ' of ' + total + ': ' + member.name);
      dot.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
      dot.addEventListener('click', function () {
        setActiveMember(idx);
        restartAutoplay();
      });

      dotsWrap.appendChild(dot);
      dots.push(dot);
    });

    function getCircularOffset(index, current) {
      let diff = index - current;
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;
      return diff;
    }

    function updateCarouselUI(animateMeta) {
      slots.forEach(function (slot, idx) {
        SLOT_STATE_CLASSES.forEach(function (cls) {
          slot.classList.remove(cls);
        });

        const offset = getCircularOffset(idx, activeIndex);
        if (offset === 0) {
          slot.classList.add('dv-about-carousel-slot-active');
          slot.setAttribute('aria-hidden', 'false');
          slot.tabIndex = 0;
        } else if (offset === -1) {
          slot.classList.add('dv-about-carousel-slot-prev-1');
          slot.setAttribute('aria-hidden', 'false');
          slot.tabIndex = 0;
        } else if (offset === 1) {
          slot.classList.add('dv-about-carousel-slot-next-1');
          slot.setAttribute('aria-hidden', 'false');
          slot.tabIndex = 0;
        } else if (offset === -2) {
          slot.classList.add('dv-about-carousel-slot-prev-2');
          slot.setAttribute('aria-hidden', 'false');
          slot.tabIndex = -1;
        } else if (offset === 2) {
          slot.classList.add('dv-about-carousel-slot-next-2');
          slot.setAttribute('aria-hidden', 'false');
          slot.tabIndex = -1;
        } else if (offset === -3) {
          slot.classList.add('dv-about-carousel-slot-prev-3');
          slot.setAttribute('aria-hidden', 'true');
          slot.tabIndex = -1;
        } else if (offset === 3) {
          slot.classList.add('dv-about-carousel-slot-next-3');
          slot.setAttribute('aria-hidden', 'true');
          slot.tabIndex = -1;
        } else {
          slot.classList.add('dv-about-carousel-slot-hidden');
          slot.setAttribute('aria-hidden', 'true');
          slot.tabIndex = -1;
        }
      });

      dots.forEach(function (dot, idx) {
        const isActive = idx === activeIndex;
        dot.classList.toggle('dv-about-carousel-dot-active', isActive);
        dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });

      const currentMember = DV_TEAM_MEMBERS[activeIndex];

      if (animateMeta && !prefersReducedMotion && metaEl) {
        metaEl.classList.add('dv-about-carousel-meta-updating');
        window.setTimeout(function () {
          nameEl.textContent = currentMember.name;
          roleEl.textContent = currentMember.designation;
          metaEl.classList.remove('dv-about-carousel-meta-updating');
        }, 140);
      } else {
        nameEl.textContent = currentMember.name;
        roleEl.textContent = currentMember.designation;
      }
    }

    function setActiveMember(nextIdx) {
      const normalized = ((nextIdx % total) + total) % total;
      if (normalized === activeIndex) return;
      activeIndex = normalized;
      updateCarouselUI(true);
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        setActiveMember(activeIndex - 1);
        restartAutoplay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        setActiveMember(activeIndex + 1);
        restartAutoplay();
      });
    }

    carousel.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setActiveMember(activeIndex - 1);
        restartAutoplay();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setActiveMember(activeIndex + 1);
        restartAutoplay();
      } else if (event.key === 'Home') {
        event.preventDefault();
        setActiveMember(0);
        restartAutoplay();
      } else if (event.key === 'End') {
        event.preventDefault();
        setActiveMember(total - 1);
        restartAutoplay();
      }
    });

    // Touch swipe support for mobile and tablet
    let touchStartX = 0;
    let touchStartY = 0;
    stage.addEventListener('touchstart', function (event) {
      if (!event.touches || !event.touches.length) return;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    }, { passive: true });

    stage.addEventListener('touchend', function (event) {
      if (!event.changedTouches || !event.changedTouches.length) return;
      const deltaX = event.changedTouches[0].clientX - touchStartX;
      const deltaY = event.changedTouches[0].clientY - touchStartY;
      if (Math.abs(deltaX) > 42 && Math.abs(deltaX) > Math.abs(deltaY)) {
        if (deltaX < 0) {
          setActiveMember(activeIndex + 1);
        } else {
          setActiveMember(activeIndex - 1);
        }
        restartAutoplay();
      }
    }, { passive: true });

    let autoplayTimer = null;

    function startAutoplay() {
      if (prefersReducedMotion || autoplayTimer !== null) return;
      autoplayTimer = window.setInterval(function () {
        setActiveMember(activeIndex + 1);
      }, 3000);
    }

    function stopAutoplay() {
      if (autoplayTimer !== null) {
        if (typeof window.clearInterval === 'function') {
          window.clearInterval(autoplayTimer);
        }
        autoplayTimer = null;
      }
    }

    function restartAutoplay() {
      stopAutoplay();
      startAutoplay();
    }

    carousel.addEventListener('mouseenter', stopAutoplay);
    carousel.addEventListener('mouseleave', startAutoplay);
    carousel.addEventListener('focusin', stopAutoplay);
    carousel.addEventListener('focusout', startAutoplay);

    updateCarouselUI(false);
    startAutoplay();
  }

  /* ---------------------------------------------------------------------
     7. SECTION 09 – FAQ ACCORDION
     --------------------------------------------------------------------- */
  function initFaqAccordion() {
    const faqList = document.getElementById('dv-faq-list');
    if (!faqList) return;

    const items = Array.from(faqList.querySelectorAll('.dv-about-faq-item'));
    const triggers = items.map(function (item) {
      return item.querySelector('button[aria-controls]');
    }).filter(Boolean);

    function setItemOpen(item, trigger, isOpen) {
      item.setAttribute('data-dv-open', isOpen ? 'true' : 'false');
      trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    }

    items.forEach(function (item, index) {
      const trigger = triggers[index];
      if (!trigger) return;

      trigger.addEventListener('click', function () {
        const currentlyOpen = trigger.getAttribute('aria-expanded') === 'true';

        items.forEach(function (otherItem, otherIndex) {
          const otherTrigger = triggers[otherIndex];
          if (otherItem !== item && otherTrigger) {
            setItemOpen(otherItem, otherTrigger, false);
          }
        });

        setItemOpen(item, trigger, !currentlyOpen);
      });

      trigger.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          const next = triggers[(index + 1) % triggers.length];
          if (next) next.focus();
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          const prev = triggers[(index - 1 + triggers.length) % triggers.length];
          if (prev) prev.focus();
        } else if (event.key === 'Home') {
          event.preventDefault();
          if (triggers[0]) triggers[0].focus();
        } else if (event.key === 'End') {
          event.preventDefault();
          if (triggers[triggers.length - 1]) triggers[triggers.length - 1].focus();
        }
      });
    });
  }

  /* ---------------------------------------------------------------------
     8. HERO LIVE MOTION-GRAPHICS CANVAS
     --------------------------------------------------------------------- */
  function initHeroCanvas() {
    const heroVideo = document.getElementById('dv-hero-bg-video');
    if (heroVideo) {
      heroVideo.muted = true;
      heroVideo.playsInline = true;
      heroVideo.setAttribute('playsinline', '');
      heroVideo.setAttribute('webkit-playsinline', '');
      if (!prefersReducedMotion && typeof heroVideo.play === 'function') {
        const playPromise = heroVideo.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(function () { });
        }
      } else if (prefersReducedMotion && typeof heroVideo.pause === 'function') {
        heroVideo.pause();
      }
    }

    const canvas = document.getElementById('dv-hero-canvas');
    const hero = document.getElementById('hero');
    if (!canvas || !hero || !canvas.getContext) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let time = 0;

    const nodes = Array.from({ length: 28 }, function (_, idx) {
      return {
        xRatio: 0.28 + ((idx * 37) % 70) / 100,
        yRatio: ((idx * 53) % 90 + 5) / 100,
        vx: (((idx % 5) - 2) * 0.14) || 0.12,
        vy: (((idx % 3) - 1) * 0.12) || -0.1,
        radius: 1.8 + (idx % 3) * 0.9
      };
    });

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = hero.clientWidth || window.innerWidth || 1280;
      height = hero.clientHeight || window.innerHeight || 720;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);

      // Flowing luminous digital growth waves across the hero
      for (let w = 0; w < 3; w++) {
        ctx.beginPath();
        const baseY = height * (0.58 + w * 0.11);
        for (let x = 0; x <= width; x += 24) {
          const wave =
            Math.sin(x * 0.0045 + time * (0.9 + w * 0.25) + w * 1.4) * (22 + w * 10) +
            Math.cos(x * 0.0022 - time * 0.6) * 14;
          const y = baseY + wave;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = w === 1 ? 'rgba(61, 224, 221, 0.22)' : 'rgba(0, 177, 175, 0.16)';
        ctx.lineWidth = w === 1 ? 1.8 : 1.1;
        ctx.stroke();
      }

      // Connected digital marketing constellation nodes
      nodes.forEach(function (node) {
        if (!prefersReducedMotion) {
          node.xRatio += node.vx / Math.max(width, 800);
          node.yRatio += node.vy / Math.max(height, 600);
          if (node.xRatio < 0.05 || node.xRatio > 0.98) node.vx *= -1;
          if (node.yRatio < 0.06 || node.yRatio > 0.94) node.vy *= -1;
        }
        node.px = node.xRatio * width;
        node.py = node.yRatio * height;
      });

      const maxDist = Math.min(width * 0.16, 190);
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].px - nodes[j].px;
          const dy = nodes[i].py - nodes[j].py;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.22;
            ctx.beginPath();
            ctx.moveTo(nodes[i].px, nodes[i].py);
            ctx.lineTo(nodes[j].px, nodes[j].py);
            ctx.strokeStyle = 'rgba(61, 224, 221, ' + alpha.toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      nodes.forEach(function (node, idx) {
        ctx.beginPath();
        ctx.arc(node.px, node.py, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = idx % 2 === 0 ? 'rgba(61, 224, 221, 0.55)' : 'rgba(0, 177, 175, 0.45)';
        ctx.fill();
      });

      if (!prefersReducedMotion) {
        time += 0.015;
        rafId = window.requestAnimationFrame(drawFrame);
      }
    }

    resizeCanvas();
    drawFrame();
    window.addEventListener('resize', resizeCanvas, { passive: true });
    window.addEventListener('beforeunload', function () {
      if (rafId) window.cancelAnimationFrame(rafId);
    });
  }

  function initScrollParallax() {
    if (prefersReducedMotion) return;
    const layers = document.querySelectorAll('[data-dv-parallax]');
    if (!layers.length) return;

    const states = Array.prototype.map.call(layers, function (el) {
      return {
        el: el,
        box: el.parentElement || el.closest('section') || el,
        strength: parseFloat(el.getAttribute('data-dv-parallax')) || 16,
        current: 0,
        target: 0
      };
    });

    let rafId = 0;

    function measure() {
      const vh = window.innerHeight || 900;
      states.forEach(function (st) {
        const rect = st.box.getBoundingClientRect();
        if (rect.bottom < -vh * 0.4 || rect.top > vh * 1.4) return;
        const centerOffset = (rect.top + rect.height / 2 - vh / 2) / vh;
        st.target = Math.max(Math.min(centerOffset * st.strength, st.strength), -st.strength);
      });
    }

    function tick() {
      rafId = 0;
      let moving = false;
      states.forEach(function (st) {
        const diff = st.target - st.current;
        if (Math.abs(diff) > 0.05) {
          st.current += diff * 0.16;
          moving = true;
        } else {
          st.current = st.target;
        }
        st.el.style.transform = 'translate3d(0, ' + st.current.toFixed(1) + 'px, 0)';
      });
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
    states.forEach(function (st) {
      st.current = st.target;
      st.el.style.transform = 'translate3d(0, ' + st.current.toFixed(1) + 'px, 0)';
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  }

  /* ---------------------------------------------------------------------
     9. INITIALIZE PAGE INTERACTIONS
     --------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', function () {
    initLinksAndScroll();
    initScrollProgress();
    initScrollReveals();
    initScrollParallax();
    initTeamCarousel();
    initFaqAccordion();
    initHeroCanvas();
  });
})();
