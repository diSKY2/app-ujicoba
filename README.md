# 🎯 DIGITAL ABSEN by Aldi

Sistem Absensi Karyawan Terintegrasi dengan GPS, Selfie, dan Management Izin/Kendala

## 🚀 Fitur Utama

### 👤 Pegawai
- ✅ **Absensi Masuk/Pulang** dengan GPS dan Selfie
- 📍 **Validasi Lokasi** - Hanya bisa absen dalam radius 300m dari kantor
- 📄 **Pengajuan Izin** dengan bukti dokumen
- 🚨 **Lapor Kendala** kepada supervisor
- ⏱️ **Otomatis Hitung Durasi** waktu kerja

### 👨‍💼 Supervisor
- ✅ **Persetujuan Izin** (Accept/Reject) dari pegawai
- 🔧 **Penyelesaian Kendala** dengan bukti penyelesaian
- ⏱️ **Absensi Manual** untuk pegawai (jaga-jaga)
- 📊 **Melihat Laporan** izin dan kendala

### 👨‍💻 Admin
- 📝 **Registrasi User Baru** (Pegawai/Supervisor/Admin)
- 📊 **Laporan Absensi** lengkap dengan print ready
- 🔍 **Pencarian** data absensi pegawai
- 👥 **Manajemen User**

## 📋 Persyaratan

- Node.js v14+ 
- npm v6+
- Browser modern dengan dukungan GPS

## 🔧 Instalasi

```bash
# Clone atau extract project
cd "DIGITAL ABSEN by Aldi"

# Install dependencies
npm install

# Jalankan server
npm start
# atau
node server.js
```

Server akan berjalan di: **http://localhost:3000**

## 🔐 Login Default

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin |

## 📂 Struktur Folder

```
project/
├── server.js              # Backend utama
├── package.json           # Dependencies
├── database.db            # Database (otomatis dibuat)
├── public/
│   └── uploads/          # Folder untuk foto absensi & dokumen
└── views/
    ├── login.ejs         # Halaman login
    └── dashboard.ejs     # Halaman dashboard
```

## ⚙️ Konfigurasi

Ubah lokasi kantor di `server.js` (baris 27-28):

```javascript
const KANTOR_LAT = -6.175392;   // Ganti dengan latitude kantor
const KANTOR_LONG = 106.827153; // Ganti dengan longitude kantor
const JARAK_MAX_METER = 300;    // Radius maksimal absensi (meter)
```

Cari koordinat kantor Anda di [Google Maps](https://maps.google.com)

## 📱 Cara Pakai

### Pegawai
1. Login dengan akun Anda
2. Halaman Dashboard: klik "**ABSEN MASUK**"
   - Pastikan GPS aktif
   - Ambil selfie
   - Sistem otomatis hitung jarak
3. Saat pulang: klik "**ABSEN PULANG**"
4. Bisa ajukan izin atau lapor kendala

### Supervisor
1. Login dengan akun supervisor
2. **Persetujuan Izin** - Terima atau tolak permintaan izin
3. **Laporan Kendala** - Lihat dan tandai kendala selesai
4. **Absensi Manual** - Rekam absensi pegawai jika perlu

### Admin
1. Login dengan akun admin
2. **Registrasi User** - Buat akun pegawai/supervisor baru
3. **Laporan Absensi** - Lihat semua absensi, cari, dan print

## 🔒 Keamanan

- Password minimal 6 karakter
- Username unique (tidak bisa duplikat)
- Session dengan timeout 24 jam
- Input validation di client & server
- File upload dengan size limit (5MB)

## 💾 Database

Database SQLite otomatis dibuat dengan tabel:
- **users** - Data pengguna
- **absensi** - Rekam absensi
- **izin** - Pengajuan izin
- **kendala** - Laporan kendala

## 🐛 Troubleshooting

### Error: "npm: The term 'npm' is not recognized"
→ Install Node.js dari https://nodejs.org/

### Error: "Port 3000 sudah digunakan"
→ Ubah port di `server.js` baris terakhir atau tutup aplikasi lain

### GPS tidak terdeteksi
→ Aktifkan location permission di browser
→ Gunakan HTTPS (GPS hanya bekerja di localhost/HTTPS)

### Foto tidak terupload
→ Periksa folder `public/uploads/` punya permission write
→ Ukuran file maksimal 5MB

## 📝 Catatan

- Database otomatis dibuat saat first run
- Admin default: `admin / admin` (SEGERA UBAH PASSWORD!)
- Semua tanggal otomatis menggunakan timezone server
- Durasi kerja dihitung dari jam masuk ke jam pulang

## 📞 Support

Jika ada pertanyaan atau masalah, silakan modifikasi file sesuai kebutuhan.

---

**Dibuat dengan ❤️ by Aldi**
