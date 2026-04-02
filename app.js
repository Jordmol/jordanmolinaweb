document.addEventListener('DOMContentLoaded', () => {
    // 1. Initial Load Blur-to-Sharp
    const blurElement = document.querySelector('.blur-to-sharp');
    if (blurElement) {
        // Remove blur after a small delay to ensure rendering starts
        setTimeout(() => {
            blurElement.classList.add('is-loaded');
        }, 100);
    }

    // 2. Setup Stagger Reveal Delays dynamically based on their index in container
    const staggerContainers = document.querySelectorAll('.stagger-reveal-container');
    staggerContainers.forEach(container => {
        const staggerItems = container.querySelectorAll('.stagger-reveal');
        staggerItems.forEach((item, index) => {
            // Apply a progressive delay
            item.style.transitionDelay = `${index * 0.15}s`;
        });
    });

    // We also want hero lines to stagger
    const heroContent = document.querySelector('.hero-content');
    if (heroContent) {
        const heroStaggerItems = heroContent.querySelectorAll('.hero-animation');
        heroStaggerItems.forEach((item, index) => {
             // add a slight base delay so it fires after the background blur finishes
            item.style.transitionDelay = `${0.3 + (index * 0.2)}s`;
        });
    }

    // 3. Setup Intersection Observer for scroll animations
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -10% 0px', // Trigger slightly before it hits the bottom
        threshold: 0.1
    };

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                
                // If it's a count-up element, trigger the counter
                const countContainer = entry.target.querySelectorAll('.count-up');
                if (countContainer.length > 0) {
                     countContainer.forEach(el => runCountUp(el));
                }
                
                // Individual element self-trigger
                if (entry.target.classList.contains('count-up')) {
                     runCountUp(entry.target);
                }

                // Stop observing once animated to ensure calm presentation (runs once)
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe all animate-able elements
    const fadeElements = document.querySelectorAll('.fade-up, .stagger-reveal, .stagger-reveal-container');
    fadeElements.forEach(el => {
        scrollObserver.observe(el);
    });

    // Add hero elements to observer if they aren't covered
    const heroElements = document.querySelectorAll('.hero-animation');
    heroElements.forEach(el => {
         scrollObserver.observe(el);
    });


    // 4. Count-Up Logic
    function runCountUp(el) {
        // Prevent double runs
        if (el.dataset.animated === 'true') return;
        el.dataset.animated = 'true';

        const targetStr = el.getAttribute('data-target');
        const targetValue = parseFloat(targetStr);
        const formatStr = el.getAttribute('data-format') || '';
        
        // Determine if target has decimals (e.g. 91.6)
        const hasDecimals = targetStr.includes('.');
        
        const duration = 2000; // 2 seconds
        const frameRate = 1000 / 60; // 60 fps
        const totalFrames = Math.round(duration / frameRate);
        const increment = targetValue / totalFrames;
        
        let current = 0;
        let frame = 0;
        
        const updateCounter = setInterval(() => {
            frame++;
            current += increment;
            
            if (frame >= totalFrames || current >= targetValue) {
                current = targetValue;
                clearInterval(updateCounter);
            }
            
            if (hasDecimals) {
                el.innerText = current.toFixed(1) + formatStr.toUpperCase();
            } else {
                el.innerText = Math.round(current).toLocaleString() + formatStr.toUpperCase();
            }
        }, frameRate);
    }

    // 5. High-fidelity Parallax Drift for the Hero background & Intro Animation
    const parallaxBg = document.querySelector('.parallax-bg');
    if (parallaxBg) {
        // Run the intro zoom + pan animation first
        parallaxBg.classList.add('hero-pan-zoom');
        
        // When intro animation finishes, remove class so scroll parallax takes over
        parallaxBg.addEventListener('animationend', () => {
            parallaxBg.classList.remove('hero-pan-zoom');
        });

        window.addEventListener('scroll', () => {
            requestAnimationFrame(() => {
                // Don't interfere with background-position if the intro animation is still playing
                if (!parallaxBg.classList.contains('hero-pan-zoom')) {
                    const scrolled = window.pageYOffset;
                    parallaxBg.style.backgroundPosition = `center ${scrolled * 0.4}px`;
                }
            });
        });
    }
});
