/* =============================================================
   GANESH PORTFOLIO — script.js
   ============================================================= */

(function initPortfolio() {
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

  // 5. Certificate Lightbox Modal & Category Filters
  function initCertificates() {
    const modal = document.getElementById('certModal');
    const modalImg = document.getElementById('modalCertImg');
    const modalTitle = document.getElementById('modalCertTitle');
    const modalIssuer = document.getElementById('modalCertIssuer');
    const modalDesc = document.getElementById('modalCertDesc');
    const modalBadge = document.getElementById('modalCertBadge');
    const modalOpenOriginal = document.getElementById('modalCertOpenOriginal');
    const modalClose = document.getElementById('certModalClose');
    const modalBackdrop = document.getElementById('certModalBackdrop');

    if (!modal || !modalImg) return;

    function openModal(data) {
      modalImg.src = data.src || '';
      modalTitle.textContent = data.title || 'Certificate Preview';
      modalIssuer.textContent = data.issuer || '';
      modalDesc.textContent = data.desc || '';
      modalBadge.textContent = data.badge || 'Verified Credential';
      if (modalOpenOriginal) {
        modalOpenOriginal.href = data.src || '#';
      }

      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (modalImg) modalImg.src = '';
    }

    // Trigger on "View Certificate" button click
    document.querySelectorAll('.btn-view-cert').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openModal({
          src: btn.getAttribute('data-cert-src'),
          title: btn.getAttribute('data-cert-title'),
          issuer: btn.getAttribute('data-cert-issuer'),
          desc: btn.getAttribute('data-cert-meta') || btn.getAttribute('data-cert-desc'),
          badge: btn.getAttribute('data-cert-badge')
        });
      });
    });

    // Trigger on clicking certificate image container
    document.querySelectorAll('.cert-img-container').forEach(container => {
      container.addEventListener('click', () => {
        openModal({
          src: container.getAttribute('data-cert-src'),
          title: container.getAttribute('data-cert-title'),
          issuer: container.getAttribute('data-cert-issuer'),
          desc: container.getAttribute('data-cert-meta'),
          badge: container.getAttribute('data-cert-badge')
        });
      });

      // Keyboard accessibility (Enter or Space)
      container.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          container.click();
        }
      });
    });

    // Close handlers
    if (modalClose) {
      modalClose.addEventListener('click', closeModal);
    }
    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', closeModal);
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('active')) {
        closeModal();
      }
    });

    // Filter Tabs
    const filterButtons = document.querySelectorAll('.cert-filter-btn');
    const cards = document.querySelectorAll('.certificate-card');

    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.getAttribute('data-filter');

        cards.forEach(card => {
          const category = card.getAttribute('data-category');
          if (filter === 'all' || category === filter) {
            card.style.display = 'flex';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  initCertificates();

})();
