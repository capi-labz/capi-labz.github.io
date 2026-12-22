/**
 * CAPI Technologies - Main Application Controller
 * Handles interactive experiences:
 * - Animated Hero Particle Canvas
 * - Light & Dark Theme Switcher (Navbar Companion Toggle)
 * - 3D Fanned Card Deck Layout & Grid View Mode Switcher
 * - Craft Tradition Filtering & 3D Flippable Cards
 * - Reliability Principle Rail Laser & Spotlight Tracking
 * - Smooth Telemetry Rolling Number Counters
 * - Future Direction Milestone Filtering
 * - Contact Modal & Email Clipboard Helpers
 */

document.addEventListener('DOMContentLoaded', () => {
  initSplashScreen();
  initNavbarScroll();
  initMobileNav();
  initActiveNavHighlight();
  initHeroCanvas();
  initThemeController();
  initCraftViewAndDeck();
  initPrincipleRailInteractive();
  initStatCounters();
  initFutureFilters();
  initRetroTelevision();
  initContactModal();
  initEmailCopy();
  initSurveyCards();
  initScrollReveal();
  initRouteErrorHandler();
  initMemoTimePortal();
  initChristmasSnowfall();
});

/* ==========================================================================
   1. NAVBAR SCROLL & MOBILE MENU CONTROLLERS
   ========================================================================== */
function initNavbarScroll() {
  const navbar = document.querySelector('header.navbar');
  if (!navbar) return;

  const handleScroll = () => {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
}

function initMobileNav() {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!toggleBtn || !mobileMenu) return;

  toggleBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
  });

  // Close on nav link click
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
    });
  });
}

function initActiveNavHighlight() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
            link.classList.add('text-[#0066FF]', 'dark:text-blue-400');
          } else {
            link.classList.remove('active');
            link.classList.remove('text-[#0066FF]', 'dark:text-blue-400');
          }
        });
      }
    });
  }, { rootMargin: '-30% 0px -60% 0px' });

  sections.forEach(section => observer.observe(section));
}

/* ==========================================================================
   2. HERO INTERACTIVE PARTICLE CANVAS
   ========================================================================== */
function initHeroCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    const parent = canvas.parentElement || document.getElementById('overview');
    if (!parent) return;
    width = canvas.width = parent.offsetWidth;
    height = canvas.height = parent.offsetHeight;
  }

  window.addEventListener('resize', resize, { passive: true });
  resize();

  class Particle {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.7;
      this.vy = (Math.random() - 0.5) * 0.7;
      this.radius = Math.random() * 2 + 1.2;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;
    }
    draw() {
      const isDark = document.documentElement.classList.contains('dark');
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? 'rgba(56, 189, 248, 0.45)' : 'rgba(0, 102, 255, 0.35)';
      ctx.fill();
    }
  }

  const particleCount = Math.min(38, Math.max(16, Math.floor(width / 35)));
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  function animate() {
    if (prefersReducedMotion) return;
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();

      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 125) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          const isDark = document.documentElement.classList.contains('dark');
          const alpha = 0.2 * (1 - dist / 125);
          ctx.strokeStyle = isDark ? `rgba(56, 189, 248, ${alpha})` : `rgba(0, 102, 255, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(animate);
  }

  animate();
}

/* ==========================================================================
   3. THEME CONTROLLER (Light & Dark Theme Switcher)
   ========================================================================== */
function initThemeController() {
  const navToggle = document.getElementById('nav-theme-toggle');

  // Realistic mechanical toggle switch sound via Web Audio API
  function playSwitchClick() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(36, ctx.currentTime + 0.04);
      
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } catch (e) {}
  }

  function updateTooltip(isDark) {
    if (navToggle) {
      navToggle.setAttribute('title', isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme');
    }
  }

  function applyTheme(theme, playSound = false) {
    const isDark = theme === 'dark';
    
    if (isDark) {
      document.documentElement.classList.add('dark');
      try { localStorage.setItem('capi-theme', 'dark'); } catch(e) {}
    } else {
      document.documentElement.classList.remove('dark');
      try { localStorage.setItem('capi-theme', 'light'); } catch(e) {}
    }

    updateTooltip(isDark);

    if (playSound) {
      playSwitchClick();
    }
  }

  function toggleTheme() {
    const isDark = document.documentElement.classList.contains('dark');
    applyTheme(isDark ? 'light' : 'dark', true);
  }

  // Load saved preference (defaults to light mode)
  try {
    const savedTheme = localStorage.getItem('capi-theme');
    if (savedTheme) {
      applyTheme(savedTheme, false);
    } else {
      applyTheme('light', false);
    }
  } catch(e) {
    applyTheme('light', false);
  }

  // Click on Navbar theme toggle button
  if (navToggle) {
    navToggle.addEventListener('click', toggleTheme);
  }
}

/* ==========================================================================
   4. CRAFT DISPLAY VIEW OPTIONS & 3D FANNED DECK INTERACTION
   ========================================================================== */
function initCraftViewAndDeck() {
  const container = document.querySelector('.card-hand-container');
  const cardWrappers = document.querySelectorAll('.card-wrapper');
  const viewDeckBtn = document.getElementById('view-mode-deck');
  const viewGridBtn = document.getElementById('view-mode-grid');
  const craftFilterBtns = document.querySelectorAll('.craft-filter-btn');

  if (!container || !cardWrappers.length) return;

  // ─── A. View Mode Switcher (Deck vs Grid) ─────────────────────────────
  function setViewMode(mode) {
    // Reset any flipped/active card when switching modes
    cardWrappers.forEach(w => {
      w.classList.remove('is-active');
      const c = w.querySelector('.use-case-card');
      if (c) c.classList.remove('is-flipped');
    });
    container.classList.remove('has-active');

    if (mode === 'grid') {
      container.classList.add('grid-mode');
      if (viewGridBtn) {
        viewGridBtn.classList.add('active');
        viewGridBtn.setAttribute('aria-pressed', 'true');
      }
      if (viewDeckBtn) {
        viewDeckBtn.classList.remove('active');
        viewDeckBtn.setAttribute('aria-pressed', 'false');
      }
    } else {
      container.classList.remove('grid-mode');
      if (viewDeckBtn) {
        viewDeckBtn.classList.add('active');
        viewDeckBtn.setAttribute('aria-pressed', 'true');
      }
      if (viewGridBtn) {
        viewGridBtn.classList.remove('active');
        viewGridBtn.setAttribute('aria-pressed', 'false');
      }
    }
  }

  if (viewDeckBtn) {
    viewDeckBtn.addEventListener('click', () => setViewMode('deck'));
  }
  if (viewGridBtn) {
    viewGridBtn.addEventListener('click', () => setViewMode('grid'));
  }

  // ─── B. Category Filter Buttons ────────────────────────────────────────
  craftFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      craftFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-craft-filter') || 'all';

      cardWrappers.forEach(wrapper => {
        const cat = wrapper.getAttribute('data-category');
        if (filter === 'all' || cat === filter) {
          wrapper.classList.remove('filtered-out');
        } else {
          wrapper.classList.add('filtered-out');
        }
      });

      // If user filters to 1 card in deck mode, switch to grid mode cleanly
      const visibleCount = Array.from(cardWrappers).filter(w => !w.classList.contains('filtered-out')).length;
      if (visibleCount <= 2 && !container.classList.contains('grid-mode')) {
        // keep fanned or centered
      }
    });
  });

  // ─── C. 3D Card Draw & Flip Events ────────────────────────────────────
  cardWrappers.forEach(wrapper => {
    const card = wrapper.querySelector('.use-case-card');
    const putBackBtn = wrapper.querySelector('.put-back-btn');

    // Click card to draw into center & flip in 3D
    wrapper.addEventListener('click', (e) => {
      // Don't draw if user clicks put-back button or a modal trigger
      if (e.target.closest('.put-back-btn') || e.target.closest('a') || e.target.closest('button')) {
        return;
      }

      const isActive = wrapper.classList.contains('is-active');

      // Reset all other cards
      cardWrappers.forEach(w => {
        w.classList.remove('is-active');
        const c = w.querySelector('.use-case-card');
        if (c) c.classList.remove('is-flipped');
      });

      if (!isActive) {
        wrapper.classList.add('is-active');
        if (card) card.classList.add('is-flipped');
        container.classList.add('has-active');
      } else {
        container.classList.remove('has-active');
      }
    });

    // Put Back button returns card to deck
    if (putBackBtn) {
      putBackBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        wrapper.classList.remove('is-active');
        if (card) card.classList.remove('is-flipped');
        container.classList.remove('has-active');
      });
    }
  });

  // Click outside craft section returns active card
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#craft') && !e.target.closest('#contact-modal')) {
      cardWrappers.forEach(w => {
        w.classList.remove('is-active');
        const c = w.querySelector('.use-case-card');
        if (c) c.classList.remove('is-flipped');
      });
      container.classList.remove('has-active');
    }
  });
}

/* ==========================================================================
   5. RELIABILITY PRINCIPLE RAIL LASER & SPOTLIGHT CONSOLE
   ========================================================================== */
function initPrincipleRailInteractive() {
  const consoleEl = document.querySelector('.reliability-console');
  if (!consoleEl) return;

  const laserBeam = consoleEl.querySelector('.reliability-laser-beam');
  const stages = consoleEl.querySelectorAll('.reliability-stage');

  // Spotlight mousemove tracking inside the console
  consoleEl.addEventListener('mousemove', (e) => {
    const rect = consoleEl.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    consoleEl.style.setProperty('--mouse-x', `${x}px`);
    consoleEl.style.setProperty('--mouse-y', `${y}px`);

    if (laserBeam) {
      const beamX = Math.max(0, Math.min(rect.width - 140, x - 70));
      laserBeam.style.left = `${beamX}px`;
      laserBeam.style.opacity = '1';
    }
  });

  consoleEl.addEventListener('mouseleave', () => {
    if (laserBeam) {
      laserBeam.style.opacity = '0.4';
    }
  });

  // Reveal stages sequentially on scroll into view
  if (stages.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          stages.forEach((stage, idx) => {
            setTimeout(() => {
              stage.classList.add('is-revealed');
            }, idx * 90);
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    observer.observe(consoleEl);
  }
}

/* ==========================================================================
   6. ROLLING TELEMETRY STATS COUNTER ANIMATION
   ========================================================================== */
function initStatCounters() {
  const counterEls = document.querySelectorAll('.counter-val');
  if (!counterEls.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const animateCounter = (el) => {
    const target = parseFloat(el.getAttribute('data-target')) || 0;
    const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    const prefix = el.getAttribute('data-prefix') || '';
    const suffix = el.getAttribute('data-suffix') || '';

    if (prefersReducedMotion) {
      el.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
      return;
    }

    const duration = 1400; // ms
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const current = target * easeProgress;

      el.textContent = `${prefix}${current.toFixed(decimals)}${suffix}`;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
      }
    }

    requestAnimationFrame(update);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        counterEls.forEach((counter) => animateCounter(counter));
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  const metricsSection = document.getElementById('metrics');
  if (metricsSection) {
    observer.observe(metricsSection);
  }
}

/* ==========================================================================
   7. FUTURE DIRECTION MILESTONE FILTERING
   ========================================================================== */
function initFutureFilters() {
  const filterBtns = document.querySelectorAll('.future-filter-btn');
  const futureCards = document.querySelectorAll('.future-card');
  if (!filterBtns.length || !futureCards.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-future-filter') || 'all';

      futureCards.forEach(card => {
        const phase = card.getAttribute('data-phase');
        if (filter === 'all' || phase === filter) {
          card.classList.remove('filtered-out');
        } else {
          card.classList.add('filtered-out');
        }
      });
    });
  });
}

/* ==========================================================================
   8. CONTACT MODAL & CLIPBOARD HELPERS
   ========================================================================== */
function initContactModal() {
  const modal = document.getElementById('contact-modal');
  const openBtns = document.querySelectorAll('.open-contact-modal');
  const closeBtns = document.querySelectorAll('.close-contact-modal, #close-modal-btn');
  const form = document.getElementById('contact-form');

  if (!modal) return;

  const openModal = (e) => {
    if (e) e.preventDefault();
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    const firstInput = modal.querySelector('input');
    if (firstInput) setTimeout(() => firstInput.focus(), 60);
  };

  const closeModal = () => {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  };

  openBtns.forEach(btn => btn.addEventListener('click', openModal));
  closeBtns.forEach(btn => btn.addEventListener('click', closeModal));

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const nameInput = document.getElementById('contact-name');
      const emailInput = document.getElementById('contact-email');
      const topicInput = document.getElementById('contact-topic');
      const msgInput = document.getElementById('contact-msg');

      const name = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const topicText = topicInput ? topicInput.options[topicInput.selectedIndex].text : 'General Inquiry';
      const msg = msgInput ? msgInput.value.trim() : '';

      const originalText = submitBtn ? submitBtn.innerHTML : 'Send Message ➔';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
          <span class="inline-flex items-center gap-2">
            <svg class="animate-spin w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Connecting...</span>
          </span>`;
      }

      // Automatically dispatch message directly to capitechnoteam@gmail.com
      const payload = {
        name: name,
        email: email,
        category: topicText,
        message: msg,
        _subject: `New CAPI Inquiry: [${topicText}] from ${name}`,
        _template: 'table'
      };

      try {
        const response = await fetch('https://formsubmit.co/ajax/capitechnoteam@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        const result = await response.json().catch(() => ({}));

        if (response.ok && (result.success === 'true' || result.success === true)) {
          closeModal();
          showToast('Message sent directly to capitechnoteam@gmail.com!');
          form.reset();
        } else {
          // Reliable fallback to mailto draft if external service requires initial activation
          fallbackMailto(topicText, name, email, msg);
        }
      } catch (err) {
        // Fallback to client mailto if offline or blocked
        fallbackMailto(topicText, name, email, msg);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
        }
      }
    });
  }
}

