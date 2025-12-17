# 📋 Pre-Launch Checklist

## 🔒 Keamanan

- [ ] Ubah password admin default
  ```
  User: admin
  Password: [UBAH KE PASSWORD KUAT 8+ KARAKTER]
  ```

- [ ] Ubah session secret di `server.js` (baris 20)
  ```javascript
  secret: 'UBAH-INI-DENGAN-KUNCI-PANJANG-DAN-RANDOM'
  ```

- [ ] Set permission folder `public/uploads/` ke 755
  ```bash
  chmod 755 public/uploads/
  ```

- [ ] Enable HTTPS untuk production (jika needed)
  ```
  - Dapatkan SSL certificate dari Let's Encrypt
  - Configure Nginx/Apache sebagai reverse proxy
  ```

## 📍 Konfigurasi

- [ ] Update koordinat kantor di `server.js`
  ```javascript
  const KANTOR_LAT = -6.175392;      // Ganti dengan latitude kantor
  const KANTOR_LONG = 106.827153;    // Ganti dengan longitude kantor
  const JARAK_MAX_METER = 300;       // Sesuaikan radius jika perlu
  ```

- [ ] Test GPS dari office location
  ```
  - Buka http://localhost:3000
  - Absen masuk dari office
  - Pastikan jarak terdeteksi < JARAK_MAX_METER
  ```

## 🗄️ Database

- [ ] Verifikasi database.db terbuat
  ```bash
  ls -la database.db
  ```

- [ ] Backup database sebelum production
  ```bash
  cp database.db database.backup.$(date +%Y%m%d).db
  ```

- [ ] Test user creation (register user baru)
  - Login sebagai admin
  - Create test user dengan role pegawai
  - Test login dengan test user tersebut

## 📁 File Structure

- [ ] Folder `public/uploads/` exists dan writable
- [ ] File `views/login.ejs` ada
- [ ] File `views/dashboard.ejs` ada
- [ ] File `.gitignore` sudah dikonfigurasi
- [ ] File `package.json` valid JSON

## 🧪 Testing

- [ ] **Login Test**
  - [ ] Login dengan admin/admin berhasil
  - [ ] Login dengan wrong credentials gagal
  - [ ] Redirect ke dashboard setelah login
  - [ ] Redirect ke login saat logout

- [ ] **Admin Features**
  - [ ] Registrasi user baru berhasil
  - [ ] Lihat laporan absensi lengkap
  - [ ] Search pegawai di laporan work
  - [ ] Print laporan berhasil

- [ ] **Supervisor Features**
  - [ ] Login sebagai supervisor
  - [ ] Lihat list izin pending
  - [ ] Approve/Reject izin berhasil
  - [ ] Lihat list kendala pending
  - [ ] Tandai kendala selesai berhasil
  - [ ] Absen manual pegawai berhasil

- [ ] **Pegawai Features**
  - [ ] Login sebagai pegawai
  - [ ] Absen masuk berhasil
  - [ ] Validasi GPS distance work
  - [ ] Absen pulang berhasil
  - [ ] Durasi kerja tercalculate dengan benar
  - [ ] Ajukan izin dengan bukti work
  - [ ] Lapor kendala work

- [ ] **GPS Features**
  - [ ] GPS terdeteksi saat di kantor
  - [ ] GPS terdeteksi dengan akurat
  - [ ] Validasi jarak berfungsi
  - [ ] Error handling jika GPS off

- [ ] **Photo Upload**
  - [ ] Foto masuk terupload
  - [ ] Foto pulang terupload
  - [ ] Ukuran file max 5MB enforce

## 🌐 Network

- [ ] Test akses dari localhost:3000
  ```
  http://localhost:3000
  ```

- [ ] Test akses dari IP address lokal
  ```
  ipconfig (Windows) atau ifconfig (Linux/Mac)
  http://[IP-ADDRESS]:3000
  ```

- [ ] Firewall rule untuk port 3000 (jika needed)

## 📊 Performance

- [ ] Check response time < 1 detik
- [ ] Check database queries efficient
- [ ] Check upload speed reasonable
- [ ] Check no memory leak (monitor penggunaan RAM)

## 📱 Mobile Testing

- [ ] Test dari smartphone
- [ ] Test dari tablet
- [ ] Test GPS di mobile device
- [ ] Test foto capture dari mobile
- [ ] Test responsive design di berbagai screen size

## 🚀 Deployment

- [ ] Choose hosting/server
  - [ ] Localhost/LAN untuk testing
  - [ ] VPS untuk small business
  - [ ] Cloud (AWS/Azure/GCP) untuk scalability

- [ ] Install Node.js di server
  ```bash
  node --version  # Check minimal v14
  npm --version   # Check minimal v6
  ```

- [ ] Upload project ke server
  ```bash
  scp -r "DIGITAL ABSEN by Aldi" user@server:/path/
  ```

- [ ] Install dependencies
  ```bash
  cd "DIGITAL ABSEN by Aldi"
  npm install
  ```

- [ ] Start server dengan PM2
  ```bash
  npm install -g pm2
  pm2 start server.js --name "digital-absen"
  pm2 save
  pm2 startup
  ```

- [ ] Configure reverse proxy (Nginx)
  ```nginx
  server {
    listen 80;
    server_name your-domain.com;
    
    location / {
      proxy_pass http://localhost:3000;
      proxy_http_version 1.1;
      proxy_set_header Upgrade $http_upgrade;
      proxy_set_header Connection 'upgrade';
      proxy_set_header Host $host;
      proxy_cache_bypass $http_upgrade;
    }
  }
  ```

- [ ] Setup SSL Certificate (Let's Encrypt)
  ```bash
  sudo certbot certonly --standalone -d your-domain.com
  ```

- [ ] Monitor server logs
  ```bash
  pm2 logs digital-absen
  ```

## ✅ Pre-Launch Verification

- [ ] Semua checklist di atas COMPLETED
- [ ] Database backup sudah dibuat
- [ ] Admin password sudah diubah
- [ ] Session secret sudah diubah
- [ ] Koordinat kantor sudah update
- [ ] Semua fitur sudah di-test
- [ ] Server running tanpa error
- [ ] Accessible dari network lokal

## 📞 Support Contacts

Jika ada issue, dokumentasi ada di:
- **README.md** - Panduan umum
- **CONFIG.md** - Konfigurasi detail
- **CHANGELOG.md** - Riwayat versi

---

## Sign-Off

- [ ] QA/Tester: _________________ Date: _______
- [ ] Admin: _________________ Date: _______
- [ ] Supervisor: _________________ Date: _______

---

**Status:** ⬜ Ready / 🔴 Not Ready / 🟢 Deployed

**Notes:**
```
[Tulis catatan/observations di sini]
```

---

**Created:** 28 November 2024
**Last Updated:** [Sesuaikan tanggal saat di-review]
