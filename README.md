# MouthJournal

**MouthJournal** adalah jurnal kuliner pribadi untuk Android, iOS, dan web. Catat kunjungan, menu yang dicoba, harga, foto, dan ulasan. Dari riwayat yang sama, Anda bisa melihat peta tempat yang pernah dikunjungi dan meninjau pengeluaran kuliner setiap bulan.

## Fitur

| Fitur | Cara menggunakan |
| --- | --- |
| Jurnal | Catat tempat, tanggal, menu, harga, dan ulasan. Beri nilai 1–5 untuk rasa, suasana, pelayanan, dan harga. Aplikasi menghitung nilai keseluruhan. |
| Eksplorasi | Cari tempat di sekitar melalui OpenStreetMap. Overpass menyediakan data tempat dan Nominatim mengubah koordinat menjadi alamat. |
| Wishlist | Simpan tempat dan menu yang ingin dicoba dalam daftar terpisah. |
| Peta kenangan | Buka `/map/memory-map` untuk melihat kunjungan yang memiliki koordinat. Saring berdasarkan makanan, minuman, atau wisata. |
| Analitik | Buka `/stats/digest` untuk melihat total dan rata-rata pengeluaran, jumlah kunjungan, serta tempat dan menu teratas. Pilih satu bulan atau seluruh riwayat. |
| Rekomendasi | Aplikasi mengurutkan tempat di sekitar berdasarkan selera, riwayat kunjungan, dan wishlist. Ringkasan selera dari Gemini bersifat opsional. |
| Berbagi dan ekspor | Bagikan ulasan melalui dialog berbagi perangkat atau ekspor arsip pribadi dalam format JSON dari pengaturan data. |

## Menjalankan aplikasi

Gunakan Node.js 22 dan npm. Jalankan perintah dari root repositori.

```sh
npm ci
```

Buat `.env.local` dari [template konfigurasi](.env.example) jika file lokal belum ada. Pilih mode di bawah, lalu jalankan salah satu perintah berikut.

| Perintah | Target |
| --- | --- |
| `npm start` | Server pengembangan Expo. Pindai kode QR dengan klien yang kompatibel. |
| `npm run android` | Build dan jalankan Android dengan Android SDK. |
| `npm run ios` | Build dan jalankan iOS di macOS dengan Xcode. |
| `npm run web` | Jalankan aplikasi di browser. |

Mulai ulang Expo setelah mengubah variabel lingkungan. Untuk build Android, lihat [panduan rilis](docs/ANDROID_RELEASE_GUIDE.md) dan [profil EAS](eas.json).

## Mode aplikasi

| Mode | Konfigurasi | Penyimpanan |
| --- | --- | --- |
| Demo | `EXPO_PUBLIC_DEMO_MODE=true` | Jurnal dan preferensi disimpan di perangkat dengan ID `local-demo-user`. Mode ini diprioritaskan jika konfigurasi Firebase juga tersedia. |
| Firebase | `EXPO_PUBLIC_DEMO_MODE=false` dan konfigurasi klien Firebase yang valid | Firebase Auth mengelola sesi. Firestore menyimpan catatan dan aplikasi menyimpan cache lokal. |
| Belum dikonfigurasi | Demo nonaktif dan konfigurasi Firebase belum lengkap | Aplikasi menampilkan kesalahan konfigurasi saat mengakses akun atau data. |

Untuk mode Firebase, isi variabel `EXPO_PUBLIC_FIREBASE_*` dari konfigurasi aplikasi yang sesuai dengan platform. Pemeriksaan awal membutuhkan `API_KEY`, `PROJECT_ID`, dan `APP_ID`. **Storage bersifat opsional**. Isi `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET` setelah bucket tersedia jika ingin mengunggah foto.

Variabel `EXPO_PUBLIC_*` masuk ke bundle klien. Simpan kredensial server di luar aplikasi. Konfigurasi lokal diabaikan Git. [Pemilihan mode](src/config/env.ts) · [Inisialisasi Firebase](src/config/firebase.ts)

## Data dan akses TownHall

MouthJournal menggunakan proyek Firebase **TownHall** dengan ID `privatestack-prod`. Akun Firebase Auth dipakai bersama Cashflowy. Akses data MouthJournal membutuhkan UID pemilik dan klaim `privatestackApps.mouthjournal=true` dari administrator. Setelah izin diberikan, masuk kembali untuk memperbarui token.

Profil disimpan di `apps/mouthjournal/users/{uid}`. Dokumen jurnal, wishlist tempat, wishlist menu, dan preferensi berada di bawah jalur itu dalam `journals`, `wishlist`, `menuWishlist`, dan `preferences/settings`. Penghapusan akun Auth bersama dikelola administrator.

Saat koneksi terputus, perubahan jurnal masuk ke cache dan antrean lokal. Sinkronisasi mencoba mengirim ulang perubahan saat koneksi pulih. URI foto perangkat tetap di antrean lokal. Jika Storage tersedia, aplikasi mengunggah foto dan menyimpan URL HTTPS di jurnal. Batas tiap gambar adalah 10 MB untuk JPEG, PNG, WebP, HEIC, atau HEIF.

[Aturan Firestore bersama](firebase/privatestack/firestore.rules) · [Indeks](firebase/privatestack/firestore.indexes.json) · [Aturan Storage](firebase/storage.rules) · [Catatan penyiapan TownHall](docs/privatestack-setup.md)

## Struktur proyek

- [`app/`](app/) memuat rute Expo Router, termasuk onboarding, autentikasi, tab, jurnal, dan pengaturan.
- [`src/features/`](src/features/) memuat analitik, rekomendasi, peta kenangan, dan berbagi ulasan.
- [`src/repositories/`](src/repositories/) menangani cache, antrean, dan sinkronisasi. [`src/schemas/`](src/schemas/) memuat validasi Zod.
- [`assets/`](assets/README.md) memuat ikon, ilustrasi, dan materi desain.
- [`tests/`](tests/) memuat pengujian unit dan integrasi Firebase.

Stack utama menggunakan Expo SDK 58, Expo Router, React Native 0.88.1, React 19.3, TypeScript, Firebase JS SDK 9, dan AsyncStorage. [Dependensi dan skrip](package.json)

## Pemeriksaan

```sh
npm run type-check
npm run lint
npm test
npm run test:emulator
```

`npm test` memeriksa logika jurnal, rekomendasi, statistik, validasi, dan antrean foto. `npm run test:emulator` membutuhkan Java 21 dan menjalankan Auth, Firestore, serta Storage untuk proyek lokal `demo-mouthjournal`. Gunakan `npm run test:all` untuk menjalankan kedua rangkaian tes.

[Konfigurasi emulator](firebase.json) · [Workflow CI](.github/workflows/ci.yml) · [Lisensi MIT](LICENSE)
