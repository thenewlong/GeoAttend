// api/ai/draft-request.js
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { keywords, quickTag, employeeName, employeeId } = req.body;

    if (!keywords && !quickTag) {
      return res.status(400).json({ error: 'Please select a tag or enter short keywords.' });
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
    const draft = JSON.parse(data.choices[0].message.content);

    return res.status(200).json({ draft });
  } catch (err) {
    console.error('AI Draft Error:', err);
    return res.status(500).json({ error: 'Failed to generate application draft' });
  }
}