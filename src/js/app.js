/**
 * FORGE - App & UI Controller Script
 */

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Fetch from Firestore / Sandbox and compile elements dynamically
  await loadDynamicContent();

  // 2. Initialize dynamic vector icons
  lucide.createIcons();
  
  // 3. Set up navigation and interactions
  initMobileMenu();
  initFacilitiesShowcase();
  initBeforeAfterSlider();
  initGalleryFilters();
  initGalleryLightbox();
  initTestimonialCarousel();
  initFaqAccordions();
  initMetricCounters();
  initNewsletterForm();
  initContactForm();
  initBackToTop();
  initRippleClick();
});

/**
 * Premium Fullscreen Mobile Menu Controller
 */
function initMobileMenu() {
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const body = document.body;
  const navLinks = document.querySelectorAll('.mobile-nav-link');
  
  let isMenuOpen = false;

  // Toggle state function
  function toggleMenu() {
    isMenuOpen = !isMenuOpen;
    
    // Toggle active state classes for animated hamburger lines
    menuToggle.classList.toggle('hamburger-active', isMenuOpen);
    
    const header = document.getElementById('main-header');
    if (header) {
      header.classList.toggle('menu-open', isMenuOpen);
    }
    
    if (isMenuOpen) {
      // Show full-screen menu overlay
      mobileMenu.classList.remove('translate-x-full');
      mobileMenu.classList.add('translate-x-0');
      
      // Stop background page scrolling
      body.classList.add('overflow-hidden');
      
      // Animate navigation items inside the menu using GSAP staggered reveal
      gsap.fromTo(navLinks, 
        { 
          y: 60, 
          skewY: 6,
          opacity: 0 
        },
        { 
          y: 0, 
          skewY: 0,
          opacity: 1, 
          duration: 0.8, 
          stagger: 0.08, 
          ease: 'power4.out',
          delay: 0.2 // Wait for menu background to slide in slightly
        }
      );
    } else {
      // Hide menu overlay
      mobileMenu.classList.remove('translate-x-0');
      mobileMenu.classList.add('translate-x-full');
      
      // Allow background page scrolling
      body.classList.remove('overflow-hidden');
      
      // Quick hide links
      gsap.to(navLinks, {
        opacity: 0,
        y: 40,
        duration: 0.3,
        ease: 'power2.in'
      });
    }
  }

  // Click handler
  menuToggle.addEventListener('click', (e) => {
    e.preventDefault();
    toggleMenu();
  });

  // Close menu when clicking on any navigational link
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (isMenuOpen) {
        toggleMenu();
      }
    });
  });

  // Support ESC key to close
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isMenuOpen) {
      toggleMenu();
    }
  });
}

/**
 * Interactive Facilities Hover Swap Showcase
 */
function initFacilitiesShowcase() {
  const items = document.querySelectorAll('.facility-item');
  const previewImg = document.getElementById('facility-preview-img');
  const previewTitle = document.getElementById('facility-preview-title');

  if (!items.length || !previewImg || !previewTitle) return;

  function selectFacility(item) {
    const newImg = item.getAttribute('data-image');
    const newTitle = item.querySelector('h3').textContent;

    // Toggle active state classes on parent wrappers
    items.forEach(el => {
      if (el === item) {
        el.classList.add('active-facility');
      } else {
        el.classList.remove('active-facility');
      }
    });

    // Check if image is already active to prevent redundant animations
    if (previewImg.getAttribute('src') === newImg) return;

    // Fade & scale out existing preview image
    gsap.to(previewImg, {
      opacity: 0.15,
      scale: 0.98,
      duration: 0.25,
      ease: 'power2.out',
      onComplete: () => {
        // Update details
        previewImg.src = newImg;
        previewTitle.textContent = newTitle;

        // Fade & scale back in
        gsap.to(previewImg, {
          opacity: 1,
          scale: 1,
          duration: 0.35,
          ease: 'power2.out'
        });
      }
    });
  }

  // Set the first item active initially
  selectFacility(items[0]);

  // Bind mouseenter and click listeners for desktop hover and mobile tap compatibility
  items.forEach(item => {
    item.addEventListener('mouseenter', () => selectFacility(item));
    item.addEventListener('click', () => selectFacility(item));
  });
}

