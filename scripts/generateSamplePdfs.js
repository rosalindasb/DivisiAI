const fs = require('fs');
const path = require('path');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads', 'cvs');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function createSimplePdf(filePath, candidateName, position, email, skills) {
  const contentLines = [
    `BT`,
    `/F1 22 Tf`,
    `50 740 Td`,
    `(${candidateName}) Tj`,
    `/F1 14 Tf`,
    `0 -24 Td`,
    `(${position}) Tj`,
    `/F1 10 Tf`,
    `0 -18 Td`,
    `(Email: ${email}  |  Habibie Shelter Indonesia Applicant) Tj`,
    `0 -30 Td`,
    `/F1 14 Tf`,
    `(Ringkasan Profil & Pengalaman:) Tj`,
    `/F1 11 Tf`,
    `0 -20 Td`,
    `(- Memiliki keahlian teruji di bidang ${position}) Tj`,
    `0 -16 Td`,
    `(- Pengalaman kerja profesional selama 2-3 tahun dalam industri terkait) Tj`,
    `0 -16 Td`,
    `(- Terbiasa berkolaborasi dengan tim lintas disiplin dan berorientasi hasil) Tj`,
    `0 -30 Td`,
    `/F1 14 Tf`,
    `(Keahlian Utama / Skills:) Tj`,
    `/F1 11 Tf`,
    `0 -20 Td`,
    `(${skills}) Tj`,
    `0 -30 Td`,
    `/F1 14 Tf`,
    `(Pendidikan:) Tj`,
    `/F1 11 Tf`,
    `0 -20 Td`,
    `(Sarjana S1 - IPK 3.80 / 4.00) Tj`,
    `ET`
  ].join('\n');

  const streamLength = Buffer.byteLength(contentLines, 'utf-8');

  const pdf = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>
endobj
4 0 obj
<< /Length ${streamLength} >>
stream
${contentLines}
endstream
endobj
5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000244 00000 n 
0000000350 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
420
%%EOF`;

  fs.writeFileSync(filePath, pdf);
  console.log(`Generated PDF: ${filePath}`);
}

createSimplePdf(
  path.join(UPLOADS_DIR, 'CV_Budi_Santoso_Frontend.pdf'),
  'Budi Santoso',
  'Frontend Developer',
  'budi.santoso@gmail.com',
  'JavaScript, React.js, Tailwind CSS, HTML5, REST API, Git'
);

createSimplePdf(
  path.join(UPLOADS_DIR, 'CV_Budi_Santoso_UIUX.pdf'),
  'Budi Santoso',
  'UI/UX Designer',
  'budi.santoso@gmail.com',
  'Figma, Wireframing, Prototyping, Design System, User Research'
);

createSimplePdf(
  path.join(UPLOADS_DIR, 'CV_Siti_Rahmawati_Admin.pdf'),
  'Siti Rahmawati',
  'Staff Administrasi & HR',
  'siti.rahmawati@gmail.com',
  'Microsoft Excel, Google Workspace, Payroll, Arsip Dokumen, HR Support'
);

createSimplePdf(
  path.join(UPLOADS_DIR, 'CV_Ahmad_Fauzi_Backend.pdf'),
  'Ahmad Fauzi',
  'Backend Developer',
  'ahmad.fauzi.tech@gmail.com',
  'Node.js, Express, PostgreSQL, MySQL, Redis, Docker, RESTful API'
);
