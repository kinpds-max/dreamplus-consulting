// =========================================================
// Google Apps Script - 드림플러스 통합 CMS (Full-Full Version)
// 모든 서비스, 리스트, 텍스트가 100% 이식된 버전입니다.
// =========================================================
const NOTIFICATION_EMAIL = 'dreamplus@consulting.kr';
const ADMIN_PASSWORD = '1004';

function doPost(e) {
  try {
    const postData = JSON.parse(e.postData.contents);
    const action = postData.action;
    if (!action) return handleContactForm(postData);
    if (action === 'saveContent') {
      PropertiesService.getScriptProperties().setProperty('DREAM_CMS_DATA', JSON.stringify(postData.data));
      return ContentService.createTextOutput(JSON.stringify({ success: true })).setMimeType(ContentService.MimeType.JSON);
    }
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, msg: error.toString() })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  const action = e.parameter.action;
  if (action === 'getContent') {
    let content = PropertiesService.getScriptProperties().getProperty('DREAM_CMS_DATA');
    if (!content) {
      content = JSON.stringify({
        global: {
          phone: "010-0000-0000",
          email: "dreamplus@consulting.kr",
          address: "경기도 수원시",
          hours: "평일 09:00 ~ 18:00"
        },
        index: {
          hero: {
            title: "중소기업·소상공인의\n성장과 도약을 함께합니다",
            desc: "드림플러스는 창업부터 지속가능한 발전까지,\n고객의 꿈에 우리의 꿈을 더하여 더 큰 꿈을 꿉니다.",
            badge: "2021 자랑스런 한국인 대상 수상 (경영컨설팅 부문)"
          },
          about: {
            mission: "중소기업과 소상공인들이 \"튼튼한 홀로서기\"를 할 수 있도록, 견고한 경영 및 마케팅 환경을 구축하여 스스로 성장할 수 있는 기반을 만듭니다.",
            vision: "일시적이고 단발적인 문제 해결이 아닌, 장기적이고 구조적인 개선을 통해 기업의 지속가능한 성장과 도약을 지원합니다.",
            quote: "\"누군가를 도울 수 있는 일을 하는 것이 행복합니다.\n선한 마음을 가지고 일한다면 누군가에게 도움이 되지 않는 직업이 없습니다.\""
          },
          services_list: [
            { id: "01", icon: "rocket", title: "창업 및 경영컨설팅", desc: "사업계획서 작성, 법인설립, 사업자등록부터 경영 전략 수립, 마케팅, 재무관리까지 창업의 A부터 Z까지 종합 컨설팅을 제공합니다." },
            { id: "02", icon: "landmark", title: "정부지원사업 자문 컨설팅", desc: "정책자금, 바우처, R&D 등 다양한 정부지원사업에 대한 전문 자문과 신청 대행 서비스를 제공합니다." },
            { id: "03", icon: "shield-alt", title: "인증 컨설팅", desc: "기업 가치를 향상시키는 다양한 인증 취득을 위한 전문 컨설팅과 절차 대행 서비스를 제공합니다." },
            { id: "04", icon: "coins", title: "절세 컨설팅", desc: "법인세 및 개인소득세에 대한 전문적인 절세 전략을 수립하여 기업의 재무 건전성을 높입니다." }
          ],
          policy_funds: [
            { badge: "마감임박", title: "중소기업 정책자금", desc: "중소벤처기업부 정책자금 (운전·시설) 직접대출 및 대리대출", date: "수시접수", amount: "최대 60억원" },
            { badge: "신규", title: "R&D 바우처 사업", desc: "중소기업 기술혁신 R&D 및 비R&D 바우처 지원사업", date: "4월 접수예정", amount: "최대 3억원" },
            { badge: "진행중", title: "소상공인 정책자금", desc: "소상공인시장진흥공단 일반경영안정자금, 소공인특화자금", date: "연중 수시", amount: "최대 7천만원" },
            { badge: "진행중", title: "창업지원사업", desc: "예비창업패키지, 초기창업패키지, 창업도약패키지 등", date: "상반기 접수", amount: "최대 1억원" },
            { badge: "신규", title: "벤처·이노비즈 인증", desc: "벤처기업 확인제도 개편에 따른 신규 인증 기회", date: "수시접수", amount: "세제혜택" },
            { badge: "진행중", title: "수출바우처 사업", desc: "중소기업 수출역량 강화를 위한 수출바우처 지원", date: "상·하반기", amount: "최대 1억원" }
          ],
          media: [
            { title: "드림플러스 소개 영상", desc: "중소기업·소상공인을 위한 경영컨설팅", url: "https://www.youtube.com/embed/tgh_wH7crUY" },
            { title: "정책자금 컨설팅 안내", desc: "정부지원사업 활용 가이드", url: "https://www.youtube.com/embed/F7Fsqus3Va4" },
            { title: "경영지도컨설팅 사례", desc: "성공적인 컨설팅 사례 소개", url: "https://www.youtube.com/embed/mZJY7DsoyaQ" }
          ]
        },
        services_page: {
          title: "전문 컨설팅 서비스",
          desc: "창업부터 성장, 도약까지 기업의 모든 단계를 함께하는 드림플러스의 핵심 서비스를 소개합니다."
        }
      });
    }
    return ContentService.createTextOutput(content).setMimeType(ContentService.MimeType.JSON);
  }
  return ContentService.createTextOutput(JSON.stringify({ status: 'ok' })).setMimeType(ContentService.MimeType.JSON);
}

function handleContactForm(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('상담접수') || ss.getSheets()[0];
  const dateStr = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss');
  sheet.appendRow([dateStr, data.companyName, data.contactName, data.phone, data.email, data.categories, data.message]);
  MailApp.sendEmail({ to: NOTIFICATION_EMAIL, subject: `[드림플러스] 새 상담 신청 - ${data.companyName}`, htmlBody: `<h3>상담 신청 도착</h3><p>업체명: ${data.companyName}</p>` });
  return ContentService.createTextOutput(JSON.stringify({ success: true })).setMimeType(ContentService.MimeType.JSON);
}
