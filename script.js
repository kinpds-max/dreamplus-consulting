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

    // --- Contact Form (Google Sheets + Email 연동) ---
    const contactForm = document.getElementById('contactForm');
    const successModal = document.getElementById('successModal');
    
    // ⚠️ 아래 URL을 Google Apps Script 배포 후 받은 웹 앱 URL로 교체하세요
    const GOOGLE_SCRIPT_URL = 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL';
    
    // --- CMS Content Load ---
    async function loadCmsContent() {
        if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL') return;
        
        try {
            const response = await fetch(`${GOOGLE_SCRIPT_URL}?action=getContent`);
            const data = await response.json();
            
            if (data) {
                document.querySelectorAll('[data-cms-id]').forEach(el => {
                    const id = el.getAttribute('data-cms-id');
                    if (data[id]) {
                        let content = data[id];
                        
                        // Handle both literal "\n" strings and actual newlines
                        if (typeof content === 'string') {
                            content = content.replace(/\\n/g, '<br>').replace(/\n/g, '<br>');
                        }
                        
                        // Icon preserves for specific elements
                        if (id === 'hero_badge') {
                            el.innerHTML = `<i class="fas fa-award"></i> ${content}`;
                        } else {
                            el.innerHTML = content;
                        }
                    }
                });
                
                // Update month if exists
                if (data.policy_month) {
                    const monthEl = document.getElementById('currentMonth');
                    if (monthEl) monthEl.textContent = data.policy_month;
                }
            }
        } catch (err) {
            console.error('Failed to load CMS content:', err);
        }
    }
    
    loadCmsContent();

    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Validate
        const companyName = document.getElementById('companyName').value.trim();
        const contactName = document.getElementById('contactName').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const emailVal = document.getElementById('email').value.trim();
        const messageVal = document.getElementById('message').value.trim();
        const privacy = document.getElementById('privacy').checked;
        const categoryCheckboxes = document.querySelectorAll('input[name="category"]:checked');
        
        if (!companyName || !contactName || !phone) {
            showAlert('필수 항목을 모두 입력해주세요.');
            return;
        }
        
        if (categoryCheckboxes.length === 0) {
            showAlert('상담 분야를 하나 이상 선택해주세요.');
            return;
        }
        
        if (!privacy) {
            showAlert('개인정보 수집 및 이용에 동의해주세요.');
            return;
        }
        
        // Collect categories
        const selectedCategories = Array.from(categoryCheckboxes).map(cb => cb.value).join(', ');
        
        // Prepare data
        const formData = {
            companyName: companyName,
            contactName: contactName,
            phone: phone,
            email: emailVal,
            categories: selectedCategories,
            message: messageVal,
            timestamp: new Date().toISOString()
        };
        
        // Show loading state
        const submitBtn = document.getElementById('submitBtn');
        const originalBtnText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 전송 중...';
        submitBtn.disabled = true;
        
        try {
            // Send to Google Apps Script
            if (GOOGLE_SCRIPT_URL && GOOGLE_SCRIPT_URL !== 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL') {
                await fetch(GOOGLE_SCRIPT_URL, {
                    method: 'POST',
                    mode: 'no-cors',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });
            }
            
            // Show success modal
            successModal.classList.add('active');
            document.body.style.overflow = 'hidden';
            
            // Reset form
            contactForm.reset();
        } catch (error) {
            console.error('Form submission error:', error);
            // Still show success (no-cors mode doesn't return response)
            successModal.classList.add('active');
            document.body.style.overflow = 'hidden';
            contactForm.reset();
        } finally {
            submitBtn.innerHTML = originalBtnText;
            submitBtn.disabled = false;
        }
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

    // ===================================
    // TRANSLATION SYSTEM (KOR / ENG / CHN)
    // ===================================
    const translations = {
        ko: {}, // Korean is default (already in HTML)
        en: {
            'nav.about': 'About', 'nav.ceo': 'CEO', 'nav.services': 'Services',
            'nav.policy': 'Policy Fund', 'nav.media': 'Media', 'nav.contact': 'Contact',
            'nav.consultation': 'Free Consultation',
            'hero.badge': '2021 Proud Korean Award Winner (Management Consulting)',
            'hero.title': 'Supporting Growth & Leap<br>of SMEs and Small Businesses',
            'hero.title.highlight': 'Growth & Leap',
            'hero.desc': 'Dream Plus supports sustainable development from startup,<br class="desktop-br">combining our dreams with yours to dream bigger.',
            'hero.btn1': 'Free Consultation', 'hero.btn2': 'Our Services',
            'hero.stat1.suffix': 'yrs+', 'hero.stat1.label': 'Consulting Experience',
            'hero.stat2.suffix': 'cases+', 'hero.stat2.label': 'Success Cases',
            'hero.stat3.label': 'Client Satisfaction', 'hero.scroll': 'Scroll Down',
            'about.tag': 'ABOUT US', 'about.title': 'About Dream Plus',
            'about.subtitle': 'Combining our dreams with yours to dream bigger',
            'about.mission.title': 'Mission',
            'about.mission.desc': 'We help SMEs and small businesses achieve <strong>"Strong Independence"</strong> by building robust management and marketing environments.',
            'about.vision.title': 'Vision',
            'about.vision.desc': 'We support sustainable growth through <strong>long-term structural improvements</strong> rather than temporary, one-time problem solving.',
            'about.value.title': 'Core Values',
            'about.value.desc': 'Based on expertise and trust, we take responsibility for all aspects of management with an <strong>A to Z one-stop</strong> system.',
            'about.f1.title': 'Startup Support', 'about.f1.desc': 'We accompany every step from business plan to incorporation and registration.',
            'about.f2.title': 'Management Stabilization', 'about.f2.desc': 'We establish management systems for finance, HR, and marketing for stable growth.',
            'about.f3.title': 'Gov. Support Linkage', 'about.f3.desc': 'We connect various government programs including policy funds, vouchers, and R&D.',
            'about.f4.title': 'Sustainable Growth', 'about.f4.desc': 'We present strategies for certification, technology evaluation, and tax savings.',
            'ceo.tag': 'CEO INTRODUCTION', 'ceo.title': 'CEO Kim Nae-young',
            'ceo.quote': '"I am happy doing work that can help someone.<br>If you work with good intentions, there is no job that doesn\'t help someone."',
            'ceo.q1.title': 'Qualifications & Expertise',
            'ceo.q1.1': 'Management Consultant (National Certification)',
            'ceo.q1.2': 'Technology Evaluator', 'ceo.q1.3': 'Securities/Fund Consultant / AFPK',
            'ceo.q2.title': 'Education',
            'ceo.q2.1': 'B.S. in Chemical Engineering', 'ceo.q2.2': 'M.S. in Environmental Engineering',
            'ceo.q2.3': 'Ph.D. Candidate in Smart Convergence Consulting',
            'ceo.q3.title': 'Career Highlights',
            'ceo.q3.1': 'KMAS Standing Director', 'ceo.q3.2': 'Gyeonggi Techno Park Technology Doctor',
            'ceo.q3.3': 'Hope Return Package PM', 'ceo.q3.4': 'SEMAS Capacity Building Consultant',
            'ceo.q3.5': 'Adjunct Professor (MBA, Consulting)',
            'ceo.award': '2021 Proud Korean Award',
            'services.tag': 'OUR SERVICES', 'services.title': 'Professional Consulting Services',
            'services.subtitle': 'We partner with businesses at every stage from startup to growth',
            'svc1.title': 'Startup & Management Consulting',
            'svc1.desc': 'We provide comprehensive A-to-Z consulting from business planning, incorporation, to strategy, marketing, and financial management.',
            'svc1.d1': 'Business Plan Support', 'svc1.d2': 'Incorporation Advisory',
            'svc1.d3': 'Strategy Development', 'svc1.d4': 'Marketing Strategy',
            'svc2.title': 'Gov. Support Advisory',
            'svc2.desc': 'Expert advisory and application services for policy funds, vouchers, R&D and other government programs.',
            'svc2.d1': 'Policy Fund Matching', 'svc2.d2': 'Voucher Programs',
            'svc2.d3': 'R&D Project Planning', 'svc2.d4': 'Gov. Program Awareness',
            'svc3.title': 'Certification Consulting',
            'svc3.desc': 'Professional consulting for obtaining various certifications that enhance corporate value.',
            'svc3.d1': 'R&D Center Setup', 'svc3.d2': 'Venture Certification',
            'svc3.d3': 'ISO Certification', 'svc3.d4': 'Inno-Biz / Main-Biz',
            'svc4.title': 'Tax Saving Consulting',
            'svc4.desc': 'We develop professional tax-saving strategies for corporate and personal income taxes.',
            'svc4.d1': 'Corporate Tax Strategy', 'svc4.d2': 'Income Tax Solutions',
            'svc4.d3': 'TCB Rating Management', 'svc4.d4': 'Tax Risk Management',
            'svc.link': 'Inquire',
            'policy.tag': 'POLICY FUND', 'policy.title': 'Monthly Policy Fund Highlights',
            'policy.subtitle.pre': 'Check key policy fund schedules for ', 'policy.subtitle.post': '',
            'policy.urgent': 'Closing Soon', 'policy.new': 'New', 'policy.ongoing': 'Ongoing',
            'policy.cta': 'Wondering which policy fund fits your business?',
            'policy.cta.btn': 'Get Policy Fund Consultation',
            'media.tag': 'MEDIA', 'media.title': 'Media & Columns',
            'media.subtitle': 'Discover Dream Plus activities and expert columns',
            'media.articles': 'Columns & Press',
            'contact.tag': 'CONTACT US', 'contact.title': 'Consultation',
            'contact.desc': 'Get professional consulting for business growth.<br>We offer optimal solutions through free initial consultation.',
            'contact.phone.label': 'Phone', 'contact.email.label': 'Email',
            'contact.office.label': 'Office', 'contact.hours.label': 'Hours',
            'contact.hours.value': 'Weekdays 09:00 ~ 18:00',
            'form.title': 'Free Consultation',
            'form.company': 'Company Name', 'form.name': 'Contact Name',
            'form.phone': 'Phone', 'form.email': 'Email',
            'form.category': 'Consultation Area',
            'form.cat1': 'Startup & Management', 'form.cat2': 'Gov. Support (Funds·Vouchers·R&D)',
            'form.cat3': 'Certifications (Lab, ISO, Venture, etc.)', 'form.cat4': 'Tax Saving Consulting',
            'form.message': 'Message', 'form.message.ph': 'Please describe your consultation needs',
            'form.privacy': 'I agree to the collection and use of personal information.',
            'form.submit': 'Submit Consultation',
            'footer.quicklinks': 'Quick Links', 'footer.services': 'Services',
            'footer.contact': 'Contact',
            'modal.title': 'Consultation Request Submitted!',
            'modal.desc': 'We will contact you as soon as possible.',
            'modal.btn': 'OK'
        },
        zh: {
            'nav.about': '公司介绍', 'nav.ceo': '代表介绍', 'nav.services': '服务',
            'nav.policy': '政策资金', 'nav.media': '媒体', 'nav.contact': '咨询',
            'nav.consultation': '免费咨询',
            'hero.badge': '2021年韩国人骄傲大奖（经营咨询部门）',
            'hero.title': '与中小企业·小商户<br>共同<span class="gradient-text">成长与跨越</span>',
            'hero.title.highlight': '成长与跨越',
            'hero.desc': 'Dream Plus从创业到可持续发展，<br class="desktop-br">将客户的梦想与我们的梦想相结合，共筑更大的梦想。',
            'hero.btn1': '免费咨询', 'hero.btn2': '了解服务',
            'hero.stat1.suffix': '年+', 'hero.stat1.label': '咨询经验',
            'hero.stat2.suffix': '件+', 'hero.stat2.label': '成功案例',
            'hero.stat3.label': '客户满意度', 'hero.scroll': '向下滚动',
            'about.tag': '关于我们', 'about.title': 'Dream Plus介绍',
            'about.subtitle': '将客户的梦想与我们的梦想相结合，共筑更大的梦想',
            'about.mission.title': '使命',
            'about.mission.desc': '帮助中小企业和个体工商户实现<strong>"稳健独立"</strong>，构建坚实的经营和营销环境。',
            'about.vision.title': '愿景',
            'about.vision.desc': '不是一次性解决问题，而是通过<strong>长期结构性改善</strong>支持企业可持续增长。',
            'about.value.title': '核心价值',
            'about.value.desc': '以专业和信任为基础，以<strong>A到Z一站式</strong>体系全面负责经营管理。',
            'about.f1.title': '创业支持', 'about.f1.desc': '从商业计划书到公司设立、注册，全程陪伴创业。',
            'about.f2.title': '经营稳定', 'about.f2.desc': '建立财务、人事、营销等经营体系，推动稳定增长。',
            'about.f3.title': '政府支持', 'about.f3.desc': '对接政策资金、代金券、研发等多种政府支持项目。',
            'about.f4.title': '持续增长', 'about.f4.desc': '提出认证、技术评估、节税等长期企业价值提升战略。',
            'ceo.tag': '代表介绍', 'ceo.title': '代表 金内英',
            'ceo.quote': '"能够做帮助他人的工作，我感到幸福。<br>只要怀着善心工作，没有哪个职业不能帮助他人。"',
            'ceo.q1.title': '资质与专业领域',
            'ceo.q1.1': '经营指导师（国家唯一经营咨询资格）',
            'ceo.q1.2': '技术评估师', 'ceo.q1.3': '证券·基金投资咨询师 / AFPK',
            'ceo.q2.title': '学历',
            'ceo.q2.1': '化学工程学士', 'ceo.q2.2': '环境工程硕士',
            'ceo.q2.3': '智能融合咨询博士课程',
            'ceo.q3.title': '主要经历',
            'ceo.q3.1': 'KMAS（韩国经营咨询院）常务理事',
            'ceo.q3.2': '京畿科技园技术主治医',
            'ceo.q3.3': '希望回归计划PM',
            'ceo.q3.4': '小商户振兴公团能力强化顾问',
            'ceo.q3.5': '兼职教授（经营学、咨询）',
            'ceo.award': '2021年韩国人骄傲大奖',
            'services.tag': '我们的服务', 'services.title': '专业咨询服务',
            'services.subtitle': '从创业到成长、跨越，陪伴企业每个阶段',
            'svc1.title': '创业及经营咨询',
            'svc1.desc': '从商业计划书、公司设立到经营战略、营销、财务管理，提供创业A到Z全方位咨询。',
            'svc1.d1': '商业计划书支持', 'svc1.d2': '公司设立咨询',
            'svc1.d3': '经营战略制定', 'svc1.d4': '营销战略咨询',
            'svc2.title': '政府支持事业咨询',
            'svc2.desc': '为政策资金、代金券、研发等各种政府支持事业提供专业咨询和代办服务。',
            'svc2.d1': '政策资金匹配', 'svc2.d2': '代金券事业支持',
            'svc2.d3': '研发课题规划', 'svc2.d4': '政府支持事业认知咨询',
            'svc3.title': '认证咨询',
            'svc3.desc': '为取得提升企业价值的各种认证提供专业咨询和手续代办服务。',
            'svc3.d1': '企业研究所设立', 'svc3.d2': '风险企业认证',
            'svc3.d3': 'ISO认证', 'svc3.d4': 'Inno-Biz / Main-Biz',
            'svc4.title': '节税咨询',
            'svc4.desc': '制定法人税和个人所得税的专业节税策略，提高企业财务健康度。',
            'svc4.d1': '法人税节税策略', 'svc4.d2': '个人所得税方案',
            'svc4.d3': 'TCB评级管理', 'svc4.d4': '税务风险管理',
            'svc.link': '咨询申请',
            'policy.tag': '政策资金', 'policy.title': '本月关注政策资金',
            'policy.subtitle.pre': '请查看', 'policy.subtitle.post': '月主要政策资金日程',
            'policy.urgent': '即将截止', 'policy.new': '新', 'policy.ongoing': '进行中',
            'policy.cta': '想了解适合您企业的政策资金吗？',
            'policy.cta.btn': '获取政策资金咨询',
            'media.tag': '媒体', 'media.title': '媒体与专栏',
            'media.subtitle': '了解Dream Plus的活动和专业专栏',
            'media.articles': '专栏与新闻',
            'contact.tag': '联系我们', 'contact.title': '咨询服务',
            'contact.desc': '获得企业成长与跨越的专业咨询。<br>通过免费初次咨询为您提供最佳解决方案。',
            'contact.phone.label': '电话', 'contact.email.label': '邮箱',
            'contact.office.label': '办公室', 'contact.hours.label': '咨询时间',
            'contact.hours.value': '工作日 09:00 ~ 18:00',
            'form.title': '免费咨询申请',
            'form.company': '公司名称', 'form.name': '联系人',
            'form.phone': '联系电话', 'form.email': '邮箱',
            'form.category': '咨询领域',
            'form.cat1': '创业及经营咨询', 'form.cat2': '政府支持事业（资金·代金券·研发）',
            'form.cat3': '认证（研究所、风险企业、ISO等）', 'form.cat4': '法人税·个人所得税节税',
            'form.message': '咨询内容', 'form.message.ph': '请自由填写您想咨询的内容',
            'form.privacy': '同意收集和使用个人信息。',
            'form.submit': '提交咨询申请',
            'footer.quicklinks': '快速链接', 'footer.services': '服务',
            'footer.contact': '联系方式',
            'modal.title': '咨询申请已完成！',
            'modal.desc': '我们会尽快与您联系。',
            'modal.btn': '确认'
        }
    };

    let currentLang = 'ko';

    // Lang Switcher
    const langSwitcher = document.getElementById('langSwitcher');
    const langBtn = document.getElementById('langBtn');
    const langDropdown = document.getElementById('langDropdown');
    const langOptions = document.querySelectorAll('.lang-option');
    const currentLangLabel = document.getElementById('currentLangLabel');

    langBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        langSwitcher.classList.toggle('active');
    });

    document.addEventListener('click', () => {
        langSwitcher.classList.remove('active');
    });

    langDropdown.addEventListener('click', (e) => {
        e.stopPropagation();
    });

    langOptions.forEach(option => {
        option.addEventListener('click', () => {
            const lang = option.getAttribute('data-lang');
            if (lang === currentLang) return;
            
            currentLang = lang;
            const labels = { ko: 'KOR', en: 'ENG', zh: 'CHN' };
            currentLangLabel.textContent = labels[lang];
            
            langOptions.forEach(o => o.classList.remove('active'));
            option.classList.add('active');
            langSwitcher.classList.remove('active');
            
            applyTranslation(lang);
        });
    });

    function applyTranslation(lang) {
        if (lang === 'ko') {
            // Restore original Korean content
            location.reload();
            return;
        }
        const t = translations[lang];
        if (!t) return;

        // Nav
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (t[key]) el.innerHTML = t[key];
        });

        // Hero
        const heroTitle = document.querySelector('.hero-title');
        if (heroTitle && t['hero.title']) heroTitle.innerHTML = t['hero.title'];
        const heroBadge = document.querySelector('.hero-badge');
        if (heroBadge && t['hero.badge']) heroBadge.innerHTML = `<i class="fas fa-award"></i> ${t['hero.badge']}`;
        const heroDesc = document.querySelector('.hero-desc');
        if (heroDesc && t['hero.desc']) heroDesc.innerHTML = t['hero.desc'];
        
        // Hero buttons
        const heroBtn1 = document.querySelector('.hero-actions .btn-primary');
        if (heroBtn1 && t['hero.btn1']) heroBtn1.innerHTML = `<i class="fas fa-comments"></i> ${t['hero.btn1']}`;
        const heroBtn2 = document.querySelector('.hero-actions .btn-outline');
        if (heroBtn2 && t['hero.btn2']) heroBtn2.innerHTML = `<i class="fas fa-briefcase"></i> ${t['hero.btn2']}`;
        
        // Hero stats
        const statSuffixes = document.querySelectorAll('.hero-stat-suffix');
        const statLabels = document.querySelectorAll('.hero-stat-label');
        if (statSuffixes[0] && t['hero.stat1.suffix']) statSuffixes[0].textContent = t['hero.stat1.suffix'];
        if (statSuffixes[1] && t['hero.stat2.suffix']) statSuffixes[1].textContent = t['hero.stat2.suffix'];
        if (statLabels[0] && t['hero.stat1.label']) statLabels[0].textContent = t['hero.stat1.label'];
        if (statLabels[1] && t['hero.stat2.label']) statLabels[1].textContent = t['hero.stat2.label'];
        if (statLabels[2] && t['hero.stat3.label']) statLabels[2].textContent = t['hero.stat3.label'];
        
        const scrollText = document.querySelector('.scroll-indicator span');
        if (scrollText && t['hero.scroll']) scrollText.textContent = t['hero.scroll'];

        // About
        const aboutCards = document.querySelectorAll('.about-card');
        if (aboutCards[0]) { aboutCards[0].querySelector('h3').textContent = t['about.mission.title']; aboutCards[0].querySelector('p').innerHTML = t['about.mission.desc']; }
        if (aboutCards[1]) { aboutCards[1].querySelector('h3').textContent = t['about.vision.title']; aboutCards[1].querySelector('p').innerHTML = t['about.vision.desc']; }
        if (aboutCards[2]) { aboutCards[2].querySelector('h3').textContent = t['about.value.title']; aboutCards[2].querySelector('p').innerHTML = t['about.value.desc']; }
        
        const features = document.querySelectorAll('.feature-item');
        ['f1','f2','f3','f4'].forEach((f, i) => {
            if (features[i]) {
                features[i].querySelector('h4').textContent = t[`about.${f}.title`];
                features[i].querySelector('p').textContent = t[`about.${f}.desc`];
            }
        });

        // Section headers
        const sections = [
            { sel: '.section-about .section-header', tag: 'about.tag', title: 'about.title', sub: 'about.subtitle' },
            { sel: '.section-services .section-header', tag: 'services.tag', title: 'services.title', sub: 'services.subtitle' },
            { sel: '.section-policy .section-header', tag: 'policy.tag', title: 'policy.title' },
            { sel: '.section-media .section-header', tag: 'media.tag', title: 'media.title', sub: 'media.subtitle' },
        ];
        sections.forEach(s => {
            const header = document.querySelector(s.sel);
            if (!header) return;
            if (t[s.tag]) header.querySelector('.section-tag').textContent = t[s.tag];
            if (t[s.title]) header.querySelector('.section-title').textContent = t[s.title];
            if (s.sub && t[s.sub]) header.querySelector('.section-subtitle').textContent = t[s.sub];
        });

        // CEO
        const ceoTag = document.querySelector('.ceo-info .section-tag');
        if (ceoTag && t['ceo.tag']) ceoTag.textContent = t['ceo.tag'];
        const ceoTitle = document.querySelector('.ceo-info .section-title');
        if (ceoTitle && t['ceo.title']) ceoTitle.textContent = t['ceo.title'];
        const ceoQuote = document.querySelector('.ceo-quote');
        if (ceoQuote && t['ceo.quote']) ceoQuote.innerHTML = t['ceo.quote'];
        const ceoBadge = document.querySelector('.ceo-award-badge span');
        if (ceoBadge && t['ceo.award']) ceoBadge.textContent = t['ceo.award'];

        // Services
        const svcCards = document.querySelectorAll('.service-card');
        [1,2,3,4].forEach((n, i) => {
            if (!svcCards[i]) return;
            svcCards[i].querySelector('h3').textContent = t[`svc${n}.title`];
            svcCards[i].querySelector('p').innerHTML = t[`svc${n}.desc`];
            const details = svcCards[i].querySelectorAll('.service-details li');
            details.forEach((li, j) => { if (t[`svc${n}.d${j+1}`]) li.textContent = t[`svc${n}.d${j+1}`]; });
            const link = svcCards[i].querySelector('.service-link');
            if (link && t['svc.link']) link.innerHTML = `${t['svc.link']} <i class="fas fa-arrow-right"></i>`;
        });

        // Contact
        const ctTag = document.querySelector('.contact-info .section-tag');
        if (ctTag && t['contact.tag']) ctTag.textContent = t['contact.tag'];
        const ctTitle = document.querySelector('.contact-info .section-title');
        if (ctTitle && t['contact.title']) ctTitle.textContent = t['contact.title'];
        const ctDesc = document.querySelector('.contact-desc');
        if (ctDesc && t['contact.desc']) ctDesc.innerHTML = t['contact.desc'];
        
        // Form title
        const formTitle = document.querySelector('.contact-form h3');
        if (formTitle && t['form.title']) formTitle.innerHTML = `<i class="fas fa-paper-plane"></i> ${t['form.title']}`;
        const submitBtn = document.querySelector('.btn-submit');
        if (submitBtn && t['form.submit']) submitBtn.innerHTML = `<i class="fas fa-paper-plane"></i> ${t['form.submit']}`;

        // Articles title
        const artTitle = document.querySelector('.articles-title');
        if (artTitle && t['media.articles']) artTitle.innerHTML = `<i class="fas fa-newspaper"></i> ${t['media.articles']}`;
    }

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
