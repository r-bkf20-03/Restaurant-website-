/**
 * MAISON DORÉE — script.js
 *
 * Modules:
 *  1. Nav — sticky scroll state
 *  2. Mobile Menu — hamburger toggle
 *  3. Menu Tabs — category switching
 *  4. Scroll Reveal — IntersectionObserver
 *  5. Reservation Form — submission handler
 *  6. Active Nav Link — highlight current section
 */

'use strict';

/* ─────────────────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];


/* ─────────────────────────────────────────────────────────
   1. NAV — STICKY SCROLL STATE
───────────────────────────────────────────────────────── */
(function initNav() {
  const navbar = $('#navbar');
  if (!navbar) return;

  const SCROLL_THRESHOLD = 60;

  function onScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > SCROLL_THRESHOLD);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run on load in case page is already scrolled
})();


/* ─────────────────────────────────────────────────────────
   2. MOBILE MENU — HAMBURGER TOGGLE
───────────────────────────────────────────────────────── */
(function initMobileMenu() {
  const hamburger  = $('#hamburger');
  const mobileMenu = $('#mobileMenu');
  if (!hamburger || !mobileMenu) return;

  function openMenu() {
    hamburger.classList.add('open');
    mobileMenu.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.contains('open');
    isOpen ? closeMenu() : openMenu();
  });

  // Close on any nav link click
  $$('.mob-link', mobileMenu).forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
      closeMenu();
      hamburger.focus();
    }
  });
})();


/* ─────────────────────────────────────────────────────────
   3. MENU TABS — CATEGORY SWITCHING
───────────────────────────────────────────────────────── */
(function initMenuTabs() {
  const tabBtns   = $$('.tab-btn');
  const tabPanels = $$('.menu-panel');
  if (!tabBtns.length) return;

  function activateTab(btn) {
    const targetId = 'tab-' + btn.dataset.tab;

    // Update buttons
    tabBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');

    // Update panels
    tabPanels.forEach(panel => panel.classList.remove('active'));
    const target = $('#' + targetId);
    if (target) target.classList.add('active');
  }

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => activateTab(btn));

    // Keyboard navigation (left/right arrows)
    btn.addEventListener('keydown', (e) => {
      const currentIndex = tabBtns.indexOf(btn);
      let nextIndex = currentIndex;

      if (e.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabBtns.length;
      if (e.key === 'ArrowLeft')  nextIndex = (currentIndex - 1 + tabBtns.length) % tabBtns.length;

      if (nextIndex !== currentIndex) {
        e.preventDefault();
        tabBtns[nextIndex].focus();
        activateTab(tabBtns[nextIndex]);
      }
    });
  });
})();


/* ─────────────────────────────────────────────────────────
   4. SCROLL REVEAL — INTERSECTIONOBSERVER
───────────────────────────────────────────────────────── */
(function initScrollReveal() {
  const reveals = $$('.reveal');
  if (!reveals.length) return;

  // Respect prefers-reduced-motion
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    reveals.forEach(el => el.classList.add('visible'));
    return;
  }

  const STAGGER_DELAY_MS = 80;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (!entry.isIntersecting) return;

      setTimeout(() => {
        entry.target.classList.add('visible');
      }, i * STAGGER_DELAY_MS);

      observer.unobserve(entry.target);
    });
  }, {
    threshold:   0.1,
    rootMargin: '0px 0px -50px 0px',
  });

  reveals.forEach(el => observer.observe(el));
})();


/* ─────────────────────────────────────────────────────────
   5. RESERVATION FORM — SUBMISSION HANDLER
───────────────────────────────────────────────────────── */
(function initReservationForm() {
  const submitBtn  = $('#submitBtn');
  const formGrid   = $('#reservationForm');
  const formSuccess = $('#formSuccess');
  if (!submitBtn || !formGrid || !formSuccess) return;

  /**
   * Basic validation — returns true if all required fields are filled.
   * Extend this with full validation logic as needed.
   */
  function validateForm() {
    const requiredFields = [
      $('#firstName', formGrid),
      $('#lastName',  formGrid),
      $('#email',     formGrid),
      $('#phone',     formGrid),
      $('#date',      formGrid),
      $('#time',      formGrid),
    ];

    let valid = true;

    requiredFields.forEach(field => {
      if (!field) return;
      const empty = !field.value.trim();
      field.style.borderColor = empty ? 'rgba(220,60,60,0.6)' : '';
      if (empty) valid = false;
    });

    return valid;
  }

  function showSuccess() {
    // Fade out the form
    formGrid.style.transition = 'opacity 0.4s ease';
    formGrid.style.opacity    = '0';

    setTimeout(() => {
      formGrid.style.display = 'none';
      formSuccess.style.display = 'block';

      // Animate in
      formSuccess.style.opacity    = '0';
      formSuccess.style.transform  = 'translateY(16px)';
      formSuccess.style.transition = 'opacity 0.5s ease, transform 0.5s ease';

      // Force reflow
      void formSuccess.offsetWidth;
      formSuccess.style.opacity   = '1';
      formSuccess.style.transform = 'translateY(0)';
    }, 400);
  }

  submitBtn.addEventListener('click', () => {
    if (validateForm()) {
      showSuccess();
    }
  });

  // Remove red border on input
  $$('input, select, textarea', formGrid).forEach(field => {
    field.addEventListener('input', () => {
      field.style.borderColor = '';
    });
  });
})();


/* ─────────────────────────────────────────────────────────
   6. ACTIVE NAV LINK — HIGHLIGHT CURRENT SECTION
───────────────────────────────────────────────────────── */
(function initActiveNavLink() {
  const sections  = $$('section[id]');
  const navLinks  = $$('.nav-links a');
  if (!sections.length || !navLinks.length) return;

  const NAV_HEIGHT = 80;

  function updateActiveLink() {
    let currentId = '';

    sections.forEach(section => {
      const top = section.getBoundingClientRect().top;
      if (top <= NAV_HEIGHT + 10) {
        currentId = section.id;
      }
    });

    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      link.style.color = (href === '#' + currentId)
        ? 'var(--gold-light)'
        : '';
      link.style.opacity = (href === '#' + currentId) ? '1' : '';
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();
})();
