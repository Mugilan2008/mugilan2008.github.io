/**
 * Mugilan Saravana Perumal — Engineering Portfolio
 * Interactive Controller, Multi-Language Engine & Animation System
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  /* ==========================================================================
     1. GLOBAL CACHED SELECTORS
     ========================================================================== */
  const siteHeader = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  const mobileNavBackdrop = document.getElementById('mobileNavBackdrop');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  const desktopNavLinks = document.querySelectorAll('.desktop-nav .nav-link');
  const backToTopBtn = document.getElementById('backToTopBtn');
  const sections = document.querySelectorAll('section[id]');

  // Language Selectors
  const langSelector = document.getElementById('langSelector');
  const langBtn = document.getElementById('langBtn');
  const langMenu = document.getElementById('langMenu');
  const currentLangLabel = document.getElementById('currentLangLabel');

  // Filter Selectors
  const filterTabs = document.querySelectorAll('.filter-tab');
  const projectItems = document.querySelectorAll('.project-item');

  // Lightbox Selectors
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
  const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
  const lightboxNextBtn = document.getElementById('lightboxNextBtn');
  const lightboxZoomBtn = document.getElementById('lightboxZoomBtn');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxFallbackDisplay = document.getElementById('lightboxFallbackDisplay');
  const lightboxMediaContainer = document.getElementById('lightboxMediaContainer');
  let isBgmPlaying = false;
  // Global HTML Sanitizer Helper
  const escapeHtmlGlobal = (str) => {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  };


  /* ==========================================================================
     2. LAZY MULTI-LANGUAGE TRANSLATION & ON-DEMAND FONT ENGINE (10 LANGUAGES)
     ========================================================================== */
  const SUPPORTED_LANGS = ['en', 'ta', 'te', 'hi', 'fr', 'de', 'ru', 'ja', 'zh', 'ko'];
  const DEFAULT_EN_UI = {
    theme_dark: 'Dark Mode',
    theme_light: 'Light Mode',
    toast_theme_dark: 'Switched to Dark Mode 🌙',
    toast_theme_light: 'Switched to Light Mode ☀️',
    copy_hint: 'Copy',
    copied_hint: 'Copied!',
    toast_copied_title: 'Copied to Clipboard! ✨',
    bgm_label: 'BGM: Ambient Vibe',
    bgm_pause: 'BGM: Playing',
    ai_welcome_msg: "Hi! I am Mugilan's AI Assistant ⚡. How can I help you? Ask me anything about Mugilan's engineering projects, simulation models, skills, education, or contact info!"
  };
  const FONT_FAMILIES_BY_LANG = {
    ta: 'Noto+Sans+Tamil:wght@400;600;700',
    hi: 'Noto+Sans+Devanagari:wght@400;600;700',
    te: 'Noto+Sans+Telugu:wght@400;600;700',
    ja: 'Noto+Sans+JP:wght@400;500;700',
    zh: 'Noto+Sans+SC:wght@400;500;700',
    ko: 'Noto+Sans+KR:wght@400;500;700'
  };
  const loadedScriptCache = new Map();
  const loadedFontLangs = new Set();
  const originalEnDom = { html: new Map(), placeholder: new Map(), title: new Map(), pageTitle: document.title, captured: false };
  let currentLanguage = 'en';
  window.currentPortfolioLanguage = 'en';

  const captureOriginalEnDom = () => {
    if (originalEnDom.captured) return;
    document.querySelectorAll('[data-i18n]').forEach(el => originalEnDom.html.set(el, el.innerHTML));
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => originalEnDom.placeholder.set(el, el.placeholder));
    document.querySelectorAll('[data-i18n-title]').forEach(el => originalEnDom.title.set(el, el.title));
    originalEnDom.captured = true;
  };

  const ensureLangFontLoaded = (lang) => {
    const family = FONT_FAMILIES_BY_LANG[lang];
    if (!family || loadedFontLangs.has(lang)) return;
    loadedFontLangs.add(lang);
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${family}&display=swap`;
    document.head.appendChild(link);
  };

  const loadScriptOnce = (src) => {
    if (loadedScriptCache.has(src)) return loadedScriptCache.get(src);
    const promise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(s);
    });
    loadedScriptCache.set(src, promise);
    return promise;
  };

  const getTranslationDict = (lang) => {
    const all = window.portfolioTranslations || window.translations || (typeof translations !== 'undefined' ? translations : null);
    if (all && all[lang]) return all[lang];
    if (lang === 'en') return DEFAULT_EN_UI;
    return (all && all['en']) || DEFAULT_EN_UI;
  };

  const ensureLangLoaded = async (lang) => {
    if (lang === 'en') return;
    ensureLangFontLoaded(lang);
    const all = window.portfolioTranslations || window.translations;
    if (all && all[lang]) return;
    try {
      await loadScriptOnce(`i18n/${lang}.js?v=20261223`);
    } catch (err) {
      await loadScriptOnce('translations.js?v=20261204_fast').catch(() => { });
    }
  };

  const applyLanguageUI = (lang, skipDomOverwrite = false) => {
    currentLanguage = lang;
    window.currentPortfolioLanguage = lang;
    document.documentElement.lang = lang;

    if (currentLangLabel) {
      currentLangLabel.textContent = lang.toUpperCase();
    }

    document.querySelectorAll('.lang-option').forEach(opt => {
      const active = opt.getAttribute('data-lang') === lang;
      opt.classList.toggle('active', active);
      opt.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    document.querySelectorAll('.mobile-lang-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-lang') === lang);
    });

    if (!skipDomOverwrite) {
      if (lang === 'en' && originalEnDom.captured) {
        originalEnDom.html.forEach((val, el) => { el.innerHTML = val; });
        originalEnDom.placeholder.forEach((val, el) => { el.placeholder = val; });
        originalEnDom.title.forEach((val, el) => { el.title = val; });
        document.title = originalEnDom.pageTitle;
      } else if (lang !== 'en') {
        captureOriginalEnDom();
        const dict = getTranslationDict(lang);
        const defaultDict = getTranslationDict('en');

        document.querySelectorAll('[data-i18n]').forEach(el => {
          const key = el.getAttribute('data-i18n');
          if (dict && dict[key] !== undefined) {
            el.innerHTML = dict[key];
          } else if (defaultDict && defaultDict[key] !== undefined) {
            el.innerHTML = defaultDict[key];
          }
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
          const key = el.getAttribute('data-i18n-placeholder');
          if (dict && dict[key] !== undefined) {
            el.placeholder = dict[key];
          } else if (defaultDict && defaultDict[key] !== undefined) {
            el.placeholder = defaultDict[key];
          }
        });

        document.querySelectorAll('[data-i18n-title]').forEach(el => {
          const key = el.getAttribute('data-i18n-title');
          if (dict && dict[key] !== undefined) {
            el.title = dict[key];
          } else if (defaultDict && defaultDict[key] !== undefined) {
            el.title = defaultDict[key];
          }
        });

        if (dict && dict.page_title) {
          document.title = dict.page_title;
        }
      }
    }

    window.dispatchEvent(new CustomEvent('languageChange', { detail: { lang } }));
  };

  const setLanguage = async (lang, isInitial = false) => {
    if (!SUPPORTED_LANGS.includes(lang)) {
      lang = 'en';
    }

    if (!isInitial) {
      try {
        localStorage.setItem('mugilan_portfolio_lang', lang);
      } catch (err) {
        console.warn('localStorage write failed:', err);
      }
    }

    if (lang === 'en') {
      applyLanguageUI('en', isInitial);
      return;
    }

    await ensureLangLoaded(lang);
    applyLanguageUI(lang, false);
  };

  // Language Dropdown Event Handlers (using delegation for click safety)
  if (langBtn && langMenu) {
    langBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = langMenu.classList.contains('open');
      if (isOpen) {
        langMenu.classList.remove('open');
        langBtn.setAttribute('aria-expanded', 'false');
      } else {
        langMenu.classList.add('open');
        langBtn.setAttribute('aria-expanded', 'true');
      }
    });
  }

  // Global click handler for language options & closing menu
  document.addEventListener('click', (e) => {
    // 1. Check if a desktop language option was clicked
    const langOpt = e.target.closest('.lang-option');
    if (langOpt) {
      e.preventDefault();
      e.stopPropagation();
      const selectedLang = langOpt.getAttribute('data-lang');
      if (selectedLang) {
        setLanguage(selectedLang);
      }
      if (langMenu) langMenu.classList.remove('open');
      if (langBtn) langBtn.setAttribute('aria-expanded', 'false');
      return;
    }

    // 2. Check if a mobile drawer language button was clicked
    const mobLangBtn = e.target.closest('.mobile-lang-btn');
    if (mobLangBtn) {
      e.preventDefault();
      const selectedLang = mobLangBtn.getAttribute('data-lang');
      if (selectedLang) {
        setLanguage(selectedLang);
      }
      return;
    }

    // 3. Close desktop language dropdown if clicked outside
    if (langSelector && !langSelector.contains(e.target)) {
      if (langMenu) langMenu.classList.remove('open');
      if (langBtn) langBtn.setAttribute('aria-expanded', 'false');
    }
  });

  // Initialize saved or browser language
  let initialLang = 'en';
  try {
    const saved = localStorage.getItem('mugilan_portfolio_lang');
    if (saved && SUPPORTED_LANGS.includes(saved)) {
      initialLang = saved;
    } else {
      const browserLang = (navigator.language || navigator.userLanguage || '').slice(0, 2).toLowerCase();
      if (SUPPORTED_LANGS.includes(browserLang)) {
        initialLang = browserLang;
      }
    }
  } catch (e) {
    initialLang = 'en';
  }

  setLanguage(initialLang, true);

  /* ==========================================================================
     3. NAVBAR SCROLL EFFECT, PROGRESS BAR & ACTIVE LINK HIGHLIGHTING
     ========================================================================== */
  const scrollProgressBar = document.getElementById('scrollProgressBar');
  let cachedScrollable = Math.max(1, document.documentElement.scrollHeight - document.documentElement.clientHeight);
  const refreshScrollMetrics = () => {
    cachedScrollable = Math.max(1, document.documentElement.scrollHeight - document.documentElement.clientHeight);
  };
  window.addEventListener('resize', refreshScrollMetrics, { passive: true });
  window.addEventListener('load', refreshScrollMetrics, { once: true });

  let scrollRafPending = false;
  const syncScrollUI = () => {
    scrollRafPending = false;
    const y = window.scrollY;
    if (siteHeader) {
      siteHeader.classList.toggle('scrolled', y > 30);
    }
    if (scrollProgressBar) {
      const ratio = Math.min(1, Math.max(0, y / cachedScrollable));
      scrollProgressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
  };

  window.addEventListener('scroll', () => {
    if (!scrollRafPending) {
      scrollRafPending = true;
      requestAnimationFrame(syncScrollUI);
    }
  }, { passive: true });
  syncScrollUI();

  // Active page highlighting for multi-page navigation (+ aria-current & section fallback)
  const currentPageFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const markActivePageLinks = () => {
    const allNavLinks = document.querySelectorAll('.desktop-nav .nav-link, .mobile-nav-link, .nav-cta-btn, .footer-nav-links a, .dock-item, .journey-pill');
    allNavLinks.forEach(link => {
      const rawHref = (link.getAttribute('href') || '').toLowerCase();
      const href = rawHref.split('#')[0];
      const hasHash = rawHref.includes('#');
      if (!href) return;
      if (href === currentPageFile || (currentPageFile === '' && href === 'index.html')) {
        if (!hasHash || (window.location.hash && rawHref.endsWith(window.location.hash.toLowerCase()))) {
          link.classList.add('active');
          link.setAttribute('aria-current', 'page');
        }
      }
    });
  };
  markActivePageLinks();

  // Instant Multi-Page Prefetching on Hover/Touch (makes page switches feel instantaneous)
  const prefetchedPages = new Set([currentPageFile || 'index.html']);
  const canPrefetch = !(navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || '')));
  const prefetchPage = (href) => {
    if (!canPrefetch || !href) return;
    const clean = href.split('#')[0].split('?')[0].trim();
    if (!clean || !/^[a-z0-9_-]+\.html$/i.test(clean) || prefetchedPages.has(clean.toLowerCase())) return;
    prefetchedPages.add(clean.toLowerCase());
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.as = 'document';
    link.href = clean;
    document.head.appendChild(link);
  };
  if (canPrefetch) {
    document.addEventListener('pointerenter', (e) => {
      const a = e.target && e.target.closest ? e.target.closest('a[href$=".html"], a[href*=".html#"], a[href*=".html?"]') : null;
      if (a) prefetchPage(a.getAttribute('href'));
    }, { capture: true, passive: true });
    document.addEventListener('touchstart', (e) => {
      const a = e.target && e.target.closest ? e.target.closest('a[href$=".html"], a[href*=".html#"], a[href*=".html?"]') : null;
      if (a) prefetchPage(a.getAttribute('href'));
    }, { capture: true, passive: true });
  }

  // Active section tracking via IntersectionObserver (only when same-page hash nav links exist)
  const hasSamePageHashNav = Array.from(desktopNavLinks).some(l => (l.getAttribute('href') || '').startsWith('#'));
  if (hasSamePageHashNav && sections.length > 0) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          updateActiveNavLinks(entry.target.getAttribute('id'));
        }
      });
    }, { root: null, rootMargin: '-20% 0px -60% 0px', threshold: 0 });
    sections.forEach(section => navObserver.observe(section));
  }

  function updateActiveNavLinks(activeId) {
    desktopNavLinks.forEach(link => {
      if (link.getAttribute('href') === `#${activeId}`) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    mobileNavLinks.forEach(link => {
      if (link.getAttribute('href') === `#${activeId}`) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  /* ==========================================================================
     4. MOBILE NAVIGATION DRAWER
     ========================================================================== */
  const toggleMobileNav = (open) => {
    const shouldOpen = open !== undefined ? open : !mobileNav.classList.contains('open');
    if (shouldOpen) {
      mobileNav.classList.add('open');
      mobileNavBackdrop.classList.add('open');
      menuToggle.classList.add('open');
      menuToggle.setAttribute('aria-expanded', 'true');
      mobileNav.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    } else {
      mobileNav.classList.remove('open');
      mobileNavBackdrop.classList.remove('open');
      menuToggle.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileNav.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  };

  if (menuToggle) {
    menuToggle.addEventListener('click', () => toggleMobileNav());
  }

  if (mobileNavBackdrop) {
    mobileNavBackdrop.addEventListener('click', () => toggleMobileNav(false));
  }

  mobileNavLinks.forEach(link => {
    link.addEventListener('click', () => toggleMobileNav(false));
  });

  const mobileContactBtn = document.querySelector('.mobile-contact-btn');
  if (mobileContactBtn) {
    mobileContactBtn.addEventListener('click', () => toggleMobileNav(false));
  }

  /* ==========================================================================
     5. PROJECT FILTERING ENGINE
     ========================================================================== */
  if (filterTabs.length > 0 && projectItems.length > 0) {
    filterTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const filterValue = tab.getAttribute('data-filter');

        // Update active tab styles & ARIA attributes
        filterTabs.forEach(t => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');

        // Filter project items
        projectItems.forEach(item => {
          const itemCategory = item.getAttribute('data-category') || '';
          if (filterValue === 'all' || itemCategory.split(' ').includes(filterValue)) {
            item.classList.remove('hidden-by-filter');
            // Trigger animation
            item.style.opacity = '0';
            item.style.transform = 'translateY(16px)';
            setTimeout(() => {
              item.style.opacity = '1';
              item.style.transform = 'translateY(0)';
            }, 50);
          } else {
            item.classList.add('hidden-by-filter');
          }
        });
        requestAnimationFrame(refreshScrollMetrics);
      });
    });

    // Auto-apply ?filter= query parameter when arriving from another page or AI Assistant
    try {
      const params = new URLSearchParams(window.location.search);
      const initialFilter = (params.get('filter') || '').toLowerCase();
      if (initialFilter && ['all', 'hardware', 'simulation', 'software'].includes(initialFilter)) {
        const matchTab = document.querySelector(`.filter-tab[data-filter="${initialFilter}"]`);
        if (matchTab) matchTab.click();
      }
    } catch (err) { }
  }

  // Project Media Tab Switchers
  document.querySelectorAll('.media-tab').forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const wrap = tab.closest('.project-media-wrap');
      if (!wrap) return;

      const targetSrc = tab.getAttribute('data-target-src');
      const targetCaption = tab.getAttribute('data-target-caption');
      const targetAlt = tab.getAttribute('data-target-alt') || '';

      // Update tabs state
      wrap.querySelectorAll('.media-tab').forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      // Update image frame
      const frame = wrap.querySelector('.project-main-image-frame');
      if (frame) {
        frame.setAttribute('data-lightbox', targetSrc);
        if (targetCaption) frame.setAttribute('data-caption', targetCaption);

        const img = frame.querySelector('img');
        const source = frame.querySelector('source');
        if (source) {
          source.srcset = targetSrc;
        }
        if (img) {
          img.style.opacity = '0.6';
          img.src = targetSrc.endsWith('.webp') ? targetSrc.replace('.webp', '.jpg') : targetSrc;
          img.alt = targetAlt;
          setTimeout(() => {
            img.style.opacity = '1';
          }, 120);
        }
        collectLightboxItems();
      }
    });
  });

  /* ==========================================================================
     6. UNIVERSAL LIGHTBOX MODAL & GALLERY CAROUSEL
     ========================================================================== */
  let lightboxItems = [];
  let currentLightboxIndex = 0;
  let isZoomed = false;

  // Gather all lightbox trigger elements
  const collectLightboxItems = () => {
    const triggers = document.querySelectorAll('[data-lightbox]');
    lightboxItems = Array.from(triggers).map(trigger => ({
      src: trigger.getAttribute('data-lightbox'),
      caption: trigger.getAttribute('data-caption') || '',
      fallbackType: trigger.querySelector('img')?.getAttribute('data-fallback') || 'circuit',
      alt: trigger.querySelector('img')?.getAttribute('alt') || ''
    }));
  };

  collectLightboxItems();

  const openLightbox = (index) => {
    if (index < 0 || index >= lightboxItems.length) return;
    currentLightboxIndex = index;
    const item = lightboxItems[currentLightboxIndex];

    isZoomed = false;
    if (lightboxImg) lightboxImg.classList.remove('zoomed');

    // Update Counter
    if (lightboxCounter) {
      lightboxCounter.textContent = `${currentLightboxIndex + 1} of ${lightboxItems.length}`;
    }

    // Update Caption
    if (lightboxCaption) {
      lightboxCaption.textContent = item.caption;
    }

    // Load Image
    if (lightboxImg) {
      lightboxImg.style.display = 'block';
      if (lightboxFallbackDisplay) lightboxFallbackDisplay.classList.remove('active');

      lightboxImg.src = item.src;
      lightboxImg.alt = item.alt;

      lightboxImg.onerror = () => {
        lightboxImg.style.display = 'none';
        if (lightboxFallbackDisplay) {
          lightboxFallbackDisplay.classList.add('active');
          lightboxFallbackDisplay.innerHTML = `
            <div style="padding: 40px 20px; color: #a1a1a6; text-align: center;">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#2997ff" stroke-width="1.5" style="margin: 0 auto 16px;">
                <rect x="3" y="3" width="18" height="18" rx="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
              <h4 style="color: #fff; margin-bottom: 8px;">${item.caption || 'Technical Asset'}</h4>
              <p style="font-size: 0.875rem;">Interactive visual asset representation</p>
            </div>
          `;
        }
      };
    }

    lightboxModal.classList.add('open');
    lightboxModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    lightboxModal.classList.remove('open');
    lightboxModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lightboxImg) {
      lightboxImg.src = '';
      lightboxImg.classList.remove('zoomed');
    }
  };

  const showNextLightbox = () => {
    const nextIndex = (currentLightboxIndex + 1) % lightboxItems.length;
    openLightbox(nextIndex);
  };

  const showPrevLightbox = () => {
    const prevIndex = (currentLightboxIndex - 1 + lightboxItems.length) % lightboxItems.length;
    openLightbox(prevIndex);
  };

  // Bind Lightbox Triggers with Dynamic Event Delegation
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-lightbox]');
    if (trigger) {
      e.preventDefault();
      collectLightboxItems();
      const currentSrc = trigger.getAttribute('data-lightbox');
      const foundIdx = lightboxItems.findIndex(it => it.src === currentSrc);
      openLightbox(foundIdx >= 0 ? foundIdx : 0);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const trigger = e.target.closest('[data-lightbox]');
      if (trigger) {
        e.preventDefault();
        collectLightboxItems();
        const currentSrc = trigger.getAttribute('data-lightbox');
        const foundIdx = lightboxItems.findIndex(it => it.src === currentSrc);
        openLightbox(foundIdx >= 0 ? foundIdx : 0);
      }
    }
  });

  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
  if (lightboxNextBtn) lightboxNextBtn.addEventListener('click', showNextLightbox);
  if (lightboxPrevBtn) lightboxPrevBtn.addEventListener('click', showPrevLightbox);

  // Zoom Toggle
  if (lightboxZoomBtn && lightboxImg) {
    lightboxZoomBtn.addEventListener('click', () => {
      isZoomed = !isZoomed;
      lightboxImg.classList.toggle('zoomed', isZoomed);
    });
  }

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!lightboxModal.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') showNextLightbox();
    if (e.key === 'ArrowLeft') showPrevLightbox();
  });

  // Touch Swipe for Mobile Lightbox
  let touchStartX = 0;
  let touchEndX = 0;

  if (lightboxMediaContainer) {
    lightboxMediaContainer.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightboxMediaContainer.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });
  }

  const handleSwipe = () => {
    const swipeDistance = touchEndX - touchStartX;
    if (Math.abs(swipeDistance) > 50) {
      if (swipeDistance < 0) {
        showNextLightbox();
      } else {
        showPrevLightbox();
      }
    }
  };

  /* ==========================================================================
     7. IMAGE LOADING & GRACEFUL FALLBACKS
     ========================================================================== */
  const allImages = document.querySelectorAll('img[data-fallback]');
  allImages.forEach(img => {
    const parentContainer = img.closest('.profile-image-container, .cert-image-frame, .image-showcase-item, .gallery-item');

    if (img.complete && img.naturalHeight !== 0) {
      if (parentContainer) parentContainer.classList.add('image-loaded');
    } else {
      img.addEventListener('load', () => {
        if (parentContainer) parentContainer.classList.add('image-loaded');
      });
      img.addEventListener('error', () => {
        if (parentContainer) parentContainer.classList.remove('image-loaded');
      });
    }
  });

  /* ==========================================================================
     8. ATTRACTIVE EEE (ELECTRICAL & ELECTRONICS) LIVE BACKGROUND ENGINE
        - Dynamic Multi-layer PCB Circuit Traces & Microchips with Signal Pulses
        - 3-Phase AC Power Grid & High-Frequency Inverter/PWM Waveforms
        - Traveling Electron ($e^-$) Charge Nodes & Electromagnetic Field Spark Traces
        - Interactive Mouse Electromagnetic Induction Ripple & Audio Surge Coupling
        - Seamless Adaptive Color Palette for Dark / Light Modes
     ========================================================================== */
  const waveformCanvas = document.getElementById('waveformBgCanvas');
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (waveformCanvas) {
    const ctx = waveformCanvas.getContext('2d');
    let width = 0;
    let height = 0;
    let dpr = 1;
    let animationFrameId = null;
    let time = 1.0;
    let lastTime = performance.now();
    let lastDrawTime = 0;
    let mouseX = -9999;
    let mouseY = -9999;
    let targetMouseX = -9999;
    let targetMouseY = -9999;
    let mouseEnergy = 0;
    let isVisible = !document.hidden;
    let isLightTheme = document.documentElement.getAttribute('data-theme') === 'light';
    let scrollY = window.scrollY || 0;
    let targetScrollY = scrollY;
    let bgGradWave1Dark = null;
    let bgGradWave1Light = null;

    window.addEventListener('themeChange', (e) => {
      isLightTheme = (e.detail && e.detail.theme === 'light');
    });

    // Pre-bake radial glow sprites once so electron nodes render via fast drawImage
    const glowSpriteCache = new Map();
    const getGlowSprite = (rgbaColor) => {
      if (glowSpriteCache.has(rgbaColor)) return glowSpriteCache.get(rgbaColor);
      const size = 48;
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const octx = off.getContext('2d');
      const half = size / 2;
      const grad = octx.createRadialGradient(half, half, 0, half, half, half);
      grad.addColorStop(0, rgbaColor);
      grad.addColorStop(0.35, rgbaColor);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      octx.fillStyle = grad;
      octx.beginPath();
      octx.arc(half, half, half, 0, Math.PI * 2);
      octx.fill();
      glowSpriteCache.set(rgbaColor, off);
      return off;
    };

    const rebuildWaveGradients = () => {
      bgGradWave1Dark = ctx.createLinearGradient(0, height * 0.38, 0, height * 0.95);
      bgGradWave1Dark.addColorStop(0, 'rgba(41, 151, 255, 0.16)');
      bgGradWave1Dark.addColorStop(0.5, 'rgba(41, 151, 255, 0.04)');
      bgGradWave1Dark.addColorStop(1, 'rgba(7, 8, 10, 0)');

      bgGradWave1Light = ctx.createLinearGradient(0, height * 0.38, 0, height * 0.95);
      bgGradWave1Light.addColorStop(0, 'rgba(0, 102, 204, 0.09)');
      bgGradWave1Light.addColorStop(0.5, 'rgba(0, 102, 204, 0.02)');
      bgGradWave1Light.addColorStop(1, 'rgba(248, 250, 252, 0)');
    };

    // ------------------------------------------------------------------------
    // 1. PCB CIRCUIT BOARD TRACES & SIGNAL PULSES
    // ------------------------------------------------------------------------
    let pcbTracks = [];
    let pcbNodes = [];
    let pcbPulses = [];

    const initCircuitElements = () => {
      pcbTracks = [];
      pcbNodes = [];
      pcbPulses = [];

      const w = width || 1440;
      const h = height || 900;

      // Define standard 45-degree angled electrical bus lines
      const trackDefs = [
        [{ x: 0, y: h * 0.16 }, { x: w * 0.28, y: h * 0.16 }, { x: w * 0.36, y: h * 0.24 }, { x: w * 0.65, y: h * 0.24 }, { x: w * 0.72, y: h * 0.17 }, { x: w, y: h * 0.17 }],
        [{ x: 0, y: h * 0.38 }, { x: w * 0.20, y: h * 0.38 }, { x: w * 0.27, y: h * 0.45 }, { x: w * 0.48, y: h * 0.45 }, { x: w * 0.55, y: h * 0.38 }, { x: w * 0.88, y: h * 0.38 }, { x: w, y: h * 0.50 }],
        [{ x: 0, y: h * 0.62 }, { x: w * 0.18, y: h * 0.62 }, { x: w * 0.25, y: h * 0.69 }, { x: w * 0.52, y: h * 0.69 }, { x: w * 0.60, y: h * 0.61 }, { x: w * 0.82, y: h * 0.61 }, { x: w * 0.89, y: h * 0.68 }, { x: w, y: h * 0.68 }],
        [{ x: 0, y: h * 0.86 }, { x: w * 0.32, y: h * 0.86 }, { x: w * 0.40, y: h * 0.79 }, { x: w * 0.70, y: h * 0.79 }, { x: w * 0.78, y: h * 0.87 }, { x: w, y: h * 0.87 }]
      ];

      trackDefs.forEach((pts, idx) => {
        let totalLen = 0;
        const segs = [];
        for (let i = 0; i < pts.length - 1; i++) {
          const p1 = pts[i];
          const p2 = pts[i + 1];
          const len = Math.hypot(p2.x - p1.x, p2.y - p1.y);
          segs.push({ p1, p2, len, startDist: totalLen });
          totalLen += len;
          if (i > 0 && i < pts.length - 1) {
            pcbNodes.push({ x: p1.x, y: p1.y, r: 3.5 });
          }
        }
        pcbTracks.push({ pts, segs, totalLen });
        pcbPulses.push(
          { trackIdx: idx, progress: Math.random(), speed: 0.0018 + Math.random() * 0.0012, len: 45, color: '#64d2ff' },
          { trackIdx: idx, progress: Math.random(), speed: 0.0015 + Math.random() * 0.0010, len: 60, color: '#30d158' }
        );
      });
    };

    // Viewport & Retina DPR Resizing (capped for smooth performance)
    const resizeCanvas = () => {
      const vw = window.innerWidth || document.documentElement.clientWidth || 1280;
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      dpr = vw < 768 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      width = vw;
      height = vh;
      waveformCanvas.width = Math.round(width * dpr);
      waveformCanvas.height = Math.round(height * dpr);
      waveformCanvas.style.width = width + 'px';
      waveformCanvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildWaveGradients();
      initCircuitElements();
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });
    window.addEventListener('orientationchange', resizeCanvas, { passive: true });

    // Pointer Interactivity (Electromagnetic Field Perturbation)
    const updatePointer = (clientX, clientY) => {
      targetMouseX = clientX;
      targetMouseY = clientY;
      mouseEnergy = Math.min(mouseEnergy + 0.5, 1.5);
    };

    window.addEventListener('mousemove', (e) => updatePointer(e.clientX, e.clientY), { passive: true });
    window.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    window.addEventListener('scroll', () => { targetScrollY = window.scrollY || 0; }, { passive: true });

    // ------------------------------------------------------------------------
    // 2. ELECTRON CHARGE PACKETS ($e^-$)
    // ------------------------------------------------------------------------
    const electronNodes = [
      { progress: 0.08, speed: 0.0024, layer: 1, radius: 4.8, glow: 'rgba(41, 151, 255, 1.0)' },
      { progress: 0.42, speed: 0.0028, layer: 1, radius: 4.2, glow: 'rgba(100, 210, 255, 1.0)' },
      { progress: 0.76, speed: 0.0022, layer: 1, radius: 4.5, glow: 'rgba(41, 151, 255, 1.0)' },
      { progress: 0.22, speed: 0.0026, layer: 2, radius: 4.0, glow: 'rgba(191, 90, 242, 1.0)' },
      { progress: 0.68, speed: 0.0021, layer: 2, radius: 3.8, glow: 'rgba(218, 143, 255, 1.0)' },
      { progress: 0.18, speed: 0.0032, layer: 4, radius: 4.0, glow: 'rgba(48, 209, 88, 1.0)' },
      { progress: 0.85, speed: 0.0027, layer: 4, radius: 3.8, glow: 'rgba(48, 209, 88, 1.0)' },
      { progress: 0.52, speed: 0.0019, layer: 3, radius: 4.5, glow: 'rgba(255, 159, 10, 1.0)' }
    ];

    // ------------------------------------------------------------------------
    // 3. AMBIENT DIELECTRIC FIELD PARTICLES
    // ------------------------------------------------------------------------
    const particles = [];
    for (let i = 0; i < 32; i++) {
      particles.push({
        x: Math.random() * 1440,
        y: Math.random() * 900,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: Math.random() * 2.2 + 1.2,
        alpha: Math.random() * 0.6 + 0.3,
        color: i % 4 === 0 ? '41, 151, 255' : (i % 4 === 1 ? '48, 209, 88' : (i % 4 === 2 ? '191, 90, 242' : '100, 210, 255'))
      });
    }

    const getTrackPoint = (track, normProgress) => {
      const targetDist = ((normProgress % 1.0) + 1.0) % 1.0 * track.totalLen;
      for (let i = 0; i < track.segs.length; i++) {
        const seg = track.segs[i];
        if (targetDist >= seg.startDist && targetDist <= seg.startDist + seg.len) {
          const segT = (targetDist - seg.startDist) / (seg.len || 1);
          return {
            x: seg.p1.x + (seg.p2.x - seg.p1.x) * segT,
            y: seg.p1.y + (seg.p2.y - seg.p1.y) * segT
          };
        }
      }
      return track.pts[0];
    };

    const drawWaveStroke = (strokeColor, glowColor, widthPx, glowWidthPx) => {
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = glowWidthPx;
      ctx.stroke();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = widthPx;
      ctx.stroke();
    };

    // ------------------------------------------------------------------------
    // 4. MAIN EEE RENDER LOOP (zero shadowBlur, cached sprites & gradients)
    // ------------------------------------------------------------------------
    const renderBackground = (currentTime = performance.now()) => {
      if (!isVisible) {
        animationFrameId = null;
        return;
      }

      // Throttle mobile to ~30fps to save battery & GPU while desktop runs at full refresh
      if (width < 768 && currentTime - lastDrawTime < 31) {
        animationFrameId = requestAnimationFrame(renderBackground);
        return;
      }
      lastDrawTime = currentTime;

      const delta = Math.min((currentTime - lastTime) / 1000, 0.1);
      lastTime = currentTime;
      time += delta * 1.5;

      mouseX += (targetMouseX - mouseX) * 0.10;
      mouseY += (targetMouseY - mouseY) * 0.10;
      mouseEnergy *= 0.97;
      scrollY += (targetScrollY - scrollY) * 0.06;

      const isLight = isLightTheme;

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, waveformCanvas.width, waveformCanvas.height);
      ctx.restore();

      const isMusicActive = isBgmPlaying;
      const surgeMultiplier = isMusicActive ? (1.0 + Math.sin(time * 7) * 0.28 + Math.cos(time * 14) * 0.14) : 1.0;

      const getEMOffset = (x, yRef) => {
        if (mouseEnergy < 0.01) return 0;
        const dx = x - mouseX;
        const dy = yRef - mouseY;
        const distSq = dx * dx + dy * dy;
        if (distSq < 115600) { // 340^2
          const dist = Math.sqrt(distSq);
          const factor = Math.exp(-distSq / 18050); // 2 * 95^2
          return Math.sin(dist * 0.07 - time * 6) * 60 * factor * mouseEnergy;
        }
        return 0;
      };

      // A. DRAW PCB CONDUCTIVE TRACES & SOLDER VIAS
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = isLight ? 'rgba(0, 102, 204, 0.18)' : 'rgba(41, 151, 255, 0.14)';
      ctx.beginPath();
      for (let t = 0; t < pcbTracks.length; t++) {
        const pts = pcbTracks[t].pts;
        for (let i = 0; i < pts.length; i++) {
          if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
          else ctx.lineTo(pts[i].x, pts[i].y);
        }
      }
      ctx.stroke();

      for (let n = 0; n < pcbNodes.length; n++) {
        const node = pcbNodes[n];
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
        ctx.fillStyle = isLight ? '#ffffff' : '#07080a';
        ctx.fill();
        ctx.strokeStyle = isLight ? 'rgba(0, 102, 204, 0.40)' : 'rgba(41, 151, 255, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = isLight ? 'rgba(0, 102, 204, 0.70)' : 'rgba(100, 210, 255, 0.6)';
        ctx.fill();
      }

      // B. DRAW SIGNAL DATA PULSES TRAVELING ON PCB TRACES (fast 2-pass glow)
      ctx.lineCap = 'round';
      for (let i = 0; i < pcbPulses.length; i++) {
        const pulse = pcbPulses[i];
        const track = pcbTracks[pulse.trackIdx];
        if (!track) continue;
        pulse.progress = (pulse.progress + pulse.speed * surgeMultiplier) % 1.0;

        const head = getTrackPoint(track, pulse.progress);
        const tail = getTrackPoint(track, pulse.progress - (pulse.len / track.totalLen));
        const pulseColor = isLight ? (pulse.color === '#30d158' ? '#16a34a' : '#0066cc') : pulse.color;

        ctx.beginPath();
        ctx.moveTo(tail.x, tail.y);
        ctx.lineTo(head.x, head.y);
        ctx.strokeStyle = isLight ? 'rgba(0, 102, 204, 0.18)' : 'rgba(100, 210, 255, 0.22)';
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.strokeStyle = pulseColor;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      // C. OSCILLOSCOPE VOLTAGE REFERENCE GRID & LEVEL RETICLES
      const centerTop = height * 0.25 + Math.sin(time * 0.35) * 12;
      const center1 = height * 0.50 + Math.sin(time * 0.4) * 18 - (scrollY % 600) * 0.05;
      const center2 = height * 0.56 - Math.cos(time * 0.3) * 15 - (scrollY % 600) * 0.04;
      const centerBottom = height * 0.80 + Math.sin(time * 0.25) * 20;

      ctx.save();
      ctx.strokeStyle = isLight ? 'rgba(0, 102, 204, 0.08)' : 'rgba(41, 151, 255, 0.05)';
      ctx.lineWidth = 1.0;
      ctx.setLineDash([4, 14]);
      ctx.beginPath();
      ctx.moveTo(0, centerTop); ctx.lineTo(width, centerTop);
      ctx.moveTo(0, center1); ctx.lineTo(width, center1);
      ctx.moveTo(0, centerBottom); ctx.lineTo(width, centerBottom);
      ctx.stroke();
      ctx.restore();

      // D. 3-PHASE AC POWER GRID & CONVERTER WAVEFORMS
      const f1 = 0.0095;
      const stepX = width < 768 ? 6 : 4;

      // 1. Fundamental AC Voltage Wave (Electric Blue - Phase A)
      const wave1Points = [];
      ctx.beginPath();
      for (let x = 0; x <= width; x += stepX) {
        const y = center1 +
          Math.sin(x * f1 + time * 1.4) * 68 * surgeMultiplier +
          Math.sin(x * 0.019 - time * 0.7) * 26 +
          getEMOffset(x, center1);
        wave1Points.push(x, y);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fillStyle = isLight ? bgGradWave1Light : bgGradWave1Dark;
      ctx.fill();

      ctx.beginPath();
      for (let i = 0; i < wave1Points.length; i += 2) {
        if (i === 0) ctx.moveTo(wave1Points[i], wave1Points[i + 1]);
        else ctx.lineTo(wave1Points[i], wave1Points[i + 1]);
      }
      drawWaveStroke(
        isLight ? 'rgba(0, 102, 204, 0.95)' : 'rgba(41, 151, 255, 0.92)',
        isLight ? 'rgba(0, 102, 204, 0.16)' : 'rgba(41, 151, 255, 0.24)',
        3.0, 9.0
      );

      // 2. 3-Phase Polyphase Wave (Violet - Phase B 120°)
      ctx.beginPath();
      for (let x = 0; x <= width; x += stepX) {
        const y = center1 +
          Math.sin(x * f1 + time * 1.4 + (2 * Math.PI / 3)) * 60 * surgeMultiplier +
          Math.cos(x * 0.015 + time * 0.8) * 22 +
          getEMOffset(x, center1);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      drawWaveStroke(
        isLight ? 'rgba(124, 58, 237, 0.90)' : 'rgba(191, 90, 242, 0.85)',
        isLight ? 'rgba(124, 58, 237, 0.14)' : 'rgba(191, 90, 242, 0.20)',
        2.4, 7.5
      );

      // 3. 3-Phase Polyphase Wave (Amber Gold - Phase C 240°)
      ctx.beginPath();
      for (let x = 0; x <= width; x += stepX + 1) {
        const y = center1 +
          Math.sin(x * f1 + time * 1.4 + (4 * Math.PI / 3)) * 54 * surgeMultiplier +
          Math.sin(x * 0.013 - time * 0.9) * 19 +
          getEMOffset(x, center1);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      drawWaveStroke(
        isLight ? 'rgba(217, 119, 6, 0.88)' : 'rgba(255, 159, 10, 0.80)',
        isLight ? 'rgba(217, 119, 6, 0.12)' : 'rgba(255, 159, 10, 0.18)',
        2.0, 6.5
      );

      // 4. Inverter Switching PWM Harmonics (Emerald)
      ctx.beginPath();
      for (let x = 0; x <= width; x += stepX) {
        const y = center2 +
          Math.sin(x * 0.008 + time * 1.2) * 40 * surgeMultiplier +
          Math.sin(x * 0.038 + time * 3.5) * 16 +
          Math.sin(x * 0.095 - time * 6.0) * 6 +
          getEMOffset(x, center2);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      drawWaveStroke(
        isLight ? 'rgba(21, 128, 61, 0.92)' : 'rgba(48, 209, 88, 0.88)',
        isLight ? 'rgba(21, 128, 61, 0.14)' : 'rgba(48, 209, 88, 0.20)',
        2.0, 6.5
      );

      // E. TRAVELING ELECTRON CHARGE NODES (cached sprite drawImage)
      for (let i = 0; i < electronNodes.length; i++) {
        const node = electronNodes[i];
        node.progress = (node.progress + node.speed * (isMusicActive ? 1.5 : 1.0)) % 1.0;
        const sampleX = node.progress * width;

        let targetY = center1;
        if (node.layer === 1) {
          targetY = center1 + Math.sin(sampleX * f1 + time * 1.4) * 68 * surgeMultiplier + Math.sin(sampleX * 0.019 - time * 0.7) * 26;
        } else if (node.layer === 2) {
          targetY = center1 + Math.sin(sampleX * f1 + time * 1.4 + (2 * Math.PI / 3)) * 60 * surgeMultiplier + Math.cos(sampleX * 0.015 + time * 0.8) * 22;
        } else if (node.layer === 3) {
          targetY = center1 + Math.sin(sampleX * f1 + time * 1.4 + (4 * Math.PI / 3)) * 54 * surgeMultiplier + Math.sin(sampleX * 0.013 - time * 0.9) * 19;
        } else {
          targetY = center2 + Math.sin(sampleX * 0.008 + time * 1.2) * 40 * surgeMultiplier + Math.sin(sampleX * 0.038 + time * 3.5) * 16;
        }
        targetY += getEMOffset(sampleX, targetY);

        const pulse = 1.0 + Math.sin(time * 6 + i) * 0.35;
        const currentRadius = node.radius * pulse;
        const glowSize = currentRadius * 10;
        const sprite = getGlowSprite(node.glow);
        ctx.drawImage(sprite, sampleX - glowSize * 0.5, targetY - glowSize * 0.5, glowSize, glowSize);

        ctx.fillStyle = isLight ? '#0f172a' : '#ffffff';
        ctx.beginPath();
        ctx.arc(sampleX, targetY, currentRadius * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }

      // F. DIELECTRIC FIELD PARTICLES & HIGH-VOLTAGE SPARK CONNECTIONS
      const activeParticleCount = width < 768 ? 16 : particles.length;
      for (let i = 0; i < activeParticleCount; i++) {
        const p = particles[i];
        p.x += p.vx * (isMusicActive ? 1.4 : 1.0);
        p.y += p.vy * (isMusicActive ? 1.4 : 1.0);

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = isLight ? `rgba(0, 102, 204, ${p.alpha * 0.7})` : `rgba(${p.color}, ${p.alpha})`;
        ctx.fill();

        for (let j = i + 1; j < activeParticleCount; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 16900) {
            const dist = Math.sqrt(distSq);
            ctx.beginPath();
            ctx.strokeStyle = isLight
              ? `rgba(0, 102, 204, ${0.20 * (1 - dist / 130)})`
              : `rgba(${p.color}, ${0.24 * (1 - dist / 130)})`;
            ctx.lineWidth = 1.1;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      if (!prefersReducedMotion) {
        animationFrameId = requestAnimationFrame(renderBackground);
      }
    };

    // Single visibilitychange handler to pause/resume canvas cleanly
    document.addEventListener('visibilitychange', () => {
      isVisible = !document.hidden;
      if (isVisible && !animationFrameId && !prefersReducedMotion) {
        lastTime = performance.now();
        animationFrameId = requestAnimationFrame(renderBackground);
      } else if (!isVisible && animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    });

    // Defer canvas startup until idle so first paint, LCP & UI interactions stay instant
    const startCanvas = () => {
      if (document.hidden || animationFrameId) return;
      lastTime = performance.now();
      if (prefersReducedMotion) {
        renderBackground(lastTime);
      } else {
        animationFrameId = requestAnimationFrame(renderBackground);
      }
    };
    if ('requestIdleCallback' in window) {
      requestIdleCallback(startCanvas, { timeout: 900 });
    } else {
      setTimeout(startCanvas, 300);
    }
  }

  /* ==========================================================================
     9. SCROLL REVEAL OBSERVER
     ========================================================================== */
  const revealElements = Array.from(document.querySelectorAll('.reveal-on-scroll'));
  const pendingReveals = new Set(revealElements);

  const markRevealed = (el) => {
    if (!pendingReveals.has(el)) return;
    el.classList.add('revealed');
    pendingReveals.delete(el);
    revealObserver.unobserve(el);
  };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting || entry.intersectionRatio > 0) {
        markRevealed(entry.target);
      }
    });
  }, {
    root: null,
    rootMargin: '80px 0px 80px 0px',
    threshold: 0.01
  });

  revealElements.forEach(el => revealObserver.observe(el));

  let revealRafScheduled = false;
  const checkVisibleReveals = () => {
    revealRafScheduled = false;
    if (pendingReveals.size === 0) {
      window.removeEventListener('scroll', onRevealScroll);
      return;
    }
    const vh = window.innerHeight || document.documentElement.clientHeight;
    pendingReveals.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh + 120 && rect.bottom > -120) {
        markRevealed(el);
      }
    });
    if (pendingReveals.size === 0) {
      window.removeEventListener('scroll', onRevealScroll);
    }
  };

  const onRevealScroll = () => {
    if (!revealRafScheduled) {
      revealRafScheduled = true;
      requestAnimationFrame(checkVisibleReveals);
    }
  };

  checkVisibleReveals();
  window.addEventListener('scroll', onRevealScroll, { passive: true });

  /* ==========================================================================
     10. BACK TO TOP BUTTON
     ========================================================================== */
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  /* ==========================================================================
     11. AMBIENT BACKGROUND MUSIC ENGINE
     ========================================================================== */
  const bgmAudio = document.getElementById('bgmAudio');
  const audioToggleBtn = document.getElementById('audioToggleBtn');
  const audioControllerWrap = document.getElementById('audioControllerWrap');
  const audioLabel = document.getElementById('audioLabel');

  // isBgmPlaying declared at top of scope
  let fadeInterval = null;

  const setAudioUIState = (playing) => {
    isBgmPlaying = playing;
    const targets = [audioToggleBtn, audioControllerWrap];
    targets.forEach(el => {
      if (!el) return;
      if (playing) {
        el.classList.add('playing');
        el.setAttribute('aria-pressed', 'true');
      } else {
        el.classList.remove('playing');
        el.setAttribute('aria-pressed', 'false');
      }
    });

    if (audioLabel) {
      const dict = getTranslationDict(currentLanguage);
      audioLabel.textContent = playing ? (dict.bgm_pause || 'BGM: Playing') : (dict.bgm_label || 'BGM: Ambient Vibe');
    }
  };

  const playBgm = () => {
    if (!bgmAudio) return;
    bgmAudio.volume = 0;
    const playPromise = bgmAudio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setAudioUIState(true);
          localStorage.setItem('portfolio_bgm_pref', 'play');
          // Smooth fade in volume to 0.35
          let vol = 0;
          clearInterval(fadeInterval);
          fadeInterval = setInterval(() => {
            if (vol < 0.35) {
              vol = Math.min(0.35, vol + 0.03);
              bgmAudio.volume = vol;
            } else {
              clearInterval(fadeInterval);
            }
          }, 50);
        })
        .catch(err => {
          console.log('Autoplay policy restriction (user interaction required):', err);
          setAudioUIState(false);
        });
    }
  };

  const pauseBgm = () => {
    if (!bgmAudio) return;
    // Smooth fade out volume
    let vol = bgmAudio.volume;
    clearInterval(fadeInterval);
    fadeInterval = setInterval(() => {
      if (vol > 0.03) {
        vol = Math.max(0, vol - 0.05);
        bgmAudio.volume = vol;
      } else {
        clearInterval(fadeInterval);
        bgmAudio.pause();
        setAudioUIState(false);
        localStorage.setItem('portfolio_bgm_pref', 'paused');
      }
    }, 40);
  };

  const toggleBgm = () => {
    if (isBgmPlaying) {
      pauseBgm();
    } else {
      playBgm();
    }
  };

  if (audioToggleBtn) audioToggleBtn.addEventListener('click', toggleBgm);

  // Auto-play on first user interaction if user had previously enabled or first interaction
  const onFirstInteraction = () => {
    const pref = localStorage.getItem('portfolio_bgm_pref');
    if (pref === 'play') {
      playBgm();
    }
    document.removeEventListener('click', onFirstInteraction);
    document.removeEventListener('keydown', onFirstInteraction);
    document.removeEventListener('touchstart', onFirstInteraction);
  };

  document.addEventListener('click', onFirstInteraction, { once: true });
  document.addEventListener('keydown', onFirstInteraction, { once: true });
  document.addEventListener('touchstart', onFirstInteraction, { once: true });

  // Pause audio when tab is hidden, resume when tab is active
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (isBgmPlaying && bgmAudio) {
        bgmAudio.pause();
      }
    } else {
      if (isBgmPlaying && bgmAudio) {
        bgmAudio.play().catch(() => { });
      }
    }
  });

  /* --------------------------------------------------------------------------
     AI ASSISTANT CONCIERGE & UNIVERSAL INTELLIGENCE ENGINE
     -------------------------------------------------------------------------- */
  const initAiAssistant = () => {
    const triggerBtn = document.getElementById('aiAssistantToggleBtn');
    const modal = document.getElementById('aiAssistantModal');
    const closeBtn = document.getElementById('aiCloseChatBtn');
    const clearBtn = document.getElementById('aiClearChatBtn');
    const messagesContainer = document.getElementById('aiMessagesContainer');
    const inputForm = document.getElementById('aiInputForm');
    const userInput = document.getElementById('aiUserInput');
    const sendBtn = document.getElementById('aiSendBtn');

    if (!triggerBtn || !modal || !messagesContainer) return;

    let isModalOpen = false;
    let isGenerating = false;

    // --- 1. Markdown Formatter Utility ---
    const formatMarkdown = (raw) => {
      if (!raw) return '';
      let html = raw;

      // Code blocks with language
      html = html.replace(/```([a-zA-Z0-9_\-#+]*)\n([\s\S]*?)```/g, (match, lang, code) => {
        return `<pre><code class="lang-${lang}">${escapeHtml(code.trim())}</code></pre>`;
      });

      // Inline code
      html = html.replace(/`([^`]+)`/g, (match, code) => `<code>${escapeHtml(code)}</code>`);

      // Bold **text**
      html = html.replace(/\*\*([^\*]+)\*\*/g, '<strong>$1</strong>');

      // Italic *text*
      html = html.replace(/\*([^\*]+)\*/g, '<em>$1</em>');

      // Markdown links [text](url)
      html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

      // Bullet lists
      const lines = html.split('\n');
      let inList = false;
      const parsedLines = [];

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (line.startsWith('- ') || line.startsWith('* ')) {
          if (!inList) {
            parsedLines.push('<ul>');
            inList = true;
          }
          parsedLines.push(`<li>${line.substring(2)}</li>`);
        } else {
          if (inList) {
            parsedLines.push('</ul>');
            inList = false;
          }
          if (line) {
            if (!line.startsWith('<pre') && !line.startsWith('</pre') && !line.startsWith('<div') && !line.startsWith('</div') && !line.startsWith('<p') && !line.startsWith('</p>')) {
              parsedLines.push(`<p>${line}</p>`);
            } else {
              parsedLines.push(line);
            }
          }
        }
      }
      if (inList) parsedLines.push('</ul>');

      return parsedLines.join('\n');
    };

    // --- 2. Math & Formula Evaluator ---
    const solveMathQuery = (query) => {
      const q = query.toLowerCase().trim();

      // Check for Ohm's Law or basic formulas explicitly
      if (q.includes('ohm') && (q.includes('law') || q.includes('formula'))) {
        return `
          <p><strong>Ohm's Law Fundamentals:</strong></p>
          <p>Ohm's Law states that the current flowing through a conductor between two points is directly proportional to the voltage across the two points and inversely proportional to the resistance.</p>
          <ul>
            <li><strong>Voltage:</strong> <code>V = I × R</code> (Volts)</li>
            <li><strong>Current:</strong> <code>I = V / R</code> (Amperes)</li>
            <li><strong>Resistance:</strong> <code>R = V / I</code> (Ohms Ω)</li>
            <li><strong>Electrical Power:</strong> <code>P = V × I = I² × R = V² / R</code> (Watts)</li>
          </ul>
        `;
      }

      // Check for Buck Converter formula
      if (q.includes('buck') && (q.includes('formula') || q.includes('equation') || q.includes('calc') || q.includes('duty'))) {
        return `
          <p><strong>DC-DC Buck Converter (Step-Down) Equations:</strong></p>
          <ul>
            <li><strong>Output Voltage:</strong> <code>V_out = D × V_in</code> (where D is Duty Cycle, 0 &lt; D &lt; 1)</li>
            <li><strong>Duty Cycle:</strong> <code>D = V_out / V_in = T_on / T_s</code></li>
            <li><strong>Inductor Value (CCM):</strong> <code>L_min = [(V_in - V_out) × D] / (f_sw × ΔI_L)</code></li>
            <li><strong>Output Capacitor:</strong> <code>C_min = ΔI_L / (8 × f_sw × ΔV_out)</code></li>
          </ul>
        `;
      }

      // Check for Boost Converter formula
      if (q.includes('boost') && (q.includes('formula') || q.includes('equation') || q.includes('calc'))) {
        return `
          <p><strong>DC-DC Boost Converter (Step-Up) Equations:</strong></p>
          <ul>
            <li><strong>Output Voltage:</strong> <code>V_out = V_in / (1 - D)</code> (where D &lt; 1)</li>
            <li><strong>Duty Cycle:</strong> <code>D = 1 - (V_in / V_out)</code></li>
            <li><strong>Inductor Value (CCM):</strong> <code>L_min = (V_in × D) / (f_sw × ΔI_L)</code></li>
            <li><strong>Output Capacitor:</strong> <code>C_min = (I_out × D) / (f_sw × ΔV_out)</code></li>
          </ul>
        `;
      }

      // General Arithmetic & Math Expressions
      const mathCleaned = q.replace(/calculate|solve|what is|evaluate|=|\?/g, '').trim();
      const isMath = /^[\d\.\s\+\-\*/\^\(\)\%eEsqrtpsincota]+$/.test(mathCleaned) && /[\d]/.test(mathCleaned) && /[\+\-\*/\^]/.test(mathCleaned);

      if (isMath) {
        try {
          let expr = mathCleaned
            .replace(/\^/g, '**')
            .replace(/sqrt\(([^\)]+)\)/g, 'Math.sqrt($1)')
            .replace(/sin\(([^\)]+)\)/g, 'Math.sin($1 * Math.PI / 180)')
            .replace(/cos\(([^\)]+)\)/g, 'Math.cos($1 * Math.PI / 180)')
            .replace(/pi/g, 'Math.PI');

          // Safe evaluation using Function
          const result = Function(`"use strict"; return (${expr});`)();
          if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
            const rounded = Math.round(result * 1000000) / 1000000;
            return `
              <p>🧮 <strong>Mathematical Calculation:</strong></p>
              <blockquote><code>${escapeHtml(mathCleaned)} = <strong>${rounded}</strong></code></blockquote>
              <p>Computed with mathematical precision.</p>
            `;
          }
        } catch (err) {
          // Ignore and continue to next handlers
        }
      }

      return null;
    };

    // --- 3. Coding Generator ---
    const solveCodingQuery = (query) => {
      const q = query.toLowerCase();
      if (!q.includes('code') && !q.includes('program') && !q.includes('script') && !q.includes('function') && !q.includes('algorithm') && !q.includes('python') && !q.includes('javascript') && !q.includes('matlab') && !q.includes(' c ') && !q.startsWith('c ') && !q.includes('html')) {
        return null;
      }

      // Python sample
      if (q.includes('python')) {
        return `
          <p>Here is a clean <strong>Python</strong> implementation:</p>
          <pre><code class="lang-python"># Python Implementation
def fibonacci_series(n_terms: int) -> list[int]:
    """Generate Fibonacci sequence up to n terms."""
    if n_terms <= 0:
        return []
    sequence = [0, 1]
    while len(sequence) < n_terms:
        sequence.append(sequence[-1] + sequence[-2])
    return sequence[:n_terms]

if __name__ == '__main__':
    result = fibonacci_series(10)
    print(f"Fibonacci (10 terms): {result}")
</code></pre>
          <p>Let me know if you need modifications or a specific Python module!</p>
        `;
      }

      // C Programming sample
      if (q.includes(' c ') || q.startsWith('c ') || q.includes('c program')) {
        return `
          <p>Here is a structured <strong>C Program</strong>:</p>
          <pre><code class="lang-c">#include &lt;stdio.h&gt;

// Function to calculate DC-DC Buck Converter Duty Cycle
float calculate_buck_duty(float v_in, float v_out) {
    if (v_in <= 0.0f || v_out >= v_in) {
        return 0.0f;
    }
    return v_out / v_in;
}

int main() {
    float v_in = 12.0f;
    float v_out = 5.0f;
    float duty = calculate_buck_duty(v_in, v_out);
    
    printf("Input: %.2fV, Target Output: %.2fV\n", v_in, v_out);
    printf("Required Duty Cycle (D): %.2f (%.1f%%)\n", duty, duty * 100.0f);
    return 0;
}
</code></pre>
        `;
      }

      // MATLAB / Simulink sample
      if (q.includes('matlab') || q.includes('simulink')) {
        return `
          <p>Here is a <strong>MATLAB Script</strong> for power converter simulation plotting:</p>
          <pre><code class="lang-matlab">% MATLAB Script: DC-DC Buck Converter Transient Response
clc; clear; close all;

Vin = 12;           % Input Voltage (V)
Vout_target = 5;    % Target Output Voltage (V)
D = Vout_target / Vin; % Duty Cycle
fs = 100e3;         % Switching Frequency (100 kHz)
L = 143e-6;         % Inductance (143 uH)
C = 200e-6;         % Capacitance (200 uF)
R_load = 5;         % Load Resistance (5 Ohms)

t = linspace(0, 0.005, 5000); % Time vector
Vout = Vout_target * (1 - exp(-t / (R_load * C)));

figure('Color', [0.08 0.1 0.14]);
plot(t * 1e3, Vout, 'LineWidth', 2, 'Color', [0.16 0.6 1.0]);
grid on;
title('Buck Converter Output Voltage Step Response', 'Color', 'w');
xlabel('Time (ms)', 'Color', 'w');
ylabel('Output Voltage (V)', 'Color', 'w');
set(gca, 'Color', [0.05 0.06 0.09], 'XColor', 'w', 'YColor', 'w');
</code></pre>
        `;
      }

      // JavaScript sample
      if (q.includes('javascript') || q.includes('js')) {
        return `
          <p>Here is a modern <strong>JavaScript (ES6+)</strong> implementation:</p>
          <pre><code class="lang-javascript">// High-Performance Debounce Function
export function debounce(callback, delay = 300) {
  let timerId;
  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      callback.apply(this, args);
    }, delay);
  };
}

