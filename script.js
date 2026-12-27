/* StackOne Labs — Lightweight Interactive Behaviors */

// Official support email (receives form submissions silently — mail app NEVER opens)
const SUPPORT_EMAIL = 'stack1labs@gmail.com';

// 100% Free Silent AJAX Form Delivery (no signup, no API key required):
// First submission sends 1 activation link to stack1labs@gmail.com — click Activate once!
const FORMSUBMIT_AJAX_URL = `https://formsubmit.co/ajax/${SUPPORT_EMAIL}`;

// Optional alternative keys (leave empty to use FormSubmit above):
const WEB3FORMS_ACCESS_KEY = '';
const FORMSPREE_ENDPOINT = '';

document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('site-header');
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  const toast = document.getElementById('toast');
  const copyBtn = document.getElementById('copy-email-btn');
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const submitBtn = document.getElementById('form-submit-btn');
  const appTopicSelect = document.getElementById('app-topic');

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(window.__stackoneToastTimer);
    window.__stackoneToastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  };

  const setFormStatus = (message, type) => {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.className = `form-status show ${type || 'info'}`;
  };

  // Sticky header shadow on scroll
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 12);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile navigation toggle
  if (menuBtn && mobileNav) {
    const closeMenu = () => {
      mobileNav.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    };

    menuBtn.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  // Copy official support email button
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const value = copyBtn.getAttribute('data-copy') || SUPPORT_EMAIL;
      try {
        await navigator.clipboard.writeText(value);
        copyBtn.textContent = 'Copied';
        showToast('Email address copied to clipboard');
      } catch {
        const temp = document.createElement('input');
        temp.value = value;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        copyBtn.textContent = 'Copied';
        showToast('Email address copied to clipboard');
      }
      setTimeout(() => {
        copyBtn.textContent = 'Copy';
      }, 2200);
    });
  }

  // Pre-select app in contact form from app cards
  document.querySelectorAll('[data-select-app]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const appName = btn.getAttribute('data-select-app');
      if (appTopicSelect && appName) {
        appTopicSelect.value = appName;
      }
    });
  });

  // Contact form: ALWAYS sends silently via AJAX (never opens Gmail / mailto app)
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const botcheck = document.getElementById('botcheck');
      if (botcheck && botcheck.checked) return;

      const name = document.getElementById('sender-name').value.trim();
      const email = document.getElementById('sender-email').value.trim();
      const app = document.getElementById('app-topic').value;
      const message = document.getElementById('sender-message').value.trim();

      if (!name || !email || !message) {
        setFormStatus('Please fill in your name, email address, and message.', 'error');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setFormStatus('Please enter a valid email address.', 'error');
        return;
      }

      const originalText = submitBtn ? submitBtn.textContent : 'Send Message';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending…';
      }
      setFormStatus('Sending your message…', 'info');

      try {
        let response;
        if (WEB3FORMS_ACCESS_KEY) {
          response = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              access_key: WEB3FORMS_ACCESS_KEY,
              subject: `[StackOne Labs] ${app} Inquiry from ${name}`,
              from_name: 'StackOne Labs Website',
              name,
              email,
              regarding: app,
              message,
            }),
          });
        } else if (FORMSPREE_ENDPOINT) {
          response = await fetch(FORMSPREE_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              _subject: `[StackOne Labs] ${app} Inquiry from ${name}`,
              name,
              email,
              regarding: app,
              message,
            }),
          });
        } else {
          response = await fetch(FORMSUBMIT_AJAX_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              name,
              email,
              regarding: app,
              message,
              _subject: `[StackOne Labs] ${app} Inquiry from ${name}`,
              _template: 'table',
              _captcha: 'false',
              _honey: '',
            }),
          });
        }

        const data = await response.json().catch(() => ({}));
        const isOk = response.ok && (data.success === true || data.success === 'true' || (!('success' in data) && !data.error));

        if (isOk) {
          setFormStatus('Message sent! Thank you for contacting StackOne Labs.', 'success');
          showToast('Message sent successfully');
          contactForm.reset();
        } else {
          const msg = data.message || 'Could not send message right now. Please try again shortly.';
          if (/activat/i.test(msg)) {
            setFormStatus(`One-time setup pending: check ${SUPPORT_EMAIL} inbox and click "Activate Form" from FormSubmit, then resend.`, 'info');
          } else {
            setFormStatus(msg, 'error');
          }
        }
      } catch {
        setFormStatus('Network error while sending. Please check your internet connection and try again.', 'error');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      }
    });
  }

  // Active nav highlighting on scroll (homepage only)
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  if (navLinks.length > 0 && 'IntersectionObserver' in window) {
    const sections = navLinks
      .map((a) => document.querySelector(a.getAttribute('href')))
      .filter(Boolean);

    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === id));
          }
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  // PackCheck V2.1 gallery tab switcher
  const galleryTabs = document.querySelectorAll('.gallery-tab');
  const galleryPanels = document.querySelectorAll('.gallery-panel');
  galleryTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('data-gallery-target');
      galleryTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      galleryPanels.forEach((p) => {
        p.classList.toggle('active', p.id === targetId);
      });
    });
  });

  // Image Lightbox Zoom
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');
  if (lightbox && lightboxImg && lightboxClose) {
    const closeLightbox = () => {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
    };

    document.querySelectorAll('.zoomable-img').forEach((img) => {
      img.addEventListener('click', () => {
        lightboxImg.src = img.currentSrc || img.src;
        lightboxImg.alt = img.alt;
        lightbox.classList.add('open');
        document.body.style.overflow = 'hidden';
      });
    });

    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('open')) {
        closeLightbox();
      }
    });
  }

  // Subtle scroll reveal animation
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length > 0 && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }
});