function fallbackMailto(topicText, name, email, msg) {
  const modal = document.getElementById('contact-modal');
  if (modal) modal.classList.remove('active');
  document.body.style.overflow = '';
  showToast('Opening email client for capitechnoteam@gmail.com...');
  const mailSubject = encodeURIComponent(`CAPI Inquiry: ${topicText} - ${name}`);
  const mailBody = encodeURIComponent(
    `Hello CAPI Technologies Team,\n\n${msg}\n\n---\nSender Name: ${name}\nSender Email: ${email}\nInquiry Category: ${topicText}`
  );
  window.location.href = `mailto:capitechnoteam@gmail.com?subject=${mailSubject}&body=${mailBody}`;
  const form = document.getElementById('contact-form');
  if (form) form.reset();
}

function initEmailCopy() {
  const copyBtn = document.getElementById('copy-email-btn');
  if (!copyBtn) return;

  copyBtn.addEventListener('click', () => {
    const email = 'capitechnoteam@gmail.com';
    navigator.clipboard.writeText(email).then(() => {
      showToast(`Copied official team email: ${email}`);
    }).catch(() => {
      showToast(`Team email: ${email}`);
    });
  });
}

function showToast(message) {
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toast-text');
  if (!toast || !toastText) return;

  toastText.textContent = message;
  toast.classList.remove('opacity-0', 'pointer-events-none');
  toast.classList.add('opacity-100');

  setTimeout(() => {
    toast.classList.remove('opacity-100');
    toast.classList.add('opacity-0', 'pointer-events-none');
  }, 3500);
}


