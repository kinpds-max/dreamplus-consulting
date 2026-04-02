/* ===================================
   드림플러스 PRO - Common JavaScript
   =================================== */

document.addEventListener('DOMContentLoaded', () => {

    // --- Progress Bar ---
    const progressBar = document.querySelector('.progress-bar');
    if (progressBar) {
        progressBar.style.width = '100%';
        setTimeout(() => {
            progressBar.style.opacity = '0';
            setTimeout(() => progressBar.style.display = 'none', 300);
        }, 600);
    }

    // --- Header Scroll ---
    const header = document.querySelector('.header');
    const floatingActions = document.querySelector('.floating-actions');

    function handleScroll() {
        const y = window.scrollY;
        if (header) {
            header.classList.toggle('scrolled', y > 50);
        }
        if (floatingActions) {
            floatingActions.classList.toggle('visible', y > 300);
        }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // --- Scroll Top ---
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // --- Mobile Toggle ---
    const mobileToggle = document.querySelector('.mobile-toggle');
    const mobileMenu = document.querySelector('.mobile-menu');

    if (mobileToggle && mobileMenu) {
        mobileToggle.addEventListener('click', () => {
            mobileToggle.classList.toggle('active');
            mobileMenu.classList.toggle('active');
            document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
        });

        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mobileToggle.classList.remove('active');
                mobileMenu.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
    }

    // --- Smooth Scroll for Anchor Links ---
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href === '#' || href === '#!') return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // --- Reveal on Scroll ---
    const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        revealEls.forEach(el => observer.observe(el));
    } else {
        revealEls.forEach(el => el.classList.add('revealed'));
    }

    // --- Counter Animation ---
    const counters = document.querySelectorAll('[data-count]');

    if (counters.length > 0) {
        const counterObs = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    counterObs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        counters.forEach(el => counterObs.observe(el));
    }

    function animateCounter(el) {
        const target = parseInt(el.dataset.count);
        const duration = 2000;
        const start = performance.now();

        function update(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const ease = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.floor(target * ease).toLocaleString();
            if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
    }

    // --- Language Switcher ---
    const langOptions = document.querySelectorAll('.lang-option');
    langOptions.forEach(opt => {
        opt.addEventListener('click', () => {
            langOptions.forEach(o => o.classList.remove('active'));
            opt.classList.add('active');
            // Translation logic can be extended here
        });
    });

    // --- Active Navigation ---
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) {
            link.classList.add('active');
        }
    });

    // --- Phone Formatting ---
    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', (e) => {
            let v = e.target.value.replace(/[^0-9]/g, '');
            if (v.length > 3 && v.length <= 7) v = v.slice(0,3) + '-' + v.slice(3);
            else if (v.length > 7) v = v.slice(0,3) + '-' + v.slice(3,7) + '-' + v.slice(7,11);
            e.target.value = v;
        });
    }

    // --- Contact Form ---
    const contactForm = document.getElementById('contactForm');
    const successModal = document.getElementById('successModal');
    const GOOGLE_SCRIPT_URL = 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL';

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const data = {
                companyName: document.getElementById('companyName')?.value.trim(),
                contactName: document.getElementById('contactName')?.value.trim(),
                phone: document.getElementById('phone')?.value.trim(),
                email: document.getElementById('email')?.value.trim(),
                categories: Array.from(document.querySelectorAll('input[name="category"]:checked')).map(c => c.value).join(', '),
                message: document.getElementById('message')?.value.trim(),
                timestamp: new Date().toISOString()
            };

            if (!data.companyName || !data.contactName || !data.phone) {
                alert('필수 항목을 모두 입력해주세요.'); return;
            }
            if (!data.categories) {
                alert('상담 분야를 하나 이상 선택해주세요.'); return;
            }
            if (!document.getElementById('privacy')?.checked) {
                alert('개인정보 수집 및 이용에 동의해주세요.'); return;
            }

            const btn = contactForm.querySelector('button[type="submit"]');
            const orig = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 전송 중...';
            btn.disabled = true;

            try {
                if (GOOGLE_SCRIPT_URL !== 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL') {
                    await fetch(GOOGLE_SCRIPT_URL, {
                        method: 'POST', mode: 'no-cors',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(data)
                    });
                }
                if (successModal) {
                    successModal.classList.add('active');
                    document.body.style.overflow = 'hidden';
                }
                contactForm.reset();
            } catch (err) {
                console.error(err);
                if (successModal) { successModal.classList.add('active'); document.body.style.overflow = 'hidden'; }
                contactForm.reset();
            } finally {
                btn.innerHTML = orig; btn.disabled = false;
            }
        });
    }

    // --- Hero Particles ---
    const particleBox = document.getElementById('heroParticles');
    if (particleBox) {
        for (let i = 0; i < 25; i++) {
            const p = document.createElement('div');
            const s = Math.random() * 3 + 1;
            p.style.cssText = `
                position:absolute; width:${s}px; height:${s}px;
                background:rgba(255,255,255,0.25); border-radius:50%;
                left:${Math.random()*100}%; top:${Math.random()*100}%;
                animation: particleDrift ${10+Math.random()*15}s linear infinite;
                animation-delay: ${Math.random()*8}s; opacity:0;
            `;
            particleBox.appendChild(p);
        }

        const pStyle = document.createElement('style');
        pStyle.textContent = `
            @keyframes particleDrift {
                0% { transform: translate(0,0); opacity: 0; }
                10% { opacity: 0.4; }
                90% { opacity: 0.3; }
                100% { transform: translate(${Math.random()>0.5?'':'-'}${60+Math.random()*120}px, -${200+Math.random()*400}px); opacity: 0; }
            }
        `;
        document.head.appendChild(pStyle);
    }
});

// --- Modal Close ---
function closeModal() {
    document.querySelectorAll('.modal-overlay.active').forEach(m => {
        m.classList.remove('active');
        document.body.style.overflow = '';
    });
}

document.querySelectorAll('.modal-overlay').forEach(m => {
    m.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeModal();
    });
});
