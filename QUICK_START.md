# 🚀 QUICK START GUIDE

## 🎯 Daftar File Penting

```
DIGITAL ABSEN by Aldi/
├── 📄 server.js              ← Backend utama (CORE)
├── 📄 package.json           ← Dependencies & scripts
├── 📄 database.db            ← SQLite database (auto-created)
├── 📄 .gitignore             ← Git configuration
├── 📖 README.md              ← Dokumentasi lengkap
├── ⚙️ CONFIG.md              ← Panduan konfigurasi
├── 📋 CHANGELOG.md           ← Riwayat versi
├── ✅ DEPLOYMENT_CHECKLIST.md ← Pre-launch checklist
├── 📁 views/
│   ├── login.ejs             ← Halaman login
│   └── dashboard.ejs         ← Halaman dashboard
├── 📁 public/
│   └── uploads/              ← Foto & dokumen upload
└── 📁 node_modules/          ← Dependencies (auto-installed)
```

## ⚡ Quick Commands

```bash
# Install dependencies (first time only)
npm install

# Run server
npm start
# atau
node server.js

# Access
http://localhost:3000

# Login
Username: admin
Password: admin
```

## 🔧 Konfigurasi Wajib

Edit `server.js` baris 27-29:

```javascript
const KANTOR_LAT = -6.175392;      // Ganti dengan latitude kantor
const KANTOR_LONG = 106.827153;    // Ganti dengan longitude kantor
const JARAK_MAX_METER = 300;       // Radius maksimal (meter)
```

Cari koordinat: https://maps.google.com → Klik lokasi → Copy koordinat

## 👥 Tiga Role

| Role | Dashboard | Fitur Utama |
|------|-----------|------------|
| 👤 **Pegawai** | Absensi | Masuk/Pulang, Izin, Lapor Kendala |
| 👨‍💼 **Supervisor** | Manajemen | Approve Izin, Selesaikan Kendala |
| 👨‍💻 **Admin** | Laporan | Daftar User, Lihat Semua Absensi |

## 📱 Testing dari Mobile

1. Jalankan server: `npm start`
2. Cari IP Address: `ipconfig` (Windows)
3. Di HP, buka: `http://[IP-LAPTOP]:3000`
4. Pastikan jaringan yang sama

## 🔐 Security Checklist

- [ ] Ubah admin password (admin / admin)
- [ ] Update session secret di server.js
- [ ] Configure koordinat kantor yang benar
- [ ] Backup database.db
- [ ] Set permission folder uploads/

## ✨ Key Features

✅ GPS Validation (max 300m dari kantor)  
✅ Selfie + Foto untuk absensi  
✅ Auto Durasi Kerja (jam masuk ke pulang)  
✅ Management Izin & Kendala  
✅ Laporan Absensi + Print Ready  
✅ Role-based Access Control  
✅ Input Validation & Error Handling  

## 🐛 Troubleshooting

| Error | Solusi |
|-------|--------|
| Port 3000 already in use | Ubah port di server.js atau kill process |
| Cannot find module | Jalankan `npm install` |
| GPS tidak deteksi | Aktifkan location permission di browser |
| Database locked | Restart server |

## 📚 Dokumentasi Lengkap

- **README.md** - Penjelasan lengkap sistem
- **CONFIG.md** - Setting production & advanced config
- **CHANGELOG.md** - Riwayat update & features
- **DEPLOYMENT_CHECKLIST.md** - Persiapan launch

## 🆘 Need Help?

Baca bagian **Troubleshooting** di **CONFIG.md**

---

**Status:** ✅ Ready to use  
**Version:** 1.0.0  
**Created:** 28 November 2024