/* ==========================================================================
   9. VINTAGE RETRO CRT TELEVISION 4-CHANNEL CONTROLLER
   ========================================================================== */
function initRetroTelevision() {
  const channelKnob = document.getElementById('tv-channel-knob');
  const tuneKnob = document.getElementById('tv-tune-knob');
  const tvGif = document.getElementById('tv-screen-gif');
  const channelLabel = document.getElementById('tv-channel-label');
  const tickerText = document.getElementById('tv-ticker-text');
  const crtStatic = document.getElementById('crt-static');
  const presetBtns = document.querySelectorAll('.tv-channel-preset');

  if (!tvGif) return;

  const tvChannels = [
    {
      id: 1,
      title: 'CH 01  CERAMICS',
      gif: 'assests/Blue Husky’s Pottery.gif',
      alt: 'CAPI Craft Mascot - Ceramics & Pottery Artistry',
      ticker: '✦ THE ART OF THE MAKER ✦ CERAMICS & CLAY ARTISTRY ✦ AUTHENTIC PROVENANCE ✦ TRADITIONAL CREATORS ✦'
    },
    {
      id: 2,
      title: 'CH 02  TEXTILES',
      gif: 'assests/Blue Husky Tailor.gif',
      alt: 'CAPI Craft Mascot - Heritage Textiles & Tailoring',
      ticker: '✦ THE ART OF THE MAKER ✦ HERITAGE TEXTILES & TAILORING ✦ GLOBAL DISCOVERY ✦ MASTER WEAVERS ✦'
    },
    {
      id: 3,
      title: 'CH 03  WOODCRAFT',
      gif: 'assests/Blue Foxy Woodworking.gif',
      alt: 'CAPI Craft Mascot - Fine Woodcraft & Joinery',
      ticker: '✦ THE ART OF THE MAKER ✦ FINE WOODCRAFT & JOINERY ✦ ENDURING HERITAGE ✦ MINDFUL CREATION ✦'
    },
    {
      id: 4,
      title: 'CH 04  PAINTING',
      gif: 'assests/Blue Husky’s Painting.gif',
      alt: 'CAPI Craft Mascot - Traditional Art & Painting',
      ticker: '✦ THE ART OF THE MAKER ✦ TRADITIONAL ART & PAINTING ✦ CULTURAL HERITAGE ✦ DIGITAL PATHWAYS ✦'
    }
  ];

  let currentChannel = 1;
  let knobRotation = 0;
  let tuneAngle = 0;

  // Mechanical switch audio click via Web Audio API
  function playKnobClick(freq = 240) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.035);
      
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.035);
    } catch (e) {}
  }

  function setChannel(channelId) {
    const channel = tvChannels.find(c => c.id === channelId) || tvChannels[0];
    currentChannel = channel.id;

    // Rotate knob to correspond to 4 channel positions (0°, 90°, 180°, 270°)
    knobRotation = (channel.id - 1) * 90;
    if (channelKnob) {
      channelKnob.style.transform = `rotate(${knobRotation}deg)`;
    }

    playKnobClick(240 + channel.id * 30);

    // Momentary CRT Static Noise Flash on channel switch
    if (crtStatic) {
      crtStatic.classList.add('active');
      setTimeout(() => {
        crtStatic.classList.remove('active');
      }, 140);
    }

    // Update Mascot GIF
    tvGif.src = channel.gif;
    tvGif.alt = channel.alt;

    // Update Realistic Green Phosphor OSD Label (No green dot)
    if (channelLabel) {
      channelLabel.textContent = channel.title;
    }

    // Update Bottom Marquee Chyron
    if (tickerText) {
      tickerText.innerHTML = `<span>${channel.ticker}</span>`;
    }

    // Update Preset Buttons Active State
    presetBtns.forEach(btn => {
      const btnCh = parseInt(btn.getAttribute('data-tv-channel'), 10);
      if (btnCh === currentChannel) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  // Rotary Knob Click: cycle to next channel
  if (channelKnob) {
    channelKnob.addEventListener('click', () => {
      const nextChannel = (currentChannel % 4) + 1;
      setChannel(nextChannel);
    });
  }

  // Preset Buttons: direct channel jump
  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const ch = parseInt(btn.getAttribute('data-tv-channel'), 10);
      if (ch && ch !== currentChannel) {
        setChannel(ch);
      }
    });
  });

  // Fine Tuning Knob Click
  if (tuneKnob) {
    tuneKnob.addEventListener('click', () => {
      tuneAngle += 45;
      tuneKnob.style.transform = `rotate(${tuneAngle}deg)`;
      playKnobClick(400);

      if (crtStatic) {
        crtStatic.classList.add('active');
        setTimeout(() => crtStatic.classList.remove('active'), 80);
      }
    });
  }
}

