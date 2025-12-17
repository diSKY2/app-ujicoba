# CHANGELOG

## v1.0.0 - 28 November 2024

### ✨ Fitur Baru

#### Frontend (UI/UX)
- ✅ Login page dengan desain modern & gradient
- ✅ Dashboard responsif dengan kartu (cards) yang elegan
- ✅ Status badges untuk visualisasi status absensi
- ✅ Search/Filter table untuk laporan absensi
- ✅ Form validation client-side
- ✅ Icon dan emoji untuk better UX
- ✅ Animasi smooth untuk transisi
- ✅ Dropdown untuk pemilihan role

#### Fitur Pegawai
- ✅ Absensi Masuk dengan GPS dan Selfie
- ✅ Absensi Pulang otomatis hitung durasi kerja
- ✅ Deteksi lokasi real-time
- ✅ Validasi jarak (max 300m dari kantor)
- ✅ Pengajuan Izin dengan bukti dokumen
- ✅ Lapor Kendala kepada supervisor
- ✅ Status absensi hari ini di dashboard

#### Fitur Supervisor
- ✅ Dashboard persetujuan izin
- ✅ Terima/Tolak izin dari pegawai
- ✅ Penyelesaian kendala dengan bukti
- ✅ Absensi manual pegawai (jaga-jaga)
- ✅ List notifikasi izin & kendala pending

#### Fitur Admin
- ✅ Registrasi user baru (Pegawai/Supervisor/Admin)
- ✅ Laporan absensi lengkap dengan print ready
- ✅ Pencarian pegawai di laporan
- ✅ Tampilan semua absensi dengan tanggal format lokal

#### Backend (Security & Performance)
- ✅ Input validation di server-side
- ✅ Middleware authentifikasi
- ✅ Error handling komprehensif
- ✅ Session management dengan timeout 24 jam
- ✅ SQL injection prevention (prepared statements)
- ✅ File upload size limit (5MB)
- ✅ Password validation (min 6 karakter)
- ✅ Username unique constraint
- ✅ Timestamp otomatis untuk setiap record
- ✅ 404 & Error page handling

### 🐛 Bug Fixes
- Fixed GPS detection tidak berjalan
- Fixed form submission redirect issue
- Fixed database callbacks error handling

### 📚 Documentation
- ✅ README.md - Panduan lengkap
- ✅ CONFIG.md - Konfigurasi & troubleshooting
- ✅ CHANGELOG.md - Riwayat perubahan

### 📁 Project Structure
```
DIGITAL ABSEN by Aldi/
├── server.js          (Backend utama)
├── package.json       (Dependencies)
├── database.db        (SQLite Database)
├── .gitignore         (Git configuration)
├── README.md          (Dokumentasi)
├── CONFIG.md          (Panduan konfigurasi)
├── CHANGELOG.md       (File ini)
├── public/
│   └── uploads/       (Folder upload foto & dokumen)
└── views/
    ├── login.ejs      (Halaman login)
    └── dashboard.ejs  (Halaman dashboard)
```

### 🔧 Technical Stack
- **Backend:** Node.js + Express.js
- **Frontend:** HTML + CSS + JavaScript (Vanilla)
- **Database:** SQLite3
- **Template Engine:** EJS
- **File Upload:** Multer
- **Session Management:** express-session
- **Body Parser:** body-parser

### 📊 Database Schema
- **users** - Data pengguna dengan role & timestamp
- **absensi** - Rekam masuk-pulang dengan foto & durasi
- **izin** - Pengajuan izin dengan bukti & status
- **kendala** - Laporan kendala dengan status tracking

### 🚀 Performance Optimizations
- Lazy loading untuk image
- Efficient database queries
- Minimal CSS inline (embedded)
- Client-side form validation
- Database indexing ready

### 🔐 Security Features
- Session cookie dengan httpOnly flag
- Input validation & sanitization
- Unique username constraint
- Prepared statements untuk prevent SQL injection
- File type & size validation
- CSRF protection ready (session-based)

### 📱 Responsive Design
- Mobile-first approach
- Touch-friendly buttons & inputs
- Responsive table untuk laporan
- Auto-adjust untuk berbagai ukuran layar
- PWA ready structure

### 🎯 UX Improvements
- Clear call-to-action buttons
- Inline help text untuk form fields
- Success/Error notifications
- Loading states
- Breadcrumb-like navigation
- Color-coded status indicators

---

## Rencana Versi Mendatang

### v1.1.0 (Planning)
- [ ] Notifikasi email untuk izin approved/rejected
- [ ] Export laporan ke Excel/PDF
- [ ] Dark mode untuk dashboard
- [ ] Real-time notification bell
- [ ] Backup database otomatis
- [ ] Analytics dashboard
- [ ] Multi-language support (EN/ID)
- [ ] 2FA (Two-Factor Authentication)
- [ ] API REST untuk mobile app
- [ ] Progressive Web App (PWA) features

### v2.0.0 (Roadmap)
- [ ] React/Vue frontend rebuild
- [ ] Mobile app (Flutter/React Native)
- [ ] WebSocket real-time updates
- [ ] Redis caching
- [ ] PostgreSQL database option
- [ ] Microservices architecture
- [ ] Docker containerization
- [ ] CI/CD pipeline
- [ ] Advanced reporting & analytics
- [ ] Integration dengan system HR

---

## Known Limitations

1. **GPS Accuracy**
   - Akurasi tergantung pada GPS device
   - Indoor GPS accuracy terbatas

2. **File Storage**
   - File disimpan di local server
   - Tidak ada cloud sync

3. **Concurrent Users**
   - Database SQLite cocok untuk <100 concurrent users
   - Untuk scaling lebih besar, gunakan PostgreSQL

4. **Session**
   - Session disimpan di memory
   - Tidak persist setelah server restart
   - Gunakan store external untuk production

5. **Timezone**
   - Menggunakan timezone server
   - Tidak ada timezone selector

---

## Contributors

- **Aldi** - Creator & Maintainer

---

**Last Updated:** 28 November 2024
