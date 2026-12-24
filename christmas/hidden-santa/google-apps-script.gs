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
  const top = rows
    .filter((r) => r[0] && !isNaN(Number(r[1])))
    .map((r) => ({ name: String(r[0]).slice(0, 20), score: Number(r[1]) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return ContentService
    .createTextOutput(JSON.stringify(top))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const payload = JSON.parse(e.postData.contents || '{}');
  const name = String(payload.name || 'Santa Seeker').trim().slice(0, 20);
  const score = Math.max(0, Math.min(9999, Number(payload.score) || 0));

  if (score > 0) {
    sheet.appendRow([name, score, new Date().toISOString()]);
  }

  return doGet();
}