/* ==========================================================================
   10. REFINED INTRO / SPLASH SCREEN CONTROLLER
   Features Blue Husky intro GIF as the central loading character (No CAPI logo)
   ========================================================================== */
function initSplashScreen() {
  const splash = document.getElementById('splash-screen');
  const progressBar = document.getElementById('splash-progress-bar');
  const percentEl = document.getElementById('splash-percent');
  const skipBtn = document.getElementById('splash-skip-btn');

  if (!splash) return;

  // Lock scroll during splash
  document.body.classList.add('splash-active');
  document.body.style.overflow = 'hidden';

  let isDismissed = false;

  function dismissSplash() {
    if (isDismissed) return;
    isDismissed = true;

    // Smooth fade out & unlock scroll
    splash.classList.add('splash-hidden');
    document.body.classList.remove('splash-active');
    document.body.style.overflow = '';

    // Remove from layout after fade animation completes
    setTimeout(() => {
      splash.style.display = 'none';
    }, 600);
  }

  // Smooth simulated progress from 0% to 100% over ~1.8 seconds
  const totalDuration = 1800; // ms
  const startTime = performance.now();

  function updateProgress(currentTime) {
    if (isDismissed) return;

    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / totalDuration, 1);

    // Ease-out curve for natural deceleration towards 100%
    const eased = 1 - Math.pow(1 - progress, 2);
    const percent = Math.round(eased * 100);

    if (progressBar) {
      progressBar.style.width = `${percent}%`;
    }
    if (percentEl) {
      percentEl.textContent = `${percent}%`;
    }

    if (progress < 1) {
      requestAnimationFrame(updateProgress);
    } else {
      // Hold 100% state for 140ms then smoothly dismiss
      setTimeout(dismissSplash, 140);
    }
  }

  requestAnimationFrame(updateProgress);

  // Skip button click
  if (skipBtn) {
    skipBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dismissSplash();
    });
  }

  // Allow clicking anywhere on splash to enter immediately
  splash.addEventListener('click', () => {
    dismissSplash();
  });

  // Keyboard shortcuts (Escape, Enter, Space) to skip
  window.addEventListener('keydown', (e) => {
    if (!isDismissed && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) {
      dismissSplash();
    }
  }, { once: true });
}

/* ==========================================================================
   14. SCROLL REVEAL CONTROLLER
   - Lightweight IntersectionObserver for viewport entry
   - Staggered reveals (heading -> paragraph -> cards)
   - Triggers once per page load and maintains visibility
   - Respects prefers-reduced-motion and provides focus-within / JS-free fallback
   ========================================================================== */
function initScrollReveal() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealElements = document.querySelectorAll('.reveal-item');

  if (!revealElements.length) return;

  // If user prefers reduced motion or browser does not support IntersectionObserver, reveal immediately
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach(el => el.classList.add('is-visible'));
    return;
  }

  // Enable animation mode on root element
  document.documentElement.classList.add('js-reveal');

  // Early trigger threshold: rootMargin triggers when element enters lower 10% of viewport
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, {
    root: null,
    rootMargin: '0px 0px -40px 0px',
    threshold: 0.08
  });

  revealElements.forEach(el => {
    observer.observe(el);

    // Ensure keyboard focus immediately reveals content
    el.addEventListener('focusin', () => {
      el.classList.add('is-visible');
      observer.unobserve(el);
    }, { passive: true });
  });
}

/* ==========================================================================
   10. INTERACTIVE 3D PERSPECTIVE FOR SURVEY FOX PAW CARDS
   ========================================================================== */
function initSurveyCards() {
  const interactiveItems = document.querySelectorAll('.fox-paw-card');
  if (!interactiveItems.length) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  interactiveItems.forEach(item => {
    let bounds = null;
    let rafId = null;

    const updateBounds = () => {
      bounds = item.getBoundingClientRect();
    };

    item.addEventListener('mouseenter', updateBounds, { passive: true });

    item.addEventListener('mousemove', (e) => {
      if (!bounds) updateBounds();
      const mouseX = e.clientX - bounds.left;
      const mouseY = e.clientY - bounds.top;

      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const normX = (mouseX / bounds.width - 0.5) * 2; // -1 to 1
        const normY = (mouseY / bounds.height - 0.5) * 2; // -1 to 1

        const tiltX = -normY * 3.0; // Restrained, elegant 3.0deg max
        const tiltY = normX * 3.0;

        item.style.transform = `perspective(1000px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translateZ(2px)`;
      });
    }, { passive: true });

    item.addEventListener('mouseleave', () => {
      if (rafId) cancelAnimationFrame(rafId);
      item.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
      bounds = null;
    });
  });
}

