// routes/ai.routes.js
import express from 'express';

const router = express.Router();
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

async function callGroq(apiKey, model, systemPrompt, userPrompt) {
  return fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });
}

function parseDraftJson(rawText) {
  const text = String(rawText || '').trim();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    const cleaned = text.replace(/```json|```/gi, '').trim();
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('Invalid JSON from Groq');
  }
}

router.post('/draft-request', async (req, res) => {
  try {
    const keywords = String(req.body?.keywords ?? req.body?.raw_keywords ?? '').trim();
    const quickTag = String(req.body?.quickTag ?? req.body?.tag ?? '').trim();
    const employeeName = String(
      req.body?.employeeName ?? req.body?.employee_name ?? 'Employee'
    ).trim();
    const employeeId = String(
      req.body?.employeeId ?? req.body?.employee_id ?? 'N/A'
    ).trim();

    if (!keywords && !quickTag) {
      return res.status(400).json({ error: 'Please select a tag or enter short keywords.' });
    }

    const apiKey = String(process.env.GROQ_API_KEY || '').trim();
    if (!apiKey) {
      return res.status(500).json({ error: 'GROQ_API_KEY is missing in environment variables.' });
    }

    const today = new Date().toISOString().slice(0, 10);

    const systemPrompt = `You are an HR assistant for WorksyHQ. Convert short employee keywords (in English or Hinglish) into a concise, polite, professional workplace leave or attendance regularization application.
Return ONLY valid JSON with exact keys:
{
  "request_type": "Sick Leave | Casual Leave | Half Day | Late Regularization | Official Duty",
  "subject": "Clear professional subject line",
  "body": "Polite 3-4 line formal application addressed to The Admin / Reporting Manager, signed with employee name and ID.",
  "from_date": "YYYY-MM-DD",
  "to_date": "YYYY-MM-DD"
}
Rules:
- Today's date is ${today}. If user says 'kal' or 'tomorrow', calculate the exact next date. If unspecified, use ${today}.
- Keep body crisp, formal, and ready to send without placeholders like [Date] or [Reason].`;

    const userPrompt = `Employee Name: ${employeeName || 'Employee'}
Employee ID: ${employeeId || 'N/A'}
Selected Quick Tag: ${quickTag || 'None'}
Short Keywords: ${keywords || 'None'}`;

    let groqRes = await callGroq(apiKey, 'llama-3.3-70b-versatile', systemPrompt, userPrompt);
    if (!groqRes.ok) {
      groqRes = await callGroq(apiKey, 'llama-3.1-8b-instant', systemPrompt, userPrompt);
    }

    if (!groqRes.ok) {
      const errText = await groqRes.text();
      return res.status(502).json({ error: 'Groq AI service error', details: errText.slice(0, 400) });
    }

    const data = await groqRes.json();
    const parsed = parseDraftJson(data?.choices?.[0]?.message?.content);

    const fromDate = DATE_REGEX.test(String(parsed.from_date || '').trim())
      ? String(parsed.from_date).trim()
      : today;
    const rawToDate = DATE_REGEX.test(String(parsed.to_date || '').trim())
      ? String(parsed.to_date).trim()
      : fromDate;
    const toDate = rawToDate < fromDate ? fromDate : rawToDate;

    const draft = {
      request_type: String(parsed.request_type || quickTag || 'Leave / Regularization').trim(),
      subject: String(parsed.subject || `${quickTag || 'Application'} (${fromDate})`).trim(),
      body: String(
        parsed.body ||
          `Respected Admin,\n\nI am writing to submit a request for ${
            quickTag || keywords
          } on ${fromDate}.\n\nRegards,\n${employeeName} (${employeeId})`
      ).trim(),
      from_date: fromDate,
      to_date: toDate,
    };

    return res.status(200).json({ draft });
  } catch (err) {
    console.error('POST /api/ai/draft-request error:', err);
    return res.status(500).json({ error: 'Failed to generate application draft' });
  }
});

export default router;