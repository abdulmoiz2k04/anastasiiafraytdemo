document.addEventListener('DOMContentLoaded', () => {

    // 1. CUSTOM CURSOR LOGIC
    const cursorDot = document.querySelector('[data-cursor-dot]');
    const cursorOutline = document.querySelector('[data-cursor-outline]');
    
    window.addEventListener('mousemove', function(e) {
        const posX = e.clientX;
        const posY = e.clientY;

        // Dot follows instantly
        cursorDot.style.left = `${posX}px`;
        cursorDot.style.top = `${posY}px`;

        // Outline follows with slight delay (handled by CSS transition, we just set coords)
        // Using animate() for smoother trailing performance
        cursorOutline.animate({
            left: `${posX}px`,
            top: `${posY}px`
        }, { duration: 500, fill: "forwards" });
    });

    // 2. HOVER INTERACTIONS
    // Add 'hovering' class to body when over links/buttons
    const interactiveElements = document.querySelectorAll('a, button, .organic-blob');
    
    interactiveElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            document.body.classList.add('hovering');
        });
        el.addEventListener('mouseleave', () => {
            document.body.classList.remove('hovering');
        });
    });

    // 3. MAGNETIC BUTTON EFFECT
    const magneticBtns = document.querySelectorAll('.magnetic-btn');

    magneticBtns.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const position = btn.getBoundingClientRect();
            const x = e.clientX - position.left - position.width / 2;
            const y = e.clientY - position.top - position.height / 2;

            // Move button slightly towards mouse
            btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
        });

        btn.addEventListener('mouseleave', () => {
            btn.style.transform = 'translate(0px, 0px)';
        });
    });

    // --- 4. SCROLL ANIMATIONS (INTERSECTION OBSERVER) ---
    
    // Setup Observer
    const observerOptions = {
        root: null,
        threshold: 0.2, // Trigger when 20% of item is visible
        rootMargin: "0px"
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                
                // Add 'visible' class to general fade elements
                entry.target.classList.add('visible');

                // Special case for Highlight Text (underlines)
                if (entry.target.classList.contains('highlight-text')) {
                    entry.target.classList.add('active');
                }

                if (entry.target.classList.contains('svg-container')) {
                    entry.target.classList.add('active');
                }

                // Stop observing once animated
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe General Fade Elements
    document.querySelectorAll('.fade-in-up').forEach(el => observer.observe(el));
    document.querySelectorAll('.highlight-text').forEach(el => observer.observe(el));

    // Observe Staggered Credentials
    const badges = document.querySelectorAll('.fade-in-stagger');
    badges.forEach((badge, index) => {
        // Add a delay based on index for the stagger effect
        badge.style.transitionDelay = `${index * 100}ms`;
        observer.observe(badge);
    });

    // --- 5. SERVICES FILTERING & INTERACTION ---
    
    // Filtering
    const filterBtns = document.querySelectorAll('.filter-btn');
    const serviceCards = document.querySelectorAll('.service-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all
            filterBtns.forEach(b => b.classList.remove('active'));
            // Add active to clicked
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            serviceCards.forEach(card => {
                const categories = card.getAttribute('data-category');
                
                // Hide all first
                card.style.display = 'none';
                card.classList.remove('show-animate');

                if (filterValue === 'all' || categories.includes(filterValue)) {
                    // Show matching
                    card.style.display = 'flex';
                    // Small delay to allow display:flex to apply before animation
                    setTimeout(() => {
                        card.classList.add('show-animate');
                    }, 10);
                }
            });
        });
    });

    // Card Expansion (Learn More)
    const expandBtns = document.querySelectorAll('.expand-btn');

    expandBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent bubbling
            const card = btn.closest('.service-card');
            
            // Toggle class
            card.classList.toggle('expanded');
            
            // Change Button Text
            if (card.classList.contains('expanded')) {
                btn.textContent = 'Close';
            } else {
                btn.textContent = 'Learn More';
            }
        });
    });

    // --- 6. TESTIMONIAL CAROUSEL NAVIGATION ---
    
    const track = document.querySelector('.testimonial-track');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');

    if (track && prevBtn && nextBtn) {
        // Scroll amount = card width (400) + gap (30) = 430 approx
        const scrollAmount = 430;

        nextBtn.addEventListener('click', () => {
            track.scrollBy({
                left: scrollAmount,
                behavior: 'smooth'
            });
        });

        prevBtn.addEventListener('click', () => {
            track.scrollBy({
                left: -scrollAmount,
                behavior: 'smooth'
            });
        });
    }

    // --- 7. TIMELINE SCROLL PROGRESS ---
    
    const timelineSection = document.querySelector('#timeline');
    const lineProgress = document.getElementById('line-progress');
    const timelineDots = document.querySelectorAll('.timeline-dot');

    if (timelineSection && lineProgress) {
        window.addEventListener('scroll', () => {
            const sectionRect = timelineSection.getBoundingClientRect();
            const sectionTop = sectionRect.top;
            const sectionHeight = sectionRect.height;
            const windowHeight = window.innerHeight;

            // Calculate how much of the section has been scrolled past
            // Start filling when section top hits middle of screen
            let percentage = ((windowHeight / 2) - sectionTop) / sectionHeight * 100;

            // Clamp percentage between 0 and 100
            percentage = Math.max(0, Math.min(100, percentage));

            // Update Line Height
            lineProgress.style.height = `${percentage}%`;

            // Trigger Dots based on percentage
            // We have 4 items, roughly at 20%, 45%, 70%, 95% positions
            const triggers = [10, 35, 60, 85];
            
            timelineDots.forEach((dot, index) => {
                if (percentage > triggers[index]) {
                    dot.classList.add('active');
                } else {
                    dot.classList.remove('active');
                }
            });
        });
    }

    const svgContainer = document.querySelector('.svg-container');
    if (svgContainer) observer.observe(svgContainer);

    // --- 9. COUNTER ANIMATION ---
    
    // We add 'counter-item' to the observer in the previous block logic,
    // but we need a specific handler for the counting action.
    
    const counters = document.querySelectorAll('.counter-number');
    let hasCounted = false; // Ensure it only happens once

    const startCounters = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !hasCounted) {
                hasCounted = true; // Lock it
                
                counters.forEach(counter => {
                    const target = +counter.getAttribute('data-target'); // Get value
                    const duration = 2000; // 2 seconds
                    const increment = target / (duration / 16); // 60fps

                    let current = 0;
                    
                    const updateCounter = () => {
                        current += increment;
                        if (current < target) {
                            counter.innerText = Math.ceil(current);
                            requestAnimationFrame(updateCounter);
                        } else {
                            counter.innerText = target;
                        }
                    };
                    
                    updateCounter();
                });
            }
        });
    };

    // Create a specific observer for the counter section
    const counterObserver = new IntersectionObserver(startCounters, {
        root: null,
        threshold: 0.5 // Wait until 50% visible
    });

    const bookingSection = document.querySelector('.booking-section');
    if (bookingSection) {
        counterObserver.observe(bookingSection);
    }

    // --- 10. FAQ ACCORDION & SEARCH ---
    
    // Accordion Logic
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        question.addEventListener('click', () => {
            // Close others (optional - strictly one open at a time?)
            // Let's keep multiple open allowed for ease of use
            
            // Toggle current
            item.classList.toggle('active');
        });
    });

    // Search Logic
    const searchInput = document.getElementById('faq-search');
    
    if (searchInput) {
        searchInput.addEventListener('keyup', (e) => {
            const term = e.target.value.toLowerCase();
            
            faqItems.forEach(item => {
                const text = item.innerText.toLowerCase();
                if (text.includes(term)) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    }

    // --- 11. CONTACT FORM SUBMISSION ---
    
    const form = document.getElementById('booking-form');
    
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault(); // Stop page reload
            
            const btn = form.querySelector('.submit-btn');
            const successMsg = form.querySelector('.success-message');
            const inputs = form.querySelectorAll('input, select, textarea');

            // 1. Loading State
            btn.classList.add('loading');
            
            // 2. Simulate Server Delay (2 seconds)
            setTimeout(() => {
                btn.classList.remove('loading');
                
                // 3. Hide inputs, Show Success
                inputs.forEach(input => {
                    input.parentElement.style.opacity = '0.3'; // Dim inputs
                    input.disabled = true;
                });
                btn.style.display = 'none';
                
                successMsg.style.display = 'block';
                // Use a little animation
                successMsg.animate([
                    { transform: 'translateY(10px)', opacity: 0 },
                    { transform: 'translateY(0)', opacity: 1 }
                ], { duration: 500, easing: 'ease-out' });

            }, 2000);
        });
    }
    // --- 12. BACK TO TOP ORB ---
    
    const returnOrb = document.getElementById('back-to-top');
    
    if (returnOrb) {
        returnOrb.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });

        // Optional: Hide orb when at very top, show when scrolled
        window.addEventListener('scroll', () => {
            if (window.scrollY > 500) {
                returnOrb.style.opacity = '1';
                returnOrb.style.pointerEvents = 'all';
            } else {
                // If you want it hidden at top:
                // returnOrb.style.opacity = '0';
                // returnOrb.style.pointerEvents = 'none';
                // (Currently designed to be static in footer, so no need to hide)
            }
        });
    }
    // --- 13. IMPROVED MOBILE MENU & SCROLL ---
    
    const menuTrigger = document.querySelector('.menu-trigger');
    const menuCloseBtn = document.querySelector('.menu-close-btn');
    const overlay = document.querySelector('.mobile-nav-overlay');
    const mobileLinks = document.querySelectorAll('.mobile-link');
    const header = document.querySelector('.main-header');

    // Toggle Menu
    const toggleMenu = (isOpen) => {
        if (isOpen) {
            overlay.classList.add('active');
            document.body.style.overflow = 'hidden'; // Lock scroll
        } else {
            overlay.classList.remove('active');
            document.body.style.overflow = ''; // Unlock scroll
        }
    };

    if (menuTrigger) menuTrigger.addEventListener('click', () => toggleMenu(true));
    if (menuCloseBtn) menuCloseBtn.addEventListener('click', () => toggleMenu(false));

    // Close on link click
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => toggleMenu(false));
    });

    // Scroll Logic (Header styling)
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
});