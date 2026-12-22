# Canlıya geçerken yapılacaklar

Şu an teklif formu Vercel üzerindeki `/api/quote` fonksiyonundan Resend ile e-posta gönderiyor. Test gönderimi başarıyla ulaştı. Alan adı henüz alınmadığı için gönderici test adresi ve alıcı kişisel test adresi olarak ayarlı; gerçek müşterilere açmadan önce aşağıdaki ayarları güncelleyin.

## Alan adı alındığında

1. **Alan adını Vercel'e bağlayın.** Vercel projesi `bozdemir-kagit` → **Settings → Domains** bölümünden alan adını ekleyin. Vercel'in gösterdiği DNS kayıtlarını alan adı sağlayıcınızda tanımlayın ve Vercel'de doğrulandığını kontrol edin.
2. **Alan adını Resend'e ekleyip doğrulayın.** Resend → **Domains** bölümünde satın aldığınız alan adını ekleyin. Resend'in verdiği SPF ve DKIM DNS kayıtlarını alan adı sağlayıcınızda yayınlayın. Resend doğrulanmış göstermeden yeni gönderici adresini kullanmayın. Alan adınızda mevcut SPF kaydı varsa ikinci bir SPF kaydı açmayın; sağlayıcının yönergesine göre mevcut kayda ekleyin.
3. **Vercel ortam değişkenlerini güncelleyin.** Vercel → `bozdemir-kagit` → **Settings → Environment Variables** → **Production**:

   | Değişken | Canlı değer örneği | Açıklama |
   | --- | --- | --- |
   | `RESEND_API_KEY` | Resend'den alınan gizli API anahtarı | Mevcut anahtarı koruyun veya gerekirse yenileyin. `NEXT_PUBLIC_` gibi tarayıcıya açık bir ad kullanmayın. |
   | `QUOTE_FROM` | `Bozdemir Kağıt <teklif@SATIN-ALINAN-ALAN-ADI>` | `SATIN-ALINAN-ALAN-ADI` bölümünü gerçek alan adıyla değiştirin. Bu adresin Resend'de doğrulanmış alan adında olması gerekir. |
   | `QUOTE_TO` | Teklifleri alacak firma e-posta adresi | Örneğin `info@...` veya satış ekibinin kullanacağı posta kutusu. |

4. **Production yeniden dağıtımı yapın.** Değişkenleri kaydedince Vercel'de yeni deployment oluşturun (veya son commit'i yeniden deploy edin). Ortam değişkeni değişikliği çalışan deployment'a kendiliğinden uygulanmaz.
5. **Canlı formu kontrol edin.** Siteden bir teklif gönderin; başarı penceresini, firma gelen kutusunu ve Resend → **Emails** teslim durumunu kontrol edin. Yanıt adresinin formu gönderen müşteriye gittiğini de doğrulayın.

## Şu anki geçici ayarlar

- `QUOTE_FROM`: `Bozdemir Test <onboarding@resend.dev>`
- `QUOTE_TO`: `gkn.cinar@gmail.com`
- `RESEND_API_KEY`: Vercel'de gizli değişken olarak saklanıyor; anahtarın kendisini bu dosyaya yazmayın.
- Resend'in `onboarding@resend.dev` test göndericisi yalnızca Resend hesabının doğrulanmış e-posta adresine test gönderimi içindir. Canlı müşterilere açmadan önce doğrulanmış kendi alan adınızdaki gönderici adresine geçin.

> Bu dosyadaki `SATIN-ALINAN-ALAN-ADI` örneğini gerçek alan adıyla değiştirin. Alan adını almadan önce Resend veya Vercel DNS kayıtlarını değiştirmeyin; sağlayıcıların ekranda verdiği güncel kayıtları kullanın.
