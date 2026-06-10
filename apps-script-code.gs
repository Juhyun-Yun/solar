// =====================================================================
// 태양의 남중고도 탐구 앱 - Google Apps Script
// =====================================================================
// 사용 방법: 이 파일의 내용을 모두 복사한 뒤,
// 스프레드시트의 [확장 프로그램 → Apps Script] 편집기에 붙여넣고 저장하세요.
// =====================================================================

// 학생 이름을 가져올 시트 이름
const NAMES_SHEET = '학생명단';
// 결과를 저장할 시트 이름 (없으면 자동 생성)
const RESULTS_SHEET = '결과';

const COLUMNS = [
  'timestamp', 'name',
  'summerAlt', 'summerDay', 'summerTemp',
  'winterAlt', 'winterDay', 'winterTemp',
  'energyChangeUp', 'tempChangeUp', 'energyChangeDown', 'tempChangeDown',
  'dayEnergyUp', 'dayTempUp', 'dayEnergyDown', 'dayTempDown'
];

// 이름 목록 반환 (앱에서 GET 요청으로 호출)
// 5분간 캐싱하여 응답 속도를 빠르게 합니다.
function doGet(e) {
  try {
    const cache = CacheService.getScriptCache();
    const cached = cache.get('names_v1');
    if (cached) {
      return jsonOut({ ok: true, names: JSON.parse(cached), cached: true });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(NAMES_SHEET);
    if (!sheet) throw new Error('시트 "' + NAMES_SHEET + '" 를 찾을 수 없습니다.');

    const lastRow = sheet.getLastRow();
    if (lastRow === 0) return jsonOut({ ok: true, names: [] });

    const values = sheet.getRange(1, 1, lastRow, 1).getValues();
    const names = [];
    values.forEach(function (row, i) {
      const cell = String(row[0] || '').trim();
      if (!cell) return;
      // 첫 줄이 머리글이면 건너뜀
      if (i === 0 && /^(이름|name|학생|student|성명)$/i.test(cell)) return;
      names.push(cell);
    });

    cache.put('names_v1', JSON.stringify(names), 300); // 5분(300초) 캐시
    return jsonOut({ ok: true, names: names });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

// 결과 저장 (앱에서 POST 요청으로 호출)
function doPost(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(RESULTS_SHEET);
    if (!sheet) sheet = ss.insertSheet(RESULTS_SHEET);

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(COLUMNS);
    }

    const params = e.parameter || {};
    const row = COLUMNS.map(function (key) {
      if (key === 'timestamp') {
        return params.timestamp || new Date().toISOString();
      }
      return params[key] || '';
    });
    sheet.appendRow(row);
    return jsonOut({ ok: true });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
