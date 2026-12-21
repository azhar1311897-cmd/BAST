// URL Web App Google Apps Script akan diatur di sini setelah backend siap.
const GAS_URL = "PASTE_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE";
const fileInput=document.getElementById("pdfFile");
const fileTitle=document.getElementById("fileTitle");
const fileSub=document.getElementById("fileSub");
const dropzone=document.getElementById("dropzone");
const form=document.getElementById("uploadForm");
const message=document.getElementById("message");
const submitBtn=document.getElementById("submitBtn");
const MAX_SIZE=100*1024*1024;

fileInput.addEventListener("change",()=>{
 const f=fileInput.files[0];
 if(!f){fileTitle.textContent="Klik untuk memilih PDF";fileSub.textContent="PDF saja • Maksimal 100 MB";return;}
 fileTitle.textContent=f.name;
 fileSub.textContent=(f.size/1024/1024).toFixed(2)+" MB • "+(f.type||"PDF");
 dropzone.style.borderColor="#4aa77b";
});
function showMessage(text,type){message.textContent=text;message.className="message "+type;}
form.addEventListener("submit",async e=>{
 e.preventDefault();const file=fileInput.files[0],name=document.getElementById("docName").value.trim();
 if(!name){showMessage("Isi nama dokumen terlebih dahulu.","error");return;}
 if(!file){showMessage("Pilih file PDF yang akan diunggah.","error");return;}
 if(!(file.type==="application/pdf"||file.name.toLowerCase().endsWith(".pdf"))){showMessage("File harus berformat PDF.","error");return;}
 if(file.size>MAX_SIZE){showMessage("Ukuran file maksimal 100 MB.","error");return;}
 if(GAS_URL.startsWith("PASTE_")){showMessage("Tampilan siap. Backend Google Apps Script belum disambungkan. Lihat README untuk langkah integrasi.","error");return;}
 submitBtn.disabled=true;submitBtn.querySelector("span").textContent="Mengunggah...";
 try{
   const base64=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(",")[1]);r.onerror=reject;r.readAsDataURL(file);});
   const payload={docName:name,fileName:file.name,mimeType:"application/pdf",base64:base64,fileSize:file.size,uploadedAt:new Date().toISOString()};
   await fetch(GAS_URL,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(payload)});
   showMessage("Pengajuan dikirim. Admin perlu memeriksa spreadsheet/Drive untuk memastikan arsip berhasil tersimpan.","success");
   form.reset();fileTitle.textContent="Klik untuk memilih PDF";fileSub.textContent="PDF saja • Maksimal 10 MB";dropzone.style.borderColor="";
 }catch(err){showMessage("Upload gagal. Periksa koneksi dan konfigurasi backend.","error");}
 finally{submitBtn.disabled=false;submitBtn.querySelector("span").textContent="Submit Dokumen";}
});
