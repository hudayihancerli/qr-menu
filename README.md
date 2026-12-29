# QR Menu

Node.js, Express ve EJS ile geliştirilmiş kafe/restoran QR menü uygulaması. Varsayılan olarak yerleşik **mock veri** ile çalışır; MongoDB desteği kod içinde hazırdır ve `USE_MONGODB = false` ayarıyla kapalıdır.

**Canlı Demo (GitHub Pages):** https://hudayihancerli.github.io/qr-menu/

## Kullanım (Varsayılan Mock Veri Modu)

Veritabanı kurulumuna gerek kalmadan doğrudan çalıştırabilirsiniz:

```bash
npm install
npm start
```

Uygulama `http://localhost:5000` adresinde açılır.

- **Yönetim paneli girişi:** `http://localhost:5000/login`
- **Varsayılan mock yönetici:** `admin` / `admin123`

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
