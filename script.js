document.addEventListener('DOMContentLoaded', () => {

    // Set Dynamic Footer Year
    const currentYearSpan = document.getElementById('current-year');
    if (currentYearSpan) {
        currentYearSpan.textContent = new Date().getFullYear();
    }

    /* ==========================================================================
       THEME MANAGEMENT (DARK / LIGHT MODE)
       ========================================================================== */
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = themeToggleBtn.querySelector('i');
    
    // Check local storage for persistent preference
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        themeIcon.className = 'fa-solid fa-sun';
    } else {
        document.body.classList.remove('dark-theme');
        themeIcon.className = 'fa-solid fa-moon';
    }

    themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-theme');
        
        if (document.body.classList.contains('dark-theme')) {
            localStorage.setItem('theme', 'dark');
            themeIcon.className = 'fa-solid fa-sun';
        } else {
            localStorage.setItem('theme', 'light');
            themeIcon.className = 'fa-solid fa-moon';
        }
    });

    /* ==========================================================================
       STICKY NAVBAR
       ========================================================================== */
    const header = document.getElementById('main-header');
    
    const handleScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Trigger instantly on load check

    /* ==========================================================================
       MOBILE NAVIGATION DRAWER
       ========================================================================== */
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    const toggleMobileMenu = () => {
        const isExpanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
        mobileMenuBtn.setAttribute('aria-expanded', !isExpanded);
        mobileMenuBtn.classList.toggle('active');
        navMenu.classList.toggle('active');
    };

    mobileMenuBtn.addEventListener('click', toggleMobileMenu);

    // Close menu when clicking link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu.classList.contains('active')) {
                toggleMobileMenu();
            }
            
            // Set Active Menu Link Class manually
            navLinks.forEach(item => item.classList.remove('active'));
            link.classList.add('active');
        });
    });

    /* ==========================================================================
       SCROLL REVEAL (INTERSECTION OBSERVER)
       ========================================================================== */
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                revealObserver.unobserve(entry.target); // Reveal animation only once
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

    /* ==========================================================================
       STATISTICS COUNTER ANIMATION
       ========================================================================== */
    const statsSection = document.querySelector('.stats-section');
    const statNumbers = document.querySelectorAll('.stat-number');
    let countersStarted = false;

    const startCounters = () => {
        statNumbers.forEach(counter => {
            const target = +counter.getAttribute('data-target');
            const duration = 2000; // 2 seconds
            const increment = target / (duration / 16); // ~60fps
            
            let current = 0;
            const updateCount = () => {
                current += increment;
                if (current < target) {
                    counter.textContent = Math.ceil(current);
                    requestAnimationFrame(updateCount);
                } else {
                    counter.textContent = target + (target === 98 ? '%' : '+');
                }
            };
            
            updateCount();
        });
    };

    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !countersStarted) {
                startCounters();
                countersStarted = true;
                statsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    if (statsSection) {
        statsObserver.observe(statsSection);
    }

    /* ==========================================================================
       PROPERTY SEARCH & FILTER ENGINE
       ========================================================================== */
    const searchForm = document.getElementById('search-form');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const propertyCards = document.querySelectorAll('.property-card');

    // Main Filter Logic Action
    const filterProperties = (type, location, priceRange) => {
        propertyCards.forEach(card => {
            const cardType = card.getAttribute('data-type');
            const cardLocation = card.getAttribute('data-location');
            const cardPrice = parseInt(card.getAttribute('data-price'), 10);

            // Type verification
            const matchesType = (type === 'all' || cardType === type);
            
            // Location verification
            const matchesLocation = (location === 'all' || cardLocation === location);
            
            // Price bracket evaluation
            let matchesPrice = true;
            if (priceRange === 'under-150k') {
                matchesPrice = cardPrice < 150000;
            } else if (priceRange === '150k-300k') {
                matchesPrice = cardPrice >= 150000 && cardPrice <= 300000;
            } else if (priceRange === 'over-300k') {
                matchesPrice = cardPrice > 300000;
            }

            // Combine visibility status
            if (matchesType && matchesLocation && matchesPrice) {
                card.style.display = 'block';
                setTimeout(() => card.style.opacity = '1', 50);
            } else {
                card.style.opacity = '0';
                setTimeout(() => card.style.display = 'none', 300);
            }
        });
    };

    // 1. Action Trigger from Home Hero Form Search
    if (searchForm) {
        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const location = document.getElementById('filter-location').value;
            const type = document.getElementById('filter-type').value;
            const price = document.getElementById('filter-price').value;

            // Scroll down directly to property gallery
            document.getElementById('properties').scrollIntoView({ behavior: 'smooth' });
            
            // Sync active visual control buttons
            filterButtons.forEach(btn => {
                if (btn.getAttribute('data-filter') === type) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });

            filterProperties(type, location, price);
        });
    }

    // 2. Action Trigger from Section Specific Buttons
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            const selectedFilter = button.getAttribute('data-filter');
            filterProperties(selectedFilter, 'all', 'all');
        });
    });

    // 3. Action Trigger from Category Cards
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', () => {
            const selectedCategory = card.getAttribute('data-category');
            
            // Scroll down directly to properties
            document.getElementById('properties').scrollIntoView({ behavior: 'smooth' });
            
            filterButtons.forEach(btn => {
                if (btn.getAttribute('data-filter') === selectedCategory) {
                    btn.classList.add('active');
                } else {
                    btn.classList.remove('active');
                }
            });
            
            filterProperties(selectedCategory, 'all', 'all');
        });
    });

    /* ==========================================================================
       FAQ ACCORDION COMPONENT
       ========================================================================== */
    const faqQuestions = document.querySelectorAll('.faq-question');

    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const parent = question.parentElement;
            const isOpened = question.getAttribute('aria-expanded') === 'true';
            
            // Close active panels
            faqQuestions.forEach(q => {
                q.setAttribute('aria-expanded', 'false');
                q.nextElementSibling.style.maxHeight = null;
            });

            if (!isOpened) {
                question.setAttribute('aria-expanded', 'true');
                const answer = question.nextElementSibling;
                answer.style.maxHeight = answer.scrollHeight + 'px';
            }
        });
    });

    /* ==========================================================================
       FORM HANDLERS
       ========================================================================== */
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            // Implement clean secure simulated form action
            alert('Thank you for contacting Somaliland Property Hub. Our portfolio managers will review your query and get in touch within 24 hours.');
            contactForm.reset();
        });
    }

    const newsletterForm = document.getElementById('newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('Your email has been registered for property listings.');
            newsletterForm.reset();
        });
    }
});