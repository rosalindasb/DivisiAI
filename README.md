# 🎯 Talent Pool Dashboard Website (Habibie Shelter Indonesia)

Website Dashboard **Talent Pool** berbasis **JavaScript (Node.js & Vanilla JS)** yang dirancang untuk mengelola dan menyaring lamaran pekerjaan yang masuk melalui email secara otomatis dengan filter AI cerdas.

---

## 📌 Pemenuhan Kebutuhan Tugas (Sesuai Spesifikasi)

| No | Kebutuhan Tugas | Implementasi dalam Sistem |
|---|---|---|
| **1** | **Terintegrasi ke Email `habibishelterindonesia@gmail.com`** | Menggunakan modul IMAP (`imapflow` & `mailparser`) di backend Node.js untuk menarik email lamaran baru secara live langsung dari inbox Gmail, mengekstrak dokumen lampiran CV, dan menyimpan body email. |
| **2** | **Email/CV bisa masuk 2x tergantung Subject Email. Selama subject sama akan terfilter by AI** | Dilengkapi **AI Filter Logic** di [`server/aiFilter.js`](file:///c:/xampp/htdocs/TalentPool/server/aiFilter.js):<br>• Jika kandidat yang sama mengirim lamaran dengan **Subject yang sama**, AI mendeteksinya sebagai **Duplikat (Terfilter AI)**.<br>• Jika kandidat yang sama melamar dengan **Subject berbeda** (multi-posisi, misal *Frontend Developer* dan *UI/UX Designer*), sistem meloloskannya (**Valid/Diterima**). |
| **3** | **Ada Button untuk Klik CV (Counter Dibuka) & Body Email** | Pada setiap baris tabel pelamar terdapat tombol interaktif:<br>• **Body Email**: Membuka modal popup untuk membaca isi surat/email lengkap pengirim.<br>• **Buka CV + Counter Views**: Menampilkan indikator berapa kali CV telah dibuka (misal: *2x*, *4x*) dan otomatis bertambah setiap kali dibuka.<br>• **Hapus**: Menghapus data pelamar dari sistem dengan konfirmasi keamanan. |
| **4** | **Tanggal Kirim Email** | Kolom khusus pada tabel dan detail modal yang mencatat tanggal serta jam penerimaan email secara akurat dalam format Indonesia (contoh: *26 Nov 2026, 08:10 WIB*). |
| **5** | **Persentase Kecocokan AI di Luar Body Email** | Persentase kecocokan kualifikasi pelamar (*Match Score*) ditampilkan secara langsung dan transparan di kolom tabel luar dengan progress bar berwarna tanpa perlu membuka body email. |
| **6** | **Dropdown Tahap Seleksi Lengkap (+ Psikotes)** | Dropdown interaktif pada setiap baris untuk mengubah status tahap pelamar secara instan: **Baru**, **Screening**, **Psikotes**, **Interview**, **Diterima**, dan **Ditolak** (disertai filter tahap pada toolbar). |

---

## 🚀 Cara Menjalankan Project

### 1. Prasyarat
- Pastikan **Node.js** sudah terinstall (versi 18+ atau 22+).

### 2. Jalankan Server
Buka terminal PowerShell / Command Prompt di folder project `c:\xampp\htdocs\TalentPool`:

```bash
node server.js
```

Server akan aktif di:
👉 **`http://localhost:3000`**

Buka tautan di atas pada browser Google Chrome / Edge.

---

## 🧪 Cara Mendemokan & Menguji Fitur Dashboard

### 1. Melihat Data & Filter AI yang Sudah Siap Pakai
Saat pertama kali dibuka, dashboard sudah terisi dengan data sampel realistis yang langsung membuktikan semua aturan tugas:
- **Budi Santoso (Frontend Developer)**: Lamaran pertama diterima (**Lolos AI**).
- **Budi Santoso (Frontend Developer)**: Lamaran kedua dengan subject sama otomatis ditandai **Duplikat (Terfilter AI)**.
- **Budi Santoso (UI/UX Designer)**: Lamaran dari Budi Santoso dengan subject berbeda berhasil diterima (**Multi-posisi Lolos AI**).
- **Ahmad Fauzi & Siti Rahmawati**: Contoh pelamar unik lainnya dengan lampiran CV & body email masing-masing.

### 2. Menguji Klik CV dan Body Email
- Klik tombol **"Body Email"** untuk melihat isi pesan email asli pelamar.
- Klik tombol **"Buka CV"** untuk melihat preview dokumen PDF resume pelamar.

### 3. Menguji Fitur Live Simulator AI
1. Klik tombol **"Uji Filter AI"** di pojok kanan atas dashboard.
2. Masukkan nama dan email pengirim (misal: `budi.santoso@gmail.com`).
3. Jika Anda memasukkan Subject yang sudah pernah ada, AI akan langsung mendeteksi duplikat!
4. Jika Anda memasukkan Subject baru (misal: `DevOps Engineer`), lamaran akan langsung diterima sebagai lamaran valid!

### 4. Mengaktifkan Sinkronisasi Email Gmail Nyata (Opsional)
Jika ingin menghubungkan langsung ke inbox `habibishelterindonesia@gmail.com`:
1. Buat **Google App Password** 16-digit di [myaccount.google.com/security](https://myaccount.google.com/security).
2. Klik ikon **Gear (Pengaturan)** di dashboard atau isi di file `.env`:
   ```env
   GMAIL_USER=habibishelterindonesia@gmail.com
   GMAIL_APP_PASSWORD=abcdefghijklmnop
   ```
3. Klik tombol **"Tarik Email Baru"** untuk menyinkronkan inbox secara otomatis.

---

## 📁 Struktur Direktori Project

```text
c:\xampp\htdocs\TalentPool\
├── data/
│   └── applicants.json          # Database penyimpanan riwayat pelamar
├── public/
│   ├── index.html               # Halaman utama Dashboard (Tailwind CSS)
│   ├── app.js                   # Logika frontend JavaScript interaktif
│   └── style.css                # Kustomisasi animasi & layout
├── server/
│   ├── aiFilter.js              # Algoritma AI filtering & deteksi duplikasi subject
│   ├── emailService.js          # Layanan koneksi IMAP Gmail & ekstraksi attachment
│   ├── sampleData.js            # Mock dataset untuk demo presentasi tugas
│   └── storage.js               # Handler pembacaan & penyimpanan data
├── uploads/
│   └── cvs/                     # Folder penyimpanan file CV/PDF pelamar
├── scripts/
│   └── generateSamplePdfs.js    # Generator file PDF CV pelamar
├── server.js                    # Entry point aplikasi backend Express.js
├── package.json                 # Konfigurasi dependensi project
└── .env                         # Konfigurasi environment & email
```
