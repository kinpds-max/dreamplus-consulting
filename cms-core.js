/* =========================================================
   드림플러스 통합 CMS 코어 스크립트 (v2)
   모든 페이지에서 이 스크립트를 사용하여 실시간 콘텐츠 반영
   ========================================================= */

const GOOGLE_SCRIPT_CMS_URL = 'https://script.google.com/macros/s/AKfycbx2wAOReupqXaZvMiiH651ouWUjoBzoLQdFOGpXBixTif5LDfT6b4bjJXQ3Aw1pJtgFjg/exec';

document.addEventListener('DOMContentLoaded', async () => {
    if (GOOGLE_SCRIPT_CMS_URL === 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL') {
        console.warn('Dream Plus CMS: Google Apps Script URL이 설정되지 않았습니다.');
        return;
    }

    try {
        const response = await fetch(`${GOOGLE_SCRIPT_CMS_URL}?action=getContent`);
        const data = await response.json();
        if (!data) return;

        // 1. 전역 설정 적용 (전화번호, 이메일, 주소 등)
        const global_data = data.global || {};
        const global_mappings = {
            'contact_phone': global_data.phone,
            'contact_email': global_data.email,
            'contact_address': global_data.address,
            'contact_hours': global_data.hours
        };

        // 2. 현재 페이지 파악
        const path = window.location.pathname;
        let pageKey = 'index';
        if (path.includes('services.html')) pageKey = 'services';
        if (path.includes('contact.html')) pageKey = 'contact';
        if (path.includes('about.html')) pageKey = 'about';
        if (path.includes('ceo.html')) pageKey = 'ceo';
        if (path.includes('policy.html')) pageKey = 'policy';
        if (path.includes('media.html')) pageKey = 'media';
        
        const pageData = data[pageKey] || {};

        // 3. 텍스트 요소들 자동 채우기 (data-cms-id)
        document.querySelectorAll('[data-cms-id]').forEach(el => {
            const id = el.getAttribute('data-cms-id');
            // 전역 맵핑 확인 (없으면 페이지 데이터 확인)
            let content = global_mappings[id] || getNestedValue(pageData, id);

            if (content !== undefined) {
                // 줄바꿈 처리 (\n or \r\n -> <br>)
                if (typeof content === 'string') {
                    content = content.replace(/\\n/g, '<br>').replace(/\n/g, '<br>');
                }

                // 특정 요소에 대해 아이콘 보존 등 특수 처리
                if (id === 'hero_badge' || el.classList.contains('hero-badge')) {
                    el.innerHTML = `<i class="fas fa-award"></i> ${content}`;
                } else {
                    el.innerHTML = content;
                }
            }
        });

        // 4. 리스트(반복) 요소 처리 (data-cms-list-id)
        document.querySelectorAll('[data-cms-list-id]').forEach(container => {
            const listId = container.getAttribute('data-cms-list-id');
            const items = getNestedValue(data, listId);
            
            if (Array.isArray(items) && items.length > 0) {
                // 첫 번째 자식 요소를 템플릿으로 사용
                const template = container.firstElementChild.cloneNode(true);
                container.innerHTML = '';
                
                items.forEach(itemData => {
                    const clone = template.cloneNode(true);
                    // 클론 내부의 [data-cms-item-key] 필드들을 채움
                    clone.querySelectorAll('[data-cms-item-key]').forEach(field => {
                        const key = field.getAttribute('data-cms-item-key');
                        let val = itemData[key];
                        
                        if (val !== undefined) {
                            if (typeof val === 'string') {
                                val = val.replace(/\\n/g, '<br>').replace(/\n/g, '<br>');
                            }
                            
                            // 특수 속성 처리 (href, src 등)
                            if (field.tagName === 'A' && key === 'url') field.href = val;
                            else if (field.tagName === 'IFRAME' && key === 'url') field.src = val;
                            else if (field.tagName === 'IMG' && key === 'url') field.src = val;
                            else field.innerHTML = val;
                        }
                    });
                    container.appendChild(clone);
                });
            }
        });
        
    } catch (err) {
        console.error('Dream Plus CMS Critical Error:', err);
    }
});

// 중첩된 객체 키 찾기 (예: "hero.title")
function getNestedValue(obj, key) {
    if (!obj || !key) return undefined;
    if (key.includes('.')) {
        return key.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), obj);
    }
    return obj[key];
}