/**
 * Interactive Drag Before/After Slider Widget
 */
function initBeforeAfterSlider() {
  const slider = document.getElementById('before-after-slider');
  const mask = slider?.querySelector('.before-image-mask');
  const handle = slider?.querySelector('.slider-handle');

  if (!slider || !mask || !handle) return;

  let active = false;

  function updateSlider(clientX) {
    const rect = slider.getBoundingClientRect();
    const x = clientX - rect.left;
    let percentage = (x / rect.width) * 100;

    // Clamp value strictly between 0% and 100%
    percentage = Math.max(0, Math.min(100, percentage));

    mask.style.width = `${percentage}%`;
    handle.style.left = `${percentage}%`;
  }

  // Mouse triggers
  slider.addEventListener('mousedown', (e) => {
    active = true;
    updateSlider(e.clientX);
  });

  window.addEventListener('mouseup', () => {
    active = false;
  });

  window.addEventListener('mousemove', (e) => {
    if (!active) return;
    updateSlider(e.clientX);
  });

  // Touch trigger calibrations
  slider.addEventListener('touchstart', (e) => {
    active = true;
    updateSlider(e.touches[0].clientX);
  });

  window.addEventListener('touchend', () => {
    active = false;
  });

  window.addEventListener('touchmove', (e) => {
    if (!active) return;
    updateSlider(e.touches[0].clientX);
  });
}

/**
 * Gallery dynamic filter system with GSAP staggers
 */
function initGalleryFilters() {
  const filterBtns = document.querySelectorAll('.gallery-filter-btn');
  const items = document.querySelectorAll('.gallery-item');

  if (!filterBtns.length || !items.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const activeFilter = btn.getAttribute('data-filter');

      // Update active button layout states
      filterBtns.forEach(b => {
        b.className = "gallery-filter-btn px-6 py-2.5 rounded-full transition-all duration-300 active:scale-95 focus:outline-none focus:ring-2 focus:ring-forge-accent focus:ring-offset-2 bg-forge-bg text-forge-secondary border border-forge-border/40 hover:bg-forge-primary/5";
      });
      btn.className = "gallery-filter-btn px-6 py-2.5 rounded-full transition-all duration-300 active:scale-95 focus:outline-none focus:ring-2 focus:ring-forge-accent focus:ring-offset-2 bg-forge-primary text-white border border-transparent";

      // Conflict-free GSAP-powered card transition animations
      items.forEach(item => {
        const itemCategory = item.getAttribute('data-category');
        
        // Terminate any ongoing transitions to prevent callback leaks
        gsap.killTweensOf(item);

        if (activeFilter === 'all' || itemCategory === activeFilter) {
          // Restore element to DOM grid layout immediately
          item.style.display = 'block';
          gsap.fromTo(item, 
            { opacity: 0, scale: 0.95 },
            { opacity: 1, scale: 1, duration: 0.4, ease: 'power2.out' }
          );
        } else {
          // Fade and scale out non-matching elements
          gsap.to(item, {
            opacity: 0,
            scale: 0.95,
            duration: 0.3,
            ease: 'power2.in',
            onComplete: () => {
              // Double check to ensure user didn't reverse the filter during transition
              const currentActive = btn.closest('div').querySelector('.bg-forge-primary').getAttribute('data-filter');
              if (currentActive !== 'all' && itemCategory !== currentActive) {
                item.style.display = 'none';
              }
            }
          });
        }
      });

      // Recalculate ScrollTrigger markers to prevent shifts below the fold
      setTimeout(() => {
        ScrollTrigger.refresh();
      }, 450);
    });
  });
}

