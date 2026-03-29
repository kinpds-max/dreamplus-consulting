/* ===================================
   드림플러스 경영지도컨설팅 홈페이지
   JavaScript
   =================================== */

document.addEventListener('DOMContentLoaded', () => {

    // --- Loading Bar ---
    const loadingBar = document.getElementById('loadingBar');
    loadingBar.style.width = '100%';
    setTimeout(() => {
        loadingBar.style.opacity = '0';
        setTimeout(() => loadingBar.style.display = 'none', 400);
    }, 800);

    // --- Header Scroll Effect ---
    const header = document.getElementById('header');
    const floatingActions = document.getElementById('floatingActions');
    
    function handleScroll() {
        const scrollY = window.scrollY;
        
        // Header
        if (scrollY > 60) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        // Floating buttons
        if (scrollY > 400) {
            floatingActions.classList.add('visible');
        } else {
            floatingActions.classList.remove('visible');
        }
        
        // Active nav link
        updateActiveNav();
    }
    
    window.addEventListener('scroll', handleScroll);
    handleScroll();

    // --- Active Navigation ---
    function updateActiveNav() {
        const sections = document.querySelectorAll('.section');
        const navLinks = document.querySelectorAll('.nav-link');
        
        let currentSection = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 120;
            if (window.scrollY >= sectionTop) {
                currentSection = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-section') === currentSection) {
                link.classList.add('active');
            }
        });
    }

    // --- Mobile Menu ---
    const mobileToggle = document.getElementById('mobileToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link, .mobile-cta');
    
    mobileToggle.addEventListener('click', () => {
        mobileToggle.classList.toggle('active');
        mobileMenu.classList.toggle('active');
        document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
    });
    
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileToggle.classList.remove('active');
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // --- Smooth Scroll ---
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) {
                const headerHeight = header.offsetHeight;
                const targetPosition = target.offsetTop - headerHeight;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // --- Scroll to Top ---
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // --- Reveal on Scroll ---
    const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
    
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });
    
    revealElements.forEach(el => revealObserver.observe(el));

    // --- Counter Animation ---
    const statNumbers = document.querySelectorAll('.hero-stat-number');
    
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    statNumbers.forEach(el => counterObserver.observe(el));
    
    function animateCounter(element) {
        const target = parseInt(element.getAttribute('data-count'));
        const duration = 2000;
        const start = performance.now();
        
        function update(currentTime) {
            const elapsed = currentTime - start;
            const progress = Math.min(elapsed / duration, 1);
            
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(target * easeOut);
            
            element.textContent = current.toLocaleString();
            
            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }
        
        requestAnimationFrame(update);
    }

    // --- Hero Particles ---
    const particlesContainer = document.getElementById('heroParticles');
    
    function createParticles() {
        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            
            const size = Math.random() * 4 + 2;
            particle.style.cssText = `
                width: ${size}px;
                height: ${size}px;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                opacity: ${Math.random() * 0.4 + 0.1};
                animation: particleFloat ${Math.random() * 10 + 10}s linear infinite;
                animation-delay: ${Math.random() * 10}s;
            `;
            
            particlesContainer.appendChild(particle);
        }
    }
    
    createParticles();
    
    // Add particle animation style
    const particleStyle = document.createElement('style');
    particleStyle.textContent = `
        @keyframes particleFloat {
            0% { transform: translate(0, 0) rotate(0deg); opacity: 0; }
            10% { opacity: 0.4; }
            90% { opacity: 0.4; }
            100% { transform: translate(${Math.random() > 0.5 ? '' : '-'}${Math.random() * 200}px, -${Math.random() * 500 + 300}px) rotate(360deg); opacity: 0; }
        }
    `;
    document.head.appendChild(particleStyle);

    // --- Current Month ---
    const currentMonthEl = document.getElementById('currentMonth');
    if (currentMonthEl) {
        currentMonthEl.textContent = new Date().getMonth() + 1;
    }

    // --- Contact Form ---
    const contactForm = document.getElementById('contactForm');
    const successModal = document.getElementById('successModal');
    
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Validate
        const companyName = document.getElementById('companyName').value.trim();
        const contactName = document.getElementById('contactName').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const privacy = document.getElementById('privacy').checked;
        const categories = document.querySelectorAll('input[name="category"]:checked');
        
        if (!companyName || !contactName || !phone) {
            showAlert('필수 항목을 모두 입력해주세요.');
            return;
        }
        
        if (categories.length === 0) {
            showAlert('상담 분야를 하나 이상 선택해주세요.');
            return;
        }
        
        if (!privacy) {
            showAlert('개인정보 수집 및 이용에 동의해주세요.');
            return;
        }
        
        // Show success modal
        successModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Reset form
        contactForm.reset();
    });

    // --- Alert Function ---
    function showAlert(message) {
        // Create custom alert
        const alertOverlay = document.createElement('div');
        alertOverlay.style.cssText = `
            position: fixed; inset: 0; background: rgba(0,0,0,0.5);
            z-index: 3000; display: flex; align-items: center; justify-content: center;
            backdrop-filter: blur(6px); animation: fadeIn 0.3s ease;
        `;
        
        alertOverlay.innerHTML = `
            <div style="
                background: white; border-radius: 20px; padding: 36px;
                text-align: center; max-width: 360px; width: 90%;
                animation: modalIn 0.4s ease;
            ">
                <div style="font-size: 40px; color: #f59e0b; margin-bottom: 16px;">
                    <i class="fas fa-exclamation-circle"></i>
                </div>
                <p style="font-size: 16px; color: #2d3142; font-weight: 600; margin-bottom: 20px;">${message}</p>
                <button onclick="this.closest('div[style]').parentElement.remove(); document.body.style.overflow='';" 
                    style="padding: 10px 28px; background: linear-gradient(135deg, #c8a44e, #dbb86a); 
                    color: white; border: none; border-radius: 20px; font-size: 15px; 
                    font-weight: 600; cursor: pointer; font-family: 'Noto Sans KR', sans-serif;">
                    확인
                </button>
            </div>
        `;
        
        document.body.appendChild(alertOverlay);
    }

    // --- Phone Number Formatting ---
    const phoneInput = document.getElementById('phone');
    phoneInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/[^0-9]/g, '');
        
        if (value.length > 3 && value.length <= 7) {
            value = value.slice(0, 3) + '-' + value.slice(3);
        } else if (value.length > 7) {
            value = value.slice(0, 3) + '-' + value.slice(3, 7) + '-' + value.slice(7, 11);
        }
        
        e.target.value = value;
    });

    // --- Service Cards Hover Float Effect ---
    document.querySelectorAll('.service-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

});

// --- Modal Close ---
function closeModal() {
    const modal = document.getElementById('successModal');
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

// Close modal on overlay click
document.getElementById('successModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) {
        closeModal();
    }
});
