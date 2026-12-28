/**
 * Google Apps Script — CAPI New Year Memory Wall & Letterbox
 * Sheet 1 ("Memos"): ID | Name | Mood | Theme | Message | Timestamp | InspiredBy
 * Sheet 2 ("Replies", auto-created): ID | MemoId | From | Text | Timestamp
 */

function doGet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const memoSheet = ss.getSheets()[0];
  const rows = memoSheet.getDataRange().getValues().slice(1);

  const replyMap = {};
  const replySheet = ss.getSheetByName('Replies');
  if (replySheet) {
    const rRows = replySheet.getDataRange().getValues().slice(1);
    rRows.forEach((r) => {
      const mId = String(r[1] || '');
      const text = String(r[3] || '').trim();
      if (!mId || !text) return;
      if (!replyMap[mId]) replyMap[mId] = [];
      replyMap[mId].push({
        id: String(r[0] || ''),
        from: String(r[2] || 'Secret Friend').slice(0, 24),
        text: text.slice(0, 140),
        ts: String(r[4] || ''),
      });
    });
  }

  const memos = rows
    .filter((r) => r[4] && String(r[4]).trim().length > 0)
    .map((r) => {
      const id = String(r[0] || '');
      return {
        id: id,
        name: String(r[1] || 'Anonymous').slice(0, 28),
        mood: String(r[2] || 'memory'),
        theme: String(r[3] || 'yellow'),
        message: String(r[4] || '').slice(0, 260),
        ts: String(r[5] || ''),
        inspiredBy: String(r[6] || '').slice(0, 28),
        replies: replyMap[id] || [],
      };
    })
    .reverse()
    .slice(0, 120);

  return ContentService
    .createTextOutput(JSON.stringify(memos))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const payload = JSON.parse(e.postData.contents || '{}');

  if (payload.action === 'reply') {
    let replySheet = ss.getSheetByName('Replies');
    if (!replySheet) {
      replySheet = ss.insertSheet('Replies');
      replySheet.appendRow(['ID', 'MemoId', 'From', 'Text', 'Timestamp']);
    }
    const memoId = String(payload.memoId || '').slice(0, 32);
    const from = String(payload.from || 'Secret Friend').trim().slice(0, 24) || 'Secret Friend';
    const text = String(payload.text || '').trim().slice(0, 140);
    if (memoId && text.length >= 2) {
      replySheet.appendRow(['r-' + Date.now(), memoId, from, text, new Date().toISOString()]);
    }
    return doGet();
  }

  const memoSheet = ss.getSheets()[0];
  const id = String(payload.id || ('m-' + Date.now())).slice(0, 32);
  const name = String(payload.name || 'Mystery Star').trim().slice(0, 28) || 'Mystery Star';
  const mood = String(payload.mood || 'memory').slice(0, 20);
  const theme = String(payload.theme || 'yellow').slice(0, 20);
  const message = String(payload.message || '').trim().slice(0, 260);
  const inspiredBy = String(payload.inspiredBy || '').trim().slice(0, 28);

  if (message.length >= 3) {
    memoSheet.appendRow([id, name, mood, theme, message, new Date().toISOString(), inspiredBy]);
  }

  return doGet();
}
