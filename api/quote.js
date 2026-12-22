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
  const rows = fields.map(([label, value], index) => `
    <tr>
      <td style="padding:13px 16px;color:#74766c;font:600 12px/1.5 Arial,sans-serif;border-bottom:${index === fields.length - 1 ? '0' : '1px solid #e6e1d7'};width:128px;vertical-align:top;">${escapeHtml(label)}</td>
      <td style="padding:13px 16px;color:#20231e;font:14px/1.6 Arial,sans-serif;border-bottom:${index === fields.length - 1 ? '0' : '1px solid #e6e1d7'};white-space:pre-wrap;word-break:break-word;">${escapeHtml(value)}</td>
    </tr>`).join('');
  const html = `<!doctype html>
<html lang="tr">
  <body style="margin:0;padding:28px 12px;background:#f5f2eb;color:#20231e;font-family:Arial,sans-serif;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:620px;margin:0 auto;border-collapse:collapse;">
      <tr><td style="padding:0 0 16px 2px;color:#20231e;font:700 13px/1.4 Arial,sans-serif;letter-spacing:2px;">BOZDEMİR <span style="color:#a84d33;font-weight:400;letter-spacing:3px;">KAĞIT</span></td></tr>
      <tr><td style="padding:26px 28px 24px;background:#20231e;border-radius:4px 4px 0 0;">
        <div style="margin-bottom:9px;color:#d8b49d;font:700 10px/1.4 Arial,sans-serif;letter-spacing:2px;">YENİ TALEP</div>
        <div style="color:#f5f2eb;font:26px/1.25 Georgia,serif;">Teklif talebi alındı</div>
        <div style="padding-top:9px;color:#d2d0c7;font:13px/1.6 Arial,sans-serif;">Web sitenizden yeni bir ürün talebi iletildi.</div>
      </td></tr>
      <tr><td style="padding:12px;background:#fffdf8;border:1px solid #e6e1d7;border-top:0;border-radius:0 0 4px 4px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;">${rows}</table>
      </td></tr>
      <tr><td style="padding:18px 2px 0;color:#74766c;font:12px/1.6 Arial,sans-serif;">Yanıtlamak için bu e-postayı yanıtlayabilirsiniz; yanıtınız müşteriye iletilir.</td></tr>
      <tr><td style="padding:10px 2px 0;color:#a19e93;font:11px/1.5 Arial,sans-serif;">Bozdemir Kağıt · Özenle üretildi, keyifle kullanıldı.</td></tr>
    </table>
  </body>
</html>`;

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
