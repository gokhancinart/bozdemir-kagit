# Teklif formu e-posta kurulumu

Form, Vercel'de çalışan `/api/quote` endpoint'ine gönderilir. Endpoint, e-postayı Resend API üzerinden yollar; API anahtarı tarayıcıya veya GitHub'a çıkmaz. Resend ayarları eklenene kadar eski FormSubmit yolu yedek olarak çalışmaya devam eder.

## Vercel ayarları

1. Resend'de bir API key oluşturun. Gönderim izni yeterlidir.
2. `bozdemirkagit.com` alan adını Resend'de doğrulayın ve gösterilen DNS kayıtlarını alan adı DNS sağlayıcısına ekleyin.
3. Vercel'de `bozdemir-kagit` projesini açın: **Settings → Environment Variables**.
4. Production için şu değerleri ekleyin:
   - `RESEND_API_KEY`: Resend'den oluşturulan secret key
   - `QUOTE_FROM`: `Bozdemir Teklif <teklif@bozdemirkagit.com>` (yalnızca doğrulanmış alan adıyla)
   - `QUOTE_TO`: `info@bozdemirkagit.com`
5. Değişkenler kaydedildikten sonra Vercel'de yeni deployment başlatın.

API anahtarını kaynak koduna, `.env.example` dosyasına veya GitHub'a yazmayın. Resend'in ücretsiz planı şu an aylık 3.000, günlük 100 e-posta sınırı veriyor; kullanım ve limitler değişebilir.

API kabul yanıtı kullanıcıya gösterilen başarı penceresini açar. E-postanın alıcı posta kutusuna düşme süresi ayrıca alıcı e-posta sağlayıcısına bağlıdır; hiçbir harici sağlayıcı her gönderim için 3 saniye garantisi vermez.
