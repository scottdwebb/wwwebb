// ============================================================================
// WorldWideWebb Portfolio - Complete Main JavaScript
// ============================================================================
// Features:
// - Theme toggle (dark/light mode with localStorage persistence)
// - Smooth scrolling navigation
// - Scroll-based animations (Intersection Observer)
// - Active navigation highlighting
// - Scroll-to-top button
// - Form validation and submission
// - Bootstrap carousel control
// - Offcanvas menu management
// - Tooltips initialization
// - Performance optimizations
// ============================================================================

(function () {
	'use strict';

	// ========================================================================
	// STATE MANAGEMENT
	// ========================================================================
	const APP_STATE = {
		currentTheme: localStorage.getItem('theme') || 'dark',
		isScrolling: false,
		scrollTimeout: null,
		animatedElements: new Set(),
		activeSection: null,
		isOffcanvasOpen: false,
		isFormSubmitting: false,
		tooltipInstances: []
	};

	// ========================================================================
	// DOM ELEMENT REFERENCES
	// ========================================================================
	const DOM = {
		// Document & HTML
		html: document.documentElement,
		body: document.body,

		// Navigation
		mainNavbar: document.getElementById('navbar-custom'),
		/* navbarNav: document.getElementById('navbarNav'), */
		navbarToggler: document.querySelector('.navbar-toggler'),
		desktopNavLinks: document.querySelectorAll('#navbarNav .nav-link'),
		mobileNavLinks: document.querySelectorAll('#mobileNav .nav-link'),
		allNavLinks: document.querySelectorAll('.nav-link'),

		// Offcanvas (Mobile Menu)
		offcanvasNav: document.getElementById('offcanvasNav'),
		offcanvasCloseBtn: document.querySelector('#offcanvasNav .btn-close'),

		// Theme Toggle Buttons
		themeToggleNav: document.getElementById('themeToggleNav'),
		themeToggleMobile: document.getElementById('themeToggle'),
		logo: document.querySelector('.site-nav__logo'), // ✅ new line

		// Carousel
		heroCarousel: document.getElementById('heroCarousel'),
		carouselElement: null, // Bootstrap instance
		carouselIndicators: document.querySelectorAll('#heroCarousel .carousel-indicators button'),
		carouselItems: document.querySelectorAll('#heroCarousel .carousel-item'),

		// Sections
		sections: {
			home: document.getElementById('home'),
			about: document.getElementById('about'),
			services: document.getElementById('services'),
			contact: document.getElementById('contact')
		},
		allSections: document.querySelectorAll('section[id]'),

		// Animated Elements
		sectionTitles: document.querySelectorAll('.section-title'),
		sectionTaglines: document.querySelectorAll('.section-tagline'),
		aboutContent: document.querySelectorAll('.about-content'),
		aboutImages: document.querySelectorAll('.about-image'),
		serviceCards: document.querySelectorAll('.service-card'),
		contactForm: document.querySelector('.contact-form'),

		// Scroll Elements
		scrollIndicator: document.querySelector('.scroll-indicator'),
		scrollToTopBtn: document.getElementById('scrollToTop'),

		// Form Elements
		form: {
			element: document.querySelector('.contact-form'),
			name: document.getElementById('contactName'),
			email: document.getElementById('contactEmail'),
			subject: document.getElementById('contactSubject'),
			message: document.getElementById('contactMessage'),
			submitBtn: document.querySelector('.contact-form button[type="submit"]')
		},

		// Tooltip Elements
		tooltipTriggers: document.querySelectorAll('[data-bs-toggle="tooltip"]')
	};

	// ========================================================================
	// CONSTANTS
	// ========================================================================
	const CONSTANTS = {
		THEME: {
			DARK: 'dark',
			LIGHT: 'light',
			STORAGE_KEY: 'theme'
		},
		ICONS: {
			MOON: 'bi-moon-stars-fill',
			SUN: 'bi-sun-fill'
		},
		ANIMATION: {
			SCROLL_THRESHOLD: 300,
			NAVBAR_OFFSET: 100,
			THROTTLE_DELAY: 100,
			OBSERVER_THRESHOLD: 0.15,
			OBSERVER_ROOT_MARGIN: '0px 0px -100px 0px'
		},
		TIMING: {
			DEBOUNCE_DELAY: 250,
			SCROLL_TIMEOUT: 150
		}
	};

	// ========================================================================
	// UTILITY FUNCTIONS
	// ========================================================================
	const Utils = {
		/**
		 * Throttle function execution
		 */
		throttle(func, wait) {
			let timeout;
			return function executedFunction(...args) {
				if (!timeout) {
					timeout = setTimeout(() => {
						func.apply(this, args);
						timeout = null;
					}, wait);
				}
			};
		},

		/**
		 * Debounce function execution
		 */
		debounce(func, wait) {
			let timeout;
			return function executedFunction(...args) {
				clearTimeout(timeout);
				timeout = setTimeout(() => func.apply(this, args), wait);
			};
		},

		/**
		 * Check if element is in viewport
		 */
		isInViewport(element, offset = 0) {
			if (!element) return false;
			const rect = element.getBoundingClientRect();
			return (
				rect.top >= 0 - offset &&
				rect.left >= 0 &&
				rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) + offset &&
				rect.right <= (window.innerWidth || document.documentElement.clientWidth)
			);
		},

		/**
		 * Validate email format
		 */
		isValidEmail(email) {
			const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
			return emailRegex.test(email);
		},

		/**
		 * Sanitize HTML to prevent XSS
		 */
		sanitizeHTML(str) {
			const temp = document.createElement('div');
			temp.textContent = str;
			return temp.innerHTML;
		},

		/**
		 * Get scroll position
		 */
		getScrollPosition() {
			return window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
		},

		/**
		 * Check if reduced motion is preferred
		 */
		prefersReducedMotion() {
			return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		}
	};

	// ========================================================================
	// THEME MANAGEMENT
	// ========================================================================
	const ThemeManager = {
		/**
		 * Initialize theme on page load
		 */
		init() {
			DOM.logo = document.querySelector('.site-nav__logo'); // Ensure logo reference is set

			this.applyTheme(APP_STATE.currentTheme);
			this.updateAllIcons(APP_STATE.currentTheme);
			this.updateLogo(APP_STATE.currentTheme); // new line
			this.attachEventListeners();
		},

		/**
		 * Apply theme to document
		 */
		applyTheme(theme) {
			DOM.html.setAttribute('data-bs-theme', theme);
			APP_STATE.currentTheme = theme;
			localStorage.setItem(CONSTANTS.THEME.STORAGE_KEY, theme);
		},

		/**
		 * Toggle between dark and light theme
		 */
		toggle() {
			const newTheme = APP_STATE.currentTheme === CONSTANTS.THEME.DARK
				? CONSTANTS.THEME.LIGHT
				: CONSTANTS.THEME.DARK;

			this.applyTheme(newTheme);
			this.updateAllIcons(newTheme);
			this.updateLogo(newTheme); // new line

			// Announce theme change for screen readers
			this.announceThemeChange(newTheme);
		},

		/**
		 * Update theme toggle icons
		 */
		updateAllIcons(theme) {
			const buttons = [DOM.themeToggleNav, DOM.themeToggleMobile].filter(Boolean);

			buttons.forEach(button => {
				const icon = button.querySelector('i');
				if (icon) {
					if (theme === CONSTANTS.THEME.DARK) {
						icon.classList.remove(CONSTANTS.ICONS.SUN);
						icon.classList.add(CONSTANTS.ICONS.MOON);
					} else {
						icon.classList.remove(CONSTANTS.ICONS.MOON);
						icon.classList.add(CONSTANTS.ICONS.SUN);
					}
				}
			});
		},

		/**
			* Update site logo image based on theme - new function
			*/
		updateLogo(theme) {
			// Ensure the logo element exists
			if (!DOM.logo) {
				console.warn('DOM.logo is null in updateLogo');
				return;
			}

			console.log('updateLogo called with theme:', theme);

			const logoSrc =
				theme === CONSTANTS.THEME.DARK
					? 'images/www-logo__dark.png'
					: 'images/www-logo__light.png';

			console.log('Setting logo src to:', logoSrc);

			DOM.logo.setAttribute('src', logoSrc);
			DOM.logo.setAttribute(
				'alt',
				theme === CONSTANTS.THEME.DARK
					? 'WorldWideWebb logo in dark mode'
					: 'WorldWideWebb logo in light mode'
			);
		},

		/**
		 * Announce theme change for accessibility
		 */
		announceThemeChange(theme) {
			const buttons = [DOM.themeToggleNav, DOM.themeToggleMobile].filter(Boolean);
			buttons.forEach(button => {
				button.setAttribute('aria-label', `Theme changed to ${theme} mode`);
			});
		},

		/**
		 * Attach event listeners
		 */
		attachEventListeners() {
			if (DOM.themeToggleNav) {
				DOM.themeToggleNav.addEventListener('click', () => this.toggle());
			}
			if (DOM.themeToggleMobile) {
				DOM.themeToggleMobile.addEventListener('click', () => this.toggle());
			}
		}
	};

	// ========================================================================
	// NAVIGATION MANAGEMENT
	// ========================================================================
	const NavigationManager = {
		isNavbarVisible: false,
		scrollThreshold: 100, // Show navbar after scrolling 100px

		/**
		 * Initialize navigation
		 */
		init() {
			this.handleNavbarVisibility();
			this.attachSmoothScrolling();
			this.attachActiveHighlighting();
			this.handleOffcanvasEvents();
			this.attachDiscoverButton();
		},

		/**
		 * Show navbar
		 */
		showNavbar() {
			if (!this.isNavbarVisible && DOM.mainNavbar) {
				DOM.mainNavbar.classList.add('navbar-visible');
				this.isNavbarVisible = true;
			}
		},

		/**
		 * Hide navbar (only if on home section and at top)
		 */
		hideNavbar() {
			const scrollPosition = Utils.getScrollPosition();
			const isAtTop = scrollPosition < this.scrollThreshold;
			const isHomeSection = APP_STATE.activeSection === 'home' || !APP_STATE.activeSection;

			if (isAtTop && isHomeSection && this.isNavbarVisible && DOM.mainNavbar) {
				DOM.mainNavbar.classList.remove('navbar-visible');
				this.isNavbarVisible = false;
			}
		},

		/**
		 * Handle navbar visibility based on scroll
		 */
		handleNavbarVisibility() {
			const throttledVisibilityCheck = Utils.throttle(() => {
				const scrollPosition = Utils.getScrollPosition();

				if (scrollPosition > this.scrollThreshold) {
					this.showNavbar();
				} else {
					this.hideNavbar();
				}
			}, CONSTANTS.ANIMATION.THROTTLE_DELAY);

			window.addEventListener('scroll', throttledVisibilityCheck);

			// Initial check
			throttledVisibilityCheck();
		},

		/**
		 * Attach "Discover More" button functionality
		 */
		attachDiscoverButton() {
			const discoverButtons = document.querySelectorAll('.landing-btn, .scroll-link');

			discoverButtons.forEach(button => {
				button.addEventListener('click', (e) => {
					// Show navbar when user clicks discover/scroll buttons
					this.showNavbar();

					const href = button.getAttribute('href');
					if (href && href.startsWith('#')) {
						e.preventDefault();
						const target = document.querySelector(href);
						if (target) {
							this.smoothScrollTo(target);
							history.pushState(null, null, href);
						}
					}
				});
			});
		},

		/**
		 * Smooth scroll to section
		 */
		smoothScrollTo(target) {
			if (!target) return;

			const scrollBehavior = Utils.prefersReducedMotion() ? 'auto' : 'smooth';

			target.scrollIntoView({
				behavior: scrollBehavior,
				block: 'start'
			});
		},

		/**
		 * Attach smooth scrolling to all nav links
		 */
		attachSmoothScrolling() {
			const allLinks = document.querySelectorAll('a[href^="#"]');

			allLinks.forEach(link => {
				link.addEventListener('click', (e) => {
					const href = link.getAttribute('href');

					// Skip empty or just "#"
					if (!href || href === '#') return;

					const target = document.querySelector(href);
					if (target) {
						e.preventDefault();

						// Show navbar
						this.showNavbar();

						// Close offcanvas if open
						this.closeOffcanvas();

						// Smooth scroll to target
						this.smoothScrollTo(target);

						// Update URL without scrolling
						history.pushState(null, null, href);
					}
				});
			});
		},

		/**
		 * Highlight active navigation link based on scroll position
		 */
		highlightActiveLink() {
			const scrollPosition = Utils.getScrollPosition();
			let currentSection = null;

			DOM.allSections.forEach(section => {
				const sectionTop = section.offsetTop - CONSTANTS.ANIMATION.NAVBAR_OFFSET;
				const sectionHeight = section.offsetHeight;
				const sectionId = section.getAttribute('id');

				if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
					currentSection = sectionId;
				}
			});

			// Only update if section changed
			if (currentSection !== APP_STATE.activeSection) {
				APP_STATE.activeSection = currentSection;

				DOM.allNavLinks.forEach(link => {
					link.classList.remove('active');
					if (link.getAttribute('href') === `#${currentSection}`) {
						link.classList.add('active');
					}
				});
			}
		},

		/**
		 * Attach scroll event for active link highlighting
		 */
		attachActiveHighlighting() {
			const throttledHighlight = Utils.throttle(
				() => this.highlightActiveLink(),
				CONSTANTS.ANIMATION.THROTTLE_DELAY
			);

			window.addEventListener('scroll', throttledHighlight);

			// Initial highlight
			this.highlightActiveLink();
		},

		/**
		 * Close offcanvas menu
		 */
		closeOffcanvas() {
			if (DOM.offcanvasNav) {
				const offcanvasInstance = bootstrap.Offcanvas.getInstance(DOM.offcanvasNav);
				if (offcanvasInstance) {
					offcanvasInstance.hide();
				}
			}
		},

		/**
		 * Handle offcanvas events
		 */
		handleOffcanvasEvents() {
			if (DOM.offcanvasNav && DOM.navbarToggler) {
				// When offcanvas opens
				DOM.offcanvasNav.addEventListener('show.bs.offcanvas', () => {
					APP_STATE.isOffcanvasOpen = true;
					DOM.navbarToggler.classList.add('active');
				});

				// When offcanvas closes
				DOM.offcanvasNav.addEventListener('hide.bs.offcanvas', () => {
					APP_STATE.isOffcanvasOpen = false;
					DOM.navbarToggler.classList.remove('active');
				});

				// Ensure toggler returns to normal after close animation completes
				DOM.offcanvasNav.addEventListener('hidden.bs.offcanvas', () => {
					DOM.navbarToggler.classList.remove('active');
					// Force style reset
					DOM.navbarToggler.style.borderColor = '';
					DOM.navbarToggler.style.backgroundColor = '';
				});
			}
		}
	};


	// ========================================================================
	// ANIMATION MANAGEMENT
	// ========================================================================
	const AnimationManager = {
		observer: null,

		/**
		 * Initialize animations
		 */
		init() {
			// Skip animations if user prefers reduced motion
			if (Utils.prefersReducedMotion()) {
				this.disableAnimations();
				return;
			}

			this.createObserver();
			this.observeElements();
		},

		/**
		 * Create Intersection Observer
		 */
		createObserver() {
			const options = {
				threshold: CONSTANTS.ANIMATION.OBSERVER_THRESHOLD,
				rootMargin: CONSTANTS.ANIMATION.OBSERVER_ROOT_MARGIN
			};

			this.observer = new IntersectionObserver((entries) => {
				entries.forEach(entry => {
					if (entry.isIntersecting && !APP_STATE.animatedElements.has(entry.target)) {
						entry.target.classList.add('animate-in');
						APP_STATE.animatedElements.add(entry.target);

						// Optional: unobserve after animation
						// this.observer.unobserve(entry.target);
					}
				});
			}, options);
		},

		/**
		 * Observe all animated elements
		 */
		observeElements() {
			const elementsToObserve = [
				...DOM.sectionTitles,
				...DOM.sectionTaglines,
				...DOM.aboutContent,
				...DOM.aboutImages,
				...DOM.serviceCards
			];

			// Add contact form if it exists
			if (DOM.contactForm) {
				elementsToObserve.push(DOM.contactForm);
			}

			elementsToObserve.forEach(element => {
				if (element) {
					this.observer.observe(element);
				}
			});
		},

		/**
		 * Disable animations for reduced motion preference
		 */
		disableAnimations() {
			const elementsToShow = [
				...DOM.sectionTitles,
				...DOM.sectionTaglines,
				...DOM.aboutContent,
				...DOM.aboutImages,
				...DOM.serviceCards
			];

			if (DOM.contactForm) {
				elementsToShow.push(DOM.contactForm);
			}

			elementsToShow.forEach(element => {
				if (element) {
					element.classList.add('animate-in');
					element.style.opacity = '1';
					element.style.transform = 'none';
				}
			});
		}
	};

	/* 	document.addEventListener('DOMContentLoaded', function () {
			const baseTitle = 'WorldWideWebb';
	
			const sectionTitles = {
				'#home': `Home | ${baseTitle}`,
				'#about': `About | ${baseTitle}`,
				'#services': `Services | ${baseTitle}`,
				'#contact': `Contact | ${baseTitle}`
			};
	
			const scrollElem = document.body;
			const nav = document.querySelector('#navbar-custom');
			if (!scrollElem || !nav) return;
	
			const updateTitleFromActiveLink = () => {
				const activeLink =
					nav.querySelector('.nav-link.site-nav__link.active') ||
					nav.querySelector('.site-nav__item .active');
	
			
				if (!activeLink) {
					document.title = baseTitle;
						return;
				}
	
				const target = activeLink.getAttribute('href');   // "#home", "#about", etc.
	
				const nextTitle = sectionTitles[target] || baseTitle;
				document.title = nextTitle;
			};
	
			// Initial sync
			requestAnimationFrame(updateTitleFromActiveLink);
	
			scrollElem.addEventListener('activate.bs.scrollspy', function () {
				requestAnimationFrame(updateTitleFromActiveLink);
			});
		});
	 */

	// ========================================================================
	// SCROLL MANAGEMENT
	// ========================================================================
	const ScrollManager = {
		/**
		 * Initialize scroll features
		 */
		init() {
			this.attachScrollToTop();
			this.attachScrollIndicator();
			this.handleScrollVisibility();
		},

		/**
		 * Handle scroll-to-top button visibility
		 */
		handleScrollVisibility() {
			const throttledScroll = Utils.throttle(() => {
				const scrollPosition = Utils.getScrollPosition();

				if (DOM.scrollToTopBtn) {
					if (scrollPosition > CONSTANTS.ANIMATION.SCROLL_THRESHOLD) {
						DOM.scrollToTopBtn.classList.add('visible');
					} else {
						DOM.scrollToTopBtn.classList.remove('visible');
					}
				}

				// Hide scroll indicator after scrolling
				if (DOM.scrollIndicator && scrollPosition > 100) {
					DOM.scrollIndicator.style.opacity = '0';
				}
			}, CONSTANTS.ANIMATION.THROTTLE_DELAY);

			window.addEventListener('scroll', throttledScroll);

			// Initial check
			throttledScroll();
		},

		/**
		 * Scroll to top button functionality
		 */
		attachScrollToTop() {
			if (DOM.scrollToTopBtn) {
				DOM.scrollToTopBtn.addEventListener('click', () => {
					window.scrollTo({
						top: 0,
						behavior: Utils.prefersReducedMotion() ? 'auto' : 'smooth'
					});
				});
			}
		},

		/**
		 * Scroll indicator functionality
		 */
		attachScrollIndicator() {
			if (DOM.scrollIndicator) {
				DOM.scrollIndicator.addEventListener('click', () => {
					const aboutSection = DOM.sections.about;
					if (aboutSection) {
						NavigationManager.smoothScrollTo(aboutSection);
					}
				});
			}
		}
	};

	/**
	 * Changes the document title based on the current section for better accessibility and user experience.
	 */
	document.addEventListener('DOMContentLoaded', function () {
		const baseTitle = 'WorldWideWebb';

		// 1) Measure header height and init ScrollSpy
		const header = document.querySelector('header');
		const offset = header ? header.offsetHeight : 0;

		const scrollElem = document.body;
		const nav = document.querySelector('#navbar-custom');
		if (!scrollElem || !nav) return;

		if (window.bootstrap && bootstrap.ScrollSpy) {
			new bootstrap.ScrollSpy(scrollElem, {
				target: '#navbar-custom',
				offset
			});
		}

		// 2) Title logic that uses the same ScrollSpy instance
		const sectionTitles = {
			'#home': `Home | ${baseTitle}`,
			'#about': `About | ${baseTitle}`,
			'#services': `Services | ${baseTitle}`,
			'#contact': `Contact | ${baseTitle}`
		};

		const updateTitleFromActiveLink = () => {
			const activeLink =
				nav.querySelector('.nav-link.site-nav__link.active') ||
				nav.querySelector('.site-nav__item .active');

			if (!activeLink) {
				document.title = baseTitle;
				return;
			}

			const target = activeLink.getAttribute('href')?.trim().toLowerCase();
			document.title = sectionTitles[target] || baseTitle;
		};

		if (window.location.hash && sectionTitles[window.location.hash.toLowerCase()]) {
			document.title = sectionTitles[window.location.hash.toLowerCase()];
		} else {
			requestAnimationFrame(updateTitleFromActiveLink);
		}

		scrollElem.addEventListener('activate.bs.scrollspy', function () {
			requestAnimationFrame(updateTitleFromActiveLink);
		});

		window.addEventListener('hashchange', function () {
			const hash = window.location.hash.toLowerCase();
			if (hash && sectionTitles[hash]) {
				document.title = sectionTitles[hash];
			} else {
				requestAnimationFrame(updateTitleFromActiveLink);
			}
		});
	});


	// ========================================================================
	// FORM MANAGEMENT
	// ========================================================================
	const FormManager = {
		/**
		 * Initialize form
		 */
		init() {
			if (DOM.form.element) {
				this.attachValidation();
				this.attachSubmitHandler();
				this.attachInputHandlers();
			}
		},

		/**
		 * Attach real-time input validation
		 */
		attachInputHandlers() {
			// Name validation
			if (DOM.form.name) {
				DOM.form.name.addEventListener('blur', () => {
					this.validateField(DOM.form.name, (value) => value.trim().length >= 2);
				});
			}

			// Email validation
			if (DOM.form.email) {
				DOM.form.email.addEventListener('blur', () => {
					this.validateField(DOM.form.email, Utils.isValidEmail);
				});
			}

			// Subject validation
			if (DOM.form.subject) {
				DOM.form.subject.addEventListener('blur', () => {
					this.validateField(DOM.form.subject, (value) => value.trim().length >= 3);
				});
			}

			// Message validation
			if (DOM.form.message) {
				DOM.form.message.addEventListener('blur', () => {
					this.validateField(DOM.form.message, (value) => value.trim().length >= 10);
				});
			}
		},

		/**
		 * Validate individual field
		 */
		validateField(field, validator) {
			const value = field.value;
			const isValid = validator(value);

			if (isValid) {
				field.classList.remove('is-invalid');
				field.classList.add('is-valid');
			} else if (value.length > 0) {
				field.classList.remove('is-valid');
				field.classList.add('is-invalid');
			}

			return isValid;
		},

		/**
		 * Attach form validation
		 */
		attachValidation() {
			DOM.form.element.classList.add('needs-validation');
		},

		/**
		 * Validate entire form
		 */
		validateForm() {
			let isValid = true;

			// Validate name
			if (!this.validateField(DOM.form.name, (value) => value.trim().length >= 2)) {
				isValid = false;
			}

			// Validate email
			if (!this.validateField(DOM.form.email, Utils.isValidEmail)) {
				isValid = false;
			}

			// Validate subject
			if (!this.validateField(DOM.form.subject, (value) => value.trim().length >= 3)) {
				isValid = false;
			}

			// Validate message
			if (!this.validateField(DOM.form.message, (value) => value.trim().length >= 10)) {
				isValid = false;
			}

			return isValid;
		},

		/**
		 * Handle form submission
		 */
		attachSubmitHandler() {
			DOM.form.element.addEventListener('submit', async (e) => {
				e.preventDefault();
				e.stopPropagation();

				// Prevent double submission
				if (APP_STATE.isFormSubmitting) return;

				DOM.form.element.classList.add('was-validated');

				if (this.validateForm()) {
					await this.submitForm();
				}
			});
		},

		/**
		 * Submit form data
		 */
		async submitForm() {
			APP_STATE.isFormSubmitting = true;

			// Get form data
			const formData = {
				name: Utils.sanitizeHTML(DOM.form.name.value.trim()),
				email: Utils.sanitizeHTML(DOM.form.email.value.trim()),
				subject: Utils.sanitizeHTML(DOM.form.subject.value.trim()),
				message: Utils.sanitizeHTML(DOM.form.message.value.trim()),
				timestamp: new Date().toISOString()
			};

			// Disable submit button
			if (DOM.form.submitBtn) {
				DOM.form.submitBtn.disabled = true;
				DOM.form.submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Sending...';
			}

			try {
				// Simulate API call (replace with your actual endpoint)
				await this.sendFormData(formData);

				// Success
				this.showSuccessMessage();
				this.resetForm();

			} catch (error) {
				// Error
				this.showErrorMessage(error.message);
				console.error('Form submission error:', error);

			} finally {
				APP_STATE.isFormSubmitting = false;
				if (DOM.form.submitBtn) {
					DOM.form.submitBtn.disabled = false;
					DOM.form.submitBtn.textContent = 'Send Message';
				}
			}
		},

		/**
		 * Send form data to server
		 */
		async sendFormData(data) {
			// Replace with your actual API endpoint
			return new Promise((resolve, reject) => {
				// Simulated API call
				setTimeout(() => {
					console.log('Form data to submit:', data);

					// Simulate success (90% of the time)
					if (Math.random() > 0.1) {
						resolve({ success: true, message: 'Form submitted successfully' });
					} else {
						reject(new Error('Network error. Please try again.'));
					}
				}, 1500);
			});

			// Example of actual fetch call:
			/*
			const response = await fetch('/api/contact', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify(data)
			});

			if (!response.ok) {
				throw new Error('Failed to submit form');
			}

			return await response.json();
			*/
		},

		/**
		 * Show success message
		 */
		showSuccessMessage() {
			alert('✅ Thank you for your message! We will get back to you soon.');

			// Could be replaced with a custom modal or toast notification
		},

		/**
		 * Show error message
		 */
		showErrorMessage(message) {
			alert(`❌ Error: ${message}`);

			// Could be replaced with a custom modal or toast notification
		},

		/**
		 * Reset form
		 */
		resetForm() {
			DOM.form.element.reset();
			DOM.form.element.classList.remove('was-validated');

			// Remove validation classes
			[DOM.form.name, DOM.form.email, DOM.form.subject, DOM.form.message].forEach(field => {
				if (field) {
					field.classList.remove('is-valid', 'is-invalid');
				}
			});
		}
	};

	// ========================================================================
	// CAROUSEL MANAGEMENT
	// ========================================================================
	const CarouselManager = {
		/**
		 * Initialize carousel
		 */
		init() {
			if (DOM.heroCarousel) {
				// Get Bootstrap carousel instance
				DOM.carouselElement = bootstrap.Carousel.getInstance(DOM.heroCarousel)
					|| new bootstrap.Carousel(DOM.heroCarousel);

				this.attachKeyboardControls();
				this.pauseOnHover();
			}
		},

		/**
		 * Attach keyboard controls for accessibility
		 */
		attachKeyboardControls() {
			document.addEventListener('keydown', (e) => {
				if (!DOM.carouselElement) return;

				// Only work if carousel is in viewport
				if (Utils.isInViewport(DOM.heroCarousel, 100)) {
					if (e.key === 'ArrowLeft') {
						DOM.carouselElement.prev();
					} else if (e.key === 'ArrowRight') {
						DOM.carouselElement.next();
					}
				}
			});
		},

		/**
		 * Pause carousel on hover
		 */
		pauseOnHover() {
			if (DOM.heroCarousel) {
				DOM.heroCarousel.addEventListener('mouseenter', () => {
					if (DOM.carouselElement) {
						DOM.carouselElement.pause();
					}
				});

				DOM.heroCarousel.addEventListener('mouseleave', () => {
					if (DOM.carouselElement) {
						DOM.carouselElement.cycle();
					}
				});
			}
		}
	};

	// ========================================================================
	// TOOLTIP MANAGEMENT
	// ========================================================================
	const TooltipManager = {
		/**
		 * Initialize all tooltips
		 */
		init() {
			DOM.tooltipTriggers.forEach(element => {
				const tooltip = new bootstrap.Tooltip(element, {
					trigger: 'hover focus',
					delay: { show: 300, hide: 100 }
				});
				APP_STATE.tooltipInstances.push(tooltip);
			});
		},

		/**
		 * Dispose all tooltips
		 */
		disposeAll() {
			APP_STATE.tooltipInstances.forEach(tooltip => {
				tooltip.dispose();
			});
			APP_STATE.tooltipInstances = [];
		}
	};

	// ========================================================================
	// PERFORMANCE OPTIMIZATION
	// ========================================================================
	const PerformanceOptimizer = {
		/**
		 * Initialize performance optimizations
		 */
		init() {
			this.lazyLoadImages();
			this.prefetchLinks();
		},

		/**
		 * Lazy load images
		 */
		lazyLoadImages() {
			const images = document.querySelectorAll('img[data-src]');

			const imageObserver = new IntersectionObserver((entries) => {
				entries.forEach(entry => {
					if (entry.isIntersecting) {
						const img = entry.target;
						img.src = img.dataset.src;
						img.removeAttribute('data-src');
						imageObserver.unobserve(img);
					}
				});
			});

			images.forEach(img => imageObserver.observe(img));
		},

		/**
		 * Prefetch important links
		 */
		prefetchLinks() {
			// Add prefetch for critical resources if needed
			const criticalLinks = document.querySelectorAll('link[rel="prefetch"]');
			// Already handled by browser
		}
	};

	// ========================================================================
	// ERROR HANDLING
	// ========================================================================
	const ErrorHandler = {
		/**
		 * Global error handler
		 */
		init() {
			window.addEventListener('error', (e) => {
				console.error('Global error:', e.error);
				// Could send to error tracking service
			});

			window.addEventListener('unhandledrejection', (e) => {
				console.error('Unhandled promise rejection:', e.reason);
				// Could send to error tracking service
			});
		}
	};

	// ========================================================================
	// ACCESSIBILITY ENHANCEMENTS
	// ========================================================================
	const AccessibilityManager = {
		/**
		 * Initialize accessibility features
		 */
		init() {
			this.manageFocusStates();
			this.handleKeyboardNavigation();
			this.announcePageChanges();
		},

		/**
		 * Manage focus states for keyboard navigation
		 */
		manageFocusStates() {
			// Show focus outline only for keyboard navigation
			let usingMouse = false;

			document.addEventListener('mousedown', () => {
				usingMouse = true;
			});

			document.addEventListener('keydown', () => {
				usingMouse = false;
			});

			document.addEventListener('focus', (e) => {
				if (usingMouse) {
					e.target.classList.add('mouse-focus');
				} else {
					e.target.classList.remove('mouse-focus');
				}
			}, true);
		},

		/**
		 * Handle keyboard navigation
		 */
		handleKeyboardNavigation() {
			// Skip to main content functionality
			const skipLink = document.querySelector('.skip-to-main');
			if (skipLink) {
				skipLink.addEventListener('click', (e) => {
					e.preventDefault();
					const main = document.querySelector('main') || DOM.sections.about;
					if (main) {
						main.setAttribute('tabindex', '-1');
						main.focus();
					}
				});
			}
		},

		/**
		 * Announce page changes for screen readers
		 */
		announcePageChanges() {
			// Create live region for announcements
			const liveRegion = document.createElement('div');
			liveRegion.setAttribute('role', 'status');
			liveRegion.setAttribute('aria-live', 'polite');
			liveRegion.setAttribute('aria-atomic', 'true');
			liveRegion.className = 'sr-only';
			document.body.appendChild(liveRegion);

			// Announce when sections change
			let lastSection = APP_STATE.activeSection;
			setInterval(() => {
				if (APP_STATE.activeSection !== lastSection) {
					lastSection = APP_STATE.activeSection;
					const sectionName = APP_STATE.activeSection
						? APP_STATE.activeSection.charAt(0).toUpperCase() + APP_STATE.activeSection.slice(1)
						: '';
					liveRegion.textContent = `${sectionName} section`;
				}
			}, 1000);
		}
	};

	// ========================================================================
	// APPLICATION INITIALIZATION
	// ========================================================================
	const App = {
		/**
		 * Initialize the entire application
		 */
		init() {
			// Wait for DOM to be fully loaded
			if (document.readyState === 'loading') {
				document.addEventListener('DOMContentLoaded', () => this.start());
			} else {
				this.start();
			}
		},

		/**
		 * Start all modules
		 */
		start() {
			console.log('%c🌐 WorldWideWebb Portfolio Initialized',
				'font-size: 16px; font-weight: bold; color: #32b8c6;');
			console.log('%c📦 All systems operational',
				'font-size: 12px; color: #626c71;');

			// Initialize all modules in order
			ErrorHandler.init();
			ThemeManager.init();
			NavigationManager.init();
			ScrollManager.init();
			AnimationManager.init();
			FormManager.init();
			CarouselManager.init();
			TooltipManager.init();
			AccessibilityManager.init();
			PerformanceOptimizer.init();

			// Log state
			this.logInitialState();
		},

		/**
		 * Log initial application state
		 */
		logInitialState() {
			console.log('App State:', {
				theme: APP_STATE.currentTheme,
				sections: Object.keys(DOM.sections).length,
				navLinks: DOM.allNavLinks.length,
				serviceCards: DOM.serviceCards.length,
				animatedElements: APP_STATE.animatedElements.size
			});
		}
	};

	// ========================================================================
	// START APPLICATION
	// ========================================================================
	App.init();

	// Expose public API for debugging (optional)
	window.WorldWideWebb = {
		state: APP_STATE,
		dom: DOM,
		theme: ThemeManager,
		navigation: NavigationManager,
		version: '2.0.0'
	};

})();
