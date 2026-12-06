// api/ai/draft-request.js
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function parseBody(body) {
  if (!body) return {};
  if (typeof body === 'string') {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }
  return typeof body === 'object' ? body : {};
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const parsedBody = parseBody(req.body);
    const keywords = String(parsedBody.keywords ?? parsedBody.raw_keywords ?? '').trim();
    const quickTag = String(parsedBody.quickTag ?? parsedBody.tag ?? '').trim();
    const employeeName = String(
      parsedBody.employeeName ?? parsedBody.employee_name ?? 'Employee'
    ).trim();
    const employeeId = String(
      parsedBody.employeeId ?? parsedBody.employee_id ?? 'N/A'
    ).trim();

    if (!keywords && !quickTag) {
      return res
        .status(400)
        .json({ error: 'Please select a tag or enter short keywords.' });
    }

    if (!process.env.GROQ_API_KEY) {
      return res
        .status(500)
        .json({ error: 'GROQ_API_KEY is missing in environment variables.' });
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

    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        temperature: 0.3,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });

    if (!groqRes.ok) {
      const errText = await groqRes.text();
      return res.status(502).json({ error: 'AI service error', details: errText });
    }

    const data = await groqRes.json();
    const rawContent = data?.choices?.[0]?.message?.content || '{}';

    let parsedDraft = {};
    try {
      parsedDraft = JSON.parse(rawContent);
    } catch {
      const cleaned = rawContent.replace(/```json|```/gi, '').trim();
      parsedDraft = JSON.parse(cleaned);
    }

    const fromDate = DATE_REGEX.test(String(parsedDraft.from_date || '').trim())
      ? String(parsedDraft.from_date).trim()
      : today;
    const toDate = DATE_REGEX.test(String(parsedDraft.to_date || '').trim())
      ? String(parsedDraft.to_date).trim()
      : fromDate;

    const draft = {
      request_type: String(
        parsedDraft.request_type || quickTag || 'Leave / Regularization'
      ).trim(),
      subject: String(
        parsedDraft.subject || `${quickTag || 'Application'} (${fromDate})`
      ).trim(),
      body: String(
        parsedDraft.body ||
          `Respected Admin,\n\nI am writing to submit a request for ${
            quickTag || keywords
          } on ${fromDate}.\n\nRegards,\n${employeeName} (${employeeId})`
      ).trim(),
      from_date: fromDate,
      to_date: toDate < fromDate ? fromDate : toDate,
    };

    return res.status(200).json({ draft });
  } catch (err) {
    console.error('AI Draft Error:', err);
    return res.status(500).json({ error: 'Failed to generate application draft' });
  }
}