/**
 * Google Apps Script — Backend RSVP & Daftar Tamu (Husor & Fifi)
 *
 * Cara pasang:
 * 1. Buat Google Sheet baru di https://sheets.new
 * 2. Klik menu: Extensions -> Apps Script
 * 3. Hapus kode bawaan, tempel seluruh isi file ini, lalu klik Save (Ctrl+S)
 * 4. Klik Deploy -> New deployment -> pilih Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Klik Deploy -> Authorize access -> salin URL Web App (berakhiran /exec)
 */

const SHEET_RSVP = "RSVP";
const SHEET_GUESTS = "Daftar_Tamu";

function getOrCreateSheet(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0 && headers && headers.length) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
  }
  return sheet;
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || "rsvp";

    if (action === "rsvp") {
      const sheet = getOrCreateSheet(SHEET_RSVP, [
        "Timestamp",
        "Nama",
        "Status",
        "Ucapan",
      ]);
      const rows = sheet.getDataRange().getValues();
      const data = rows
        .slice(1)
        .filter((r) => r[1])
        .reverse()
        .map((r) => ({
          createdAt: String(r[0] || ""),
          name: String(r[1] || ""),
          status: String(r[2] || ""),
          message: String(r[3] || ""),
        }));
      return jsonResponse({ ok: true, data });
    }

    if (action === "guests") {
      const sheet = getOrCreateSheet(SHEET_GUESTS, [
        "ID",
        "Nama Tamu",
        "No WA",
        "Status Kirim",
      ]);
      const rows = sheet.getDataRange().getValues();
      const data = rows
        .slice(1)
        .filter((r) => r[1])
        .map((r) => ({
          id: String(r[0] || ""),
          name: String(r[1] || ""),
          phone: String(r[2] || ""),
          sent: String(r[3] || "") === "Terkirim",
        }));
      return jsonResponse({ ok: true, data });
    }

    return jsonResponse({ ok: false, error: "Unknown action" });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) || "{}";
    const body = JSON.parse(raw);
    const action = body.action || "rsvp";

    if (action === "rsvp") {
      const name = String(body.name || "").trim().slice(0, 100);
      const status = String(body.status || "").trim();
      const message = String(body.message || "").trim().slice(0, 500);
      if (!name || !status || !message) {
        return jsonResponse({ ok: false, error: "Data tidak lengkap" });
      }
      const sheet = getOrCreateSheet(SHEET_RSVP, [
        "Timestamp",
        "Nama",
        "Status",
        "Ucapan",
      ]);
      const now = Utilities.formatDate(
        new Date(),
        "Asia/Makassar",
        "dd MMM yyyy, HH:mm"
      );
      sheet.appendRow([now, name, status, message]);
      return jsonResponse({
        ok: true,
        item: { createdAt: now, name, status, message },
      });
    }

    if (action === "add_guest") {
      const name = String(body.name || "").trim();
      const phone = String(body.phone || "").trim();
      if (!name) {
        return jsonResponse({ ok: false, error: "Nama tamu kosong" });
      }
      const sheet = getOrCreateSheet(SHEET_GUESTS, [
        "ID",
        "Nama Tamu",
        "No WA",
        "Status Kirim",
      ]);
      const id = String(body.id || Date.now());
      sheet.appendRow([id, name, phone, "Belum"]);
      return jsonResponse({
        ok: true,
        item: { id, name, phone, sent: false },
      });
    }

    if (action === "mark_sent") {
      const id = String(body.id || "");
      const sheet = getOrCreateSheet(SHEET_GUESTS, [
        "ID",
        "Nama Tamu",
        "No WA",
        "Status Kirim",
      ]);
      const rows = sheet.getDataRange().getValues();
      for (let i = 1; i < rows.length; i++) {
        if (String(rows[i][0]) === id) {
          sheet.getRange(i + 1, 4).setValue("Terkirim");
          return jsonResponse({ ok: true });
        }
      }
      return jsonResponse({ ok: false, error: "ID tidak ditemukan" });
    }

    if (action === "delete_guest") {
      const id = String(body.id || "");
      const sheet = getOrCreateSheet(SHEET_GUESTS, [
        "ID",
        "Nama Tamu",
        "No WA",
        "Status Kirim",
      ]);
      const rows = sheet.getDataRange().getValues();
      for (let i = 1; i < rows.length; i++) {
        if (String(rows[i][0]) === id) {
          sheet.deleteRow(i + 1);
          return jsonResponse({ ok: true });
        }
      }
      return jsonResponse({ ok: false, error: "ID tidak ditemukan" });
    }

    return jsonResponse({ ok: false, error: "Unknown action" });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}
