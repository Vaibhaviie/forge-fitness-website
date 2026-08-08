/**
 * FORGE - Brand Animations Script (GSAP / ScrollTrigger)
 */

document.addEventListener('DOMContentLoaded', () => {
  // Register GSAP plugins
  gsap.registerPlugin(ScrollTrigger);

  // Respect system accessibility motion settings
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.globalTimeline.timeScale(999);
  }

  // Initialize all core animations
  initPreloader();
  initHero3DParallax();
  init3DCardTilt();
  initHeaderScroll();
  initMagneticButtons();
  initScrollReveals();

  // Recalculate all ScrollTrigger coordinates after all page assets (images, fonts) finish loading
  window.addEventListener('load', () => {
    ScrollTrigger.refresh();
  });
});

/**
 * 1. Preloader & Hero Intro Sequences
 */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  const loaderBar = document.getElementById('loader-bar');
  const loaderPct = document.getElementById('loader-percentage');
  const loaderTitle = document.getElementById('loader-title');
  const curtain = document.getElementById('preloader-curtain');

  if (!preloader) return;

  // Slide header title into view immediately on page load
  if (loaderTitle) {
    gsap.to(loaderTitle, {
      y: '0%',
      duration: 1.2,
      ease: 'power4.out'
    });
  }

  let progress = 0;
  
  // Custom easing progression for authentic loading feel
  const duration = 1500; // 1.5s simulated loading
  const startTime = performance.now();

  function updateLoader(time) {
    const elapsed = time - startTime;
    const t = Math.min(elapsed / duration, 1);
    
    // Non-linear progress (starts fast, slows down, finishes fast)
    const easeProgress = Math.pow(t, 2) * (3 - 2 * t); 
    progress = Math.floor(easeProgress * 100);
    
    loaderBar.style.width = `${progress}%`;
    loaderPct.innerText = `${progress.toString().padStart(2, '0')}%`;

    if (t < 1) {
      requestAnimationFrame(updateLoader);
    } else {
      runIntroTimeline();
    }
  }

  requestAnimationFrame(updateLoader);

  function runIntroTimeline() {
    const tl = gsap.timeline({
      onComplete: () => {
        // Remove preloader from document flow to enable clicks
        preloader.classList.add('hidden');
      }
    });

    // Start animating titles out and curtains up
    tl.to(loaderTitle, {
      y: '-100%',
      duration: 0.8,
      ease: 'power4.inOut'
    })
    .to(loaderBar.parentElement, {
      opacity: 0,
      duration: 0.4
    }, '-=0.6')
    .to(loaderPct, {
      opacity: 0,
      duration: 0.4
    }, '-=0.6')
    // Slide gold curtain up
    .to(curtain, {
      y: '0%',
      duration: 0.6,
      ease: 'power3.inOut'
    }, '-=0.4')
    // Slide main primary screen up
    .to(preloader, {
      y: '-100%',
      duration: 0.8,
      ease: 'power4.inOut'
    })
    // Slide gold curtain up and out
    .to(curtain, {
      y: '-100%',
      duration: 0.8,
      ease: 'power4.inOut'
    }, '-=0.8');

    // Hero entrance (starts while curtain is sliding up)
    tl.to('#hero-media-wrapper', {
      scale: 1,
      opacity: 0.4,
      duration: 1.8,
      ease: 'power3.out'
    }, '-=0.6')
    .to('#hero-subtitle', {
      y: '0%',
      duration: 0.8,
      ease: 'power3.out'
    }, '-=1.2')
    .to('#hero-title', {
      y: '0%',
      duration: 1,
      ease: 'power4.out',
      stagger: 0.1
    }, '-=1.0')
    .to('#hero-ctas', {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out'
    }, '-=0.6')
    .to('#hero-footer', {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out'
    }, '-=0.6')
    .fromTo('#main-header', {
      y: -100,
      opacity: 0
    }, {
      y: 0,
      opacity: 1,
      duration: 1,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    }, '-=1.2');
  }
}

/**
 * 2. Direction-Aware Sticky Header
 */
function initHeaderScroll() {
  const header = document.getElementById('main-header');
  if (!header) return;

  window.addEventListener('scroll', () => {
    const currentScrollY = window.scrollY;
    
    // Add glass backdrop class when scrolled
    if (currentScrollY > 20) {
      header.classList.add('header-glass');
      header.classList.remove('py-6');
      header.classList.add('py-4');
    } else {
      header.classList.remove('header-glass');
      header.classList.remove('py-4');
      header.classList.add('py-6');
    }
  });
}

/**
 * 3. Awwwards-style Magnetic Buttons Utility
 */
