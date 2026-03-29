// =========================================================
// Google Apps Script - 드림플러스 상담 폼 연동
// =========================================================
// 
// [설정 방법]
// 1. Google Sheets에서 새 스프레드시트를 생성합니다.
// 2. 첫 번째 행에 아래 헤더를 입력합니다:
//    날짜시간 | 업체명 | 담당자명 | 연락처 | 이메일 | 상담분야 | 상담내용
// 3. 확장 프로그램 > Apps Script 를 클릭합니다.
// 4. 아래 코드를 복사하여 붙여넣습니다.
// 5. NOTIFICATION_EMAIL을 실제 이메일로 변경합니다.
// 6. 배포 > 새 배포 > 웹 앱 선택
//    - 실행 계정: 본인
//    - 액세스 권한: 모든 사용자
// 7. 배포 후 나오는 웹 앱 URL을 복사합니다.
// 8. 드림플러스 홈페이지의 script.js에서 GOOGLE_SCRIPT_URL 값을 해당 URL로 교체합니다.
// =========================================================

// 알림을 받을 이메일 주소 (변경 필요)
const NOTIFICATION_EMAIL = 'dreamplus@consulting.kr';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    
    // 스프레드시트에 데이터 저장
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName('상담접수') || ss.getActiveSheet();
    
    const now = new Date();
    const dateStr = Utilities.formatDate(now, 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss');
    
    sheet.appendRow([
      dateStr,
      data.companyName || '',
      data.contactName || '',
      data.phone || '',
      data.email || '',
      data.categories || '',
      data.message || ''
    ]);
    
    // 이메일 발송
    const subject = `[드림플러스] 새 상담 신청 - ${data.companyName}`;
    const htmlBody = `
      <div style="font-family: 'Noto Sans KR', sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #0a2e5c, #1a4a8a); padding: 24px 32px; border-radius: 12px 12px 0 0;">
          <h2 style="color: #dbb86a; margin: 0; font-size: 20px;">📋 새로운 상담 신청</h2>
          <p style="color: rgba(255,255,255,0.7); margin: 8px 0 0; font-size: 14px;">드림플러스 경영지도컨설팅 홈페이지</p>
        </div>
        <div style="background: #f8f9fc; padding: 28px 32px; border: 1px solid #e2e5ed; border-top: none; border-radius: 0 0 12px 12px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e5ed; color: #6e7485; font-size: 14px; width: 100px;">접수일시</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e5ed; color: #2d3142; font-size: 14px; font-weight: 600;">${dateStr}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e5ed; color: #6e7485; font-size: 14px;">업체명</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e5ed; color: #2d3142; font-size: 14px; font-weight: 600;">${data.companyName}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e5ed; color: #6e7485; font-size: 14px;">담당자명</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e5ed; color: #2d3142; font-size: 14px; font-weight: 600;">${data.contactName}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e5ed; color: #6e7485; font-size: 14px;">연락처</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e5ed; color: #2d3142; font-size: 14px; font-weight: 600;">${data.phone}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e5ed; color: #6e7485; font-size: 14px;">이메일</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e5ed; color: #2d3142; font-size: 14px; font-weight: 600;">${data.email || '-'}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e5ed; color: #6e7485; font-size: 14px;">상담분야</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e2e5ed; color: #2d3142; font-size: 14px; font-weight: 600;">${data.categories}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #6e7485; font-size: 14px; vertical-align: top;">상담내용</td>
              <td style="padding: 10px 0; color: #2d3142; font-size: 14px;">${data.message || '-'}</td>
            </tr>
          </table>
        </div>
        <p style="color: #9aa0b0; font-size: 12px; text-align: center; margin-top: 16px;">
          이 이메일은 드림플러스 홈페이지에서 자동 발송되었습니다.
        </p>
      </div>
    `;
    
    MailApp.sendEmail({
      to: NOTIFICATION_EMAIL,
      subject: subject,
      htmlBody: htmlBody
    });
    
    return ContentService.createTextOutput(
      JSON.stringify({ success: true, message: '상담 신청이 완료되었습니다.' })
    ).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(
      JSON.stringify({ success: false, message: error.toString() })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService.createTextOutput(
    JSON.stringify({ status: 'ok', message: 'Dream Plus Consulting API is running.' })
  ).setMimeType(ContentService.MimeType.JSON);
}