/**
 * Immersive Fullscreen Gallery Lightbox with keyboard and mouse controls
 */
function initGalleryLightbox() {
  const lightbox = document.getElementById('gallery-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxIndex = document.getElementById('lightbox-index');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  const lightboxMeta = document.getElementById('lightbox-meta');
  const lightboxTitle = document.getElementById('lightbox-title');

  if (!lightbox || !lightboxImg) return;

  let currentIdx = 0;
  let galleryItemsArray = [];

  // Open Lightbox when clicking an image (using event delegation on #gallery-grid)
  const grid = document.getElementById('gallery-grid');
  if (grid) {
    grid.addEventListener('click', (e) => {
      const clickedItem = e.target.closest('.gallery-item');
      if (!clickedItem) return;

      // Fetch currently visible gallery items based on the active filter
      const items = Array.from(grid.querySelectorAll('.gallery-item')).filter(el => el.style.display !== 'none');
      galleryItemsArray = items.map(el => {
        return {
          src: el.querySelector('img').src,
          alt: el.querySelector('img').alt,
          meta: el.querySelector('.font-mono') ? el.querySelector('.font-mono').textContent : '',
          title: el.querySelector('h4') ? el.querySelector('h4').textContent : ''
        };
      });

      // Find index of clicked item in the visible list
      const clickedImgSrc = clickedItem.querySelector('img').src;
      currentIdx = galleryItemsArray.findIndex(item => item.src === clickedImgSrc);

      if (currentIdx !== -1) {
        showImage(currentIdx);
        openLightbox();
      }
    });
  }

  function showImage(idx) {
    const item = galleryItemsArray[idx];
    if (!item) return;

    // Fade out scale effect, swap source, fade back in
    lightboxImg.classList.remove('scale-100', 'opacity-100');
    lightboxImg.classList.add('scale-95', 'opacity-0');
    
    setTimeout(() => {
      lightboxImg.src = item.src;
      lightboxImg.alt = item.alt;
      lightboxIndex.textContent = `IMAGE ${(idx + 1).toString().padStart(2, '0')} / ${galleryItemsArray.length.toString().padStart(2, '0')}`;
      lightboxMeta.textContent = item.meta;
      lightboxTitle.textContent = item.title;
      
      // Reveal on load complete
      lightboxImg.onload = () => {
        lightboxImg.classList.remove('scale-95', 'opacity-0');
        lightboxImg.classList.add('scale-100', 'opacity-100');
      };
    }, 150);
  }

  function openLightbox() {
    lightbox.classList.remove('pointer-events-none', 'opacity-0');
    lightbox.classList.add('opacity-100');
    document.body.classList.add('overflow-hidden');
  }

  function closeLightbox() {
    lightbox.classList.add('pointer-events-none', 'opacity-0');
    lightbox.classList.remove('opacity-100');
    document.body.classList.remove('overflow-hidden');
    
    // Purge scale/opacity states to prevent leaks on reopen
    lightboxImg.classList.remove('scale-100', 'opacity-100');
    lightboxImg.classList.add('scale-95', 'opacity-0');
  }

  function nextImage() {
    if (galleryItemsArray.length <= 1) return;
    currentIdx = (currentIdx + 1) % galleryItemsArray.length;
    showImage(currentIdx);
  }

  function prevImage() {
    if (galleryItemsArray.length <= 1) return;
    currentIdx = (currentIdx - 1 + galleryItemsArray.length) % galleryItemsArray.length;
    showImage(currentIdx);
  }

  // Event Bindings
  lightboxClose.addEventListener('click', closeLightbox);
  lightboxNext.addEventListener('click', nextImage);
  lightboxPrev.addEventListener('click', prevImage);

  // Close when clicking empty backdrop areas
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target.id === 'lightbox-img-wrapper') {
      closeLightbox();
    }
  });

  // Hotkeys (ArrowKeys, Esc)
  document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('opacity-100')) {
      if (e.key === 'ArrowRight') nextImage();
      if (e.key === 'ArrowLeft') prevImage();
      if (e.key === 'Escape') closeLightbox();
    }
  });
}