function initMagneticButtons() {
  const targets = document.querySelectorAll('.magnetic-btn');

  targets.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      // Calculate mouse offset from button center
      const x = e.clientX - rect.left - (rect.width / 2);
      const y = e.clientY - rect.top - (rect.height / 2);

      // Magnetic pull effect
      gsap.to(btn, {
        x: x * 0.35,
        y: y * 0.35,
        duration: 0.3,
        ease: 'power2.out'
      });
      
      // Pull button's inner span if it exists for extra luxury layer
      const span = btn.querySelector('span');
      if (span) {
        gsap.to(span, {
          x: x * 0.15,
          y: y * 0.15,
          duration: 0.3,
          ease: 'power2.out'
        });
      }
    });

    btn.addEventListener('mouseleave', () => {
      // Reset button position smoothly
      gsap.to(btn, {
        x: 0,
        y: 0,
        duration: 0.6,
        ease: 'elastic.out(1, 0.5)'
      });
      
      const span = btn.querySelector('span');
      if (span) {
        gsap.to(span, {
          x: 0,
          y: 0,
          duration: 0.6,
          ease: 'elastic.out(1, 0.5)'
        });
      }
    });
  });
}

/**
 * 4. Staggered Scroll-Triggered Entrance Reveals
 */
function initScrollReveals() {
  // Featured Programs Stagger
  gsap.from('#programs-grid .program-card', {
    scrollTrigger: {
      trigger: '#programs',
      start: 'top 75%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    y: 50,
    duration: 1,
    stagger: 0.15,
    ease: 'power3.out'
  });

  // Why Choose FORGE Left Sidebar & Right Column Stagger
  gsap.from('#why-forge h2, #why-forge p, #why-forge .p-6', {
    scrollTrigger: {
      trigger: '#why-forge',
      start: 'top 75%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    y: 40,
    duration: 0.8,
    stagger: 0.1,
    ease: 'power2.out'
  });

  gsap.from('#why-forge-cards > div', {
    scrollTrigger: {
      trigger: '#why-forge',
      start: 'top 70%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    y: 40,
    duration: 0.8,
    stagger: 0.12,
    ease: 'power3.out'
  });



  gsap.from('#facilities img, #facilities .relative.rounded-3xl', {
    scrollTrigger: {
      trigger: '#facilities',
      start: 'top 70%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    scale: 0.96,
    duration: 1.2,
    ease: 'power2.out'
  });

  // Personal Coaching Columns Staggers
  gsap.from('#coaching img, #coaching .relative', {
    scrollTrigger: {
      trigger: '#coaching',
      start: 'top 75%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    x: -40,
    duration: 1,
    ease: 'power3.out'
  });

  gsap.from('#coaching .flex-col.gap-8 > div, #coaching .flex.gap-4', {
    scrollTrigger: {
      trigger: '#coaching',
      start: 'top 70%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    y: 30,
    duration: 0.8,
    stagger: 0.12,
    ease: 'power2.out'
  });

  // Transformation Stories (Before/After Slider & Stats)
  gsap.from('#stories h2, #stories p, #stories .grid > div, #stories italic', {
    scrollTrigger: {
      trigger: '#stories',
      start: 'top 75%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    y: 30,
    duration: 0.8,
    stagger: 0.1,
    ease: 'power2.out'
  });

  gsap.from('#before-after-slider', {
    scrollTrigger: {
      trigger: '#stories',
      start: 'top 70%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    scale: 0.96,
    x: 40,
    duration: 1,
    ease: 'power3.out'
  });

  // Trainer Showcase Cards Stagger
  gsap.from('#trainers-grid .trainer-card', {
    scrollTrigger: {
      trigger: '#trainers',
      start: 'top 75%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    y: 50,
    duration: 1,
    stagger: 0.15,
    ease: 'power3.out'
  });

  // Membership Plans Cards Pop-up Stagger
  gsap.from('#pricing .grid > div', {
    scrollTrigger: {
      trigger: '#pricing',
      start: 'top 75%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    y: 60,
    duration: 1.2,
    stagger: 0.15,
    ease: 'power3.out'
  });

  // Gallery Visual Essay Items Stagger
  gsap.from('#gallery-grid .gallery-item', {
    scrollTrigger: {
      trigger: '#gallery',
      start: 'top 80%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    scale: 0.95,
    y: 30,
    duration: 0.8,
    stagger: 0.08,
    ease: 'power2.out'
  });

  // Community Card Scale & Columns Stagger
  gsap.from('#community > div', {
    scrollTrigger: {
      trigger: '#community',
      start: 'top 80%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    scale: 0.98,
    y: 30,
    duration: 1,
    ease: 'power3.out'
  });

  // Testimonials Section Reveal
  gsap.from('#testimonials h2, #testimonials p, #testimonials #testimonial-track', {
    scrollTrigger: {
      trigger: '#testimonials',
      start: 'top 75%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    y: 40,
    duration: 1,
    stagger: 0.15,
    ease: 'power3.out'
  });

  // FAQ Accordion Cards Stagger Slide-up
  gsap.from('#faq .faq-item', {
    scrollTrigger: {
      trigger: '#faq',
      start: 'top 75%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    y: 35,
    duration: 0.8,
    stagger: 0.1,
    ease: 'power2.out'
  });



  // Newsletter Section Reveal
  gsap.from('#newsletter h2, #newsletter p, #newsletter-form', {
    scrollTrigger: {
      trigger: '#newsletter',
      start: 'top 75%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    y: 30,
    duration: 0.8,
    stagger: 0.12,
    ease: 'power2.out'
  });

  // Contact Inquiries Section Reveal
  gsap.from('#contact lg\\:sticky, #contact h2, #contact p, #contact .flex-col > div', {
    scrollTrigger: {
      trigger: '#contact',
      start: 'top 75%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    y: 45,
    duration: 0.8,
    stagger: 0.1,
    ease: 'power3.out'
  });

  gsap.from('#contact-form', {
    scrollTrigger: {
      trigger: '#contact',
      start: 'top 70%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    scale: 0.98,
    y: 40,
    duration: 1,
    ease: 'power3.out'
  });

  // Footer Links & Brand Text Reveal
  gsap.from('#footer .grid > div, #footer h1, #footer .flex-col', {
    scrollTrigger: {
      trigger: '#footer',
      start: 'top 90%',
      toggleActions: 'play none none none'
    },
    opacity: 0,
    y: 20,
    duration: 0.8,
    stagger: 0.08,
    ease: 'power2.out'
  });
}

/**
 * 5. 3D Mouse Parallax Effect on Hero Background
 */
function initHero3DParallax() {
  const hero = document.getElementById('hero');
  const img = document.getElementById('hero-img');
  const title = document.getElementById('hero-title');

  if (!hero || !img) return;

  // Track mouse coordinates on hero viewport
  hero.addEventListener('mousemove', (e) => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const mouseX = e.clientX - (width / 2);
    const mouseY = e.clientY - (height / 2);

    const pctX = mouseX / (width / 2);
    const pctY = mouseY / (height / 2);

    // Slide background image slightly opposite to create depth
    gsap.to(img, {
      x: -pctX * 30,
      y: -pctY * 30,
      rotationY: -pctX * 4,
      rotationX: pctY * 4,
      transformPerspective: 1200,
      duration: 0.8,
      ease: 'power2.out'
    });

    // Translate typography slightly positive (parallax depth layering)
    if (title) {
      gsap.to(title, {
        x: pctX * 12,
        y: pctY * 12,
        duration: 0.8,
        ease: 'power2.out'
      });
    }
  });

  // Reset smoothly on mouse exit
  hero.addEventListener('mouseleave', () => {
    gsap.to(img, { x: 0, y: 0, rotationX: 0, rotationY: 0, duration: 1.5, ease: 'power2.out' });
    if (title) gsap.to(title, { x: 0, y: 0, duration: 1.5, ease: 'power2.out' });
  });
}

/**
 * 6. 3D Card Hover-Tilt Effect (preserve-3d + nested item lift)
 */
function init3DCardTilt() {
  const cards = document.querySelectorAll('.program-card, #why-forge-cards > div, .trainer-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const width = rect.width;
      const height = rect.height;

      // Rotation range: -8deg to 8deg
      const rotateX = -((y - (height / 2)) / (height / 2)) * 8;
      const rotateY = ((x - (width / 2)) / (width / 2)) * 8;

      gsap.to(card, {
        rotateX: rotateX,
        rotateY: rotateY,
        transformPerspective: 1000,
        z: 15,
        duration: 0.4,
        ease: 'power2.out'
      });

      // Target nested elements to slide them further (layered parallax)
      const badge = card.querySelector('.text-forge-accent, .font-mono, .w-12');
      if (badge) {
        gsap.to(badge, {
          z: 30,
          duration: 0.4,
          ease: 'power2.out'
        });
      }
    });

    // Reset smoothly on leave
    card.addEventListener('mouseleave', () => {
      gsap.to(card, {
        rotateX: 0,
        rotateY: 0,
        z: 0,
        duration: 0.8,
        ease: 'power3.out'
      });

      const badge = card.querySelector('.text-forge-accent, .font-mono, .w-12');
      if (badge) {
        gsap.to(badge, {
          z: 0,
          duration: 0.8,
          ease: 'power3.out'
        });
      }
    });
  });
}
