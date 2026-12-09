const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const fs = require('fs');
const path = require('path');
const storage = require('./storage');
const { processApplicantWithAI } = require('./aiFilter');
const { extractTextFromBuffer } = require('./pdfExtractor');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads', 'cvs');

function ensureUploadsDir() {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function formatDateIndo(dateObj) {
  try {
    const d = new Date(dateObj);
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
      'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
    ];
    const day = String(d.getDate()).padStart(2, '0');
    const month = months[d.getMonth()];
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${day} ${month} ${year}, ${hours}:${minutes} WIB`;
  } catch (e) {
    return String(dateObj);
  }
}

/**
 * Sync email dari inbox Gmail habibishelterindonesia@gmail.com
 */
async function syncEmailsFromGmail(customConfig = null) {
  ensureUploadsDir();

  const user = customConfig?.user || process.env.GMAIL_USER || 'habibishelterindonesia@gmail.com';
  const pass = customConfig?.pass || process.env.GMAIL_APP_PASSWORD || process.env.GMAIL_PASSWORD;

  if (!pass || pass.trim() === '' || pass === 'your_gmail_app_password_here' || pass === 'your_gmail_password_here') {
    return {
      success: false,
      isConfigured: false,
      message: 'App Password Gmail belum dikonfigurasi. Silakan buat App Password di Google Account Security, lalu masukkan di file .env atau melalui menu Pengaturan Email di Dashboard.',
      addedCount: 0
    };
  }

  const client = new ImapFlow({
    host: 'imap.gmail.com',
    port: 993,
    secure: true,
    auth: {
      user: user,
      pass: pass.trim()
    },
    logger: false
  });

  const newApplicants = [];

  try {
    await client.connect();
    const lock = await client.getMailboxLock('INBOX');

    try {
      // Ambil 30 email terbaru
      const existingApplicants = storage.getApplicants();
      const existingSubjectsAndSenders = new Set(
        existingApplicants.map(a => `${(a.senderEmail || '').toLowerCase()}:::${a.receivedDate}`)
      );

      // Search recent messages (misalnya 50 terakhir)
      const messages = [];
      for await (const message of client.fetch('1:*', { envelope: true, source: true }, { uid: true })) {
        messages.push(message);
      }

      // Urutkan dari pesan terbaru
      messages.reverse();
      const recentMessages = messages.slice(0, 30);

      for (const msg of recentMessages) {
        try {
          const parsed = await simpleParser(msg.source);
          const senderEmail = parsed.from?.value?.[0]?.address || 'unknown@domain.com';
          const senderName = parsed.from?.value?.[0]?.name || senderEmail.split('@')[0];
          const subject = parsed.subject || '(Tanpa Subject)';
          const receivedDate = parsed.date || new Date();
          const receivedDateFormatted = formatDateIndo(receivedDate);
          const bodyText = parsed.text || parsed.html?.replace(/<[^>]+>/g, '') || '(Tidak ada isi pesan)';

          // Cek apakah email dengan pengirim & timestamp ini sudah pernah di-import
          const uniqueKey = `${senderEmail.toLowerCase()}:::${new Date(receivedDate).toISOString()}`;
          if (existingSubjectsAndSenders.has(uniqueKey)) {
            continue; // Sudah ada di database
          }

          // Cek lampiran CV (PDF, DOCX, DOC, JPEG, PNG)
          let cvFileName = null;
          let cvFilePath = null;
          let cvText = '';

          if (parsed.attachments && parsed.attachments.length > 0) {
            // Prioritaskan file PDF atau dokumen
            const cvAttachment = parsed.attachments.find(att => 
              att.contentType.includes('pdf') || 
              att.contentType.includes('msword') || 
              att.contentType.includes('officedocument') ||
              /\.(pdf|docx?)$/i.test(att.filename)
            ) || parsed.attachments[0];

            if (cvAttachment) {
              const safeName = `${Date.now()}_${cvAttachment.filename.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
              const diskPath = path.join(UPLOADS_DIR, safeName);
              fs.writeFileSync(diskPath, cvAttachment.content);
              cvFileName = cvAttachment.filename;
              cvFilePath = `/uploads/cvs/${safeName}`;
              cvText = extractTextFromBuffer(cvAttachment.content, cvAttachment.filename);
            }
          }

          // Jika pelamar tidak melampirkan file fisik, berikan referensi preview default
          if (!cvFileName) {
            cvFileName = `CV_${senderName.replace(/\s+/g, '_')}.pdf`;
            cvFilePath = `/uploads/cvs/sample_cv.html?name=${encodeURIComponent(senderName)}&email=${encodeURIComponent(senderEmail)}&subject=${encodeURIComponent(subject)}`;
          }

          // Proses dengan AI Filter + pencocokan kualifikasi HRD
          const aiResult = processApplicantWithAI({
            from: senderEmail,
            subject: subject,
            bodyText: bodyText,
            cvText: cvText
          }, existingApplicants);

          const applicantRecord = {
            id: `app-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            senderName,
            senderEmail,
            subject,
            receivedDate: new Date(receivedDate).toISOString(),
            receivedDateFormatted,
            bodyText,
            cvFileName,
            cvFilePath,
            status: aiResult.status,
            isDuplicate: aiResult.isDuplicate,
            stage: aiResult.isDuplicate ? 'Ditolak' : 'Baru',
            cvViewCount: 0,
            position: aiResult.position,
            aiScore: aiResult.aiScore,
            aiReason: aiResult.aiReason,
            detectedSkills: aiResult.detectedSkills,
            qualificationMatch: aiResult.qualificationMatch
          };

          // Simpan ke memory dan database
          existingApplicants.unshift(applicantRecord);
          existingSubjectsAndSenders.add(uniqueKey);
          newApplicants.push(applicantRecord);
        } catch (parseErr) {
          console.error('Gagal memproses pesan email:', parseErr);
        }
      }

      if (newApplicants.length > 0) {
        storage.saveApplicants(existingApplicants);
      }

    } finally {
      lock.release();
    }

    await client.logout();

    return {
      success: true,
      isConfigured: true,
      message: `Sinkronisasi berhasil! Ditemukan ${newApplicants.length} lamaran email baru.`,
      addedCount: newApplicants.length
    };
  } catch (err) {
    console.error('Koneksi IMAP Gmail Gagal:', err);
    return {
      success: false,
      isConfigured: true,
      message: `Gagal menghubungkan ke Gmail: ${err.message}. Pastikan email dan password akun sudah benar.`,
      addedCount: 0
    };
  }
}

module.exports = {
  syncEmailsFromGmail,
  formatDateIndo
};
