/**
 * DSP BAST DIGITAL ARCHIVE — ONE-FILE GOOGLE APPS SCRIPT
 * Tempel seluruh isi file ini ke Code.gs, simpan, lalu Deploy sebagai Web App.
 *
 * PENTING:
 * 1) Isi SPREADSHEET_ID dan DRIVE_FOLDER_ID di CONFIG.
 * 2) Deploy > New deployment > Web app.
 *    Execute as: Me
 *    Access: sesuai kebijakan perusahaan. Akses Anyone berarti link dapat dipakai publik.
 * 3) Spreadsheet dan folder Drive harus dimiliki/diizinkan oleh akun yang deploy.
 * 4) Upload dibatasi PDF maksimum 10 MB. Untuk dokumen sensitif, jangan aktifkan akses publik.
 */

const CONFIG = {
  SPREADSHEET_ID: "1hsA9YplYQE9RWRZFq9-QqnMOgU_xfhZyNW92zhknEvQ",
  SHEET_NAME: "ARSIP_BAST",
  DRIVE_FOLDER_ID: "PASTE_GOOGLE_DRIVE_FOLDER_ID_HERE",
  MAX_FILE_SIZE: 10 * 1024 * 1024,
  APP_TITLE: "DSP BAST Digital Archive"
};

const HEADERS = [
  "No", "Nama Dokumen", "Nama File PDF", "Tanggal Upload",
  "Waktu Upload", "Link Google Drive", "Status Arsip", "Catatan Admin"
];

function doGet() {
  return HtmlService.createHtmlOutput(getHtml_())
    .setTitle(CONFIG.APP_TITLE)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents || "{}");
    const result = saveDocument_(payload);
    return jsonOutput_({ ok: true, message: "Dokumen berhasil diarsipkan.", result: result });
  } catch (err) {
    return jsonOutput_({ ok: false, message: String(err && err.message ? err.message : err) });
  }
}

function saveDocument_(p) {
  const name = String(p.docName || "").trim();
  const fileName = String(p.fileName || "BAST.pdf").trim();
  const mimeType = String(p.mimeType || "application/pdf");
  const base64 = String(p.base64 || "");
  if (!name) throw new Error("Nama dokumen wajib diisi.");
  if (!base64) throw new Error("File PDF tidak ditemukan.");
  if (mimeType !== "application/pdf" && !fileName.toLowerCase().endsWith(".pdf"))
    throw new Error("File harus PDF.");
  const bytes = Utilities.base64Decode(base64);
  if (bytes.length > CONFIG.MAX_FILE_SIZE) throw new Error("Ukuran file melebihi batas 10 MB.");
  if (bytes.length < 5 || bytes[0] !== 0x25 || bytes[1] !== 0x50 || bytes[2] !== 0x44 || bytes[3] !== 0x46)
    throw new Error("File tidak terdeteksi sebagai PDF yang valid.");

  const folder = DriveApp.getFolderById(CONFIG.DRIVE_FOLDER_ID);
  const safeName = fileName.replace(/[\\\\/:*?"<>|]/g, "_");
  const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyyMMdd_HHmmss");
  const blob = Utilities.newBlob(bytes, "application/pdf", stamp + "_" + safeName);
  const file = folder.createFile(blob);

  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  let sh = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sh) sh = ss.insertSheet(CONFIG.SHEET_NAME);
  setupSheet_(sh);

  const now = new Date();
  const rowNo = Math.max(1, sh.getLastRow());
  sh.appendRow([
    rowNo, name, file.getName(),
    Utilities.formatDate(now, Session.getScriptTimeZone(), "yyyy-MM-dd"),
    Utilities.formatDate(now, Session.getScriptTimeZone(), "HH:mm:ss"),
    file.getUrl(), "Tersimpan", ""
  ]);
  return { fileName: file.getName(), fileUrl: file.getUrl(), uploadedAt: now.toISOString() };
}

function setupSheet_(sh) {
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length)
      .setBackground("#1769AA").setFontColor("#FFFFFF").setFontWeight("bold");
    sh.setColumnWidths(1, HEADERS.length, 160);
    sh.setColumnWidth(6, 320);
  }
}

function setupArchive() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  let sh = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sh) sh = ss.insertSheet(CONFIG.SHEET_NAME);
  setupSheet_(sh);
  return "Sheet ARSIP_BAST siap.";
}

