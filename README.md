# QR Menu

Node.js, Express ve EJS ile geliştirilmiş kafe/restoran QR menü uygulaması. Varsayılan olarak yerleşik **mock veri** ile çalışır; MongoDB desteği kod içinde hazırdır ve `USE_MONGODB = false` ayarıyla kapalıdır.

**Canlı Demo (GitHub Pages):** https://hudayihancerli.github.io/qr-menu/

## Özellikler

- **Mobil Odaklı Bistro Arayüzü:** Masaüstü ve tablette `subgrid` hizalı 4:3 kartlar; mobilde yatay bistro kart düzeni ve `WebP` (`260w` / `500w` `srcset`) görseller
- **9 Dil Desteği (Türkçe Varsayılan):** Tasarımla uyumlu özel açılır dil menüsü üzerinden **Türkçe**, **English**, **Deutsch**, **Русский**, **فارسی (RTL)**, **中文**, **한국어**, **日本語** ve **Español**
- **Alerjen & Diyet Filtreleri:** Ürünlerde *Gluten*, *Süt*, *Yumurta*, *Kuruyemiş*, *Vejetaryen*, *Acı* rozetleri ve tek dokunuşla alerjensiz/vejetaryen filtreleme
- **Masa QR Kodu & Masa Rozeti:** Admin panelinde masa numarasına özel (`?masa=5`) indirilebilir **PNG / SVG** QR kodu üretici ve menüde masa rozeti
- **Gerçek Ziyaret & Paylaşım İstatistikleri:** Admin panelinde gerçek QR menü girişi ve ürün paylaşım sayıları
- **1.5 Saniye Basılı Tutarak Paylaşma:** Ürün kartına 1.5 saniye basılı tutunca açılan paylaşım penceresi üzerinden **Linki Kopyala** ve **WhatsApp'ta Paylaş** (doğrudan ürüne kaydıran `#prod-...` bağlantısı ile)
- **GEO & SEO Uyumlu:** `Restaurant` / `Menu` / `MenuItem` / `BreadcrumbList` JSON-LD yapısal verileri, Open Graph etiketleri, `sitemap.xml`, `robots.txt` ve `llms.txt`
- **Çift Veri Modu:** `USE_MONGODB = false` ile kurulumsuz mock veri veya `USE_MONGODB = true` ile gerçek MongoDB

## Mobil Ekran Görüntüleri (iPhone 17)

| Menü, Masa & Alerjenler | 9 Dil Seçim Menüsü |
| :---: | :---: |
| ![Mobil Menü](docs/screenshots/mobile-menu.png) | ![Özel Dil Menüsü](docs/screenshots/mobile-lang.png) |

| Basılı Tut & Paylaş (1.5 sn) | Admin İstatistikler & Masa QR |
| :---: | :---: |
| ![Ürün Paylaşım Penceresi](docs/screenshots/mobile-share.png) | ![Admin İstatistikler ve Masa QR](docs/screenshots/mobile-admin.png) |

| Admin Girişi |
| :---: |
| ![Admin Girişi](docs/screenshots/mobile-login.png) |

## Admin Paneli

- Menü sayfasının en altındaki **Admin** bağlantısına tıklayarak (veya `/login` adresinden) giriş yapabilirsiniz.
- **Varsayılan Demo Giriş Bilgileri:** `admin` / `admin123`
- **Canlı İstatistikler & Masa QR:** Gerçek ziyaret/paylaşım sayacı ve masa QR kodu üretici (PNG / SVG) hem canlı demoda hem yerelde aktiftir.
- **Canlı Demo (GitHub Pages):** Başkalarının menüyü değiştirmemesi için ekleme, düzenleme ve silme butonları kilitlidir (`disabled`).
- **Yerel Sunucu (`npm start`):** Kategori ve ürün ekleme, düzenleme ve silme işlemlerinin tamamı aktiftir.

## Gereksinimler

- **Node.js 20+** (GitHub Actions'ta **Node.js 24**) ve **npm**

## Kurulum ve Kullanım (Varsayılan Mock Veri Modu)

Veritabanı kurulumuna gerek kalmadan projeyi klonlayıp doğrudan çalıştırabilirsiniz:

```bash
git clone https://github.com/hudayihancerli/qr-menu.git
cd qr-menu
npm install
npm start
```

Geliştirme sırasında otomatik yeniden başlatma için `npm run dev` kullanabilirsiniz. Uygulama varsayılan olarak `http://localhost:5000` adresinde açılır (`PORT` ve `SESSION_SECRET` isteğe bağlı olarak `.env` ile değiştirilebilir).

## Statik Site Üretimi (GitHub Pages)

GitHub Pages sürümü `data/mockStore.js` içindeki mock verilerden otomatik üretilir:

```bash
npm run build
```

## MongoDB Modunu Açma

MongoDB desteği (`mongoose` ve `connect-mongo`) projede korunmuştur. Gerçek MongoDB kullanmak için:

1. `app.js` içindeki `USE_MONGODB` değerini `true` yapın (veya `.env` dosyasına `USE_MONGODB=true` ekleyin).
2. Proje kök dizininde `.env` dosyası oluşturup MongoDB bağlantı adresinizi tanımlayın:

```env
USE_MONGODB=true
MONGO_URL=mongodb+srv://<kullanici>:<sifre>@<cluster>/<veritabani>
```

3. `users` koleksiyonuna `userName` ve `userPass` alanlarıyla bir yönetici kaydı ekleyip `npm start` ile başlatın.
