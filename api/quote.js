const jsonHeaders = { 'Content-Type': 'application/json; charset=utf-8' };

function reply(res, status, payload) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', jsonHeaders['Content-Type']);
  return res.status(status).json(payload);
}

function clean(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return reply(res, 405, { success: false, message: 'Bu istek desteklenmiyor.' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.QUOTE_FROM;
  const to = process.env.QUOTE_TO || 'info@bozdemirkagit.com';
  if (!apiKey || !from) {
    return reply(res, 503, { success: false, code: 'email_not_configured' });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  if (clean(body._honey, 200)) return reply(res, 200, { success: true });

  const name = clean(body.name, 120);
  const company = clean(body.company, 160);
  const email = clean(body.email, 254);
  const phone = clean(body.phone, 60);
  const product = clean(body.product, 160);
  const message = clean(body.message, 4000);
  if (!name || !product || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return reply(res, 400, { success: false, message: 'Ad, geçerli e-posta ve ürün bilgisi gerekli.' });
  }

  const fields = [
    ['Ad Soyad', name], ['Firma', company || 'Belirtilmedi'], ['E-posta', email],
    ['Telefon', phone || 'Belirtilmedi'], ['Ürün', product], ['İhtiyaç', message || 'Belirtilmedi']
  ];
  const text = fields.map(([label, value]) => `${label}:\n${value}`).join('\n\n');
  const html = `<h2>Yeni teklif talebi</h2><table>${fields.map(([label, value]) => `<tr><th align="left" valign="top" style="padding:8px 16px 8px 0">${escapeHtml(label)}</th><td style="padding:8px 0;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`).join('')}</table>`;

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `Bozdemir teklif talebi: ${product}`,
        text,
        html
      }),
      signal: AbortSignal.timeout(8000)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error('Resend rejected quote request:', response.status, result.message || result.name || 'Unknown error');
      return reply(res, 502, { success: false, message: 'E-posta servisi isteği kabul etmedi.' });
    }
    return reply(res, 200, { success: true, id: result.id });
  } catch (error) {
    console.error('Quote email request failed:', error.name || 'Error');
    return reply(res, 504, { success: false, message: 'E-posta servisi zamanında yanıt vermedi.' });
  }
}
