/**
 * Google Apps Script — CAPI Hidden Santa Global Leaderboard
 * 1. Create a Google Sheet with headers in Row 1: Name | Score | Timestamp
 * 2. Open Extensions -> Apps Script, paste this code, and save.
 * 3. Click Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Copy the Web App URL and paste it into GOOGLE_SHEET_API_URL
 *    inside christmas/hidden-santa/index.html
 */

function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const rows = sheet.getDataRange().getValues().slice(1);
  const byName = new Map();

  rows.forEach((r) => {
    const rawName = String(r[0] || '').trim().slice(0, 20);
    const pts = Number(r[1]);
    if (!rawName || isNaN(pts)) return;
    const key = rawName.toLowerCase();
    const prev = byName.get(key);
    if (!prev || pts > prev.score) {
      byName.set(key, { name: rawName, score: pts });
    }
  });

  const top = Array.from(byName.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return ContentService
    .createTextOutput(JSON.stringify(top))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const payload = JSON.parse(e.postData.contents || '{}');
  const name = String(payload.name || 'Mystery Elf').trim().slice(0, 20);
  const score = Math.max(0, Math.min(9999, Number(payload.score) || 0));

  if (score > 0 && name) {
    const data = sheet.getDataRange().getValues();
    const targetKey = name.toLowerCase();
    let foundRow = -1;

    for (let i = 1; i < data.length; i += 1) {
      if (String(data[i][0] || '').trim().toLowerCase() === targetKey) {
        foundRow = i + 1;
        const oldScore = Number(data[i][1]) || 0;
        if (score > oldScore) {
          sheet.getRange(foundRow, 2, 1, 2).setValues([[score, new Date().toISOString()]]);
        }
        break;
      }
    }

    if (foundRow === -1) {
      sheet.appendRow([name, score, new Date().toISOString()]);
    }
  }

  return doGet();
}