/**
 * Testimonial carousel sliding calculations
 */
function initTestimonialCarousel() {
  const track = document.getElementById('testimonial-track');
  const prevBtn = document.getElementById('prev-testimonial');
  const nextBtn = document.getElementById('next-testimonial');
  const slides = document.querySelectorAll('.testimonial-slide');

  if (!track || !prevBtn || !nextBtn || !slides.length) return;

  let currentIndex = 0;

  function updateCarousel() {
    const slideWidth = slides[0].getBoundingClientRect().width;
    const gap = 24; // gaps matching gap-6
    const amountToMove = currentIndex * (slideWidth + gap);

    track.style.transform = `translateX(-${amountToMove}px)`;

    // Handle button styling state
    prevBtn.style.opacity = currentIndex === 0 ? '0.4' : '1';
    prevBtn.style.pointerEvents = currentIndex === 0 ? 'none' : 'auto';

    const visibleSlides = window.innerWidth >= 1024 ? 2 : 1;
    const maxIndex = Math.max(0, slides.length - visibleSlides);
    
    nextBtn.style.opacity = currentIndex >= maxIndex ? '0.4' : '1';
    nextBtn.style.pointerEvents = currentIndex >= maxIndex ? 'none' : 'auto';
  }

  prevBtn.addEventListener('click', () => {
    if (currentIndex > 0) {
      currentIndex--;
      updateCarousel();
    }
  });

  nextBtn.addEventListener('click', () => {
    const visibleSlides = window.innerWidth >= 1024 ? 2 : 1;
    const maxIndex = Math.max(0, slides.length - visibleSlides);
    if (currentIndex < maxIndex) {
      currentIndex++;
      updateCarousel();
    }
  });

  window.addEventListener('resize', updateCarousel);
  updateCarousel();
}

/**
 * FAQ Smooth Accordion Height Expansions
 */
function initFaqAccordions() {
  const items = document.querySelectorAll('.faq-item');

  items.forEach(item => {
    const answer = item.querySelector('.faq-answer');
    const icon = item.querySelector('.faq-icon');

    item.addEventListener('click', () => {
      const isOpen = !answer.classList.contains('max-h-0');

      // Close all other FAQs first
      items.forEach(other => {
        const otherAnswer = other.querySelector('.faq-answer');
        const otherIcon = other.querySelector('.faq-icon');
        otherAnswer.style.maxHeight = '0px';
        otherAnswer.classList.add('max-h-0');
        otherIcon.classList.remove('rotate-45');
        other.classList.remove('border-forge-accent');
      });

      if (!isOpen) {
        // Smoothly expand using actual height
        answer.classList.remove('max-h-0');
        answer.style.maxHeight = `${answer.scrollHeight}px`;
        icon.classList.add('rotate-45');
        item.classList.add('border-forge-accent');
      }
    });
  });
}

/**
 * Dynamic count-up counter values triggered by GSAP scroll
 */
function initMetricCounters() {
  const counters = document.querySelectorAll('.counter-val');

  if (!counters.length) return;

  counters.forEach(counter => {
    const target = parseFloat(counter.getAttribute('data-target'));
    const isDecimal = counter.getAttribute('data-target').includes('.');

    const obj = { val: 0 };

    gsap.to(obj, {
      val: target,
      duration: 2.5,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: counter,
        start: 'top 85%',
        once: true
      },
      onUpdate: () => {
        counter.textContent = isDecimal ? obj.val.toFixed(1) : Math.floor(obj.val).toString();
      }
    });
  });
}

/**
 * Handle Newsletter form email signups (dynamic Firebase bindings ready)
 */