/* ==========================================================================
   14. ROUTE ERROR & 404 CONTROLLER (Mascot Guided Navigation)
   ========================================================================== */
function initRouteErrorHandler() {
  const modal = document.getElementById('route-error-modal');
  const slugEl = document.getElementById('route-error-slug');
  const closeBtn = document.getElementById('close-route-error-btn');
  const homeBtn = document.getElementById('route-error-home-btn');
  const craftBtn = document.getElementById('route-error-craft-btn');

  if (!modal) return;

  function openRouteError(route) {
    if (slugEl) slugEl.textContent = route || '#unknown';
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeRouteError() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
    // Clear invalid hash from browser URL without reloading
    if (window.location.hash) {
      try {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (e) {}
    }
  }

  // Global programmatic helper for any route / 404 failure
  window.showRouteError = function(route) {
    openRouteError(route);
  };

  function validateCurrentRoute() {
    const hash = window.location.hash;
    if (!hash || hash === '#' || hash === '#overview' || hash === '#splash-screen') return;

    try {
      const cleanId = hash.replace(/^#/, '');
      const target = document.getElementById(cleanId);
      if (!target) {
        openRouteError(hash);
      }
    } catch (e) {
      openRouteError(hash);
    }
  }

  if (closeBtn) closeBtn.addEventListener('click', closeRouteError);

  if (homeBtn) {
    homeBtn.addEventListener('click', () => {
      closeRouteError();
      const overview = document.getElementById('overview');
      if (overview) {
        overview.scrollIntoView({ behavior: 'smooth' });
        try { history.replaceState(null, '', '#overview'); } catch (e) {}
      }
    });
  }

  if (craftBtn) {
    craftBtn.addEventListener('click', () => {
      closeRouteError();
      const craft = document.getElementById('craft');
      if (craft) {
        craft.scrollIntoView({ behavior: 'smooth' });
        try { history.replaceState(null, '', '#craft'); } catch (e) {}
      }
    });
  }

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeRouteError();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeRouteError();
    }
  });

  window.addEventListener('hashchange', validateCurrentRoute);

  // Validate initial load hash after initial splash completes
  setTimeout(validateCurrentRoute, 1200);
}

/* ==========================================================================
   15. CAPI MEMO LOCKED PORTAL BUBBLE (COMING SOON)
   ========================================================================== */
function initMemoTimePortal() {
  const bubbleBtn = document.getElementById('memo-portal-btn');
  const labelBtn = document.getElementById('memo-portal-label');

  if (!bubbleBtn) return;

  function handleLockedClick(e) {
    if (e) e.preventDefault();
    bubbleBtn.classList.remove('is-locked-shake');
    void bubbleBtn.offsetWidth;
    bubbleBtn.classList.add('is-locked-shake');
    if (typeof showToast === 'function') {
      showToast('CAPI Memo is coming soon!');
    }
  }

  bubbleBtn.addEventListener('click', handleLockedClick);
  if (labelBtn) labelBtn.addEventListener('click', handleLockedClick);
}

/* ==========================================================================
   16. INTERACTIVE CHRISTMAS SNOWFALL (Theme-Aware, Wind & Click Burst)
   ========================================================================== */
