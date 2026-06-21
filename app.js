/**
 * L'Empire Luxury Landing Page Scripts
 * Interactive features, animations, form validation, and asset lightbox modals.
 */

document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================================================
     1. Scroll Reveal & Header Effects
     ========================================================================== */
  const header = document.getElementById('main-header');
  const fadeElements = document.querySelectorAll('.fade-up');

  // Add scrolled class to header on scroll
  const handleScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Run once initially

  // Intersection Observer for scroll animations
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal');
        observer.unobserve(entry.target); // Reveal once
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  fadeElements.forEach(el => revealObserver.observe(el));

  // Intersection Observer for Nav link active states
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, {
    threshold: 0.4
  });

  sections.forEach(sec => navObserver.observe(sec));


  /* ==========================================================================
     2. Mobile Navigation Toggle
     ========================================================================== */
  const mobileToggle = document.querySelector('.mobile-nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const menuLinks = document.querySelectorAll('.nav-link, .header-cta a');

  const toggleMenu = () => {
    mobileToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
    document.body.classList.toggle('no-scroll');
  };

  mobileToggle.addEventListener('click', toggleMenu);

  // Close menu when a link is clicked
  menuLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navMenu.classList.contains('active')) {
        toggleMenu();
      }
    });
  });


  /* ==========================================================================
     3. Teaser Video Controls & Fallback Slideshow
     ========================================================================== */
  const video = document.getElementById('teaser-video');
  const muteBtn = document.getElementById('video-mute-toggle');
  const fallback = document.getElementById('video-fallback');

  const startFallbackSlideshow = () => {
    if (!fallback) return;
    fallback.classList.add('active');
    if (video) video.style.display = 'none';
    if (muteBtn) muteBtn.style.display = 'none';

    const fallbackSlides = fallback.querySelectorAll('.fallback-slide');
    let activeIdx = 0;

    // Rotate fallback slides every 5 seconds
    setInterval(() => {
      fallbackSlides[activeIdx].classList.remove('active');
      activeIdx = (activeIdx + 1) % fallbackSlides.length;
      fallbackSlides[activeIdx].classList.add('active');
    }, 5000);
  };

  if (video) {
    let videoLoaded = false;

    video.addEventListener('playing', () => {
      videoLoaded = true;
    });

    video.addEventListener('error', () => {
      console.log("Video failed to load, starting fallback slideshow.");
      startFallbackSlideshow();
    });

    // Timeout fallback after 3.5 seconds if video hasn't played (offline/blocked)
    setTimeout(() => {
      if (!videoLoaded) {
        console.log("Video loading timed out, starting fallback slideshow.");
        startFallbackSlideshow();
      }
    }, 3500);

    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        video.muted = !video.muted;
        if (video.muted) {
          muteBtn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i>';
        } else {
          muteBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
        }
      });
    }
  }


  /* ==========================================================================
     4. Color Swatches Copy-to-Clipboard
     ========================================================================== */
  const swatches = document.querySelectorAll('.palette-swatch');
  const toastContainer = document.getElementById('toast-container');

  const showToast = (message) => {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>${message}</span>`;
    toastContainer.appendChild(toast);
    
    // Trigger animation frame to allow transitioning
    requestAnimationFrame(() => {
      toast.classList.add('show');
    });

    // Remove toast after 3 seconds
    setTimeout(() => {
      toast.classList.remove('show');
      toast.addEventListener('transitionend', () => {
        toast.remove();
      });
    }, 3000);
  };

  swatches.forEach(swatch => {
    swatch.addEventListener('click', () => {
      const colorName = swatch.getAttribute('data-color-name');
      const hex = swatch.getAttribute('data-hex');
      
      navigator.clipboard.writeText(hex).then(() => {
        showToast(`Copied ${colorName} (${hex}) to clipboard!`);
      }).catch(err => {
        console.error('Failed to copy text: ', err);
        showToast(`Color Hex: ${hex}`);
      });
    });
  });


  /* ==========================================================================
     5. Testimonial Slider Rotator
     ========================================================================== */
  const slides = document.querySelectorAll('.testimonial-slide');
  const dots = document.querySelectorAll('.slider-dots .dot');
  let currentSlide = 0;
  let sliderInterval;

  const showSlide = (index) => {
    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));
    
    slides[index].classList.add('active');
    dots[index].classList.add('active');
    currentSlide = index;
  };

  const nextSlide = () => {
    let nextIdx = currentSlide + 1;
    if (nextIdx >= slides.length) {
      nextIdx = 0;
    }
    showSlide(nextIdx);
  };

  const startSlider = () => {
    sliderInterval = setInterval(nextSlide, 6000);
  };

  const resetSliderTimer = () => {
    clearInterval(sliderInterval);
    startSlider();
  };

  // Dot clicking
  dots.forEach(dot => {
    dot.addEventListener('click', (e) => {
      const targetIdx = parseInt(e.target.getAttribute('data-index'), 10);
      showSlide(targetIdx);
      resetSliderTimer();
    });
  });

  // Start the slideshow automatically
  if (slides.length > 0) {
    startSlider();
  }


  /* ==========================================================================
     6. BTS Lightbox Modal
     ========================================================================== */
  const btsCards = document.querySelectorAll('.bts-card');
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCat = document.getElementById('lightbox-cat');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const lightboxClose = document.getElementById('lightbox-close');

  btsCards.forEach(card => {
    card.addEventListener('click', () => {
      const title = card.getAttribute('data-title');
      const description = card.getAttribute('data-description');
      const imgSrc = card.getAttribute('data-img');
      const category = card.getAttribute('data-category');

      lightboxImg.src = imgSrc;
      lightboxCat.textContent = category;
      lightboxTitle.textContent = title;
      lightboxDesc.textContent = description;

      lightboxModal.classList.add('active');
      document.body.classList.add('no-scroll');
    });
  });

  const closeLightboxModal = () => {
    lightboxModal.classList.remove('active');
    document.body.classList.remove('no-scroll');
    // Clear image src to stop downloading when hidden
    setTimeout(() => {
      lightboxImg.src = '';
    }, 300);
  };

  lightboxClose.addEventListener('click', closeLightboxModal);
  
  // Close lightbox on click outside the content container
  lightboxModal.addEventListener('click', (e) => {
    if (e.target === lightboxModal) {
      closeLightboxModal();
    }
  });

  // Escape key support
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightboxModal.classList.contains('active')) {
      closeLightboxModal();
    }
  });


  /* ==========================================================================
     7. Contact Form Validation & Success Animation
     ========================================================================== */
  const form = document.getElementById('empire-contact-form');
  const nameInput = document.getElementById('user-name');
  const emailInput = document.getElementById('user-email');
  const submitBtn = document.getElementById('submit-btn');
  const successOverlay = document.getElementById('success-overlay');
  const closeSuccessBtn = document.getElementById('close-success-btn');

  // Input listeners to clear errors on typing
  nameInput.addEventListener('input', () => {
    nameInput.closest('.form-group').classList.remove('has-error');
  });

  emailInput.addEventListener('input', () => {
    emailInput.closest('.form-group').classList.remove('has-error');
  });

  const validateEmail = (email) => {
    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(String(email).toLowerCase());
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let hasError = false;

    // Reset error classes
    nameInput.closest('.form-group').classList.remove('has-error');
    emailInput.closest('.form-group').classList.remove('has-error');

    // Name Validation
    if (nameInput.value.trim() === '') {
      nameInput.closest('.form-group').classList.add('has-error');
      hasError = true;
    }

    // Email Validation
    if (emailInput.value.trim() === '' || !validateEmail(emailInput.value.trim())) {
      emailInput.closest('.form-group').classList.add('has-error');
      hasError = true;
    }

    if (!hasError) {
      // Disable submit button and show visual state change
      submitBtn.disabled = true;
      const originalText = submitBtn.innerHTML;
      submitBtn.innerHTML = '<span><i class="fa-solid fa-spinner fa-spin"></i> Processing Authorization...</span>';

      // Simulate API submit delay
      setTimeout(() => {
        successOverlay.classList.add('active');
        form.reset();
        
        // Restore button state
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }, 1500);
    }
  });

  // Close Success message
  closeSuccessBtn.addEventListener('click', () => {
    successOverlay.classList.remove('active');
  });
});
