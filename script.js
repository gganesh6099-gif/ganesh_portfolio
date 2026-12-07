/* =============================================================
   GANESH PORTFOLIO — script.js
   ============================================================= */

(function initPortfolio() {
  // 0. Minimal White & Blue Flash Screen Intro Controller (~3.7s)
  function initIntroFlash() {
    const intro = document.getElementById('introFlash');
    if (!intro) {
      document.body.classList.remove('intro-active');
      return;
    }

    const skipBtn = document.getElementById('introSkipBtn');
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sectionHashes = ['#about', '#education', '#skills', '#resume', '#certificates', '#projects', '#contact', '#hero'];

    let dismissed = false;
    let safetyTimer = null;

    function dismissIntro(immediate) {
      if (dismissed) return;
      dismissed = true;

      if (safetyTimer) {
        clearTimeout(safetyTimer);
        safetyTimer = null;
      }

      document.body.classList.remove('intro-active');
      document.documentElement.classList.add('intro-skip');

      if (immediate) {
        intro.classList.add('intro-hidden');
        intro.style.display = 'none';
      } else {
        intro.style.transition = 'opacity 0.35s ease, visibility 0.35s ease';
        intro.style.opacity = '0';
        intro.style.pointerEvents = 'none';
        setTimeout(() => {
          intro.classList.add('intro-hidden');
          intro.style.display = 'none';
        }, 360);
      }
    }

    // Skip immediately when deep-linking directly to a portfolio section
    if (sectionHashes.includes(window.location.hash) || document.documentElement.classList.contains('intro-skip')) {
      dismissIntro(true);
      return;
    }

    // Accessible fallback for users who prefer reduced motion
    if (prefersReducedMotion) {
      safetyTimer = setTimeout(() => dismissIntro(false), 950);
      if (skipBtn) {
        skipBtn.addEventListener('click', () => dismissIntro(true));
      }
      return;
    }

    // Non-intrusive Skip button
    if (skipBtn) {
      skipBtn.addEventListener('click', () => dismissIntro(false));
    }

    // CSS fade-out completion listener
    intro.addEventListener('animationend', (e) => {
      if (e.animationName === 'introScreenOut') {
        dismissIntro(true);
      }
    });

    // Hard safety timeout (~3.8s) guarantees unlocking scroll & revealing homepage
    safetyTimer = setTimeout(() => {
      dismissIntro(true);
    }, 3800);
  }

  initIntroFlash();

  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinksContainer = document.getElementById('navLinks');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
  const yearEl = document.getElementById('footerYear');

  // 1. Dynamic Footer Year
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 2. Scroll behavior (Navbar shadow & active section highlight)
  function handleScroll() {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    let current = '';
    const scrollPos = window.scrollY + 140;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // 3. Mobile Navigation Menu Toggle
  if (navToggle && navLinksContainer) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.classList.toggle('open');
      navLinksContainer.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('open');
        navLinksContainer.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 4. Smooth Anchor Link Scrolling
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const navHeight = 70;
        const targetTop = target.getBoundingClientRect().top + window.scrollY - navHeight;

        window.scrollTo({
          top: targetTop,
          behavior: 'smooth'
        });
      }
    });
  });

  // 5. Expandable Certificates Accordion & Lightbox Modal
  function initCertificates() {
    const triggers = document.querySelectorAll('.cert-accordion-trigger');
    const modal = document.getElementById('certModal');
    const modalImg = document.getElementById('modalCertImg');
    const modalTitle = document.getElementById('modalCertTitle');
    const modalIssuer = document.getElementById('modalCertIssuer');
    const modalDesc = document.getElementById('modalCertDesc');
    const modalBadge = document.getElementById('modalCertBadge');
    const modalOpenOriginal = document.getElementById('modalCertOpenOriginal');
    const modalDownload = document.getElementById('modalCertDownload');
    const modalClose = document.getElementById('certModalClose');
    const modalCloseFooter = document.getElementById('certModalCloseFooter');
    const modalBackdrop = document.getElementById('certModalBackdrop');

    // Expand / Collapse Category Accordions (all start collapsed)
    triggers.forEach(trigger => {
      trigger.addEventListener('click', () => {
        const item = trigger.closest('.cert-accordion-item');
        if (!item) return;

        const panelId = trigger.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        const willOpen = !item.classList.contains('is-open');

        item.classList.toggle('is-open', willOpen);
        trigger.setAttribute('aria-expanded', String(willOpen));
        if (panel) {
          panel.setAttribute('aria-hidden', String(!willOpen));
        }
      });
    });

    if (!modal || !modalImg) return;

    let lastFocusedEl = null;

    function openModal(data, sourceEl) {
      lastFocusedEl = sourceEl || null;
      modalImg.src = data.src || '';
      modalImg.alt = (data.title || 'Certificate') + ' Full View';
      modalTitle.textContent = data.title || 'Certificate Preview';
      modalIssuer.textContent = data.issuer || '';
      modalDesc.textContent = data.desc || '';
      modalBadge.textContent = data.badge || 'Verified Credential';

      if (modalOpenOriginal) {
        modalOpenOriginal.href = data.src || '#';
      }

      if (modalDownload) {
        if (data.download) {
          modalDownload.href = data.download;
          modalDownload.setAttribute('download', data.downloadName || '');
          modalDownload.style.display = 'inline-flex';
        } else {
          modalDownload.removeAttribute('href');
          modalDownload.style.display = 'none';
        }
      }

      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';

      if (modalClose) {
        modalClose.focus();
      }
    }

    function closeModal() {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (modalImg) modalImg.src = '';
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        lastFocusedEl.focus();
        lastFocusedEl = null;
      }
    }

    // Open modal when clicking an individual certificate name row
    document.querySelectorAll('.cert-list-row').forEach(row => {
      row.addEventListener('click', () => {
        openModal({
          src: row.getAttribute('data-cert-src'),
          download: row.getAttribute('data-cert-download'),
          downloadName: row.getAttribute('data-cert-download-name'),
          title: row.getAttribute('data-cert-title'),
          issuer: row.getAttribute('data-cert-issuer'),
          desc: row.getAttribute('data-cert-meta'),
          badge: row.getAttribute('data-cert-badge')
        }, row);
      });
    });

    // Close handlers
    if (modalClose) {
      modalClose.addEventListener('click', closeModal);
    }
    if (modalCloseFooter) {
      modalCloseFooter.addEventListener('click', closeModal);
    }
    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', closeModal);
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('active')) {
        closeModal();
      }
    });
  }

  initCertificates();

  // 6. Minimal Blue & White Animated Background Particles & Subtle Mouse Interaction
  function initAmbientBackground() {
    const canvas = document.getElementById('ambientParticlesCanvas');
    const parallaxEl = document.getElementById('ambientParallax');
    if (!canvas || !canvas.getContext) return;

    const ctx = canvas.getContext('2d');
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

    let width = 0;
    let height = 0;
    let rafId = null;

    // Desktop-only subtle cursor state
    const pointer = {
      active: false,
      x: 0,
      y: 0,
      normX: 0,
      normY: 0,
      curNormX: 0,
      curNormY: 0
    };

    const palette = [
      'rgba(2, 132, 199, ',   // #0284c7
      'rgba(56, 189, 248, ',  // #38bdf8
      'rgba(14, 165, 233, ',  // #0ea5e9
      'rgba(37, 99, 235, '    // #2563eb
    ];

    let particles = [];

    function createParticles() {
      const targetCount = width <= 768
        ? 16
        : Math.min(34, Math.max(20, Math.floor(width / 44)));

      particles = [];
      for (let i = 0; i < targetCount; i++) {
        const radius = 1.6 + Math.random() * 2.4;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: radius,
          speedY: -(0.14 + Math.random() * 0.28),
          speedX: (Math.random() - 0.5) * 0.16,
          swayAmp: 0.18 + Math.random() * 0.25,
          swayFreq: 0.008 + Math.random() * 0.012,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.12 + Math.random() * 0.22,
          color: palette[Math.floor(Math.random() * palette.length)],
          vxOffset: 0,
          vyOffset: 0
        });
      }
    }

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (particles.length === 0) {
        createParticles();
      } else if ((width <= 768 && particles.length > 20) || (width > 768 && particles.length < 20)) {
        createParticles();
      }
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    // Reduced-motion users get one crisp static frame of soft particles without animation loop
    if (prefersReducedMotion) {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color + p.alpha + ')';
        ctx.fill();
      }
      return;
    }

    // Interactive mouse effect only on fine-pointer desktop devices
    if (isFinePointer) {
      window.addEventListener('mousemove', (e) => {
        if (window.innerWidth <= 768) return;
        pointer.active = true;
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.normX = (e.clientX / width - 0.5) * 2;
        pointer.normY = (e.clientY / height - 0.5) * 2;
      }, { passive: true });

      document.addEventListener('mouseleave', () => {
        pointer.active = false;
        pointer.normX = 0;
        pointer.normY = 0;
      });
    }

    function renderFrame() {
      if (document.hidden) {
        rafId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      // Smooth damped parallax for blurred gradient blobs on desktop
      if (isFinePointer && parallaxEl && width > 768) {
        pointer.curNormX += (pointer.normX - pointer.curNormX) * 0.04;
        pointer.curNormY += (pointer.normY - pointer.curNormY) * 0.04;
        const shiftX = (pointer.curNormX * -14).toFixed(2);
        const shiftY = (pointer.curNormY * -14).toFixed(2);
        parallaxEl.style.transform = `translate3d(${shiftX}px, ${shiftY}px, 0)`;
      }

      const mouseInfluenceRadius = 135;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += p.swayFreq;

        const swayX = Math.sin(p.phase) * p.swayAmp;
        p.x += p.speedX + swayX;
        p.y += p.speedY;

        // Subtle interactive drift away from desktop cursor
        if (pointer.active && isFinePointer && width > 768) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < mouseInfluenceRadius * mouseInfluenceRadius && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / mouseInfluenceRadius) * 0.45;
            p.vxOffset += (dx / dist) * force;
            p.vyOffset += (dy / dist) * force;
          }
        }

        // Smooth friction decay on cursor offset
        p.vxOffset *= 0.92;
        p.vyOffset *= 0.92;
        p.x += p.vxOffset;
        p.y += p.vyOffset;

        // Wrap particles smoothly around viewport edges
        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        } else if (p.y > height + 12) {
          p.y = -12;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        const pulseAlpha = Math.max(0.08, Math.min(0.36, p.alpha + Math.sin(p.phase * 1.3) * 0.06));

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color + pulseAlpha.toFixed(3) + ')';
        ctx.fill();
      }

      rafId = requestAnimationFrame(renderFrame);
    }

    function startLoop() {
      if (!rafId && !document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        startLoop();
      }
    });

    startLoop();
  }

  initAmbientBackground();

})();
