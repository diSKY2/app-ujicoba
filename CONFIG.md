# DIGITAL ABSEN by Aldi - Configuration Guide

## 📍 Konfigurasi Lokasi Kantor

Edit file `server.js` pada baris 27-29:

```javascript
// --- KOORDINAT KANTOR ---
const KANTOR_LAT = -6.175392;   // Latitude
const KANTOR_LONG = 106.827153; // Longitude
const JARAK_MAX_METER = 300;    // Radius maksimal (meter)
```

### Cara Mendapatkan Koordinat:

1. Buka Google Maps: https://maps.google.com
2. Cari lokasi kantor Anda
3. Klik kanan pada lokasi
4. Klik koordinat di atas (format: latitude, longitude)
5. Copy koordinat tersebut ke variabel di atas

**Contoh Koordinat Terkenal:**
- Monas Jakarta: -6.175392, 106.827153
- Kota Tua Jakarta: -6.135411, 106.810676
- Senayan Jakarta: -6.224620, 106.804889

## 🔒 Keamanan

### Ubah Secret Session
Ubah `server.js` baris 20:
```javascript
secret: 'ubah-dengan-kunci-rahasia-yang-sulit-ditebak'
```

### Ubah Password Admin Default
1. Login sebagai admin
2. Buka dashboard
3. Buat user baru dengan role admin
4. Delete akun admin default

### HTTPS Setup (Opsional)
Untuk production, gunakan HTTPS:
```javascript
const https = require('https');
const fs = require('fs');

const options = {
    key: fs.readFileSync('path/to/private-key.pem'),
    cert: fs.readFileSync('path/to/certificate.pem')
};

https.createServer(options, app).listen(3000, () => {
    console.log('HTTPS Server running');
});
```

## 📊 Database Management

### Backup Database
```bash
# Windows PowerShell
Copy-Item database.db database.backup.db

# Linux/Mac
cp database.db database.backup.db
```

### Reset Database
```bash
# Hapus file database.db
# Server otomatis akan membuat database baru saat startup
```

### Struktur Tabel

**users**
```sql
- id: PRIMARY KEY
- username: UNIQUE TEXT
- password: TEXT
- role: TEXT (pegawai/supervisor/admin)
- nama: TEXT
- createdAt: DATETIME
```

**absensi**
```sql
- id: PRIMARY KEY
- userId: FOREIGN KEY
- tanggal: TEXT (YYYY-MM-DD)
- jamMasuk: TEXT (HH:MM:SS)
- jamPulang: TEXT (HH:MM:SS)
- fotoMasuk: TEXT (filename)
- fotoPulang: TEXT (filename)
- durasiMenit: INTEGER
- lokasi: TEXT (latitude,longitude)
- status: TEXT (hadir/izin/sakit)
- isManual: INTEGER (0/1)
```

**izin**
```sql
- id: PRIMARY KEY
- userId: FOREIGN KEY
- alasan: TEXT
- bukti: TEXT (filename)
- status: TEXT (pending/disetujui/ditolak)
- createdAt: DATETIME
```

**kendala**
```sql
- id: PRIMARY KEY
- userId: FOREIGN KEY
- deskripsi: TEXT
- status: TEXT (pending/selesai)
- penyelesai: TEXT (nama yang selesaikan)
- buktiSelesai: TEXT (filename)
- createdAt: DATETIME
```

## 🖼️ File Upload

### Folder Uploads
```
public/uploads/
├── [foto-absensi-masuk].jpg
├── [foto-absensi-pulang].jpg
├── [bukti-izin].pdf
└── [bukti-kendala-selesai].jpg
```

### Batasan File
- Max Size: 5MB
- Format Photo: JPG, PNG, GIF
- Format Dokumen: PDF, JPG, PNG

## 🌐 Port & Network

### Default Port
```javascript
app.listen(3000, ...)
```

### Akses dari Device Lain
1. Jalankan: `ipconfig` (Windows) atau `ifconfig` (Linux/Mac)
2. Cari IP Address lokal (format: 192.168.x.x)
3. Akses dari device lain: `http://[IP-ADDRESS]:3000`

### Gunakan IP Address Statis
Update `server.js`:
```javascript
const os = require('os');
const hostname = os.hostname();
app.listen(3000, hostname, () => {
    console.log(`Server running at http://${hostname}:3000`);
});
```

## 📱 Mobile Setup

### Akses dari HP/Tablet
1. Pastikan HP & Laptop dalam jaringan yang sama
2. Cari IP Address laptop: `ipconfig`
3. Di HP, buka browser
4. Akses: `http://[IP-LAPTOP]:3000`

### Tips GPS di Mobile
- Aktifkan Location Services
- Izinkan akses location ke browser
- Untuk testing, pakai location simulator di DevTools
- Jangan lupa `navigator.geolocation` hanya bekerja di localhost/HTTPS

## 🚀 Production Deployment

### Rekomendasi Tools
- **PM2** - Process Manager
  ```bash
  npm install -g pm2
  pm2 start server.js --name "digital-absen"
  pm2 save
  pm2 startup
  ```

- **Nginx** - Reverse Proxy
- **Let's Encrypt** - Free HTTPS Certificate
- **Cloud Hosting** - AWS, Azure, DigitalOcean, etc

### Environment Variables
Buat `.env` file:
```
PORT=3000
DATABASE_PATH=./database.db
SESSION_SECRET=your-secret-key
KANTOR_LAT=-6.175392
KANTOR_LONG=106.827153
JARAK_MAX_METER=300
NODE_ENV=production
```

Install dotenv:
```bash
npm install dotenv
```

Update `server.js`:
```javascript
require('dotenv').config();

const PORT = process.env.PORT || 3000;
const KANTOR_LAT = parseFloat(process.env.KANTOR_LAT);
```

## 🆘 Common Issues

### Issue: "Cannot find module 'express'"
**Solusi:** `npm install`

### Issue: "database.db is locked"
**Solusi:** Restart server atau check process yang pakai database

### Issue: "GPS tidak bekerja"
**Solusi:** 
- Gunakan HTTPS (GPS hanya bekerja di localhost/HTTPS di production)
- Aktifkan location permission di browser
- Reload halaman

### Issue: "Foto tidak terupload"
**Solusi:**
- Periksa permission folder `public/uploads/`
- Pastikan ukuran file < 5MB
- Check storage space tersisa

---

**Last Updated:** November 2024