function initChristmasSnowfall() {
  const canvas = document.getElementById('christmas-snow-canvas');
  const toggleBtn = document.getElementById('nav-snow-toggle');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let dpr = Math.min(2, window.devicePixelRatio || 1);
  let width = window.innerWidth;
  let height = window.innerHeight;

  function resizeCanvas() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    width = window.innerWidth || document.documentElement.clientWidth || 375;
    height = window.innerHeight || document.documentElement.clientHeight || 667;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();

  let snowEnabled = true;
  try {
    const savedSnow = localStorage.getItem('capi-snow');
    if (savedSnow === 'off') snowEnabled = false;
  } catch (e) {}

  let rafId = null;
  const mouse = { x: -9999, y: -9999, vx: 0, lastX: null };
  let globalWind = 0;
  let windTarget = 0.15;

  const flakes = [];
  const burstFlakes = [];

  function createFlake(randomY = false) {
    const depth = 0.35 + Math.random() * 0.65; // 0.35 (distant) to 1.0 (foreground)
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -18 - Math.random() * 40,
      r: 3.4 + depth * 6.2,
      vy: 0.42 + depth * 1.1,
      vx: (Math.random() - 0.5) * 0.35,
      swayOffset: Math.random() * Math.PI * 2,
      swaySpeed: 0.012 + Math.random() * 0.018,
      swayAmp: 0.32 + depth * 0.55,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.022,
      alpha: 0.35 + depth * 0.55,
      depth,
      variant: Math.floor(Math.random() * 3),
      tintIndex: Math.floor(Math.random() * 3)
    };
  }

  function syncFlakeCount() {
    const targetCount = Math.min(100, Math.max(40, Math.floor(width / 16)));
    while (flakes.length < targetCount) flakes.push(createFlake(true));
    if (flakes.length > targetCount) flakes.length = targetCount;
  }

  // Pre-render 3 realistic crystalline snow shapes x 3 tints per theme for ultra-crisp 60fps
  let spriteThemeKey = null;
  const spriteCache = [];

  function buildSnowSprites(isDark) {
    spriteCache.length = 0;
    const colors = isDark
      ? ['rgba(255, 255, 255, 0.96)', 'rgba(224, 242, 254, 0.92)', 'rgba(125, 211, 252, 0.85)']
      : ['rgba(0, 102, 255, 0.56)', 'rgba(56, 189, 248, 0.68)', 'rgba(100, 116, 139, 0.52)'];

    const size = 64;
    const half = size / 2;
    const rad = 24;

    for (let v = 0; v < 3; v++) {
      const row = [];
      for (let t = 0; t < 3; t++) {
        const off = document.createElement('canvas');
        off.width = size;
        off.height = size;
        const octx = off.getContext('2d');
        octx.translate(half, half);
        octx.strokeStyle = colors[t];
        octx.lineCap = 'round';
        octx.lineJoin = 'round';
        octx.lineWidth = v === 2 ? 2.0 : 2.3;

        octx.beginPath();
        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI) / 3;
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);

          // Main crystal spine
          octx.moveTo(0, 0);
          octx.lineTo(cos * rad, sin * rad);

          if (v === 0) {
            // Classic fern-like dendritic snowflake (two tiers of branches)
            const b1x = cos * rad * 0.45;
            const b1y = sin * rad * 0.45;
            const b2x = cos * rad * 0.74;
            const b2y = sin * rad * 0.74;
            octx.moveTo(b1x, b1y);
            octx.lineTo(b1x + Math.cos(angle + 0.65) * (rad * 0.34), b1y + Math.sin(angle + 0.65) * (rad * 0.34));
            octx.moveTo(b1x, b1y);
            octx.lineTo(b1x + Math.cos(angle - 0.65) * (rad * 0.34), b1y + Math.sin(angle - 0.65) * (rad * 0.34));
            octx.moveTo(b2x, b2y);
            octx.lineTo(b2x + Math.cos(angle + 0.6) * (rad * 0.24), b2y + Math.sin(angle + 0.6) * (rad * 0.24));
            octx.moveTo(b2x, b2y);
            octx.lineTo(b2x + Math.cos(angle - 0.6) * (rad * 0.24), b2y + Math.sin(angle - 0.6) * (rad * 0.24));
          } else if (v === 1) {
            // Stellar plate crystal with inner hexagon & sharp tip chevrons
            const nextA = ((i + 1) * Math.PI) / 3;
            octx.moveTo(cos * rad * 0.35, sin * rad * 0.35);
            octx.lineTo(Math.cos(nextA) * rad * 0.35, Math.sin(nextA) * rad * 0.35);
            const tx = cos * rad * 0.68;
            const ty = sin * rad * 0.68;
            octx.moveTo(tx, ty);
            octx.lineTo(tx + Math.cos(angle + 0.7) * (rad * 0.28), ty + Math.sin(angle + 0.7) * (rad * 0.28));
            octx.moveTo(tx, ty);
            octx.lineTo(tx + Math.cos(angle - 0.7) * (rad * 0.28), ty + Math.sin(angle - 0.7) * (rad * 0.28));
          } else {
            // Delicate needle frost crystal
            const mx = cos * rad * 0.56;
            const my = sin * rad * 0.56;
            octx.moveTo(mx, my);
            octx.lineTo(mx + Math.cos(angle + 0.52) * (rad * 0.32), my + Math.sin(angle + 0.52) * (rad * 0.32));
            octx.moveTo(mx, my);
            octx.lineTo(mx + Math.cos(angle - 0.52) * (rad * 0.32), my + Math.sin(angle - 0.52) * (rad * 0.32));
          }
        }
        octx.stroke();
        row.push(off);
      }
      spriteCache.push(row);
    }
    spriteThemeKey = isDark;
  }

  function drawSnowSprite(x, y, r, rot, alpha, variant, tintIndex, isDark) {
    if (spriteThemeKey !== isDark) {
      buildSnowSprites(isDark);
    }
    const sprite = spriteCache[variant][tintIndex];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.drawImage(sprite, -r, -r, r * 2, r * 2);
    ctx.restore();
  }

  function updateToggleUI() {
    if (!toggleBtn) return;
    if (snowEnabled) {
      toggleBtn.classList.add('bg-blue-50/80', 'dark:bg-sky-950/50', 'border-blue-200', 'dark:border-sky-800/70', 'text-[#0066FF]', 'dark:text-sky-400');
      toggleBtn.classList.remove('bg-slate-50', 'dark:bg-slate-800', 'border-slate-200', 'dark:border-slate-700', 'text-slate-400', 'dark:text-slate-500');
      toggleBtn.setAttribute('title', 'Pause Snowfall');
      toggleBtn.setAttribute('aria-pressed', 'true');
      canvas.style.opacity = '1';
    } else {
      toggleBtn.classList.remove('bg-blue-50/80', 'dark:bg-sky-950/50', 'border-blue-200', 'dark:border-sky-800/70', 'text-[#0066FF]', 'dark:text-sky-400');
      toggleBtn.classList.add('bg-slate-50', 'dark:bg-slate-800', 'border-slate-200', 'dark:border-slate-700', 'text-slate-400', 'dark:text-slate-500');
      toggleBtn.setAttribute('title', 'Enable Snowfall');
      toggleBtn.setAttribute('aria-pressed', 'false');
      canvas.style.opacity = '0';
    }
  }

  function render() {
    if (!snowEnabled) {
      ctx.clearRect(0, 0, width, height);
      rafId = null;
      return;
    }

    ctx.clearRect(0, 0, width, height);
    const isDark = document.documentElement.classList.contains('dark');

    // Gently evolve ambient winter breeze
    globalWind += (windTarget - globalWind) * 0.02;
    mouse.vx *= 0.9;

    const interactRadius = 125;

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.swayOffset += f.swaySpeed;
      f.rot += f.rotSpeed;

      // Cursor / touch interactive wind swirl
      const dx = f.x - mouse.x;
      const dy = f.y - mouse.y;
      const distSq = dx * dx + dy * dy;
      if (distSq < interactRadius * interactRadius && distSq > 1) {
        const dist = Math.sqrt(distSq);
        const force = (1 - dist / interactRadius) * 1.35 * f.depth;
        f.vx += (dx / dist) * force + mouse.vx * 0.035;
        f.vy += (dy / dist) * force * 0.45;
      }

      // Apply gravity, gentle wind sway & velocity damping
      f.vx *= 0.96;
      const baseVy = 0.42 + f.depth * 1.1;
      f.vy += (baseVy - f.vy) * 0.05;

      f.x += f.vx + Math.sin(f.swayOffset) * f.swayAmp + globalWind * f.depth;
      f.y += f.vy;

      // Wrap seamlessly around viewport edges
      if (f.y > height + 20) {
        f.y = -18;
        f.x = Math.random() * width;
        f.vx = 0;
      }
      if (f.x > width + 20) f.x = -20;
      else if (f.x < -20) f.x = width + 20;

      drawSnowSprite(f.x, f.y, f.r, f.rot, f.alpha, f.variant, f.tintIndex, isDark);
    }

    // Update & render interactive click-burst crystalline snowflakes
    for (let i = burstFlakes.length - 1; i >= 0; i--) {
      const bf = burstFlakes[i];
      bf.vx *= 0.96;
      bf.vy += 0.045;
      bf.x += bf.vx;
      bf.y += bf.vy;
      bf.rot += bf.rotSpeed;
      bf.life -= 0.018;

      if (bf.life <= 0) {
        burstFlakes.splice(i, 1);
        continue;
      }

      drawSnowSprite(bf.x, bf.y, bf.r, bf.rot, bf.life * 0.9, bf.variant, bf.tintIndex, isDark);
    }

    rafId = requestAnimationFrame(render);
  }

  function startSnow() {
    syncFlakeCount();
    if (!rafId && snowEnabled) {
      rafId = requestAnimationFrame(render);
    }
  }

  // Track pointer breeze
  window.addEventListener('mousemove', (e) => {
    if (mouse.lastX !== null) {
      mouse.vx = Math.max(-18, Math.min(18, e.clientX - mouse.lastX));
      windTarget = 0.15 + mouse.vx * 0.03;
    }
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.lastX = e.clientX;
  }, { passive: true });

  window.addEventListener('mouseleave', () => {
    mouse.x = -9999;
    mouse.y = -9999;
    mouse.lastX = null;
    windTarget = 0.15;
  });

  window.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) {
      mouse.x = e.touches[0].clientX;
      mouse.y = e.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener('touchend', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  }, { passive: true });

  // Interactive click snowflake burst anywhere on screen
  window.addEventListener('click', (e) => {
    if (!snowEnabled) return;
    if (e.target && e.target.closest && e.target.closest('#nav-snow-toggle')) return;
    const count = 12;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 1.2 + Math.random() * 2.4;
      burstFlakes.push({
        x: e.clientX,
        y: e.clientY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.6,
        r: 4.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.08,
        variant: i % 3,
        tintIndex: i % 3,
        life: 1
      });
    }
  });

  window.addEventListener('resize', () => {
    const newW = window.innerWidth;
    const newH = window.innerHeight;
    if (Math.abs(newW - width) > 2 || Math.abs(newH - height) > 80) {
      resizeCanvas();
      syncFlakeCount();
    }
  });

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      snowEnabled = !snowEnabled;
      try { localStorage.setItem('capi-snow', snowEnabled ? 'on' : 'off'); } catch (e) {}
      updateToggleUI();
      if (snowEnabled) startSnow();
    });
  }

  updateToggleUI();
  if (snowEnabled) startSnow();
}
