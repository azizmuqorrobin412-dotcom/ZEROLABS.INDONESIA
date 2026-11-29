/* ========================================
   ZERO LABS INDONESIA - JAVASCRIPT
   Interaktivitas: Navigasi, FAQ, Smooth Scroll, Toast
   ======================================== */

(function () {
  'use strict';

  /* ========================================
       UTILITY FUNCTIONS
       ======================================== */
  const $ = (selector, context = document) =>
    context.querySelector(selector);
  const $$ = (selector, context = document) => [
    ...context.querySelectorAll(selector),
  ];

  const debounce = (fn, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn(...args), delay);
    };
  };

  const toast = (() => {
    const el = $('#toast');
    const msg = $('.toast-message', el);
    let hideTimer;

    return {
      show(message, duration = 4000) {
        msg.textContent = message;
        el.hidden = false;
        requestAnimationFrame(() =>
          el.classList.add('show'),
        );

        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => this.hide(), duration);
      },
      hide() {
        el.classList.remove('show');
        setTimeout(() => {
          el.hidden = true;
        }, 300);
      },
    };
  })();

  /* ========================================
       MOBILE NAVIGATION
       ======================================== */
  const initMobileNav = () => {
    const toggle = $('.nav-toggle');
    const menu = $('.nav-menu');
    const links = $$('.nav-link', menu);

    if (!toggle || !menu) return;

    const closeMenu = () => {
      menu.classList.remove('active');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };

    const openMenu = () => {
      menu.classList.add('active');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    };

    toggle.addEventListener('click', () => {
      const isOpen = menu.classList.contains('active');
      isOpen ? closeMenu() : openMenu();
    });

    links.forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    // Close on escape
    document.addEventListener('keydown', (e) => {
      if (
        e.key === 'Escape' &&
        menu.classList.contains('active')
      ) {
        closeMenu();
        toggle.focus();
      }
    });

    // Close on click outside
    document.addEventListener('click', (e) => {
      if (
        menu.classList.contains('active') &&
        !menu.contains(e.target) &&
        !toggle.contains(e.target)
      ) {
        closeMenu();
      }
    });
  };

  /* ========================================
       SMOOTH SCROLL OFFSET FOR FIXED NAV
       ======================================== */
  const initSmoothScroll = () => {
    const navHeight = 72;

    $$('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetId = anchor.getAttribute('href');
        if (targetId === '#') return;

        const target = $(targetId);
        if (!target) return;

        e.preventDefault();

        const targetPosition =
          target.getBoundingClientRect().top +
          window.pageYOffset -
          navHeight;

        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth',
        });

        // Update URL without scroll jump
        history.pushState(null, '', targetId);
      });
    });
  };

  /* ========================================
       FAQ ACCORDION ENHANCEMENTS
       ======================================== */
  const initFAQ = () => {
    const faqItems = $$('.faq-item');

    faqItems.forEach((item) => {
      const summary = $('summary', item);
      if (!summary) return;

      // Keyboard support
      summary.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          item.open = !item.open;
        }
      });

      // Smooth height animation for open/close
      item.addEventListener('toggle', () => {
        const answer = $('.faq-answer', item);
        if (!answer) return;

        if (item.open) {
          answer.style.maxHeight =
            answer.scrollHeight + 'px';
          answer.style.opacity = '1';
        } else {
          answer.style.maxHeight = '0';
          answer.style.opacity = '0';
        }
      });

      // Initialize max-height for CSS animation
      const answer = $('.faq-answer', item);
      if (answer) {
        answer.style.maxHeight = '0';
        answer.style.opacity = '0';
        answer.style.transition =
          'max-height 0.3s ease, opacity 0.3s ease';
        answer.style.overflow = 'hidden';
      }
    });

    // Recalculate heights on window resize
    window.addEventListener(
      'resize',
      debounce(() => {
        $$('.faq-item[open] .faq-answer').forEach(
          (answer) => {
            answer.style.maxHeight =
              answer.scrollHeight + 'px';
          },
        );
      }, 250),
    );
  };

  /* ========================================
       HEADER SCROLL EFFECT
       ======================================== */
  const initHeaderScroll = () => {
    const nav = $('.nav');
    if (!nav) return;

    const handleScroll = debounce(() => {
      if (window.scrollY > 50) {
        nav.style.background = 'rgba(250, 249, 246, 0.98)';
        nav.style.boxShadow =
          '0 1px 3px rgba(26, 24, 22, 0.05)';
      } else {
        nav.style.background = 'rgba(250, 249, 246, 0.9)';
        nav.style.boxShadow = 'none';
      }
    }, 10);

    window.addEventListener('scroll', handleScroll, {
      passive: true,
    });
  };

  /* ========================================
       SCROLL REVEAL ANIMATIONS
       ======================================== */
  const initScrollReveal = () => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) {
      // Show all immediately
      $$(
        '.feature-card, .faq-item, .contact-card, .info-item, .value-item, .about-text, .section-header, .trust-item',
      ).forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
      });
      return;
    }

    const observerOptions = {
      root: null,
      rootMargin: '0px 0px -10% 0px',
      threshold: 0.1,
    };

    const animatedElements = $$(
      '.feature-card, .faq-item, .contact-card, .info-item, ' +
        '.value-item, .about-text, .section-header, .trust-item, ' +
        '.about-image, .experience-badge',
    );

    animatedElements.forEach((el, index) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(30px)';
      el.style.transition = `opacity 0.7s ease ${index * 0.08}s, transform 0.7s ease ${index * 0.08}s`;
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    animatedElements.forEach((el) => observer.observe(el));
  };

  /* ========================================
       HERO IMAGE LOAD HANDLING
       ======================================== */
  const initHeroImage = () => {
    const heroImage = $('.hero-image');
    if (!heroImage) return;

    // Atur transisi terlebih dahulu
    heroImage.style.transition = 'opacity 0.5s ease';

    // Jika gambar sudah selesai dimuat sebelumnya (cached), langsung tampilkan
    if (
      heroImage.complete &&
      heroImage.naturalWidth !== 0
    ) {
      heroImage.style.opacity = '1';
    } else {
      heroImage.style.opacity = '0';
    }

    heroImage.addEventListener('load', () => {
      heroImage.style.opacity = '1';
    });

    heroImage.addEventListener('error', () => {
      // Fallback: hide image, show gradient background
      const heroMedia = $('.hero-media');
      if (heroMedia) {
        heroMedia.style.background =
          'linear-gradient(135deg, var(--color-ivory) 0%, var(--color-sand) 100%)';
      }
      heroImage.style.display = 'none';
    });
  };

  /* ========================================
       WHATSAPP / INSTAGRAM CLICK TRACKING
       ======================================== */
  const initSocialTracking = () => {
    $$('a[href*="wa.me"], a[href*="whatsapp"]').forEach(
      (link) => {
        link.addEventListener('click', () => {
          console.log('📱 WhatsApp clicked:', link.href);
        });
      },
    );

    $$('a[href*="instagram.com"]').forEach((link) => {
      link.addEventListener('click', () => {
        console.log('📸 Instagram clicked:', link.href);
      });
    });
  };

  /* ========================================
       COPY PHONE NUMBER ON CLICK
       ======================================== */
  const initCopyPhone = () => {
    const phoneElements = $$('.contact-number');
    phoneElements.forEach((el) => {
      if (
        el.textContent.includes('0851') ||
        el.textContent.includes('62851')
      ) {
        el.style.cursor = 'pointer';
        el.title = 'Klik untuk menyalin nomor';
        el.addEventListener('click', () => {
          const phone = el.textContent.replace(/\s/g, '');
          navigator.clipboard
            .writeText(phone)
            .then(() =>
              toast.show('Nomor WhatsApp disalin!'),
            )
            .catch(() =>
              toast.show('Gagal menyalin, coba lagi'),
            );
        });
      }
    });
  };

  /* ========================================
       INITIALIZE ALL
       ======================================== */
  const init = () => {
    // Wait for DOM
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
      return;
    }

    initMobileNav();
    initSmoothScroll();
    initFAQ();
    initHeaderScroll();
    initScrollReveal();
    initHeroImage();
    initSocialTracking();
    initCopyPhone();

    console.log(
      '🧪 Zero Labs Indonesia - Landing page loaded successfully',
    );
  };

  init();
})();
