/**
 * Sample / Mock Data Pelamar untuk kebutuhan demo & testing talent pool
 * Menunjukkan implementasi aturan:
 * - Email yang sama bisa masuk 2x jika Subject berbeda (contoh: Budi Santoso melamar Frontend & UI/UX).
 * - Email yang sama dengan Subject yang sama akan terfilter oleh AI sebagai duplikat.
 */

const sampleApplicants = [
  {
    id: "app-101",
    senderName: "Budi Santoso",
    senderEmail: "budi.santoso@gmail.com",
    subject: "Lamaran Pekerjaan - Frontend Developer - Budi Santoso",
    receivedDate: "2026-11-24T09:15:00.000Z",
    receivedDateFormatted: "24 Nov 2026, 09:15 WIB",
    bodyText: `Kepada Yth.
Tim HRD Habibie Shelter Indonesia
di Tempat

Dengan hormat,
Perkenalkan saya Budi Santoso, lulusan S1 Teknik Informatika dengan pengalaman 2 tahun sebagai Frontend Developer. Saya menguasai HTML, CSS, JavaScript, React.js, dan Tailwind CSS.

Saya sangat tertarik untuk bergabung dan berkontribusi di Habibie Shelter Indonesia. Terlampir saya sertakan CV dan Portofolio terbaru saya untuk bahan pertimbangan.

Besar harapan saya untuk dapat menghadiri sesi wawancara. Terima kasih atas perhatian Bapak/Ibu.

Hormat saya,
Budi Santoso
WhatsApp: 0812-3456-7890
LinkedIn: linkedin.com/in/budisantoso-dev`,
    cvFileName: "CV_Budi_Santoso_Frontend.pdf",
    cvFilePath: "/uploads/cvs/CV_Budi_Santoso_Frontend.pdf",
    status: "Diterima",
    isDuplicate: false,
    stage: "Interview",
    cvViewCount: 2,
    position: "Frontend Developer",
    aiScore: 92,
    aiReason: "Lamaran pertama terverifikasi unik. Memiliki keahlian Frontend yang relevan.",
    detectedSkills: ["JAVASCRIPT", "REACT", "HTML", "CSS", "TAILWIND"]
  },
  {
    id: "app-102",
    senderName: "Budi Santoso",
    senderEmail: "budi.santoso@gmail.com",
    subject: "Lamaran Pekerjaan - Frontend Developer - Budi Santoso",
    receivedDate: "2026-11-25T14:30:00.000Z",
    receivedDateFormatted: "25 Nov 2026, 14:30 WIB",
    bodyText: `Halo HRD Habibie Shelter Indonesia,

Saya ingin mengirimkan ulang CV saya karena kemarin ada typo di nomor telepon. Mohon menggunakan CV terlampir ini.

Terima kasih.
Budi Santoso`,
    cvFileName: "CV_Budi_Santoso_Frontend_Revisi.pdf",
    cvFilePath: "/uploads/cvs/CV_Budi_Santoso_Frontend.pdf",
    status: "Duplikat (Terfilter AI)",
    isDuplicate: true,
    stage: "Ditolak",
    cvViewCount: 0,
    position: "Frontend Developer",
    aiScore: 35,
    aiReason: "⚠️ DUPLIKAT TERDETEKSI OLEH AI: Pengirim (budi.santoso@gmail.com) sudah pernah mengirim lamaran untuk subject 'Lamaran Pekerjaan - Frontend Developer - Budi Santoso' pada 24 Nov 2026, 09:15 WIB.",
    detectedSkills: ["JAVASCRIPT", "FRONTEND"]
  },
  {
    id: "app-103",
    senderName: "Budi Santoso",
    senderEmail: "budi.santoso@gmail.com",
    subject: "Lamaran Pekerjaan - UI/UX Designer - Budi Santoso",
    receivedDate: "2026-11-25T16:45:00.000Z",
    receivedDateFormatted: "25 Nov 2026, 16:45 WIB",
    bodyText: `Yth. Tim Rekrutmen Habibie Shelter Indonesia,

Selain di bidang Frontend, saya juga aktif sebagai UI/UX Designer selama 1.5 tahun dan terbiasa membuat wireframe, prototipe, serta design system di Figma. 

Melalui email ini saya ingin melamar untuk posisi UI/UX Designer di Habibie Shelter Indonesia. CV dan link Figma terlampir pada attachment.

Terima kasih atas kesempatannya.

Salam hangat,
Budi Santoso`,
    cvFileName: "CV_Budi_Santoso_UIUX.pdf",
    cvFilePath: "/uploads/cvs/CV_Budi_Santoso_UIUX.pdf",
    status: "Diterima",
    isDuplicate: false,
    stage: "Psikotes",
    cvViewCount: 1,
    position: "UI/UX Designer",
    aiScore: 88,
    aiReason: "✅ VALID (MULTI-POSISI): Pengirim yang sama (budi.santoso@gmail.com) diterima masuk karena melamar dengan Subject/Posisi baru yang berbeda (UI/UX Designer).",
    detectedSkills: ["UI/UX", "FIGMA", "PROTOTYPING"]
  },
  {
    id: "app-104",
    senderName: "Siti Rahmawati",
    senderEmail: "siti.rahmawati@gmail.com",
    subject: "Lamaran Kerja: Staff Administrasi & HR",
    receivedDate: "2026-11-25T11:20:00.000Z",
    receivedDateFormatted: "25 Nov 2026, 11:20 WIB",
    bodyText: `Selamat pagi Bapak/Ibu HRD Habibie Shelter Indonesia,

Saya Siti Rahmawati ingin mengajukan diri untuk mengisi posisi Staff Administrasi & HR. Saya memiliki ketelitian tinggi dalam pengarsipan data, pengelolaan surat-menyurat, serta rekap absensi dan payroll.

Berikut saya lampirkan Curriculumn Vitae (CV) dan sertifikat pendukung.

Salam hormat,
Siti Rahmawati
No. HP: 0857-1122-3344`,
    cvFileName: "CV_Siti_Rahmawati_Admin.pdf",
    cvFilePath: "/uploads/cvs/CV_Siti_Rahmawati_Admin.pdf",
    status: "Diterima",
    isDuplicate: false,
    stage: "Screening",
    cvViewCount: 0,
    position: "Staff Administrasi",
    aiScore: 85,
    aiReason: "Lamaran unik terverifikasi. Kualifikasi administrasi lengkap.",
    detectedSkills: ["ADMINISTRATION", "HR", "EXCEL", "PENGARSIPAN"]
  },
  {
    id: "app-105",
    senderName: "Ahmad Fauzi",
    senderEmail: "ahmad.fauzi.tech@gmail.com",
    subject: "Backend Developer Application - Ahmad Fauzi (Node.js/SQL)",
    receivedDate: "2026-11-26T08:10:00.000Z",
    receivedDateFormatted: "26 Nov 2026, 08:10 WIB",
    bodyText: `Dear Hiring Team Habibie Shelter Indonesia,

I am writing to express my strong interest in the Backend Developer position. With over 3 years of building REST APIs using Node.js, Express, and PostgreSQL/MySQL, I am confident I can contribute effectively to your technical team.

Please find attached my CV for your review. I look forward to hearing from you.

Best regards,
Ahmad Fauzi
GitHub: github.com/ahmadfauzi-dev`,
    cvFileName: "CV_Ahmad_Fauzi_Backend.pdf",
    cvFilePath: "/uploads/cvs/CV_Ahmad_Fauzi_Backend.pdf",
    status: "Diterima",
    isDuplicate: false,
    stage: "Diterima",
    cvViewCount: 4,
    position: "Backend Developer",
    aiScore: 95,
    aiReason: "Kualifikasi teknis Backend sangat relevan dengan kebutuhan sistem.",
    detectedSkills: ["NODEJS", "SQL", "MYSQL", "REST API", "BACKEND"]
  },
  {
    id: "app-106",
    senderName: "Ahmad Fauzi",
    senderEmail: "ahmad.fauzi.tech@gmail.com",
    subject: "Backend Developer Application - Ahmad Fauzi (Node.js/SQL)",
    receivedDate: "2026-11-26T08:25:00.000Z",
    receivedDateFormatted: "26 Nov 2026, 08:25 WIB",
    bodyText: `Dear Hiring Team,

Forwarding my previous application just in case it went to spam folder. Thank you!

Ahmad Fauzi`,
    cvFileName: "CV_Ahmad_Fauzi_Backend.pdf",
    cvFilePath: "/uploads/cvs/CV_Ahmad_Fauzi_Backend.pdf",
    status: "Duplikat (Terfilter AI)",
    isDuplicate: true,
    stage: "Ditolak",
    cvViewCount: 0,
    position: "Backend Developer",
    aiScore: 35,
    aiReason: "⚠️ DUPLIKAT TERDETEKSI OLEH AI: Pengirim dan Subject identik dengan kiriman pada 26 Nov 2026, 08:10 WIB.",
    detectedSkills: ["NODEJS", "BACKEND"]
  }
];

module.exports = { sampleApplicants };