function initNewsletterForm() {
  const form = document.getElementById('newsletter-form');
  const emailInput = document.getElementById('newsletter-email');
  const feedback = document.getElementById('newsletter-feedback');
  const submitBtn = document.getElementById('newsletter-submit');

  if (!form || !emailInput || !feedback || !submitBtn) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = emailInput.value.trim();

    if (!email) return;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Subscribing...';

    try {
      if (window.dbService && typeof window.dbService.saveNewsletter === 'function') {
        await window.dbService.saveNewsletter(email);
      } else {
        await new Promise(resolve => setTimeout(resolve, 800)); // Simulated lag
      }

      window.showToast('Subscription successful. Welcome to the intelligence feed.');
      feedback.textContent = 'Thank you for subscribing to FORGE Intelligence.';
      feedback.classList.remove('hidden', 'text-red-500');
      feedback.classList.add('text-forge-accent');
      form.reset();
    } catch (err) {
      console.error(err);
      window.showToast('Subscription failed. Please try again.', 'error');
      feedback.textContent = 'Subscription failed. Please try again.';
      feedback.classList.remove('hidden', 'text-forge-accent');
      feedback.classList.add('text-red-500');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Subscribe';
    }
  });
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  const nameInput = document.getElementById('contact-name');
  const emailInput = document.getElementById('contact-email');
  const protocolSelect = document.getElementById('contact-protocol');
  const goalsInput = document.getElementById('contact-goals');
  const submitBtn = document.getElementById('contact-submit');
  const feedbackOverlay = document.getElementById('contact-feedback');

  if (!form || !nameInput || !emailInput || !protocolSelect || !goalsInput || !submitBtn || !feedbackOverlay) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      protocol: protocolSelect.value,
      goals: goalsInput.value.trim(),
      timestamp: new Date()
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting Profile...';

    try {
      if (window.dbService && typeof window.dbService.saveContactInquiry === 'function') {
        await window.dbService.saveContactInquiry(data);
      } else {
        await new Promise(resolve => setTimeout(resolve, 1000)); // Simulated lag
      }

      window.showToast('Intake received. Calibration queued.');
      feedbackOverlay.classList.remove('hidden');
      gsap.fromTo(feedbackOverlay, 
        { opacity: 0, scale: 0.95 },
        { opacity: 1, scale: 1, duration: 0.5, ease: 'power2.out' }
      );
      
      form.reset();
    } catch (err) {
      console.error(err);
      window.showToast('Intake submission failed.', 'error');
      alert('Failed to submit intake profiles. Please try again.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Intake Profile';
    }
  });
}