// Example Usage:
const handleSearch = debounce((query) => {
  console.log('Searching API for:', query);
}, 250);
</code></pre>
        `;
      }

      return null;
    };

    // --- 4. Electrical Engineering & Science Knowledge Base ---
    const queryEngineeringDeepKnowledge = (query) => {
      const q = query.toLowerCase();

      if (q.includes('pwm') || q.includes('pulse width modulation')) {
        return `
          <p><strong>Pulse Width Modulation (PWM):</strong></p>
          <p>PWM is a modulation technique used to control the amount of power delivered to electrical devices by rapidly pulsing the power supply on and off.</p>
          <ul>
            <li><strong>Duty Cycle ($D$):</strong> Ratio of pulse active duration ($T_{on}$) to total switching period ($T_s$). <code>D = T_on / T_s</code>.</li>
            <li><strong>Key Applications:</strong> Switched-mode power supplies (Buck/Boost converters), DC motor speed control, LED dimming, and solar inverters.</li>
          </ul>
        `;
      }

      if (q.includes('wireless power') || q.includes('wireless charging') || q.includes('inductive') || q.includes('wpt')) {
        return `
          <p><strong>Wireless Power Transfer (WPT) for Electric Vehicles:</strong></p>
          <p>WPT allows contactless transmission of electrical energy across an air gap using electromagnetic fields.</p>
          <ul>
            <li><strong>Magnetic Resonant Coupling:</strong> Both transmitter and receiver coils are tuned to identical resonant frequencies ($f_r = \frac{1}{2\pi\sqrt{LC}}$) to maximize power transfer efficiency over wider gaps.</li>
            <li><strong>Mugilan's IDEA Lab Project:</strong> Implemented dual-bay automated alignment sensing with real-time telemetry for EV charging stations.</li>
          </ul>
          <div class="ai-action-btn-group">
            <button class="ai-action-btn" data-action="filter-hw">🔋 View EV Wireless Project</button>
          </div>
        `;
      }

      if (q.includes('mosfet') || q.includes('igbt') || q.includes('bjt') || q.includes('transistor')) {
        return `
          <p><strong>Power Semiconductor Devices Comparison:</strong></p>
          <ul>
            <li><strong>Power MOSFET:</strong> Voltage-controlled device with high switching speeds (>100 kHz) and low gate drive power. Ideal for low-to-medium voltage DC-DC converters (e.g., IRFZ44N).</li>
            <li><strong>IGBT (Insulated Gate Bipolar Transistor):</strong> Combines the simple gate drive of MOSFETs with the high-current and low-saturation-voltage capability of BJTs. Best for high voltage (>600V) and EV motor traction inverters.</li>
            <li><strong>BJT (Bipolar Junction Transistor):</strong> Current-controlled device with slower switching speed and thermal runaway susceptibility compared to MOSFETs.</li>
          </ul>
        `;
      }

      if (q.includes('inverter') || q.includes('rectifier')) {
        return `
          <p><strong>Power Conversion Categories:</strong></p>
          <ul>
            <li><strong>Rectifier (AC to DC):</strong> Converts alternating current to direct current using diode bridges or active thyristor/MOSFET switches.</li>
            <li><strong>Inverter (DC to AC):</strong> Synthesizes sinusoidal alternating current from a DC source using Sinusoidal Pulse Width Modulation (SPWM) and H-bridge switching.</li>
            <li><strong>DC-DC Converter:</strong> Steps voltage up (Boost) or down (Buck) with high conversion efficiency (>90%).</li>
          </ul>
        `;
      }

      if (q.includes('faraday') || q.includes('lenz') || q.includes('induction')) {
        return `
          <p><strong>Faraday's Law of Electromagnetic Induction:</strong></p>
          <p>States that any change in magnetic flux ($\Phi_B$) through a circuit induces an electromotive force (EMF, $\mathcal{E}$):</p>
          <blockquote><code>EMF (E) = - N × (dΦ / dt)</code></blockquote>
          <p>The negative sign represents <strong>Lenz's Law</strong>, indicating that the induced current creates a magnetic field opposing the change in original magnetic flux.</p>
        `;
      }

      if (q.includes('power factor') || q.includes('reactive power')) {
        return `
          <p><strong>AC Power Factor (PF):</strong></p>
          <p>Power Factor is the ratio of Real Active Power ($P$, in kW) to Apparent Power ($S$, in kVA):</p>
          <ul>
            <li><strong>Formula:</strong> <code>PF = cos(θ) = P / S</code></li>
            <li><strong>Lagging PF:</strong> Caused by inductive loads (motors, inductors) where current lags voltage.</li>
            <li><strong>Leading PF:</strong> Caused by capacitive loads where current leads voltage.</li>
            <li><strong>Unity PF (1.0):</strong> Maximum efficiency where current and voltage are in perfect phase.</li>
          </ul>
        `;
      }

      return null;
    };

    // --- 5. Conversational & Trivia Knowledge ---
    const queryConversationalKnowledge = (query) => {
      const q = query.toLowerCase().trim();

      if (q.includes('joke') || q.includes('funny')) {
        const jokes = [
          "Why did the circuit cross the breadboard? To get to the other diode! ⚡",
          "There are 10 types of people in the world: those who understand binary, and those who don't. 💻",
          "Why do power electronics engineers stay calm? Because they know how to handle high tension! ⚡",
          "What did the capacitor say to the inductor? You are so resistant to change! 🔌"
        ];
        return `<p>😄 ${jokes[Math.floor(Math.random() * jokes.length)]}</p>`;
      }

      if (q.includes('quote') || q.includes('motivation') || q.includes('inspire')) {
        const quotes = [
          '"Scientists study the world as it is; engineers create the world that has never been." — Theodore von Kármán 🚀',
          '"The best way to predict the future is to invent it." — Alan Kay 💡',
          '"If you want to find the secrets of the universe, think in terms of energy, frequency and vibration." — Nikola Tesla ⚡',
          '"Failure is simply the opportunity to begin again, this time more intelligently." — Henry Ford 🛠'
        ];
        return `<p>✨ ${quotes[Math.floor(Math.random() * quotes.length)]}</p>`;
      }

      if (q.includes('time') || q.includes('date') || q.includes('today')) {
        const now = new Date();
        return `
          <p>🕒 <strong>Current Date & Time:</strong></p>
          <p><strong>${now.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong><br>${now.toLocaleTimeString()}</p>
        `;
      }

      if (q.includes('thank') || q.includes('good') || q.includes('great') || q.includes('awesome') || q.includes('nice')) {
        return `<p>You're very welcome! I'm always here to help you explore Mugilan's engineering journey and answer any technical questions. ⚡</p>`;
      }

      return null;
    };

    // --- 6. Live General Knowledge Wikipedia Fetcher ---
    const fetchLiveKnowledge = async (query) => {
      try {
        // Clean topic string
        let topic = query
          .toLowerCase()
          .replace(/^(what is|who is|tell me about|explain|describe|what are|who was|history of|how does|define|meaning of|where is)\s+/i, '')
          .replace(/[\?\!\.]/g, '')
          .trim();

        if (!topic || topic.length < 2) return null;

        // Capitalize for Wikipedia slug
        const wikiSlug = encodeURIComponent(topic.replace(/\s+/g, '_'));
        const response = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${wikiSlug}`, {
          headers: { 'Accept': 'application/json' }
        });

        if (!response.ok) return null;

        const data = await response.json();
        if (!data || data.type === 'disambiguation' || !data.extract) return null;

        const title = data.title || topic;
        const extract = data.extract;
        const pageUrl = data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${wikiSlug}`;

        return `
          <p>📚 <strong>${escapeHtml(title)}:</strong></p>
          <p>${escapeHtml(extract)}</p>
          <div class="ai-source-tag">
            <span>🌐 Source:</span>
            <a href="${pageUrl}" target="_blank" rel="noopener noreferrer">Wikipedia Encyclopedia ↗</a>
          </div>
        `;
      } catch (err) {
        return null;
      }
    };

    // --- 7. Portfolio Knowledge Base ---
    const queryPortfolioKnowledge = (query) => {
      const q = query.toLowerCase().trim();

      // Greetings
      if (/^(hi|hello|hey|namaste|vanakkam|bonjour|hallo|konnichiwa|ni hao|annyeong|annyeonghaseyo|안녕하세요|안녕|who are you|what is this|start|help)/i.test(q)) {
        return `
          <p>Hello! I am <strong>Mugilan's AI Assistant</strong> ⚡.</p>
          <p>I can answer <strong>any question</strong>: from Mugilan's <strong>Engineering Projects &amp; Skills</strong> to <strong>Mathematics</strong>, <strong>Power Electronics</strong>, <strong>Coding</strong>, and <strong>General Science</strong>!</p>
          <div class="ai-action-btn-group">
            <button class="ai-action-btn" data-action="scroll-projects">⚡ View Projects</button>
            <button class="ai-action-btn" data-action="scroll-skills">🛠 Technical Skills</button>
            <button class="ai-action-btn" data-action="scroll-contact">📞 Contact Info</button>
          </div>
        `;
      }

      // Projects
      if (q.includes('project') || q.includes('simulation') || q.includes('buck') || q.includes('boost') || q.includes('kicad') || q.includes('pcb') || q.includes('dc motor') || q.includes('pwm') || q.includes('efficiency') || q.includes('200v') || q.includes('wireless') || q.includes('idea lab') || q.includes('showcase')) {
        return `
          <p>Mugilan has developed <strong>8 core engineering projects &amp; case studies</strong>:</p>
          <ul>
            <li><strong>1. Buck Converter Simulation (LTspice):</strong> 12V→5V step-down with IRFZ44N MOSFET &amp; 1N5819 Schottky.</li>
            <li><strong>2. Boost Converter Simulation (LTspice):</strong> 5V→10V step-up with 100 kHz PWM switching.</li>
            <li><strong>3. Closed-Loop DC Motor Control (MATLAB/Simulink):</strong> PI-regulated speed loop with dynamic disturbance rejection.</li>
            <li><strong>4. Boost Converter PCB Design in KiCad:</strong> Hardware step-up switching converter with MC34063AP, 1N5822 Schottky, 100µH choke, and custom 2-layer PCB.</li>
            <li><strong>5. Smart Wireless EV Power Transfer (IDEA Lab):</strong> Contactless resonant inductive charging prototype with dual bays.</li>
            <li><strong>6. PWM Controlled DC Motor (Hardware):</strong> Breadboard PWM motor speed controller powered by 9V DC supply with discrete drive stage.</li>
            <li><strong>7. DC-DC Converter with Efficiency Tracking (Hardware):</strong> 12.45V→~200V step-up converter with 91.8% efficiency, 16x2 LCD, and Wi-Fi Power System Monitor.</li>
            <li><strong>8. Multilingual Engineering Portfolio:</strong> 10-language web engineering system with interactive visuals &amp; audio.</li>
          </ul>
          <div class="ai-action-btn-group">
            <button class="ai-action-btn" data-action="scroll-projects">🚀 Jump to Projects</button>
            <button class="ai-action-btn" data-action="filter-sim">⚡ Simulation</button>
            <button class="ai-action-btn" data-action="filter-hw">🔋 Hardware &amp; PCB</button>
          </div>
        `;
      }

      // Skills
      if (q.includes('skill') || q.includes('tool') || q.includes('software') || q.includes('stack') || q.includes('proteus') || q.includes('kicad') || q.includes('altium') || q.includes('fusion') || q.includes('autodesk') || q.includes('mssql')) {
        return `
          <p>Mugilan's <strong>Technical Skill Stack</strong>:</p>
          <ul>
            <li><strong>Engineering &amp; Simulation:</strong> MATLAB &amp; Simulink <em>(Certified)</em>, LTspice, Autodesk Fusion 360 <em>(Certified)</em>, Proteus, KiCad, Altium Designer <em>(Certified)</em>.</li>
            <li><strong>Programming:</strong> C Language, Python, Embedded C.</li>
            <li><strong>Web Development:</strong> Semantic HTML5, Vanilla CSS3 Glassmorphism, Modern JavaScript ES6+.</li>
            <li><strong>Database:</strong> Microsoft SQL Server (MSSQL).</li>
          </ul>
          <div class="ai-action-btn-group">
            <button class="ai-action-btn" data-action="scroll-skills">🛠 View Skills Section</button>
          </div>
        `;
      }

      // Education
      if (q.includes('education') || q.includes('college') || q.includes('school') || q.includes('degree') || q.includes('study') || q.includes('smvec') || q.includes('amalorpavam') || q.includes('btech')) {
        return `
          <p>Mugilan's <strong>Educational Background</strong>:</p>
          <ul>
            <li>🎓 <strong>BTech in EEE (2025–2029):</strong> Sri Manakula Vinayagar Engineering College (SMVEC) — Specializing in power converters, circuit design, and automation.</li>
            <li>🏫 <strong>High School (2011–2025):</strong> Amalorpavam Higher Secondary School — Completed with strong academic grounding in physics and mathematics.</li>
          </ul>
          <div class="ai-action-btn-group">
            <button class="ai-action-btn" data-action="scroll-education">🎓 View Education Timeline</button>
          </div>
        `;
      }

      // Resume
      if (q.includes('resume') || q.includes('cv') || q.includes('curriculum vitae') || q.includes('biodata') || q.includes('download')) {
        return `
          <p>You can download Mugilan's official Engineering Resume / CV below:</p>
          <div class="ai-action-btn-group">
            <a href="Mugilan_Saravana_Perumal_Resume.pdf?v=20261204" download="Mugilan_Saravana_Perumal_Resume.pdf" class="ai-action-btn">📄 Download Resume (PDF)</a>
            <button class="ai-action-btn" data-action="scroll-about">👤 View in About Section</button>
          </div>
        `;
      }

      // Contact
      if (q.includes('contact') || q.includes('email') || q.includes('phone') || q.includes('call') || q.includes('mobile') || q.includes('linkedin') || q.includes('github') || q.includes('hire')) {
        return `
          <p>Connect with <strong>Mugilan Saravana Perumal</strong>:</p>
          <ul>
            <li>📧 <strong>Email:</strong> <a href="mailto:mugilan02767@gmail.com">mugilan02767@gmail.com</a></li>
            <li>📱 <strong>Phone:</strong> <a href="tel:+919363158774">🇮🇳 +91 9363158774</a></li>
            <li>💼 <strong>LinkedIn:</strong> <a href="https://www.linkedin.com/in/mugilan-eee" target="_blank" rel="noopener">linkedin.com/in/mugilan-eee</a></li>
            <li>🐙 <strong>GitHub:</strong> <a href="https://github.com/Mugilan2008" target="_blank" rel="noopener">github.com/Mugilan2008</a></li>
          </ul>
          <div class="ai-action-btn-group">
            <button class="ai-action-btn" data-action="scroll-contact">📬 Go to Contact Section</button>
          </div>
        `;
      }

      // About
      if (q.includes('about') || q.includes('who is mugilan') || q.includes('bio') || q.includes('story') || q.includes('vision') || q.includes('interests')) {
        return `
          <p><strong>Mugilan Saravana Perumal</strong> is an aspiring Electrical &amp; Electronics Engineer passionate about power converters, sustainable energy, and electric vehicle drive systems.</p>
          <div class="ai-action-btn-group">
            <button class="ai-action-btn" data-action="scroll-about">📖 Read Full Story</button>
          </div>
        `;
      }

      // Certifications
      if (q.includes('cert') || q.includes('credential') || q.includes('traineeship') || q.includes('mymait1922') || q.includes('simscape') || q.includes('simulink') || q.includes('altium') || q.includes('freecodecamp') || q.includes('python')) {
        return `
          <p>Mugilan holds 8 verified professional certifications &amp; traineeships:</p>
          <ul>
            <li>🐍 <strong>freeCodeCamp Python Developer Certification:</strong> 300-hour Python curriculum (Dec 4, 2026).</li>
            <li>🔌 <strong>Altium Designer — Basic Printed Circuit Board Design:</strong> Altium Certification &amp; Training (ID: <code>m3whnefxl3</code>, Nov 25, 2026).</li>
            <li>🧩 <strong>Altium Designer — Basic Embedded Systems Design:</strong> Altium Certification &amp; Training (ID: <code>jezqbmxb34</code>, Oct 26, 2026).</li>
            <li>⚡ <strong>MathWorks Simscape Onramp:</strong> Course Completion Certificate in physical system simulation (Sept 2026).</li>
            <li>🤖 <strong>Artificial Intelligence Traineeship:</strong> Accredited by MSME, ISO 9001:2015, &amp; DPIIT Startup India (Credential ID: <code>MYMAIT1922</code>, Sept 2026).</li>
            <li>📐 <strong>Autodesk Fusion 360 CAD:</strong> Learn Fusion for CAD in 90 minutes (Aug 2026).</li>
            <li>⚡ <strong>MathWorks / MATLAB:</strong> Certified Simulink Onramp modeling (Feb 2026).</li>
            <li>🏆 <strong>Skill Development Initiative:</strong> Recognition of Participation (June 2026).</li>
          </ul>
          <div class="ai-action-btn-group">
            <button class="ai-action-btn" data-action="scroll-certifications">📜 View Certifications</button>
          </div>
        `;
      }

      return null;
    };

    // --- Main Universal Answer Coordinator ---
    const generateUniversalAnswer = async (query) => {
      const q = query.trim();
      if (!q) return null;

      // 1. Portfolio Direct Query
      const portAns = queryPortfolioKnowledge(q);
      if (portAns) return portAns;

      // 2. Mathematical Calculation
      const mathAns = solveMathQuery(q);
      if (mathAns) return mathAns;

      // 3. Coding Request
      const codeAns = solveCodingQuery(q);
      if (codeAns) return codeAns;

      // 4. Electrical Engineering / Science Deep Concept
      const engAns = queryEngineeringDeepKnowledge(q);
      if (engAns) return engAns;

      // 5. Conversational / Humor / Motivation
      const convAns = queryConversationalKnowledge(q);
      if (convAns) return convAns;

      // 6. Live Online Encyclopedia Knowledge
      const liveAns = await fetchLiveKnowledge(q);
      if (liveAns) return liveAns;

      // 7. Intelligent Semantic Fallback with Guided Options
      return `
        <p>I analyzed your question: <em>"${escapeHtml(q)}"</em>.</p>
        <p>I am capable of answering questions on <strong>Mathematics</strong>, <strong>Circuit Physics &amp; Power Electronics</strong>, <strong>Programming in C/Python/MATLAB</strong>, and <strong>Mugilan's Engineering Portfolio</strong>.</p>
        <p>Try asking:</p>
        <ul>
          <li>🧮 <em>"Calculate 24 * 15 / 2"</em></li>
          <li>⚡ <em>"How does a Boost Converter work?"</em></li>
          <li>💻 <em>"Write a Python function for sorting"</em></li>
          <li>🔋 <em>"Explain wireless EV power transfer"</em></li>
          <li>🎓 <em>"Tell me about Mugilan's education and projects"</em></li>
        </ul>
        <div class="ai-action-btn-group">
          <button class="ai-action-btn" data-action="scroll-projects">⚡ Explore Projects</button>
          <button class="ai-action-btn" data-action="scroll-skills">🛠 Technical Skills</button>
        </div>
      `;
    };

    // Render message row
    const appendMessage = (sender, htmlContent) => {
      const msgRow = document.createElement('div');
      msgRow.className = `ai-msg-row ${sender === 'user' ? 'user-msg' : 'bot-msg'}`;

      const avatar = document.createElement('div');
      avatar.className = 'ai-msg-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.innerHTML = sender === 'user'
        ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>'
        : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"></path></svg>';

      const bubble = document.createElement('div');
      bubble.className = 'ai-msg-bubble';
      bubble.innerHTML = htmlContent;

      msgRow.appendChild(avatar);
      msgRow.appendChild(bubble);
      messagesContainer.appendChild(msgRow);

      // Scroll to bottom
      messagesContainer.scrollTop = messagesContainer.scrollHeight;

      // Attach action listeners
      bubble.querySelectorAll('.ai-action-btn[data-action]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          const action = btn.getAttribute('data-action');
          handleAction(action);
        });
      });
    };

    // Handle interactive in-chat action buttons (supports both same-page scroll & multi-page navigation)
    const ACTION_PAGE_MAP = {
      'projects': 'projects.html',
      'skills': 'skills.html',
      'education': 'credentials.html',
      'certifications': 'credentials.html#certifications',
      'gallery': 'gallery.html',
      'contact': 'contact.html',
      'about': 'about.html'
    };
    const handleAction = (action) => {
      if (action.startsWith('scroll-')) {
        const targetId = action.replace('scroll-', '');
        const el = document.getElementById(targetId);
        if (el) {
          if (window.innerWidth < 768) {
            closeModal();
          }
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (ACTION_PAGE_MAP[targetId]) {
          window.location.href = ACTION_PAGE_MAP[targetId];
        }
      } else if (action === 'filter-sim') {
        const simFilterBtn = document.querySelector('.filter-tab[data-filter="simulation"]');
        if (simFilterBtn) {
          simFilterBtn.click();
          const projEl = document.getElementById('projects');
          if (projEl) projEl.scrollIntoView({ behavior: 'smooth' });
          if (window.innerWidth < 768) closeModal();
        } else {
          window.location.href = 'projects.html?filter=simulation';
        }
      } else if (action === 'filter-hw') {
        const hwFilterBtn = document.querySelector('.filter-tab[data-filter="hardware"]');
        if (hwFilterBtn) {
          hwFilterBtn.click();
          const projEl = document.getElementById('projects');
          if (projEl) projEl.scrollIntoView({ behavior: 'smooth' });
          if (window.innerWidth < 768) closeModal();
        } else {
          window.location.href = 'projects.html?filter=hardware';
        }
      }
    };

    // Show / Hide Typing indicator
    let typingIndicatorEl = null;
    const showTypingIndicator = () => {
      if (typingIndicatorEl) return;
      typingIndicatorEl = document.createElement('div');
      typingIndicatorEl.className = 'ai-msg-row bot-msg ai-typing-row';
      typingIndicatorEl.innerHTML = `
        <div class="ai-msg-avatar" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"></path></svg>
        </div>
        <div class="ai-typing-indicator" aria-label="Mugilan AI is thinking...">
          <span class="typing-dot"></span>
          <span class="typing-dot"></span>
          <span class="typing-dot"></span>
        </div>
      `;
      messagesContainer.appendChild(typingIndicatorEl);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    };

    const hideTypingIndicator = () => {
      if (typingIndicatorEl && typingIndicatorEl.parentNode) {
        typingIndicatorEl.parentNode.removeChild(typingIndicatorEl);
      }
      typingIndicatorEl = null;
    };

    // Process User Query
    const handleUserSubmit = async (text) => {
      if (!text || isGenerating) return;
      isGenerating = true;

      // Append user message
      appendMessage('user', `<p>${escapeHtml(text)}</p>`);

      // Clear input
      if (userInput) {
        userInput.value = '';
        if (sendBtn) sendBtn.disabled = true;
      }

      showTypingIndicator();

      try {
        const responseHtml = await generateUniversalAnswer(text);
        hideTypingIndicator();
        appendMessage('bot', responseHtml);
      } catch (err) {
        hideTypingIndicator();
        appendMessage('bot', '<p>I encountered an unexpected issue processing that question. Please try asking again or rephrase!</p>');
      } finally {
        isGenerating = false;
        if (userInput) userInput.focus();
      }
    };

    // HTML escape utility
    const escapeHtml = (str) => {
      const div = document.createElement('div');
      div.textContent = str;
      return div.innerHTML;
    };

    // Initialize welcome message
    const renderWelcomeMessage = () => {
      messagesContainer.innerHTML = '';
      const dict = getTranslationDict(currentLanguage);
      const welcomeText = dict.ai_welcome_msg || "Hi! I am Mugilan's AI Assistant ⚡. I can answer any question about Mugilan's engineering projects, simulation models, mathematics, coding, or science!";

      appendMessage('bot', `
        <p>${welcomeText}</p>
        <div class="ai-action-btn-group">
          <button class="ai-action-btn" data-action="scroll-projects">⚡ View Projects</button>
          <button class="ai-action-btn" data-action="scroll-skills">🛠 Skills</button>
          <button class="ai-action-btn" data-action="scroll-contact">📞 Contact</button>
        </div>
      `);
    };

    // Open Modal
    const openModal = () => {
      isModalOpen = true;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      triggerBtn.setAttribute('aria-expanded', 'true');
      if (messagesContainer.children.length === 0) {
        renderWelcomeMessage();
      }
      setTimeout(() => {
        if (userInput) userInput.focus();
      }, 200);
    };

    // Close Modal
    const closeModal = () => {
      isModalOpen = false;
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      triggerBtn.setAttribute('aria-expanded', 'false');
    };

    // Toggle Modal
    const toggleModal = () => {
      if (isModalOpen) closeModal();
      else openModal();
    };

    // Event Listeners
    triggerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleModal();
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeModal();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        renderWelcomeMessage();
      });
    }

    // Input events
    if (userInput && sendBtn) {
      userInput.addEventListener('input', () => {
        sendBtn.disabled = !userInput.value.trim();
      });
    }

    if (inputForm) {
      inputForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (userInput) {
          const val = userInput.value.trim();
          if (val) handleUserSubmit(val);
        }
      });
    }

    // Prompt Chips
    document.querySelectorAll('.ai-prompt-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const promptKey = chip.getAttribute('data-prompt');
        let queryText = '';
        if (promptKey === 'projects') queryText = 'Tell me about your simulation and engineering projects';
        else if (promptKey === 'skills') queryText = 'What are your technical skills, programming languages and software tools?';
        else if (promptKey === 'education') queryText = 'Where did you study your degree and high school?';
        else if (promptKey === 'resume') queryText = 'How can I download your resume or CV?';
        else if (promptKey === 'contact') queryText = 'How can I contact Mugilan by phone or email?';

        if (queryText) {
          handleUserSubmit(queryText);
        }
      });
    });

    // Keyboard support: Escape closes modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isModalOpen) {
        closeModal();
      }
    });

    // Language switch hook: update welcome greeting only if already rendered
    window.addEventListener('languageChange', () => {
      if (messagesContainer.children.length > 0 && messagesContainer.querySelectorAll('.ai-msg-row').length <= 1) {
        renderWelcomeMessage();
      }
    });
  };


  // Initialize AI Assistant
  initAiAssistant();

  // Log successful initialization

  /* ==========================================================================
     15. ONE-CLICK CLIPBOARD COPY & TOAST NOTIFICATION ENGINE
     ========================================================================== */
  const toastContainer = document.getElementById('siteToastContainer');
  let activeToastTimer = null;

  const showToast = (title, detail = '', type = 'success', duration = 3200) => {
    if (!toastContainer) return;

    // Remove any existing toast smoothly
    const existing = toastContainer.querySelector('.site-toast');
    if (existing) {
      existing.remove();
      if (activeToastTimer) clearTimeout(activeToastTimer);
    }

    const toast = document.createElement('div');
    toast.className = 'site-toast';
    toast.setAttribute('role', 'alert');

    toast.innerHTML = `
      <div class="toast-glow-aura" aria-hidden="true"></div>
      <div class="toast-icon-box" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      </div>
      <div class="toast-content">
        <span class="toast-title">${escapeHtmlGlobal(title)}</span>
        ${detail ? `<span class="toast-detail">${escapeHtmlGlobal(detail)}</span>` : ''}
      </div>
      <button class="toast-dismiss-btn" aria-label="Dismiss notification">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
      <div class="toast-progress-bar"><div class="toast-progress-fill"></div></div>
    `;

    // Dismiss handler
    const dismiss = () => {
      if (toast.classList.contains('dismissing')) return;
      toast.classList.add('dismissing');
      setTimeout(() => {
        toast.remove();
      }, 260);
    };

    toast.querySelector('.toast-dismiss-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      dismiss();
    });

    toast.addEventListener('click', dismiss);

    toastContainer.appendChild(toast);

    activeToastTimer = setTimeout(() => {
      dismiss();
    }, duration);
  };

  // Safe Universal Clipboard Copy Function
  const copyToClipboard = async (text) => {
    if (!text) return false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (err) {
      console.warn('navigator.clipboard write failed, falling back to textarea execCommand:', err);
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      textarea.style.top = '-9999px';
      textarea.setAttribute('readonly', '');
      document.body.appendChild(textarea);
      textarea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textarea);
      return successful;
    } catch (err) {
      console.error('Fallback execCommand copy failed:', err);
      return false;
    }
  };

  // Attach event delegation for all copyable elements
  const handleCopyTrigger = (targetEl) => {
    const copyText = targetEl.getAttribute('data-copy');
    if (!copyText) return;

    // Execute copy operation
    copyToClipboard(copyText);

    // Visual feedback on trigger element
    targetEl.classList.add('copied');
    const badgeLabel = targetEl.querySelector('.copy-badge-label');
    const origLabel = badgeLabel ? badgeLabel.textContent : '';

    const dict = getTranslationDict(currentLanguage);
    if (badgeLabel) {
      badgeLabel.textContent = dict.copied_hint || 'Copied!';
    }

    setTimeout(() => {
      targetEl.classList.remove('copied');
      if (badgeLabel) {
        badgeLabel.textContent = origLabel || dict.copy_hint || 'Copy';
      }
    }, 2200);

    // Trigger Toast Notification
    const toastTitle = dict.toast_copied_title || 'Copied to Clipboard! ✨';
    showToast(toastTitle, copyText, 'success', 3200);
  };

  document.addEventListener('click', (e) => {
    const copyable = e.target.closest('[data-copy]');
    if (copyable) {
      e.preventDefault();
      handleCopyTrigger(copyable);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const copyable = document.activeElement && document.activeElement.closest('[data-copy]');
      if (copyable && (document.activeElement === copyable || copyable.contains(document.activeElement))) {
        e.preventDefault();
        handleCopyTrigger(copyable);
      }
    }
  });



  /* ==========================================================================
     16. DYNAMIC DARK / LIGHT THEME ENGINE (10-LANG SYNC & SYSTEM PREFERENCES)
     ========================================================================== */
  const initThemeEngine = () => {
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const mobileThemeToggleBtn = document.getElementById('mobileThemeToggleBtn');
    const mobileThemeText = document.getElementById('mobileThemeText');
    const THEME_STORAGE_KEY = 'mugilan_portfolio_theme_v3';

    const getPreferredTheme = () => {
      try {
        const stored = localStorage.getItem(THEME_STORAGE_KEY);
        if (stored === 'light' || stored === 'dark') return stored;
      } catch (err) {
        console.warn('localStorage read error:', err);
      }
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        return 'light';
      }
      return 'dark';
    };

    const updateThemeUI = (theme) => {
      const isLight = theme === 'light';
      const dict = getTranslationDict(currentLanguage);

      const targetTitle = isLight
        ? (dict.theme_dark || 'Dark Mode')
        : (dict.theme_light || 'Light Mode');
      const switchAction = isLight
        ? (dict.theme_dark ? `${dict.theme_dark}` : 'Switch to Dark Mode')
        : (dict.theme_light ? `${dict.theme_light}` : 'Switch to Light Mode');

      if (themeToggleBtn) {
        themeToggleBtn.setAttribute('title', switchAction);
        themeToggleBtn.setAttribute('aria-label', switchAction);
      }
      if (mobileThemeToggleBtn) {
        mobileThemeToggleBtn.setAttribute('aria-label', switchAction);
      }
      if (mobileThemeText) {
        mobileThemeText.textContent = isLight
          ? (dict.theme_light || 'Light Mode')
          : (dict.theme_dark || 'Dark Mode');
      }
    };

    const setTheme = (theme, notify = false) => {
      const activeTheme = (theme === 'light') ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', activeTheme);

      try {
        localStorage.setItem(THEME_STORAGE_KEY, activeTheme);
      } catch (err) {
        console.warn('localStorage write error:', err);
      }

      updateThemeUI(activeTheme);

      if (notify) {
        const dict = getTranslationDict(currentLanguage);
        const toastTitle = activeTheme === 'light'
          ? (dict.toast_theme_light || 'Switched to Light Mode ☀️')
          : (dict.toast_theme_dark || 'Switched to Dark Mode 🌙');
        showToast(toastTitle, '', 'info', 2800);
      }

      window.dispatchEvent(new CustomEvent('themeChange', { detail: { theme: activeTheme } }));
    };

    const toggleTheme = () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const nextTheme = current === 'light' ? 'dark' : 'light';
      setTheme(nextTheme, true);
    };

    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', toggleTheme);
    }
    if (mobileThemeToggleBtn) {
      mobileThemeToggleBtn.addEventListener('click', toggleTheme);
    }

    // Listen for OS system theme changes
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        try {
          if (!localStorage.getItem(THEME_STORAGE_KEY)) {
            setTheme(e.matches ? 'dark' : 'light', false);
          }
        } catch (err) { }
      });
    }

    // Hook into language change to update button titles and mobile label text
    window.addEventListener('languageChange', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      updateThemeUI(current);
    });

    // Initialize initial theme
    const initialTheme = getPreferredTheme();
    setTheme(initialTheme, false);
  };

  // Initialize Dark / Light Theme Engine
  initThemeEngine();

  // macOS Quick Look Sheet Modal (<dialog>)
  const quickLookSheet = document.getElementById('quickLookSheet');
  const quickLookCloseBtn = document.getElementById('quickLookCloseBtn');
  const quickLookTitle = document.getElementById('quickLookTitle');
  const quickLookEyebrow = document.getElementById('quickLookEyebrow');
  const quickLookBody = document.getElementById('quickLookBody');

  if (quickLookSheet && quickLookBody) {
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('.quicklook-trigger-btn');
      if (trigger) {
        const chapter = trigger.closest('.project-chapter');
        if (!chapter) return;
        const source = chapter.querySelector('.project-deepdive-source');
        const titleEl = chapter.querySelector('.case-study-title');
        const catEl = chapter.querySelector('.project-badge');

        if (quickLookTitle) quickLookTitle.textContent = titleEl ? titleEl.textContent.trim() : 'Project Specifications';
        if (quickLookEyebrow) quickLookEyebrow.textContent = catEl ? catEl.textContent.trim() : 'Technical Quick Look';
        if (source) quickLookBody.innerHTML = source.innerHTML;
        if (typeof quickLookSheet.showModal === 'function') {
          quickLookSheet.showModal();
        } else {
          quickLookSheet.setAttribute('open', '');
        }
      }
    });

    // Interactive Capability Card '+' Sheet Trigger
    const capDetails = {
      power: { ey: 'Core Domain 01', body: 'Design and simulation of Buck (12V -> 6V), Boost (5V -> 10V), and switching converter stages. Focus on PWM duty-cycle regulation, low-Vf Schottky rectification, inductor ripple sizing, and thermal management.' },
      sim: { ey: 'Core Domain 02', body: 'Component-level SPICE transient and steady-state verification in LTspice. Covers IRFZ44N MOSFET gate-drive diagnostics, LC filter damping analysis, and switching waveform validation.' },
      matlab: { ey: 'Core Domain 03', body: 'Closed-loop DC motor armature speed regulation in MATLAB/Simulink & Simscape. Tuned PI feedback controllers tested against step reference shifts and mechanical torque load disturbances.' },
      embedded: { ey: 'Core Domain 04', body: 'Microcontroller hardware interfacing (C / Arduino MCU), high-frequency PWM timer generation, 16x2 LCD real-time telemetry, and dual-bay inductive Wireless Power Transfer control.' }
    };
    document.addEventListener('click', (e) => {
      const cap = e.target.closest('.capability-card');
      if (cap) {
        const title = cap.querySelector('.topic-title')?.textContent?.trim() || 'Capability';
        const desc = cap.querySelector('.topic-desc')?.textContent?.trim() || '';
        const i18nKey = cap.querySelector('.topic-title')?.getAttribute('data-i18n') || '';
        let key = 'power';
        if (i18nKey === 'topic2_title') key = 'sim';
        else if (i18nKey === 'topic3_title') key = 'matlab';
        else if (i18nKey === 'topic4_title') key = 'embedded';
        if (quickLookTitle) quickLookTitle.textContent = title;
        if (quickLookEyebrow) quickLookEyebrow.textContent = capDetails[key].ey;
        quickLookBody.innerHTML = `<div class="debugging-card"><p class="debugging-text">${escapeHtmlGlobal(desc)}</p></div><div class="tech-specs-card"><p class="debugging-text">${escapeHtmlGlobal(capDetails[key].body)}</p></div>`;
        if (typeof quickLookSheet.showModal === 'function') quickLookSheet.showModal();
        else quickLookSheet.setAttribute('open', '');
      }
    });

    if (quickLookCloseBtn) {
      quickLookCloseBtn.addEventListener('click', () => quickLookSheet.close());
    }

    quickLookSheet.addEventListener('click', (e) => {
      if (e.target === quickLookSheet) {
        quickLookSheet.close();
      }
    });
  }

  // Interactive Cursor Spotlight, 3D Tilt & Magnetic CTA (single rAF-coalesced handler)
  const reducedMotionTilt = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastPointerEvent = null;
  let pointerRafPending = false;
  let activeTiltCard = null;
  let activeMagBtn = null;

  const processPointerFrame = () => {
    pointerRafPending = false;
    const e = lastPointerEvent;
    if (!e || window.innerWidth < 768) return;

    const card = e.target.closest && e.target.closest('.bento-tile, .skill-card, .contact-tile, .cert-card, .project-chapter, .capability-card, .stage-spec-tile, .skill-group-bento');
    if (activeTiltCard && activeTiltCard !== card) {
      activeTiltCard.style.setProperty('--tilt-x', '0deg');
      activeTiltCard.style.setProperty('--tilt-y', '0deg');
    }
    activeTiltCard = card || null;

    if (card) {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x.toFixed(0)}px`);
      card.style.setProperty('--mouse-y', `${y.toFixed(0)}px`);
      if (!reducedMotionTilt && card.matches('.bento-tile, .skill-card, .contact-tile, .cert-card')) {
        const tiltY = ((x / rect.width) - 0.5) * 5;
        const tiltX = ((y / rect.height) - 0.5) * -5;
        card.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}deg`);
      }
    }

    if (!reducedMotionTilt) {
      const btn = e.target.closest && e.target.closest('.btn-primary, .quicklook-trigger-btn');
      if (activeMagBtn && activeMagBtn !== btn) {
        activeMagBtn.style.setProperty('--mag-x', '0px');
        activeMagBtn.style.setProperty('--mag-y', '0px');
      }
      activeMagBtn = btn || null;
      if (btn) {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.16;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.2;
        btn.style.setProperty('--mag-x', `${dx.toFixed(1)}px`);
        btn.style.setProperty('--mag-y', `${dy.toFixed(1)}px`);
      }
    }
  };

  document.addEventListener('mousemove', (e) => {
    lastPointerEvent = e;
    if (!pointerRafPending) {
      pointerRafPending = true;
      requestAnimationFrame(processPointerFrame);
    }
  }, { passive: true });

  document.addEventListener('mouseout', (e) => {
    const card = e.target.closest && e.target.closest('.bento-tile, .skill-card, .contact-tile, .cert-card');
    if (card && (!e.relatedTarget || !card.contains(e.relatedTarget))) {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
      if (activeTiltCard === card) activeTiltCard = null;
    }
    const btn = e.target.closest && e.target.closest('.btn-primary, .quicklook-trigger-btn');
    if (btn && (!e.relatedTarget || !btn.contains(e.relatedTarget))) {
      btn.style.setProperty('--mag-x', '0px');
      btn.style.setProperty('--mag-y', '0px');
      if (activeMagBtn === btn) activeMagBtn = null;
    }
  }, { passive: true });

  // Animated Count-Up for Hero Metric Callouts
  const countUpEls = document.querySelectorAll('[data-countup]');
  if (countUpEls.length > 0 && !reducedMotionTilt) {
    const countObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-countup'), 10);
        const suffix = el.getAttribute('data-suffix') || '';
        const duration = 900;
        const start = performance.now();
        const step = (now) => {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = `${Math.round(target * eased)}${suffix}`;
          if (p < 1) requestAnimationFrame(step);
          else el.textContent = `${target}${suffix}`;
        };
        requestAnimationFrame(step);
        obs.unobserve(el);
      });
    }, { threshold: 0.4 });
    countUpEls.forEach((el) => countObserver.observe(el));
  }

  /* ==========================================================================
     17. AUTOMATIC "LAST UPDATED" POP-UP MESSAGE ON PAGE OPEN
     ========================================================================== */
  const lastUpdatedPopup = document.getElementById('lastUpdatedPopup');
  const lastUpdatedCloseBtn = document.getElementById('lastUpdatedCloseBtn');
  const lastUpdatedOkBtn = document.getElementById('lastUpdatedOkBtn');
  const lastUpdatedBackdrop = document.getElementById('lastUpdatedBackdrop');

  if (lastUpdatedPopup) {
    const showLastUpdatedPopup = () => {
      lastUpdatedPopup.classList.add('is-visible');
      lastUpdatedPopup.setAttribute('aria-hidden', 'false');
    };

    const closeLastUpdatedPopup = () => {
      lastUpdatedPopup.classList.remove('is-visible');
      lastUpdatedPopup.setAttribute('aria-hidden', 'true');
    };

    if (reducedMotionTilt) {
      showLastUpdatedPopup();
    } else {
      requestAnimationFrame(() => {
        setTimeout(showLastUpdatedPopup, 220);
      });
    }

    if (lastUpdatedCloseBtn) {
      lastUpdatedCloseBtn.addEventListener('click', closeLastUpdatedPopup);
    }
    if (lastUpdatedOkBtn) {
      lastUpdatedOkBtn.addEventListener('click', closeLastUpdatedPopup);
    }
    if (lastUpdatedBackdrop) {
      lastUpdatedBackdrop.addEventListener('click', closeLastUpdatedPopup);
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lastUpdatedPopup.classList.contains('is-visible')) {
        closeLastUpdatedPopup();
      }
    });
  }

  // Interactive Mobile Touch Hover & Spotlight Engine (scroll-safe)
  const TOUCH_HOVER_SELECTOR = [
    '.nav-brand', '.nav-link', '.theme-toggle-btn', '.lang-btn', '.nav-cta-btn',
    '.mobile-nav-link', '.mobile-lang-btn', '.mobile-theme-toggle-btn',
    '.hero-eyebrow-pill', '.stage-status-pill', '.hero-portrait-frame',
    '.stage-metrics-strip > div', '.stage-spec-tile', '.domain-pill',
    '.capability-card', '.bento-tile', '.project-chapter', '.filter-tab',
    '.media-tab', '.project-badge', '.spec-pill', '.skill-card',
    '.skill-badge-tag', '.edu-spec-entry', '.cert-card', '.gallery-item',
    '.contact-tile', '.explore-page-card', '.hero-dir-pill', '.journey-pill', '.journey-step-btn', '.dock-item', '.breadcrumb-home-link', '.btn', '.btn-chevron-link', '.quicklook-trigger-btn',
    '.audio-pill-btn', '.ai-assistant-pill-btn', '.ai-prompt-chip',
    '.ai-action-btn', '.ai-ctrl-btn', '.ai-send-btn', '.footer-nav-links a',
    '.back-to-top-btn', '.lightbox-zoom-toggle-btn', '.lightbox-close-btn',
    '.lightbox-nav-btn', '.sheet-close-btn', '.last-updated-close-btn'
  ].join(', ');

  if (!reducedMotionTilt && ('ontouchstart' in window || navigator.maxTouchPoints > 0)) {
    let activeTouchEl = null;
    let touchReleaseTimer = null;
    let touchStartX = 0;
    let touchStartY = 0;
    let touchScrolled = false;

    const clearTouchHover = () => {
      if (touchReleaseTimer) {
        clearTimeout(touchReleaseTimer);
        touchReleaseTimer = null;
      }
      if (activeTouchEl) {
        activeTouchEl.classList.remove('is-touch-active');
        activeTouchEl = null;
      }
    };

    document.addEventListener('touchstart', (e) => {
      const target = e.target && e.target.closest ? e.target.closest(TOUCH_HOVER_SELECTOR) : null;
      if (!target) {
        clearTouchHover();
        return;
      }
      const touch = e.touches && e.touches[0];
      if (!touch) return;
      clearTouchHover();
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
      touchScrolled = false;
      activeTouchEl = target;

      if (target.matches('.bento-tile, .skill-card, .contact-tile, .cert-card, .project-chapter')) {
        const rect = target.getBoundingClientRect();
        target.style.setProperty('--mouse-x', `${(touch.clientX - rect.left).toFixed(0)}px`);
        target.style.setProperty('--mouse-y', `${(touch.clientY - rect.top).toFixed(0)}px`);
      }
      target.classList.add('is-touch-active');
    }, { passive: true });

    document.addEventListener('touchmove', (e) => {
      if (!activeTouchEl) return;
      const touch = e.touches && e.touches[0];
      if (!touch) return;
      const dx = Math.abs(touch.clientX - touchStartX);
      const dy = Math.abs(touch.clientY - touchStartY);
      if (dx > 10 || dy > 10) {
        touchScrolled = true;
        clearTouchHover();
      }
    }, { passive: true });

    const scheduleTouchRelease = () => {
      if (!activeTouchEl) return;
      if (touchScrolled) {
        clearTouchHover();
        return;
      }
      const el = activeTouchEl;
      if (touchReleaseTimer) clearTimeout(touchReleaseTimer);
      touchReleaseTimer = setTimeout(() => {
        el.classList.remove('is-touch-active');
        if (activeTouchEl === el) activeTouchEl = null;
        touchReleaseTimer = null;
      }, 280);
    };

    document.addEventListener('touchend', scheduleTouchRelease, { passive: true });
    document.addEventListener('touchcancel', clearTouchHover, { passive: true });
  }

  console.log('⚡ Mugilan Saravana Perumal Engineering Portfolio initialized successfully with 9 languages and AI Assistant.');
});
