const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const multer = require('multer');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const app = express();
const db = new sqlite3.Database('./database.db');
const PORT = 3000;
const SALT_ROUNDS = 10;

// --- CONFIG ---
const TARGET_HARI_KERJA = 20; 
const TARGET_MENIT_KERJA = 9400; 

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        if (!fs.existsSync('public/uploads')) fs.mkdirSync('public/uploads', { recursive: true });
        cb(null, 'public/uploads/')
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + ext)
    }
});
const upload = multer({ storage: storage });

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
app.use(session({ secret: 'rahasia-super-aldi-platinum-final-v3', resave: false, saveUninitialized: true }));

// --- DB INIT ---
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT, password TEXT, role TEXT, nama TEXT, nip TEXT, regu TEXT, lokasiId INTEGER, lokasiIds TEXT)`);
    db.run(`CREATE TABLE IF NOT EXISTS lokasi_kerja (id INTEGER PRIMARY KEY AUTOINCREMENT, nama_lokasi TEXT, latitude REAL, longitude REAL, batas_jarak INTEGER)`);
    db.run(`CREATE TABLE IF NOT EXISTS jadwal_kerja (id INTEGER PRIMARY KEY AUTOINCREMENT, lokasiId INTEGER, regu TEXT, tanggal TEXT, jamMasuk TEXT, jamPulang TEXT)`);
    db.run(`CREATE TABLE IF NOT EXISTS absensi (id INTEGER PRIMARY KEY AUTOINCREMENT, userId INTEGER, tanggal TEXT, jamMasuk TEXT, jamPulang TEXT, lemburMasuk TEXT, lemburPulang TEXT, fotoMasuk TEXT, fotoPulang TEXT, durasiMenit INTEGER, lokasi TEXT, status TEXT, isManual INTEGER, terlambatMenit INTEGER, lokasiAbsenId INTEGER, alasan_penolakan TEXT)`);
    db.run(`CREATE TABLE IF NOT EXISTS izin (id INTEGER PRIMARY KEY AUTOINCREMENT, userId INTEGER, alasan TEXT, bukti TEXT, status TEXT, tanggalAjuan TEXT)`);
    db.run(`CREATE TABLE IF NOT EXISTS kendala (id INTEGER PRIMARY KEY AUTOINCREMENT, userId INTEGER, deskripsi TEXT, status TEXT, penyelesai TEXT, buktiSelesai TEXT, tanggalLapor TEXT)`);
    db.get("SELECT * FROM users WHERE username='admin'", async (err, row) => {
        if (!row) {
            const hash = await bcrypt.hash('admin', SALT_ROUNDS);
            db.run("INSERT INTO users (username, password, role, nama, lokasiIds) VALUES (?, ?, 'admin', 'System Admin', '')", ['admin', hash]);
        }
    });
});

// --- TIMEZONE HELPER (CRITICAL FIX) ---
function getWIBDate() {
    // Memaksa waktu server menjadi WIB (Asia/Jakarta)
    const date = new Date();
    const wibString = date.toLocaleString("en-US", {timeZone: "Asia/Jakarta"});
    return new Date(wibString);
}

function getTodayStr() {
    const d = getWIBDate();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function getTimeStr() {
    const d = getWIBDate();
    return d.getHours().toString().padStart(2,'0') + ':' + d.getMinutes().toString().padStart(2,'0');
}

function timeToMinutes(t) { 
    if(!t) return 0; 
    const [h,m] = t.split(':').map(Number); 
    return h*60+m; 
}

function hitungJarak(lat1, lon1, lat2, lon2) {
    const R=6371e3; const q1=lat1*Math.PI/180; const q2=lat2*Math.PI/180; const d1=(lat2-lat1)*Math.PI/180; const d2=(lon2-lon1)*Math.PI/180;
    const a=Math.sin(d1/2)*Math.sin(d1/2)+Math.cos(q1)*Math.cos(q2)*Math.sin(d2/2)*Math.sin(d2/2); return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
}
function cekIrisan(u, s) { if(!u||!s) return false; return u.split(',').some(r=>s.split(',').includes(r)); }
function getTanggalCetak() { const d=getWIBDate(); const m=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agt","Sep","Okt","Nov","Des"]; return `${d.getDate()} ${m[d.getMonth()]} ${d.getFullYear()}`; }
function getNamaHari(d) { return ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'][d.getDay()]; }

// --- ROUTES ---
app.get('/', (req, res) => res.render('login'));
app.post('/login', (req, res) => {
    db.get("SELECT * FROM users WHERE username=?", [req.body.username], async (err, row) => {
        if(row && await bcrypt.compare(req.body.password, row.password)) { req.session.user = row; res.redirect('/dashboard'); }
        else res.send('<script>alert("Login Gagal");window.location="/";</script>');
    });
});
app.get('/logout', (req, res) => { req.session.destroy(); res.redirect('/'); });

// --- DASHBOARD ---
app.get('/dashboard', (req, res) => {
    if (!req.session.user) return res.redirect('/');
    
    db.get("SELECT * FROM users WHERE id=?", [req.session.user.id], (err, user) => {
        if(!user) return res.redirect('/logout');

        if (user.role === 'admin') {
             // (LOGIKA ADMIN SAMA SEPERTI SEBELUMNYA - DIPERSINGKAT)
             const m = getTodayStr().slice(0, 7);
             db.all("SELECT * FROM users ORDER BY role, nama", (e, u) => {
                db.all("SELECT * FROM lokasi_kerja", (e, l) => {
                    const uL = u.map(x => { const n = l.filter(k => (x.lokasiIds||'').split(',').includes(String(k.id))).map(k=>k.nama_lokasi).join(', '); return {...x, namaLokasi: n||'-'}; });
                    const pO = uL.filter(p => p.role === 'pegawai');
                    db.all(`SELECT absensi.*, u.nama, u.nip, u.regu, l.nama_lokasi FROM absensi JOIN users u ON absensi.userId=u.id LEFT JOIN lokasi_kerja l ON absensi.lokasiAbsenId=l.id ORDER BY tanggal DESC`, (e, a) => {
                        db.all(`SELECT u.nama, u.nip, u.regu, u.lokasiIds, COUNT(i.id) as totalAjuan, SUM(CASE WHEN i.status='disetujui' THEN 1 ELSE 0 END) as totalDisetujui FROM users u LEFT JOIN izin i ON u.id=i.userId AND i.tanggalAjuan LIKE ? WHERE u.role='pegawai' GROUP BY u.id`, [`${m}%`], (err, is) => {
                            res.render('dashboard', { user, allUsers: uL, pegawaiOnly: pO, lokasis: l, absensi: a, izinStats: is });
                        });
                    });
                });
             });
        } else if (user.role === 'supervisor') {
             // (LOGIKA SPV SAMA SEPERTI SEBELUMNYA - DIPERSINGKAT)
             const today = getTodayStr(); const bulan = req.query.bulan || today.slice(0, 7); const spvLocs = user.lokasiIds || "";
             db.all("SELECT * FROM lokasi_kerja", (e, allLocs) => {
                const lokasis = allLocs.filter(l => spvLocs.split(',').includes(String(l.id)));
                db.all("SELECT izin.*, users.nama, users.regu, users.lokasiIds FROM izin JOIN users ON izin.userId=users.id WHERE izin.status='pending'", (e, rI) => {
                    const lI = rI.filter(i => cekIrisan(i.lokasiIds, spvLocs));
                    db.all("SELECT kendala.*, users.nama, users.regu, users.lokasiIds FROM kendala JOIN users ON kendala.userId=users.id WHERE kendala.status='pending'", (e, rK) => {
                        const lK = rK.filter(k => cekIrisan(k.lokasiIds, spvLocs));
                        db.all(`SELECT jadwal_kerja.*, lokasi_kerja.nama_lokasi FROM jadwal_kerja JOIN lokasi_kerja ON jadwal_kerja.lokasiId=lokasi_kerja.id WHERE jadwal_kerja.tanggal LIKE ? ORDER BY jadwal_kerja.tanggal ASC`, [`${bulan}%`], (e, rJ) => {
                            const lJ = rJ.filter(j => spvLocs.split(',').includes(String(j.lokasiId)));
                            db.all(`SELECT izin.*, users.nama, users.regu, users.lokasiIds FROM izin JOIN users ON izin.userId=users.id WHERE izin.status!='pending' AND izin.tanggalAjuan LIKE ? ORDER BY tanggalAjuan DESC`, [`${bulan}%`], (e, rHI) => {
                                const hI = rHI.filter(i => cekIrisan(i.lokasiIds, spvLocs));
                                db.all(`SELECT kendala.*, users.nama, users.regu, users.lokasiIds FROM kendala JOIN users ON kendala.userId=users.id WHERE kendala.tanggalLapor LIKE ? ORDER BY tanggalLapor DESC`, [`${bulan}%`], (e, rHK) => {
                                    const hK = rHK.filter(k => cekIrisan(k.lokasiIds, spvLocs));
                                    db.all("SELECT * FROM users WHERE role='pegawai'", (e, aP) => {
                                        const pSpv = aP.filter(p => cekIrisan(p.lokasiIds, spvLocs));
                                        db.all("SELECT * FROM absensi WHERE tanggal = ?", [today], (e, aT) => {
                                            db.all("SELECT * FROM izin WHERE tanggalAjuan = ? AND status='disetujui'", [today], (e, iT) => {
                                                const mon = pSpv.map(p => {
                                                    const ab = aT.find(a => a.userId === p.id); const iz = iT.find(i => i.userId === p.id);
                                                    let st = 'BELUM'; if(iz) st='IZIN'; else if(ab){ if(ab.status=='ditolak') st='DITOLAK'; else if(ab.jamPulang) st='HADIR'; else st='MASUK'; }
                                                    return { pegawai: p, status: st, detail: ab };
                                                });
                                                res.render('dashboard', { user, listIzin: lI, listKendala: lK, lokasis, listJadwal: lJ, riwayatIzin: hI, riwayatKendala: hK, filterBulan: bulan, monitoringData: mon });
                                            });
                                        });
                                    });
                                });
                            });
                        });
                    });
                });
             });
        } else {
            // --- PEGAWAI (FIXED LOGIC) ---
            const now = getWIBDate();
            const today = getTodayStr();
            const currentMonth = today.slice(0, 7);
            const mSekarang = (now.getHours() * 60) + now.getMinutes();
            
            let myLocIds = (user.lokasiIds || '').split(',').map(id => id.trim()).filter(id => id !== '');
            if(myLocIds.length === 0) return res.send("Akun tanpa lokasi.");
            const ph = myLocIds.map(()=>'?').join(',');

            db.all(`SELECT * FROM lokasi_kerja WHERE id IN (${ph})`, myLocIds, (err, myLokasis) => {
                const namaLokasiStr = myLokasis.map(l => l.nama_lokasi).join(' / ');
                db.get(`SELECT * FROM jadwal_kerja WHERE lokasiId IN (${ph}) AND regu=? AND tanggal=?`, [...myLocIds, user.regu, today], (err, jadwalHariIni) => {
                    
                    // STATUS WAKTU DEFAULT
                    let statusWaktu = 'bebas'; 
                    let pesanWaktu = '';

                    if(jadwalHariIni) {
                        const mMasuk = timeToMinutes(jadwalHariIni.jamMasuk);
                        // Hitung selisih
                        let diffMasuk = mSekarang - mMasuk;
                        if (diffMasuk < -720) diffMasuk += 1440; 
                        
                        // Jika belum 30 menit sebelum masuk
                        if (diffMasuk < -30) {
                            statusWaktu = 'terlalu_cepat_masuk';
                            let mBuka = mMasuk - 30; if(mBuka < 0) mBuka += 1440;
                            const hB = Math.floor(mBuka/60).toString().padStart(2,'0');
                            const mB = String(mBuka%60).padStart(2,'0');
                            pesanWaktu = `Absen dibuka pukul ${hB}:${mB}`;
                        } else {
                            statusWaktu = 'bisa_masuk';
                        }
                    } else {
                        statusWaktu = 'libur';
                    }

                    db.get("SELECT * FROM izin WHERE userId=? AND tanggalAjuan=? AND status='disetujui'", [user.id, today], (err, izinHariIni) => {
                        db.get("SELECT * FROM absensi WHERE userId=? AND tanggal=?", [user.id, today], (err, absenHariIni) => {
                            
                            let absenDataFinal = absenHariIni;
                            
                            // RE-ABSEN JIKA DITOLAK
                            if(absenHariIni && absenHariIni.status === 'ditolak') {
                                absenDataFinal = null; 
                                // Jika jadwal valid, kembalikan ke bisa_masuk
                                if(statusWaktu !== 'libur' && statusWaktu !== 'terlalu_cepat_masuk') statusWaktu = 'bisa_masuk';
                            } 
                            // SUDAH MASUK, BELUM PULANG
                            else if(absenDataFinal && !absenDataFinal.jamPulang) {
                                const mPulang = timeToMinutes(jadwalHariIni.jamPulang);
                                const mMasuk = timeToMinutes(jadwalHariIni.jamMasuk);
                                
                                // Logic Pulang
                                let bisaPulang = false;
                                if (mPulang > mMasuk) { // Shift Normal
                                    if (mSekarang >= mPulang) bisaPulang = true;
                                } else { // Lintas Hari
                                    // Hari ini belum bisa pulang (pulang besok)
                                    bisaPulang = false; 
                                }

                                if (bisaPulang) {
                                    statusWaktu = 'bisa_pulang';
                                } else {
                                    statusWaktu = 'belum_waktunya_pulang';
                                    pesanWaktu = `Tunggu jam pulang: ${jadwalHariIni.jamPulang}`;
                                }
                            } 
                            // SUDAH SELESAI
                            else if (absenDataFinal && absenDataFinal.jamPulang) {
                                statusWaktu = 'selesai';
                            }

                            // CEK SHIFT MALAM KEMARIN (PRIORITAS TERTINGGI)
                            if (!absenDataFinal) {
                                const y = new Date(getWIBDate()); y.setDate(y.getDate()-1);
                                const tglY = y.toISOString().slice(0,10);
                                db.get("SELECT * FROM absensi WHERE userId=? AND tanggal=? AND jamPulang IS NULL AND status != 'ditolak'", [user.id, tglY], (err, absenKemarin) => {
                                    if(absenKemarin) {
                                        // Ambil jadwal kemarin
                                        db.get("SELECT * FROM jadwal_kerja WHERE lokasiId=? AND regu=? AND tanggal=?", [absenKemarin.lokasiAbsenId, user.regu, tglY], (err, jadKmrn) => {
                                            if(jadKmrn) {
                                                const mPlg = timeToMinutes(jadKmrn.jamPulang);
                                                // Jika sekarang sudah lewat jam pulang kemarin
                                                if(mSekarang >= mPlg) {
                                                    statusWaktu = 'bisa_pulang';
                                                } else {
                                                    statusWaktu = 'belum_waktunya_pulang';
                                                    pesanWaktu = `Shift kemarin. Pulang jam ${jadKmrn.jamPulang}`;
                                                }
                                            } else {
                                                statusWaktu = 'bisa_pulang'; // Jadwal hilang, izinkan pulang
                                            }
                                            calcStats(absenKemarin);
                                        });
                                    } else {
                                        calcStats(absenDataFinal);
                                    }
                                });
                            } else {
                                calcStats(absenDataFinal);
                            }

                            function calcStats(dataAbsenToRender) {
                                db.all(`SELECT * FROM jadwal_kerja WHERE lokasiId IN (${ph}) AND regu=? AND tanggal LIKE ?`, [...myLocIds, user.regu, `${currentMonth}%`], (err, allSchedules) => {
                                    db.all("SELECT * FROM absensi WHERE userId=? AND tanggal LIKE ? AND status != 'ditolak'", [user.id, `${currentMonth}%`], (err, historyAbsen) => {
                                        db.all("SELECT * FROM izin WHERE userId=? AND tanggalAjuan LIKE ? ORDER BY tanggalAjuan DESC", [user.id, `${currentMonth}%`], (err, izinBulanIni) => {
                                            db.all("SELECT * FROM kendala WHERE userId=? AND tanggalLapor LIKE ? ORDER BY id DESC", [user.id, `${currentMonth}%`], (err, kendalaSaya) => {
                                                
                                                let tHadir=historyAbsen.length, tIzin=izinBulanIni.filter(i=>i.status==='disetujui').length, tAlpha=0, tKerja=0, tJadwal=0, tTelat=0;
                                                const tDate = new Date(); tDate.setHours(0,0,0,0);

                                                if(allSchedules){
                                                    allSchedules.forEach(s => {
                                                        const mM = timeToMinutes(s.jamMasuk); const mP = timeToMinutes(s.jamPulang);
                                                        let dur = mP < mM ? (mP+1440)-mM : mP-mM; tJadwal += dur;
                                                        if(new Date(s.tanggal) < tDate) {
                                                            const isH = historyAbsen.some(a => a.tanggal === s.tanggal);
                                                            const isI = izinBulanIni.some(i => i.tanggalAjuan === s.tanggal && i.status === 'disetujui');
                                                            if (!isH && !isI) tAlpha++;
                                                        }
                                                    });
                                                }
                                                if(historyAbsen) historyAbsen.forEach(r => { tKerja+=r.durasiMenit||0; tTelat+=r.terlambatMenit||0; });

                                                res.render('dashboard', { 
                                                    user, namaLokasiStr, jadwalHariIni, absenHariIni: dataAbsenToRender, 
                                                    izinHariIni, izinBulanIni, kendalaSaya, statusWaktu, pesanWaktu,
                                                    stat: { totalHadir: tHadir, totalIzin: tIzin, totalAlpha: tAlpha, totalMenitKerja: tKerja, totalMenitJadwal: tJadwal, totalMenitTelat: tTelat }
                                                });
                                            });
                                        });
                                    });
                                });
                            }
                        });
                    });
                });
            });
        }
    });
});

// --- ABSEN POST ---
app.post('/absen', (req, res) => {
    const user = req.session.user;
    const { lat, long, tipe, fotoSelfie } = req.body;
    const now = getWIBDate();
    const todayStr = now.toISOString().slice(0, 10);
    const jamSekarang = getTimeStr();
    const mSekarang = timeToMinutes(jamSekarang);

    db.get("SELECT * FROM izin WHERE userId=? AND tanggalAjuan=? AND status='disetujui'", [user.id, todayStr], (err, isIzin) => {
        if (isIzin) return res.send("<h1>ABSEN DITOLAK: IZIN</h1><a href='/dashboard'>Kembali</a>");

        const myLocIds = user.lokasiIds.split(','); const ph = myLocIds.map(()=>'?').join(',');
        db.all(`SELECT * FROM lokasi_kerja WHERE id IN (${ph})`, myLocIds, (err, allowedLocs) => {
            let validLoc = null; for(let l of allowedLocs) { if(hitungJarak(lat, long, l.latitude, l.longitude) <= l.batas_jarak) { validLoc=l; break; } }
            if(!validLoc) return res.send("<h1>GAGAL: Lokasi Jauh.</h1><a href='/dashboard'>Kembali</a>");

            if (tipe === 'masuk') {
                db.get("SELECT * FROM jadwal_kerja WHERE lokasiId=? AND regu=? AND tanggal=?", [validLoc.id, user.regu, todayStr], (err, jadwal) => {
                    if (!jadwal) return res.send("<h1>GAGAL: Tidak ada jadwal.</h1>");
                    
                    // Strict Validation Server Side
                    const mJadwal = timeToMinutes(jadwal.jamMasuk);
                    let diff = mSekarang - mJadwal; if(diff < -720) diff += 1440;

                    if (diff < -30) return res.send("<h1>GAGAL: Belum waktunya.</h1>");

                    let terlambat = 0; if (diff > 5) terlambat = diff;
                    const namaFile = `selfie_${user.id}_${Date.now()}.jpg`;
                    
                    fs.writeFile(path.join(__dirname, 'public/uploads', namaFile), fotoSelfie.replace(/^data:image\/\w+;base64,/, ""), 'base64', (err) => {
                        // Re-Entry Check
                        db.get("SELECT * FROM absensi WHERE userId=? AND tanggal=? AND status='ditolak'", [user.id, todayStr], (err, rowExist) => {
                            if(rowExist) {
                                db.run("UPDATE absensi SET jamMasuk=?, fotoMasuk=?, lokasi=?, status='hadir', isManual=0, terlambatMenit=?, lokasiAbsenId=?, alasan_penolakan=NULL WHERE id=?", 
                                [jamSekarang, namaFile, `${lat},${long}`, terlambat, validLoc.id, rowExist.id], () => res.redirect('/dashboard'));
                            } else {
                                db.run("INSERT INTO absensi (userId, tanggal, jamMasuk, fotoMasuk, lokasi, status, isManual, terlambatMenit, lokasiAbsenId) VALUES (?, ?, ?, ?, ?, 'hadir', 0, ?, ?)", 
                                [user.id, todayStr, jamSekarang, namaFile, `${lat},${long}`, terlambat, validLoc.id], () => res.redirect('/dashboard'));
                            }
                        });
                    });
                });
            } else {
                // PULANG
                db.get("SELECT * FROM absensi WHERE userId=? AND tanggal=? AND status != 'ditolak'", [user.id, todayStr], (err, rowHariIni) => {
                    if(rowHariIni) {
                        // Validasi Pulang Hari Ini
                        db.get("SELECT * FROM jadwal_kerja WHERE lokasiId=? AND regu=? AND tanggal=?", [rowHariIni.lokasiAbsenId, user.regu, todayStr], (err, jadwal) => {
                            if(jadwal) {
                                const mPlg = timeToMinutes(jadwal.jamPulang);
                                const mMs = timeToMinutes(jadwal.jamMasuk);
                                if (mPlg > mMs && mSekarang < mPlg) return res.send("<h1>GAGAL: Belum jam pulang.</h1>");
                            }
                            prosesPulang(rowHariIni, jamSekarang, fotoSelfie, now, res);
                        });
                    } else {
                        // Pulang Shift Malam
                        const y = new Date(getWIBDate()); y.setDate(y.getDate()-1); const tglY = y.toISOString().slice(0,10);
                        db.get("SELECT * FROM absensi WHERE userId=? AND tanggal=? AND jamPulang IS NULL AND status != 'ditolak'", [user.id, tglY], (err, rowKemarin) => {
                            if(rowKemarin) {
                                db.get("SELECT * FROM jadwal_kerja WHERE lokasiId=? AND regu=? AND tanggal=?", [rowKemarin.lokasiAbsenId, user.regu, tglY], (err, jadKmrn) => {
                                    if(jadKmrn && mSekarang < timeToMinutes(jadKmrn.jamPulang)) return res.send("<h1>GAGAL: Belum jam pulang.</h1>");
                                    prosesPulang(rowKemarin, jamSekarang, fotoSelfie, now, res);
                                });
                            } else return res.send("Gagal: Belum absen masuk.");
                        });
                    }
                });
            }
        });
    });
});

function prosesPulang(row, jam, foto, now, res) {
    const namaFile = `out_${row.userId}_${Date.now()}.jpg`;
    fs.writeFile(path.join(__dirname, 'public/uploads', namaFile), foto.replace(/^data:image\/\w+;base64,/, ""), 'base64', (err) => {
        const dMasuk = new Date(`${row.tanggal}T${row.jamMasuk}`);
        const durasi = Math.round((now - dMasuk) / 60000);
        db.run("UPDATE absensi SET jamPulang=?, fotoPulang=?, durasiMenit=? WHERE id=?", [jam, namaFile, durasi, row.id], () => res.redirect('/dashboard'));
    });
}

// --- CRUD, EXPORT, DLL (SAMA SEPERTI SEBELUMNYA) ---
// (Copy paste routes lainnya dari kode sebelumnya: Register, Edit, Export, dll)
// Saya singkat disini agar muat, tapi pastikan Anda memasukkan semua route CRUD.

// ... (MASUKKAN SISA ROUTE DISINI: /register, /tambah-jadwal, /edit-user, /admin/export..., /supervisor/export..., dll) ...
// PASTIKAN ANDA MENGCOPY SISA ROUTE DARI JAWABAN SAYA YANG SEBELUMNYA (VERSI PLATINUM)
// KARENA LOGIKANYA SAMA.

app.post('/admin/export-absensi-detail', (req, res) => {
    const { userId, bulan } = req.body;
    db.get("SELECT * FROM users WHERE id=?", [userId], (err, pegawai) => {
        if (!pegawai) return res.send("Pegawai tidak ditemukan");
        const locIds = (pegawai.lokasiIds || '').split(',').filter(i=>i!=='');
        const firstLoc = locIds[0] || null;
        db.get("SELECT nama_lokasi FROM lokasi_kerja WHERE id=?", [firstLoc], (err, locData) => {
            const namaLokasi = locData ? locData.nama_lokasi : "-";
            const ph = locIds.map(()=>'?').join(',');
            db.all(`SELECT * FROM jadwal_kerja WHERE lokasiId IN (${ph}) AND regu=? AND tanggal LIKE ? ORDER BY tanggal ASC`, [...locIds, pegawai.regu, `${bulan}%`], (err, schedules) => {
                db.all(`SELECT * FROM absensi WHERE userId=? AND tanggal LIKE ?`, [userId, `${bulan}%`], (err, absensis) => {
                    db.all(`SELECT * FROM izin WHERE userId=? AND tanggalAjuan LIKE ? AND status='disetujui'`, [userId, `${bulan}%`], (err, izins) => {
                        const [y, m] = bulan.split('-'); const daysInMonth = new Date(y, m, 0).getDate();
                        let laporan = [];
                        for (let i = 1; i <= daysInMonth; i++) {
                            const d = String(i).padStart(2, '0'); const currDate = `${bulan}-${d}`;
                            const jadwal = schedules.find(s => s.tanggal === currDate);
                            const absen = absensis.find(a => a.tanggal === currDate);
                            const izin = izins.find(iz => iz.tanggalAjuan === currDate);
                            let row = { tanggal: d, jamMasuk: '-', jamKeluar: '-', telat: 0, status: '', keterangan: '', totalMenit: 0, isAlpha: false };
                            if (!jadwal) { row.status = 'LIBUR'; row.keterangan = 'Libur'; } 
                            else {
                                if (izin) { row.status = 'IZIN'; row.keterangan = izin.alasan; } 
                                else if (absen) {
                                    if(absen.status === 'ditolak') { row.status = 'DITOLAK'; row.keterangan = 'Ditolak: ' + absen.alasan_penolakan; }
                                    else {
                                        row.status = 'HADIR'; row.jamMasuk = absen.jamMasuk; row.jamKeluar = absen.jamPulang || '-';
                                        row.telat = absen.terlambatMenit || 0; row.totalMenit = absen.durasiMenit || 0;
                                        row.keterangan = absen.isManual ? 'Manual' : 'Hadir';
                                    }
                                } else {
                                    if (new Date(currDate) < new Date().setHours(0,0,0,0)) { row.status = 'ALPHA'; row.isAlpha = true; row.keterangan = 'Tanpa Ket.'; } 
                                    else { row.status = 'FUTURE'; row.keterangan = '-'; }
                                }
                            }
                            laporan.push(row);
                        }
                        res.render('cetak_absensi_detail', { pegawai, namaLokasi, periode: new Date(bulan).toLocaleString('id-ID', { month: 'long', year: 'numeric' }), dataLaporan: laporan, supervisorName: req.session.user.nama, tanggalCetak: getTanggalCetak() });
                    });
                });
            });
        });
    });
});

app.post('/register', async (req, res) => {
    let { username, password, nama, role, nip, regu, lokasiIds } = req.body;
    if (Array.isArray(lokasiIds)) lokasiIds = lokasiIds.join(','); else if (!lokasiIds) lokasiIds = '';
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    db.run("INSERT INTO users (username, password, nama, role, nip, regu, lokasiIds) VALUES (?, ?, ?, ?, ?, ?, ?)", [username, hash, nama, role, nip, regu, lokasiIds], () => res.redirect('/dashboard'));
});
app.post('/tambah-jadwal', (req, res) => {
    const { lokasiId, regu, tanggalMulai, tanggalSelesai, jamMasuk, jamPulang } = req.body;
    let current = new Date(tanggalMulai); const end = new Date(tanggalSelesai);
    const loop = () => {
        if (current <= end) {
            const dStr = current.toISOString().slice(0, 10);
            db.run("DELETE FROM jadwal_kerja WHERE lokasiId=? AND regu=? AND tanggal=?", [lokasiId, regu, dStr], () => {
                db.run("INSERT INTO jadwal_kerja (lokasiId, regu, tanggal, jamMasuk, jamPulang) VALUES (?, ?, ?, ?, ?)", [lokasiId, regu, dStr, jamMasuk, jamPulang], () => {
                    current.setDate(current.getDate() + 1); loop();
                });
            });
        } else res.redirect('/dashboard');
    }; loop();
});
app.post('/edit-jadwal', (req, res) => { db.run("UPDATE jadwal_kerja SET jamMasuk=?, jamPulang=? WHERE id=?", [req.body.jamMasuk, req.body.jamPulang, req.body.id], () => res.redirect('/dashboard')); });
app.get('/hapus-jadwal/:id', (req, res) => { db.run("DELETE FROM jadwal_kerja WHERE id=?", [req.params.id], () => res.redirect('/dashboard')); });
app.post('/supervisor/export-jadwal', (req, res) => {
    let { lokasiId, regu, bulan } = req.body; let reguList = Array.isArray(regu) ? regu : [regu];
    db.get("SELECT nama_lokasi FROM lokasi_kerja WHERE id=?", [lokasiId], (err, lokasi) => {
        const ph = reguList.map(()=>'?').join(',');
        db.all(`SELECT * FROM jadwal_kerja WHERE lokasiId=? AND tanggal LIKE ? AND regu IN (${ph}) ORDER BY tanggal ASC`, [lokasiId, `${bulan}%`, ...reguList], (err, jadwalDb) => {
            const [y, m] = bulan.split('-'); const days = new Date(y, m, 0).getDate();
            let matrix = [];
            for(let i=1; i<=days; i++){
                let d = String(i).padStart(2,'0'); let date = `${bulan}-${d}`;
                let row = { tanggalAngka: d, namaHari: getNamaHari(new Date(date)), schedules: {} };
                reguList.forEach(r => {
                    let f = jadwalDb.find(j => j.tanggal === date && j.regu === r);
                    row.schedules[r] = f ? {masuk: f.jamMasuk, pulang: f.jamPulang} : null;
                });
                matrix.push(row);
            }
            res.render('cetak_jadwal', { namaLokasi: lokasi.nama_lokasi, bulanTahun: bulan, reguList, jadwalMatrix: matrix, supervisorName: req.session.user.nama, tanggalCetak: getTanggalCetak() });
        });
    });
});
app.post('/supervisor/export-izin', (req, res) => {
    db.all(`SELECT izin.*, users.nama, users.nip, users.regu, users.lokasiIds FROM izin JOIN users ON izin.userId=users.id WHERE izin.tanggalAjuan LIKE ? AND izin.status!='pending' ORDER BY tanggalAjuan ASC`, [`${req.body.bulan}%`], (err, rows) => {
        const f = rows.filter(r => cekIrisan(r.lokasiIds, req.session.user.lokasiIds));
        res.render('cetak_izin', { dataIzin: f, bulanTahun: req.body.bulan, supervisorName: req.session.user.nama, tanggalCetak: getTanggalCetak() });
    });
});
app.post('/supervisor/export-kendala', (req, res) => {
    db.all(`SELECT kendala.*, users.nama, users.regu, users.lokasiIds FROM kendala JOIN users ON kendala.userId=users.id WHERE kendala.tanggalLapor LIKE ? ORDER BY tanggalLapor ASC`, [`${req.body.bulan}%`], (err, rows) => {
        const f = rows.filter(r => cekIrisan(r.lokasiIds, req.session.user.lokasiIds));
        res.render('cetak_kendala', { dataKendala: f, bulanTahun: req.body.bulan, supervisorName: req.session.user.nama, tanggalCetak: getTanggalCetak() });
    });
});
app.post('/edit-user', (req, res) => {
    let { userId, username, nama, nip, role, regu, lokasiIds } = req.body;
    if (Array.isArray(lokasiIds)) lokasiIds = lokasiIds.join(','); else if (!lokasiIds) lokasiIds = '';
    db.run("UPDATE users SET username=?, nama=?, nip=?, role=?, regu=?, lokasiIds=? WHERE id=?", [username, nama, nip, role, regu, lokasiIds, userId], () => res.redirect('/dashboard'));
});
app.post('/admin/reset-password', async (req, res) => {
    const hash = await bcrypt.hash(req.body.newPassword, SALT_ROUNDS);
    db.run("UPDATE users SET password=? WHERE id=?", [hash, req.body.userId], () => res.redirect('/dashboard'));
});
app.post('/tambah-lokasi', (req, res) => { db.run("INSERT INTO lokasi_kerja (nama_lokasi, latitude, longitude, batas_jarak) VALUES (?, ?, ?, ?)", [req.body.nama_lokasi, req.body.latitude, req.body.longitude, req.body.batas_jarak], () => res.redirect('/dashboard')); });
app.post('/edit-lokasi', (req, res) => { db.run("UPDATE lokasi_kerja SET nama_lokasi=?, latitude=?, longitude=?, batas_jarak=? WHERE id=?", [req.body.nama_lokasi, req.body.latitude, req.body.longitude, req.body.batas_jarak, req.body.id], () => res.redirect('/dashboard')); });
app.get('/hapus-lokasi/:id', (req, res) => { if(req.session.user.role==='admin') db.run("DELETE FROM lokasi_kerja WHERE id=?", [req.params.id], ()=>res.redirect('/dashboard')); });
app.get('/hapus-user/:id', (req, res) => { if(req.session.user.role==='admin') db.run("DELETE FROM users WHERE id=?", [req.params.id], ()=>res.redirect('/dashboard')); });
app.post('/lapor-kendala', (req, res) => { const tgl = new Date().toISOString().slice(0, 10); db.run("INSERT INTO kendala (userId, deskripsi, status, tanggalLapor) VALUES (?, ?, 'pending', ?)", [req.session.user.id, req.body.deskripsi, tgl], () => res.redirect('/dashboard')); });
app.post('/ajukan-izin', upload.single('buktiIzin'), (req, res) => { const tgl = new Date().toISOString().slice(0, 10); db.run("INSERT INTO izin (userId, alasan, bukti, status, tanggalAjuan) VALUES (?, ?, ?, 'pending', ?)", [req.session.user.id, req.body.alasan, req.file.filename, tgl], () => res.redirect('/dashboard')); });
app.get('/izin-action/:id/:action', (req, res) => { db.run("UPDATE izin SET status=? WHERE id=?", [req.params.action, req.params.id], () => res.redirect('/dashboard')); });
app.post('/kendala-selesai', upload.single('buktiSelesai'), (req, res) => { db.run("UPDATE kendala SET status='selesai', penyelesai=?, buktiSelesai=? WHERE id=?", [req.session.user.nama, req.file.filename, req.body.kendalaId], () => res.redirect('/dashboard')); });
app.post('/supervisor/absen-manual', (req, res) => {
    const { userId, jamMasuk, jamPulang } = req.body; const today = new Date().toISOString().slice(0, 10);
    db.get("SELECT * FROM users WHERE id=?", [userId], (err, user) => {
        const locId = user.lokasiIds.split(',')[0]; 
        db.get("SELECT * FROM absensi WHERE userId=? AND tanggal=?", [userId, today], (err, existing) => {
            if (existing) {
                if (jamPulang) {
                    const dMasuk = new Date(`${today}T${existing.jamMasuk}`); const dPulang = new Date(`${today}T${jamPulang}`);
                    const durasi = Math.round((dPulang - dMasuk) / 60000);
                    db.run("UPDATE absensi SET jamPulang=?, durasiMenit=?, status='hadir' WHERE id=?", [jamPulang, durasi, existing.id], () => res.redirect('/dashboard'));
                } else res.redirect('/dashboard');
            } else {
                if (jamMasuk) {
                    db.run("INSERT INTO absensi (userId, tanggal, jamMasuk, fotoMasuk, lokasi, status, isManual, terlambatMenit, lokasiAbsenId) VALUES (?, ?, ?, ?, 'Manual Supervisor', 'hadir', 1, 0, ?)",
                    [userId, today, jamMasuk, 'manual.jpg', locId], () => res.redirect('/dashboard'));
                }
            }
        });
    });
});
app.post('/supervisor/tolak-absen', (req, res) => { db.run("UPDATE absensi SET status='ditolak', alasan_penolakan=?, jamPulang=NULL, durasiMenit=0 WHERE id=?", [req.body.alasan, req.body.absenId], () => res.redirect('/dashboard')); });

app.listen(PORT, () => console.log(`Server Running Port ${PORT}`));