# Web Ulang Tahun Destro

Struktur:
- `public/` : halaman utama (index.html, style.css, script.js, img/)
- `public/admin/` : dashboard admin (`/admin/`)
- `worker.js` : API ucapan + API admin (dipaste ke Cloudflare)
- `wrangler.toml` : catatan konfigurasi, opsional kalau deploy lewat terminal

## Coba lokal (tanpa Cloudflare)
`cd public && python3 -m http.server 8000` lalu buka http://localhost:8000
Ucapan lokal hanya tersimpan di browser. Dashboard admin butuh Worker, jadi di lokal tidak bisa login.

## Arsitektur
- Frontend (`public/`) di hosting lo sendiri. Termasuk `public/admin/index.html` untuk dashboard.
- Backend (`worker.js`) di Cloudflare Worker `winter-shadow-3d17`, dengan data di KV `GREETINGS`.

## Setup di dashboard Cloudflare (tanpa terminal)
1. **Storage & Databases → KV → Create**, nama `GREETINGS`.
2. Buka worker `winter-shadow-3d17`, **Settings → Bindings → Add binding → KV namespace**. Variable name `GREETINGS`, pilih namespace tadi.
3. **Settings → Variables and secrets**:
   - Add **Secret**: name `ADMIN_PASSWORD`, isi minimal 16 karakter.
   - Add **Text** variable: name `ALLOWED_ORIGIN`, isi `https://ultah.des.vercel.app`, tanpa `/` di akhir.
4. **Edit code**: ganti seluruh isi dengan `worker.js`, lalu **Deploy**.

## Setup frontend
- `public/script.js`: di `CFG`, `api` harus berisi `https://winter-shadow-3d17.dedisurakhman234.workers.dev/api/greetings`.
- `public/admin/index.html`: di bagian `API`, isi alamat worker yang sama.
- Upload folder `public` ke hosting lo. Dashboard admin ada di `https://ultah.des.vercel.app/admin/`.
- `ALLOWED_ORIGIN` harus persis sama dengan alamat frontend tempat admin dibuka. Kalau beda, dashboard akan menolak.

## Cek setelah deploy
1. Buka frontend lo, kirim satu ucapan, pastikan balonnya muncul.
2. Buka `/admin/`, login, pastikan ucapan itu tampil beserta IP dan waktunya.

## Cara pakai
- Undangan: kirim alamat frontend lo. Siapa pun bisa mengirim ucapan dari situ.
- Admin: buka `alamat-frontend/admin/`, masukkan password. Dashboard menampilkan nama, ucapan, tanggal dan jam (WIB), IP, dan lokasi kasar (kota dan negara dari Cloudflare).
- Login salah 5 kali dari satu IP akan diblokir 15 menit. Sesi admin berlaku 8 jam dan disimpan di sessionStorage browser. Logout atau tutup tab menghapusnya.
- Hapus ucapan lewat tombol "Hapus" di dashboard.

## Catatan privasi
IP dan lokasi pengirim disimpan di KV dan hanya bisa dilihat lewat dashboard admin. Halaman publik tidak menampilkannya. Beri tahu pengirim kalau perlu.

## Yang biasanya diganti
- Nama, alias, tanggal lahir, teks sambutan: objek `CFG` di atas `public/script.js`
- Foto album: `public/img/f1.webp` sampai `f4.webp` dan caption di `index.html`
- Teks buku: bagian `.book` di `index.html`
- Foto gunung tegak: `img/bromo-day.webp` dan `img/bromo-night.webp`
- Foto gunung lebar (landscape): `img/wide-day.webp` dan `img/wide-night.webp`
- Huruf bunting: variabel `T` di `public/script.js`

## Dependency
Tidak ada library CDN. Hanya Google Fonts. Suara dibuat dengan WebAudio.
