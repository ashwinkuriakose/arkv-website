/* ==========================================================================
   ArkV Premium Interactive JS Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------------------------
    // 1. Header Scroll Effect & Navigation Link Highlight
    // ----------------------------------------------------------------------
    const header = document.getElementById('main-header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // ----------------------------------------------------------------------
    // 2. Mobile Responsive Navigation Menu
    // ----------------------------------------------------------------------
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
            // Prevent body scroll when menu is active
            document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
        });

        // Close mobile menu on clicking any navigation link
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('active');
                navMenu.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
    }

    // ----------------------------------------------------------------------
    // 3. Scroll Reveal Animations (Intersection Observer)
    // ----------------------------------------------------------------------
    const reveals = document.querySelectorAll('.reveal');
    
    const revealCallback = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Once it's visible, we can unobserve if we only want animate-once
                observer.unobserve(entry.target);
            }
        });
    };

    const revealObserver = new IntersectionObserver(revealCallback, {
        root: null,
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    reveals.forEach(element => {
        revealObserver.observe(element);
    });

    // ----------------------------------------------------------------------
    // 4. Interactive Card Glow & 3D Tilt Effect
    // ----------------------------------------------------------------------
    const cards = document.querySelectorAll('.glass-card');
    
    cards.forEach(card => {
        // Track mouse position for the gradient glow background
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Set custom properties for hover gradient glow location
            card.style.setProperty('--mouse-x', `${(x / rect.width) * 100}%`);
            card.style.setProperty('--mouse-y', `${(y / rect.height) * 100}%`);
            
            // Subtle 3D tilt calculation
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const deltaX = x - centerX;
            const deltaY = y - centerY;
            
            // Maximum tilt angle (degrees)
            const maxTilt = 8;
            const rotateX = ((deltaY / centerY) * -maxTilt).toFixed(2);
            const rotateY = ((deltaX / centerX) * maxTilt).toFixed(2);
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
        });
        
        card.addEventListener('mouseleave', () => {
            // Reset position smoothly
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
        });
    });

    // Subtly animate hero visual image based on mouse position
    const heroImg = document.getElementById('hero-artwork');
    if (heroImg) {
        window.addEventListener('mousemove', (e) => {
            const amountX = (window.innerWidth / 2 - e.clientX) * 0.015;
            const amountY = (window.innerHeight / 2 - e.clientY) * 0.015;
            heroImg.style.transform = `translate3d(${amountX}px, ${amountY}px, 0px) rotateX(${-amountY * 0.5}deg) rotateY(${amountX * 0.5}deg)`;
        });
    }

    // ----------------------------------------------------------------------
    // 5. Canvas Particle Network (Logic Nodes Simulation)
    // ----------------------------------------------------------------------
    const canvas = document.getElementById('particle-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        let mouse = { x: null, y: null, radius: 150 };

        // Handle canvas resize
        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            initParticles();
        }

        window.addEventListener('resize', resizeCanvas);
        window.addEventListener('mousemove', (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        });
        
        window.addEventListener('mouseleave', () => {
            mouse.x = null;
            mouse.y = null;
        });

        // Particle Class
        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2 + 1;
                this.vx = (Math.random() - 0.5) * 0.5;
                this.vy = (Math.random() - 0.5) * 0.5;
                this.baseAlpha = Math.random() * 0.3 + 0.1;
                this.alpha = this.baseAlpha;
            }

            draw() {
                ctx.fillStyle = `rgba(0, 242, 254, ${this.alpha})`;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }

            update() {
                // Bounds check
                if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
                if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;

                this.x += this.vx;
                this.y += this.vy;

                // Mouse interaction / interactive glow
                if (mouse.x !== null && mouse.y !== null) {
                    const dx = mouse.x - this.x;
                    const dy = mouse.y - this.y;
                    const dist = Math.hypot(dx, dy);
                    
                    if (dist < mouse.radius) {
                        const force = (mouse.radius - dist) / mouse.radius;
                        // Gently brighten near mouse
                        this.alpha = Math.min(this.baseAlpha + force * 0.5, 0.8);
                    } else {
                        this.alpha = this.baseAlpha;
                    }
                } else {
                    this.alpha = this.baseAlpha;
                }

                this.draw();
            }
        }

        // Initialize particles based on screen size
        function initParticles() {
            particles = [];
            const count = Math.floor((canvas.width * canvas.height) / 15000); // density helper
            const cap = Math.min(count, 120); // capped at 120 for performance
            for (let i = 0; i < cap; i++) {
                particles.push(new Particle());
            }
        }

        // Draw connections
        function connectParticles() {
            const maxDist = 120;
            for (let a = 0; a < particles.length; a++) {
                for (let b = a + 1; b < particles.length; b++) {
                    const dx = particles[a].x - particles[b].x;
                    const dy = particles[a].y - particles[b].y;
                    const dist = Math.hypot(dx, dy);

                    if (dist < maxDist) {
                        // Calculate opacity based on distance (closer = more opaque)
                        const alpha = (1 - dist / maxDist) * 0.12;
                        
                        // Set stroke color to blend from cyan/blue to purple/magenta based on height
                        const avgY = (particles[a].y + particles[b].y) / 2;
                        const heightRatio = avgY / canvas.height;
                        
                        // Top sections get cyan/blue, bottom gets purple/magenta
                        if (heightRatio < 0.5) {
                            ctx.strokeStyle = `rgba(0, 242, 254, ${alpha})`;
                        } else {
                            ctx.strokeStyle = `rgba(138, 43, 226, ${alpha})`;
                        }
                        
                        ctx.lineWidth = 0.8;
                        ctx.beginPath();
                        ctx.moveTo(particles[a].x, particles[a].y);
                        ctx.lineTo(particles[b].x, particles[b].y);
                        ctx.stroke();
                    }
                }

                // Connect to mouse as well
                if (mouse.x !== null && mouse.y !== null) {
                    const dx = particles[a].x - mouse.x;
                    const dy = particles[a].y - mouse.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < mouse.radius) {
                        const alpha = (1 - dist / mouse.radius) * 0.15;
                        ctx.strokeStyle = `rgba(0, 242, 254, ${alpha})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(particles[a].x, particles[a].y);
                        ctx.lineTo(mouse.x, mouse.y);
                        ctx.stroke();
                    }
                }
            }
        }

        // Animation Loop
        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Draw background ambient dark glow radial gradients
            const gradient = ctx.createRadialGradient(
                canvas.width/2, canvas.height/2, 10,
                canvas.width/2, canvas.height/2, Math.max(canvas.width, canvas.height)
            );
            gradient.addColorStop(0, '#0c0e18');
            gradient.addColorStop(1, '#06070a');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            particles.forEach(p => p.update());
            connectParticles();
            requestAnimationFrame(animate);
        }

        // Initial launch
        resizeCanvas();
        animate();
    }

    // ----------------------------------------------------------------------
    // 6. Interactive Contact Form Submission handling
    // ----------------------------------------------------------------------
    const contactForm = document.getElementById('arkv-contact-form');
    const successMsg = document.getElementById('success-message');
    const resetBtn = document.getElementById('reset-form-btn');
    
    if (contactForm && successMsg) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Collect form data (for local demonstration)
            const name = document.getElementById('form-name').value;
            const email = document.getElementById('form-email').value;
            const role = document.getElementById('form-role').value;
            const message = document.getElementById('form-message').value;
            
            console.log("ArkV Form Submission:", { name, email, role, message });
            
            // Visual transition effects
            // Fade out the form children smoothly
            contactForm.style.transition = 'opacity 0.4s ease';
            contactForm.style.opacity = '0';
            
            setTimeout(() => {
                contactForm.style.display = 'none';
                successMsg.style.display = 'flex';
                successMsg.style.opacity = '0';
                successMsg.style.transition = 'opacity 0.4s ease';
                
                // Trigger reflow for animation
                setTimeout(() => {
                    successMsg.style.opacity = '1';
                }, 50);
            }, 400);
        });

        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                // Reset form inputs
                contactForm.reset();
                
                // Transition back
                successMsg.style.opacity = '0';
                setTimeout(() => {
                    successMsg.style.display = 'none';
                    contactForm.style.display = 'flex';
                    contactForm.style.opacity = '1';
                }, 400);
            });
        }
    }
});
