# 🐔 Crossy Road 2D

![Crossy Road 2D](assets/img/logo.png)

Crossy Road 2D adalah sebuah permainan arkade berbasis web yang diinspirasi oleh game klasik "Crossy Road" dan "Frogger". Pemain harus membantu karakter utama menyeberangi jalan raya yang sibuk dan rintangan sungai untuk mendapatkan skor setinggi mungkin tanpa tertabrak atau tenggelam.

> **Catatan Akademik:** Proyek ini dibuat secara khusus untuk memenuhi **Tugas Semester 1 pada mata pelajaran Pengembangan Web**.

---

## ✨ Fitur Utama

- **Gameplay Klasik & Adiktif:** Tantangan menyeberang jalan tanpa batas dengan rintangan kendaraan yang bervariasi.
- **Sistem Leaderboard:** Skor terbaik akan dicatat dan disimpan secara lokal di browser, memotivasi pemain untuk terus memecahkan rekor (berbasis `localStorage`).
- **Power-Up:** Pemain dapat mengambil **Jagung 🌽** untuk memberikan efek *slow-motion* (memperlambat kendaraan) sementara waktu.
- **Audio & Musik Latar:** Dilengkapi dengan *Background Music* (BGM) dan opsi untuk melakukan *Mute*.
- **Desain Responsif & UI Menarik:** Antarmuka bergaya *pixel-art* yang sederhana namun memanjakan mata.

## 🛠️ Teknologi yang Digunakan

Proyek ini dibangun menggunakan teknologi dasar pengembangan web (Vanilla Web Stack) tanpa framework tambahan:

- **HTML5:** Digunakan untuk struktur halaman dan rendering grafis menggunakan `<canvas>`.
- **CSS3:** Digunakan untuk *styling* antarmuka pengguna, *layout*, animasi, dan tipografi.
- **JavaScript (ES6):** Mengendalikan seluruh logika permainan, pergerakan entitas, deteksi tabrakan (*collision detection*), dan manajemen *state* (termasuk penyimpanan *leaderboard*).

## 🎮 Cara Bermain

1. Buka halaman utama permainan.
2. Masukkan nama/username Anda pada kolom yang disediakan.
3. Klik tombol **"Start Game"**.
4. **Kontrol Karakter:**
   - Gunakan tombol **W, A, S, D** pada keyboard, ATAU
   - Gunakan tombol **Panah (Arrow Keys)** (↑, ←, ↓, →) untuk menggerakkan karakter maju, mundur, ke kiri, atau ke kanan.
5. **Aturan Permainan:**
   - Hindari semua mobil, truk, dan kendaraan lain yang melaju.
   - Jangan masuk ke rintangan air.
   - Ambil item Jagung (🌽) untuk memperlambat pergerakan kendaraan dan memudahkan Anda melintas.
6. Permainan berakhir ketika karakter tertabrak. Skor Anda akan otomatis disimpan di *Leaderboard* jika masuk dalam peringkat teratas!

## 📁 Struktur Proyek

```text
Crossy-Road-2D/
│
├── index.html           # Halaman Utama (Menu awal, Input Nama, Leaderboard)
├── game.html            # Halaman Gameplay (Canvas render)
├── README.md            # Dokumentasi proyek
│
└── assets/              # Folder penyimpanan aset statis
    ├── css/
    │   ├── index.css    # Gaya untuk Halaman Utama
    │   └── game.css     # Gaya untuk Halaman Gameplay
    ├── img/             # Kumpulan gambar (sprite karakter, kendaraan, ikon)
    ├── script/
    │   ├── index.js     # Logika form login dan leaderboard
    │   └── game.js      # Logika utama (Game Engine, render canvas)
    └── sounds/          # Efek suara dan BGM
```

## 🚀 Cara Menjalankan Proyek (Lokal)

Karena proyek ini murni menggunakan HTML, CSS, dan JavaScript klien (*client-side*), Anda bisa menjalankannya dengan sangat mudah:

1. Lakukan *clone* atau unduh direktori proyek ini ke komputer Anda.
   ```bash
   git clone https://github.com/username-anda/Crossy-Road-2D.git
   ```
2. Buka folder `Crossy-Road-2D`.
3. Klik dua kali pada file `index.html` untuk membukanya secara langsung di browser web Anda (Chrome, Firefox, Edge, dll.).
4. **Alternatif (Sangat Direkomendasikan):** Gunakan ekstensi *Live Server* pada VS Code untuk menjalankan proyek melalui *local web server* guna menghindari masalah pemuatan aset terkait kebijakan CORS pada browser modern.

---


