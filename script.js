document.addEventListener('DOMContentLoaded', () => {
    // --- Loader & Initial Reveal ---
    const loader = document.getElementById('loader');
    const navbar = document.getElementById('navbar');

    // Website reveals underneath. Total: 2.5 seconds maximum.
    setTimeout(() => {
        if (loader) {
            loader.classList.add('hidden');
        }

        // Slide down navbar
        if (navbar) {
            navbar.classList.add('visible');
        }
    }, 2500);

    // --- Elements & Parallax Setup ---
    const rowPhotos = document.getElementById('row-photos');
    const rowLogos = document.getElementById('row-logos');
    const progressBar = document.getElementById('scroll-progress');

    // Add duplicates to rowLogos so it can scroll backwards (Left in RTL) without void
    if (rowLogos) {
        rowLogos.insertAdjacentHTML('afterbegin', rowLogos.innerHTML);
        rowLogos.style.marginRight = "-250vw"; // Offset the new elements visually off-screen to the right
    }

    // Request animation frame ticking for performance
    let scrollTicking = false;

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            window.requestAnimationFrame(() => {
                const winScroll = window.scrollY;
                const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
                const scrolled = (winScroll / height) * 100;
                if (progressBar) {
                    progressBar.style.width = scrolled + "%";
                }

                // Parallax Math
                // RTL layout: positive translate3d moves object physically Right (pulling from left overflow).
                // negative translate3d moves object physically Left (pulling from right overflow).
                if (rowPhotos) {
                    rowPhotos.style.transform = `translate3d(${winScroll * 0.5}px, 0, 0)`;
                }

                if (rowLogos) {
                    rowLogos.style.transform = `translate3d(${-winScroll * 0.5}px, 0, 0)`;
                }

                scrollTicking = false;
            });
            scrollTicking = true;
        }
    }, { passive: true });

    // --- Intersection Observer for Animations ---
    const observerOptions = {
        root: null,
        rootMargin: '300px', // Trigger long before it enters viewport so it's already there
        threshold: 0 // Trigger immediately
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Stop observing once revealed so it never disappears when scrolling back up
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const animElements = document.querySelectorAll('.fade-up, .slide-in-left, .slide-right-in, .pop-in, .hero, .contact-form-wrapper, .course-box');
    animElements.forEach(el => observer.observe(el));

    // --- Counters Animation ---
    const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counters = entry.target.querySelectorAll('.counter');
                counters.forEach(counter => {
                    const target = +counter.getAttribute('data-target');
                    const duration = 1500; // 1.5 seconds

                    let startTime = null;
                    const animate = (currentTime) => {
                        if (!startTime) startTime = currentTime;
                        const progress = Math.min((currentTime - startTime) / duration, 1);
                        // expo ease out
                        const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

                        counter.innerText = Math.floor(easeProgress * target);

                        if (progress < 1) {
                            requestAnimationFrame(animate);
                        } else {
                            counter.innerText = target;
                        }
                    };
                    requestAnimationFrame(animate);
                });
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const aboutSection = document.getElementById('about');
    if (aboutSection) counterObserver.observe(aboutSection);

    // --- Form Pills Logic ---
    const servicePills = document.querySelectorAll('#service-pills .pill');
    const serviceInput = document.getElementById('service');

    servicePills.forEach(pill => {
        pill.addEventListener('click', function () {
            // Remove active from all
            servicePills.forEach(p => p.classList.remove('active'));
            // Add active to clicked
            this.classList.add('active');
            // Update hidden input
            serviceInput.value = this.dataset.value;
            // Create ripple effect
            createRipple(this);
        });
    });

    const budgetPills = document.querySelectorAll('#budget-pills .pill');
    const budgetInput = document.getElementById('budget');

    budgetPills.forEach(pill => {
        pill.addEventListener('click', function () {
            // Remove active from all
            budgetPills.forEach(p => p.classList.remove('active'));
            // Add active to clicked
            this.classList.add('active');
            // Update hidden input
            budgetInput.value = this.dataset.value;
            // Create ripple effect
            createRipple(this);
        });
    });

    // Ripple effect generation
    function createRipple(button) {
        const circle = document.createElement('span');
        const diameter = Math.max(button.clientWidth, button.clientHeight);
        const radius = diameter / 2;

        circle.style.width = circle.style.height = `${diameter}px`;
        circle.style.left = `${button.clientWidth / 2}px`;
        circle.style.top = `${button.clientHeight / 2}px`;
        circle.classList.add('ripple');

        const ripple = button.querySelector('.ripple');
        if (ripple) {
            ripple.remove();
        }

        button.appendChild(circle);
    }

    // --- Form Submission / WhatsApp Redirect ---
    const form = document.getElementById('wa-form');

    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();

            const name = document.getElementById('name').value;
            const brand = document.getElementById('brand').value;
            const service = document.getElementById('service').value || 'لم يتم التحديد';
            const budget = document.getElementById('budget').value || 'لم يتم التحديد';
            const message = document.getElementById('message').value;

            // Validate pills explicitly if needed
            if (!document.getElementById('service').value) {
                alert('الرجاء اختيار الخدمة المطلوبة');
                return;
            }
            if (!document.getElementById('budget').value) {
                alert('الرجاء تحديد الميزانية المتوقعة');
                return;
            }

            const waNumber = "966510525268";

            const waText = `مرحبا وردة 👋
اسمي: ${name}
اسم برندي: ${brand}
الخدمة: ${service}
الميزانية: ${budget}
رسالتي: ${message}`;

            const encodedText = encodeURIComponent(waText);
            const waUrl = `https://wa.me/${waNumber}?text=${encodedText}`;

            window.open(waUrl, '_blank');
        });
    }
});