function jsonOutput_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getHtml_() {
  return `<!doctype html><html lang="id"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#123b67"><title>DSP BAST Digital Archive</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@600;700;800&display=swap');
:root{--navy:#123b67;--blue:#2478c5;--ink:#172c43;--muted:#718399;--line:#e2eaf2;--bg:#f4f8fc}
*{box-sizing:border-box}body{margin:0;background:var(--bg);font-family:'DM Sans',Arial;color:var(--ink)}.shell{max-width:1150px;margin:auto;padding:0 22px}
header{display:flex;justify-content:space-between;align-items:center;padding:22px 0;border-bottom:1px solid var(--line);gap:15px}.brand{display:flex;gap:13px;align-items:center}.logo{width:48px;height:48px;border-radius:13px;background:linear-gradient(145deg,#123b67,#2e83c8);display:grid;place-items:center;color:#fff;font:800 18px Manrope}.eyebrow{font-size:10px;letter-spacing:1.4px;font-weight:700;color:#7a8da1}h1{font:800 20px Manrope;margin:4px 0}header p{margin:0;color:var(--muted);font-size:12px}.badge{font-size:11px;background:#fff;border:1px solid var(--line);padding:9px 13px;border-radius:30px;color:#58718a}
.hero{margin:25px 0;background:linear-gradient(115deg,#10365d,#287db9);padding:36px;border-radius:20px;color:#fff}.pill{font-size:10px;letter-spacing:1.4px;border:1px solid #ffffff40;padding:7px 11px;border-radius:30px}.hero h2{font:800 clamp(26px,4vw,38px)/1.2 Manrope;margin:17px 0 12px}.hero h2 em{font-style:normal;color:#9bd5ff}.hero p{font-size:13px;line-height:1.8;color:#d0e2f2;max-width:620px}
.layout{display:grid;grid-template-columns:1.6fr 1fr;gap:20px}.card{background:#fff;border:1px solid var(--line);border-radius:17px;padding:26px;box-shadow:0 10px 35px #153d6410}.card h3{font:800 20px Manrope;margin:7px 0}.card p{font-size:12px;color:var(--muted)}label{display:block;font-size:12px;font-weight:700;margin:20px 0 8px}label span{color:#e65c65}input[type=text]{width:100%;padding:13px;border:1px solid #d8e3ee;border-radius:10px;font:13px 'DM Sans';outline:none}input:focus{border-color:#3c8bcc;box-shadow:0 0 0 3px #3c8bcc18}.hint{font-size:11px;color:#8293a5;margin:7px 0 18px}.drop{position:relative;border:1.5px dashed #b9cfe2;border-radius:13px;background:#f8fbff;min-height:145px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#375d7d}.drop input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}.up{width:37px;height:37px;border-radius:11px;background:#e2f1ff;color:#2478c5;display:grid;place-items:center;font-size:24px}.drop b{font-size:13px}.drop small{font-size:11px;color:#8195a9}.submit{width:100%;border:0;border-radius:11px;background:linear-gradient(100deg,#1769aa,#2c8bc9);color:white;padding:15px;font:700 13px 'DM Sans';cursor:pointer;margin-top:20px}.submit:disabled{opacity:.6}.message{display:none;margin-top:13px;padding:12px;border-radius:10px;font-size:12px}.success{display:block;background:#e8f7ef;color:#18744b}.error{display:block;background:#fff0f0;color:#a93238}.steps{margin:20px 0}.item{display:flex;gap:12px;margin:17px 0}.num{width:28px;height:28px;display:grid;place-items:center;background:#eaf5ff;color:#2677b9;border-radius:9px;font-weight:700}.item b{font-size:12px}.item small{display:block;font-size:11px;color:#8293a5;margin-top:4px}.privacy{background:#f4f8fc;padding:14px;border-radius:11px;font-size:11px;color:#657b91;line-height:1.6}.bottom{margin:20px 0;background:white;border:1px solid var(--line);border-radius:13px;padding:17px;font-size:12px;color:#61778e}footer{display:flex;justify-content:space-between;padding:22px 0;border-top:1px solid var(--line);font-size:9px;letter-spacing:1px;color:#8a9bad}
@media(max-width:760px){.shell{padding:0 15px}.layout{grid-template-columns:1fr}.hero{padding:27px}.card{padding:21px}header .badge{display:none}footer{flex-direction:column;gap:10px}}
</style></head><body><div class="shell">
<header><div class="brand"><div class="logo">DSP</div><div><div class="eyebrow">PT DUA SAMUDERA PERKASA</div><h1>BAST Digital Archive</h1><p>Portal pengumpulan & pengarsipan dokumen</p></div></div><div class="badge">● Document Submission Portal</div></header>
<section class="hero"><span class="pill">DOCUMENT CENTER</span><h2>Upload dokumen BAST<br><em>secara praktis & terpusat.</em></h2><p>Kirim file PDF melalui form ini. Nama dokumen akan dicatat ke spreadsheet dan PDF disimpan pada folder Google Drive yang dikonfigurasi admin.</p></section>
<div class="layout"><section class="card"><div class="eyebrow">NEW SUBMISSION</div><h3>Form Upload BAST</h3><p>Isi nama dokumen dan lampirkan file PDF.</p><form id="f">
<label>Nama Dokumen <span>*</span></label><input type="text" id="name" maxlength="150" required placeholder="Contoh: BAST Office, BAST Mess, BAST ke-2"><div class="hint">Gunakan nama yang mudah dicari di daftar arsip.</div>
<label>File Dokumen PDF <span>*</span></label><div class="drop"><input type="file" id="file" accept="application/pdf,.pdf" required><div class="up">↑</div><b id="fname">Klik untuk memilih PDF</b><small id="fsize">PDF saja • Maksimal 10 MB</small></div>
<p>Pastikan dokumen benar dan terbaca sebelum dikirim.</p><button class="submit" id="btn">Submit Dokumen　 →</button><div id="msg" class="message"></div></form></section>
<aside class="card"><div class="eyebrow">CARA KERJA</div><h3>3 langkah mudah</h3><div class="steps"><div class="item"><span class="num">1</span><div><b>Isi nama dokumen</b><small>Misalnya BAST Office atau BAST Mess.</small></div></div><div class="item"><span class="num">2</span><div><b>Pilih file PDF</b><small>Ambil file dari HP atau komputer.</small></div></div><div class="item"><span class="num">3</span><div><b>Kirim & selesai</b><small>Data dicatat dan PDF diarsipkan.</small></div></div></div><div class="privacy">🔒 Portal pengumpulan dokumen. Tautan arsip Drive dikelola admin. Jangan mengirim file salah atau dokumen yang tidak diperlukan.</div></aside></div>
<div class="bottom">✓　<strong>Pengarsipan terpusat</strong> — setiap dokumen memiliki nama, nama file, tanggal upload, waktu upload, status dan link Drive.</div><footer><span>PT DUA SAMUDERA PERKASA</span><span>DSP • BAST DIGITAL ARCHIVE</span></footer></div>
<script>
const f=document.getElementById('f'),file=document.getElementById('file'),btn=document.getElementById('btn'),msg=document.getElementById('msg');
file.onchange=()=>{let x=file.files[0];document.getElementById('fname').textContent=x?x.name:'Klik untuk memilih PDF';document.getElementById('fsize').textContent=x?(x.size/1048576).toFixed(2)+' MB':'PDF saja • Maksimal 10 MB';};
f.onsubmit=async e=>{e.preventDefault();let x=file.files[0],n=document.getElementById('name').value.trim();if(!x||!n)return; if(!(x.type==='application/pdf'||x.name.toLowerCase().endsWith('.pdf'))){msg.className='message error';msg.textContent='File harus PDF.';return;}if(x.size>10485760){msg.className='message error';msg.textContent='Maksimal ukuran PDF 10 MB.';return;}btn.disabled=true;btn.textContent='Mengunggah...';try{let b=await new Promise((r,j)=>{let rd=new FileReader();rd.onload=()=>r(rd.result.split(',')[1]);rd.onerror=j;rd.readAsDataURL(x);});let res=await google.script.run.withSuccessHandler(o=>{msg.className='message success';msg.textContent=o.message+' Upload tersimpan di Drive dan Sheet.';f.reset();document.getElementById('fname').textContent='Klik untuk memilih PDF';document.getElementById('fsize').textContent='PDF saja • Maksimal 10 MB';btn.disabled=false;btn.textContent='Submit Dokumen　 →';}).withFailureHandler(err=>{msg.className='message error';msg.textContent='Gagal: '+err.message;btn.disabled=false;btn.textContent='Submit Dokumen　 →';}).saveDocument_({docName:n,fileName:x.name,mimeType:'application/pdf',base64:b});}catch(err){msg.className='message error';msg.textContent='Upload gagal: '+err.message;btn.disabled=false;btn.textContent='Submit Dokumen　 →';}};
</script></body></html>`;
}

