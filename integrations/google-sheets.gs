/**
 * Menyimpan nama, email dan nomor HP peserta "A Letter to My Future Self" ke Google Sheets.
 * Pasang: buka Sheet > Extensions > Apps Script > tempel kode ini > Deploy > New deployment > Web app
 *   Execute as: Me        Who has access: Anyone
 * Izin dibatasi ke Sheet ini saja.
 * @OnlyCurrentDoc
 * Lalu simpan URL yang berakhiran /exec di Vercel sebagai LEADS_WEBHOOK_URL. Jangan bagikan URL itu.
 */
var TAB = 'Peserta';
var HEADER = ['Waktu (WIB)', 'Nama', 'Email', 'No. HP', 'Setuju dihubungi', 'Bahasa', 'Mengaku follow IG', 'Setuju data disimpan'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var d = JSON.parse(e.postData.contents);
    var name = String(d.name || '').slice(0, 40);
    var email = String(d.email || ''), phone = String(d.phone || '');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\+\d{8,15}$/.test(phone)) return reply(false);

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(TAB) || ss.insertSheet(TAB);
    if (sheet.getLastRow() === 0) sheet.appendRow(HEADER);

    // Email yang sama memperbarui barisnya, jadi tidak ada data ganda.
    var last = sheet.getLastRow(), row = last + 1;
    if (last > 1) {
      var emails = sheet.getRange(2, 3, last - 1, 1).getValues();
      for (var i = 0; i < emails.length; i++) if (String(emails[i][0]).toLowerCase() === email) { row = i + 2; break; }
    }
    var now = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss');
    // Format teks: "+62..." tetap utuh dan isian tidak pernah dibaca sebagai rumus.
    sheet.getRange(row, 1, 1, HEADER.length).setNumberFormat('@')
      .setValues([[now, name, email, phone, d.marketing === true ? 'Ya' : 'Tidak', d.lang === 'en' ? 'EN' : 'ID', 'Ya', 'Ya']]);
    SpreadsheetApp.flush();
    return reply(true);
  } catch (err) {
    return reply(false);
  } finally {
    lock.releaseLock();
  }
}

function reply(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
}
