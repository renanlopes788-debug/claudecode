import { one, run } from '../db.js';
import { uid } from '../lib/util.js';
import { registerJob } from '../jobs/queue.js';
import { buildCvData, renderCvPdf } from './cv.js';
import { loadFullProfile } from './profile.js';
import { storage } from './storage.js';

/** Builds the CV snapshot, renders the PDF and stores both. Used by the job and by sending. */
export async function generateCv({ userId, language, template, vacancyId = null, shareUrl = null, cvId = uid() }) {
  const full = loadFullProfile(userId);
  if (!full) throw new Error('profile not found');
  const vacancy = vacancyId ? one('SELECT * FROM vacancies WHERE id = ?', vacancyId) : null;
  const company = vacancy ? one('SELECT * FROM companies WHERE id = ?', vacancy.company_id) : null;
  const data = buildCvData(full, { language, vacancy, company, shareUrl });
  if (!one('SELECT 1 FROM cvs WHERE id = ?', cvId)) {
    run('INSERT INTO cvs (id, user_id, language, template, vacancy_id, data) VALUES (?,?,?,?,?,?)', cvId, userId, language, template, vacancyId, '{}');
  }
  const pdf = await renderCvPdf(data, template);
  const key = `cv/${userId}/${cvId}.pdf`;
  await storage.put(key, pdf);
  const { labels, ...snapshot } = data;
  run("UPDATE cvs SET data = ?, pdf_key = ?, status = 'ready' WHERE id = ?", JSON.stringify(snapshot), key, cvId);
  return { cvId, key, data };
}

registerJob('cv.generate', async ({ cvId }) => {
  const cv = one('SELECT * FROM cvs WHERE id = ?', cvId);
  if (!cv || cv.status === 'ready') return;
  try {
    await generateCv({ userId: cv.user_id, language: cv.language, template: cv.template, vacancyId: cv.vacancy_id, cvId });
  } catch (e) {
    run("UPDATE cvs SET status = 'failed' WHERE id = ?", cvId);
    throw e;
  }
});
