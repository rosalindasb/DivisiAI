const fs = require('fs');
const path = require('path');
const { sampleApplicants } = require('./sampleData');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'applicants.json');

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(sampleApplicants, null, 2), 'utf-8');
  }
}

function getApplicants() {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading applicants data:', err);
    return sampleApplicants;
  }
}

function saveApplicants(applicants) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(applicants, null, 2), 'utf-8');
}

function addApplicant(newApplicant) {
  const applicants = getApplicants();
  // Tambahkan di awal agar pelamar terbaru muncul paling atas
  applicants.unshift(newApplicant);
  saveApplicants(applicants);
  return newApplicant;
}

function deleteApplicant(id) {
  let applicants = getApplicants();
  const initialLength = applicants.length;
  applicants = applicants.filter(a => a.id !== id);
  if (applicants.length !== initialLength) {
    saveApplicants(applicants);
    return true;
  }
  return false;
}

function updateApplicantStage(id, stage, rejectionMeta = null) {
  const applicants = getApplicants();
  const target = applicants.find(a => a.id === id);
  if (target) {
    target.stage = stage;
    if (stage === 'Ditolak' && rejectionMeta) {
      target.rejectedAtStage = rejectionMeta.rejectedAtStage || '';
      target.rejectionNote = rejectionMeta.rejectionNote || '';
      target.rejectedAt = new Date().toISOString();
      if (rejectionMeta.rejectedBy) target.rejectedBy = rejectionMeta.rejectedBy;
    } else if (stage !== 'Ditolak') {
      delete target.rejectedAtStage;
      delete target.rejectionNote;
      delete target.rejectedAt;
      delete target.rejectedBy;
    }
    saveApplicants(applicants);
    return target;
  }
  return null;
}

function incrementCvViewCount(id) {
  const applicants = getApplicants();
  const target = applicants.find(a => a.id === id);
  if (target) {
    target.cvViewCount = (target.cvViewCount || 0) + 1;
    saveApplicants(applicants);
    return target;
  }
  return null;
}

function updateApplicantAnalysis(id, aiResult) {
  const applicants = getApplicants();
  const target = applicants.find(a => a.id === id);
  if (!target || !aiResult) return null;

  target.position = aiResult.position;
  target.aiScore = aiResult.aiScore;
  target.aiReason = aiResult.aiReason;
  target.detectedSkills = aiResult.detectedSkills;
  target.qualificationMatch = aiResult.qualificationMatch || null;
  target.processedAt = aiResult.processedAt || new Date().toISOString();

  saveApplicants(applicants);
  return target;
}

function resetToSampleData() {
  ensureDataFile();
  saveApplicants(sampleApplicants);
  return sampleApplicants;
}

module.exports = {
  getApplicants,
  saveApplicants,
  addApplicant,
  deleteApplicant,
  updateApplicantStage,
  incrementCvViewCount,
  updateApplicantAnalysis,
  resetToSampleData
};
