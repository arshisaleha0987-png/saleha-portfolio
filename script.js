(() => {
  'use strict';

  // Footer year
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Sticky navbar elevation on scroll
  const header = document.getElementById('site-header');
  const handleHeaderScroll = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 18);
  };
  handleHeaderScroll();
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });

  // Mobile navigation drawer
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const iconOpen = document.getElementById('icon-open');
  const iconClose = document.getElementById('icon-close');

  const setMenuOpen = (isOpen) => {
    if (!menuToggle || !mobileMenu) return;
    mobileMenu.classList.toggle('hidden', !isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    if (iconOpen) iconOpen.classList.toggle('hidden', isOpen);
    if (iconClose) iconClose.classList.toggle('hidden', !isOpen);
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!expanded);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
  }

  // Active nav-link highlighting on scroll
  const sections = Array.from(document.querySelectorAll('main section[id]')).filter(
    (s) => s.id !== 'top'
  );
  const navLinks = Array.from(document.querySelectorAll('[data-nav]'));

  const setActiveNav = (id) => {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('data-nav') === id;
      link.classList.toggle('active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  if ('IntersectionObserver' in window && sections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveNav(visible[0].target.id);
        } else if (window.scrollY < 160) {
          setActiveNav('');
        }
      },
      {
        rootMargin: '-22% 0px -55% 0px',
        threshold: [0.1, 0.3, 0.6],
      }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  // Scroll reveal animations
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealEls.forEach((el, index) => {
      if (el.closest('#top')) {
        // Reveal above-the-fold hero immediately
        requestAnimationFrame(() => el.classList.add('visible'));
      } else {
        el.style.transitionDelay = `${Math.min((index % 3) * 60, 140)}ms`;
        revealObserver.observe(el);
      }
    });
  }

  // Project category filtering
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const projectCards = Array.from(document.querySelectorAll('.project-card'));

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.getAttribute('data-filter') || 'all';

      filterButtons.forEach((btn) => {
        const isActive = btn === button;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });

      projectCards.forEach((card) => {
        const categories = (card.getAttribute('data-category') || '').split(/\s+/);
        const shouldShow = filter === 'all' || categories.includes(filter);
        card.classList.toggle('is-hidden', !shouldShow);
        if (shouldShow) {
          card.classList.add('visible');
        }
      });
    });
  });

  // Toast helper
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.setAttribute('aria-hidden', 'false');
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
      toastEl.setAttribute('aria-hidden', 'true');
    }, 2800);
  };

  // Prevent page jump on placeholder project repository links
  document.querySelectorAll('[data-placeholder-link="true"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (link.getAttribute('href') === '#') {
        event.preventDefault();
        showToast('Repository URL placeholder — update href="#" in index.html');
      }
    });
  });

  // Copy email button
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    const emailAddress = 'arshisaleha0987@gmail.com';
    copyEmailBtn.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(emailAddress);
        } else {
          const temp = document.createElement('textarea');
          temp.value = emailAddress;
          temp.setAttribute('readonly', '');
          temp.style.position = 'absolute';
          temp.style.left = '-9999px';
          document.body.appendChild(temp);
          temp.select();
          document.execCommand('copy');
          document.body.removeChild(temp);
        }
        copyEmailBtn.textContent = 'Copied';
        showToast('Email copied to clipboard');
        setTimeout(() => {
          copyEmailBtn.textContent = 'Copy';
        }, 1800);
      } catch {
        showToast('Could not copy automatically. Please copy: ' + emailAddress);
      }
    });
  }

  // Contact form client-side validation & mailto handoff
  const contactForm = document.getElementById('contact-form');
  const statusEl = document.getElementById('form-status');
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const setFieldError = (fieldId, message) => {
    const input = document.getElementById(fieldId);
    const errorEl = document.getElementById(`error-${fieldId}`);
    if (!input || !errorEl) return;

    if (message) {
      input.classList.add('input-error');
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', `error-${fieldId}`);
      errorEl.textContent = message;
      errorEl.classList.remove('hidden');
    } else {
      input.classList.remove('input-error');
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
    }
  };

  if (contactForm) {
    ['name', 'email', 'message'].forEach((id) => {
      const field = document.getElementById(id);
      if (field) {
        field.addEventListener('input', () => setFieldError(id, ''));
      }
    });

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const nameVal = (document.getElementById('name')?.value || '').trim();
      const emailVal = (document.getElementById('email')?.value || '').trim();
      const subjectVal = (document.getElementById('subject')?.value || '').trim();
      const messageVal = (document.getElementById('message')?.value || '').trim();

      let valid = true;

      if (nameVal.length < 2) {
        setFieldError('name', 'Please enter your name (at least 2 characters).');
        valid = false;
      } else {
        setFieldError('name', '');
      }

      if (!emailRegex.test(emailVal)) {
        setFieldError('email', 'Please enter a valid email address.');
        valid = false;
      } else {
        setFieldError('email', '');
      }

      if (messageVal.length < 10) {
        setFieldError('message', 'Please enter a message (at least 10 characters).');
        valid = false;
      } else {
        setFieldError('message', '');
      }

      if (!valid) {
        if (statusEl) statusEl.classList.add('hidden');
        return;
      }

      const mailSubject = encodeURIComponent(subjectVal || `Portfolio Inquiry from ${nameVal}`);
      const mailBody = encodeURIComponent(
        `Hi Saleha,\n\n${messageVal}\n\nBest regards,\n${nameVal}\n${emailVal}`
      );
      const mailtoHref = `mailto:arshisaleha0987@gmail.com?subject=${mailSubject}&body=${mailBody}`;

      if (statusEl) {
        statusEl.textContent = '';
        const msg = document.createElement('p');
        msg.textContent =
          'Thank you! Your message is validated and ready to send.';
        const link = document.createElement('a');
        link.href = mailtoHref;
        link.className =
          'inline-flex items-center gap-1.5 mt-2 font-semibold text-cyan-300 underline underline-offset-4 hover:text-cyan-200';
        link.textContent = 'Open in your email app →';
        statusEl.appendChild(msg);
        statusEl.appendChild(link);
        statusEl.classList.remove('hidden');
      }

      showToast('Message validated — ready to send');
      contactForm.reset();
    });
  }
})();