function initBackToTop() {
  const btn = document.getElementById('back-to-top');

  if (!btn) return;

  btn.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

/**
 * Dynamic Content Loader & HTML compiler
 */
async function loadDynamicContent() {
  try {
    // 1. Render Hero Block
    const heroData = await window.dbService.fetchHero();
    const heroSub = document.getElementById('hero-subtitle');
    const heroTitle = document.getElementById('hero-title');
    const heroImg = document.getElementById('hero-img');

    if (heroSub) heroSub.textContent = heroData.subtitle;
    if (heroTitle) heroTitle.innerHTML = heroData.title;
    if (heroImg && heroData.image) heroImg.src = heroData.image;

    // 2. Render Featured Programs (Asymmetric Grid Layout)
    const programs = await window.dbService.fetchPrograms();
    const programsGrid = document.getElementById('programs-grid');
    if (programsGrid && programs.length) {
      programsGrid.innerHTML = programs.map((p, idx) => {
        const isLarge = idx === 0 || idx === 3 || p.colSpan === 2;
        const colSpanClass = isLarge ? 'md:col-span-2' : '';
        return `
          <div class="program-card group relative bg-white border border-forge-border/40 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 ${colSpanClass} flex flex-col justify-between p-8 min-h-[350px] md:min-h-[450px]">
            <div class="absolute inset-0 z-0 overflow-hidden">
              <div class="absolute inset-0 bg-gradient-to-t from-forge-primary/95 via-forge-primary/45 to-transparent z-10"></div>
              <img src="${p.image}" 
                   alt="${p.title}" 
                   class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 select-none">
            </div>
            <div class="z-10 self-end text-white/50 text-xs font-bold uppercase tracking-widest">
              ${p.category}
            </div>
            <div class="z-10 mt-auto">
              <span class="text-forge-accent text-xs font-bold uppercase tracking-widest block mb-1">${p.tag}</span>
              <h3 class="text-2xl md:text-3xl font-black text-white tracking-tightest mb-3">${p.title}</h3>
              <p class="text-white/70 text-xs ${isLarge ? 'md:text-sm max-w-md' : ''} mb-6 leading-relaxed">
                ${p.description}
              </p>
              <a href="#contact" class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-forge-accent hover:text-white transition-colors duration-300">
                Inquire About Protocol <i data-lucide="arrow-up-right" class="w-4 h-4"></i>
              </a>
            </div>
          </div>
        `;
      }).join('');
    }

    // 3. Render Trainer Showcase
    const trainers = await window.dbService.fetchTrainers();
    const trainersGrid = document.getElementById('trainers-grid');
    if (trainersGrid && trainers.length) {
      trainersGrid.innerHTML = trainers.map(t => `
        <div class="trainer-card group flex flex-col bg-forge-bg/30 border border-forge-border/40 rounded-3xl p-4 hover:shadow-xl hover:bg-white hover:border-transparent transition-all duration-500">
          <div class="aspect-[4/5] rounded-2xl overflow-hidden border border-forge-border/30 relative mb-6">
            <img src="${t.image}" 
                 alt="${t.name} - ${t.role}" 
                 class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 select-none">
          </div>
          <div class="px-2 pb-4">
            <div class="flex items-center justify-between mb-2">
              <h3 class="text-lg font-bold text-forge-primary">${t.name}</h3>
              <span class="h-[1px] w-8 bg-forge-accent"></span>
            </div>
            <p class="text-xs text-forge-accent uppercase tracking-widest font-bold mb-4">${t.role}</p>
            <div class="flex flex-wrap gap-2">
              ${t.skills.map(s => `<span class="text-[10px] font-bold text-forge-secondary bg-forge-bg/60 border border-forge-border/40 px-2.5 py-1 rounded-full">${s}</span>`).join('')}
            </div>
          </div>
        </div>
      `).join('');
    }

    // 4. Render Memberships
    const memberships = await window.dbService.fetchMemberships();
    const pricingGrid = document.getElementById('pricing-grid');
    if (pricingGrid && memberships.length) {
      pricingGrid.innerHTML = memberships.map(m => {
        const isRec = m.isRecommended;
        const borderClass = isRec ? 'border-2 border-forge-accent shadow-lg relative transform md:-translate-y-4' : 'border border-forge-border/50 hover:shadow-xl';
        const recTag = isRec ? `<div class="absolute -top-4 left-1/2 -translate-x-1/2 bg-forge-accent text-white px-4 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest">RECOMMENDED</div>` : '';
        const tagColor = isRec ? 'text-forge-accent' : 'text-forge-secondary';
        const btnClass = isRec ? 'bg-forge-primary text-white hover:bg-forge-accent' : 'border border-forge-primary hover:bg-forge-primary hover:text-white';
        
        return `
          <div class="bg-white ${borderClass} rounded-3xl p-8 flex flex-col justify-between transition-all duration-500">
            ${recTag}
            <div>
              <span class="text-xs font-bold uppercase tracking-widest ${tagColor} block mb-2">${m.tag}</span>
              <h3 class="text-2xl font-black text-forge-primary tracking-tightest mb-6">${m.name}</h3>
              <div class="flex items-baseline gap-2 mb-8">
                <span class="text-4xl font-extrabold text-forge-primary">$${m.price}</span>
                <span class="text-forge-secondary text-xs font-bold uppercase tracking-wider">/ MONTH</span>
              </div>
              
              <div class="h-[1px] bg-forge-border mb-8"></div>
              
              <ul class="flex flex-col gap-4 text-xs font-medium text-forge-secondary mb-12">
                ${m.features.map(f => `
                  <li class="flex items-center gap-3">
                    <i data-lucide="check" class="w-4 h-4 text-forge-accent shrink-0"></i> 
                    <span>${f}</span>
                  </li>
                `).join('')}
              </ul>
            </div>
            
            <a href="#contact" class="w-full text-center py-4 ${btnClass} transition-colors duration-300 rounded-full text-xs font-bold uppercase tracking-widest">
              Begin Calibration
            </a>
          </div>
        `;
      }).join('');
    }

    // 5. Render Gallery Visual Essay Grid
    const gallery = await window.dbService.fetchGallery();
    const galleryGrid = document.getElementById('gallery-grid');
    if (galleryGrid && gallery.length) {
      galleryGrid.innerHTML = gallery.map((g, idx) => {
        // Varying layout spans for a balanced asymmetric grid-cols-3
        let gridClasses = "";
        const modulo = idx % 6;
        if (modulo === 0) {
          gridClasses = "lg:col-span-2 aspect-[16/10]";
        } else if (modulo === 1) {
          gridClasses = "lg:col-span-1 aspect-[4/5]";
        } else if (modulo === 2) {
          gridClasses = "lg:col-span-1 aspect-[4/5]";
        } else if (modulo === 3) {
          gridClasses = "lg:col-span-1 aspect-[4/5]";
        } else if (modulo === 4) {
          gridClasses = "lg:col-span-1 aspect-[4/5]";
        } else {
          gridClasses = "lg:col-span-3 aspect-[24/10]";
        }

        return `
          <div class="gallery-item group relative ${gridClasses} rounded-3xl overflow-hidden border border-forge-border/40 shadow-sm" data-category="${g.category}">
            <img src="${g.image}" 
                 alt="${g.title}" 
                 loading="lazy"
                 decoding="async"
                 class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 select-none">
            <div class="absolute inset-0 bg-gradient-to-t from-forge-primary/80 via-forge-primary/20 to-transparent opacity-30 md:opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-6 z-10 text-white cursor-pointer">
              <span class="text-[10px] uppercase font-mono tracking-widest text-forge-accent mb-1">${g.location} / ${g.category.toUpperCase()}</span>
              <h4 class="text-sm font-bold uppercase tracking-wider">${g.title}</h4>
            </div>
          </div>
        `;
      }).join('');
    }

    // 6. Render Testimonials
    const testimonials = await window.dbService.fetchTestimonials();
    const testimonialTrack = document.getElementById('testimonial-track');
    if (testimonialTrack && testimonials.length) {
      testimonialTrack.innerHTML = testimonials.map(t => `
        <div class="testimonial-slide w-full md:w-[480px] shrink-0 p-8 border border-forge-border/50 bg-forge-bg/25 rounded-3xl flex flex-col justify-between min-h-[280px]">
          <div>
            <div class="flex items-center gap-1 text-forge-accent mb-6">
              <i data-lucide="star" class="w-4 h-4 fill-forge-accent text-forge-accent"></i>
              <i data-lucide="star" class="w-4 h-4 fill-forge-accent text-forge-accent"></i>
              <i data-lucide="star" class="w-4 h-4 fill-forge-accent text-forge-accent"></i>
              <i data-lucide="star" class="w-4 h-4 fill-forge-accent text-forge-accent"></i>
              <i data-lucide="star" class="w-4 h-4 fill-forge-accent text-forge-accent"></i>
            </div>
            <p class="text-forge-primary text-sm md:text-base font-semibold leading-relaxed mb-8 font-medium">
              "${t.body}"
            </p>
          </div>
          <div class="flex justify-between items-center border-t border-forge-border/60 pt-4">
            <div>
              <h4 class="text-xs font-bold text-forge-primary uppercase tracking-wider">${t.name}</h4>
              <p class="text-[10px] text-forge-secondary font-medium uppercase tracking-widest mt-0.5">${t.title}</p>
            </div>
            <span class="text-[10px] font-bold text-forge-accent bg-forge-accent/10 px-2 py-0.5 rounded-full">${t.duration}</span>
          </div>
        </div>
      `).join('');
    }

    // 7. Render FAQ Accordions
    const faqs = await window.dbService.fetchFaqs();
    const faqContainer = document.getElementById('faq-container');
    if (faqContainer && faqs.length) {
      faqContainer.innerHTML = faqs.map(f => `
        <div class="faq-item group bg-white border border-forge-border/55 rounded-3xl p-6 md:p-8 cursor-pointer select-none transition-all duration-300">
          <div class="flex justify-between items-center gap-4">
            <h3 class="text-base md:text-lg font-bold text-forge-primary transition-colors duration-300 group-hover:text-forge-accent">${f.question}</h3>
            <div class="w-10 h-10 rounded-full bg-forge-bg/60 border border-forge-border/40 flex items-center justify-center shrink-0 text-forge-primary group-hover:text-forge-accent transition-colors">
              <i data-lucide="plus" class="w-5 h-5 faq-icon transition-transform duration-300"></i>
            </div>
          </div>
          <div class="faq-answer max-h-0 overflow-hidden transition-all duration-300 ease-in-out">
            <p class="text-forge-secondary text-xs md:text-sm leading-relaxed mt-6 border-t border-forge-border/40 pt-6 font-medium">
              ${f.answer}
            </p>
          </div>
        </div>
      `).join('');
    }

    // Refresh ScrollTrigger positions after dynamic elements expand the layout height
    if (window.ScrollTrigger) {
      ScrollTrigger.refresh();
    }

  } catch (err) {
    console.error("FORGE: Critical error loading dynamic template contents:", err);
  }
}

/**
 * Ripple Click Wave effect
 */
function initRippleClick() {
  const buttons = document.querySelectorAll('.magnetic-btn, #contact-submit, #newsletter-submit, .nav-tab-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      // Ensure button has relative position
      if (window.getComputedStyle(btn).position === 'static') {
        btn.style.position = 'relative';
      }
      
      const circle = document.createElement('span');
      const diameter = Math.max(btn.clientWidth, btn.clientHeight);
      const radius = diameter / 2;

      circle.style.width = circle.style.height = `${diameter}px`;
      const rect = btn.getBoundingClientRect();
      circle.style.left = `${e.clientX - rect.left - radius}px`;
      circle.style.top = `${e.clientY - rect.top - radius}px`;
      circle.classList.add('ripple');

      const prevRipple = btn.querySelector('.ripple');
      if (prevRipple) {
        prevRipple.remove();
      }

      btn.appendChild(circle);
    });
  });
}

/**
 * Premium Luxury Toast Notification system
 */
function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'fixed bottom-8 right-8 z-[9999] flex flex-col gap-3 pointer-events-none';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `px-6 py-4 rounded-2xl shadow-lg border border-forge-border bg-white text-forge-primary text-xs font-bold uppercase tracking-wider flex items-center gap-3 translate-y-8 opacity-0 transition-all duration-500 ease-out pointer-events-auto`;
  
  const icon = type === 'success' 
    ? '<i data-lucide="check-circle-2" class="w-4 h-4 text-forge-accent shrink-0"></i>' 
    : '<i data-lucide="alert-circle" class="w-4 h-4 text-red-500 shrink-0"></i>';

  toast.innerHTML = `
    ${icon}
    <span>${message}</span>
  `;
  container.appendChild(toast);
  lucide.createIcons();

  // Anim in
  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-8', 'opacity-0');
  });

  // Anim out & remove
  setTimeout(() => {
    toast.classList.add('translate-y-8', 'opacity-0');
    toast.addEventListener('transitionend', () => {
      toast.remove();
    });
  }, 4000);
}
window.showToast = showToast;

