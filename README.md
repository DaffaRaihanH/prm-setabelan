# Website PRM Setabelan (Tugas 2 TIF1336)

Website untuk **Pimpinan Ranting Muhammadiyah (PRM) Setabelan**, dibangun dengan Django REST Framework (backend) dan Vite + React (frontend).

> Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework (TIF1336), **bukan website resmi** PRM Setabelan.

## 1. Identitas

| Nama | NIM | Peran |
|---|---|---|
| Daffa Raihan Harahap | L200240203 | BE,FE, CSS |
| Nabil Isnan Sutarno | L200240192 | Cari data |

## 2. Objek yang dipilih

| | |
|---|---|
| Nama | PRM Setabelan |
| Jenis | Pimpinan Ranting Muhammadiyah (PRM) |
| Wilayah | Kelurahan Setabelan, Kecamatan Banjarsari, Kota Surakarta |
| Organisasi induk | PCM Banjarsari |

### Tabel sumber data

| Data | Sumber | Tanggal diambil |
|---|---|---|
| Organisasi induk (PCM Banjarsari) | TODO: tulis sumber (mis. website PCM Banjarsari) | TODO |
| Tautan persyarikatan (PDM Kota Surakarta, PWM Jawa Tengah, PP Muhammadiyah) | Situs resmi masing-masing | TODO |
| Profil, sejarah, visi, misi | TODO: narasumber/pengurus | TODO |
| Susunan pengurus | TODO | TODO |
| Layanan/program | TODO | TODO |
| Berita dan agenda | TODO | TODO |

Data yang belum tersedia dikosongkan atau ditulis "belum tersedia"; tidak ada data yang dikarang.

### Izin pengurus

TODO: nama pengurus yang memberi izin, jabatan, dan bentuk izin (atau tulis bahwa hanya data yang sudah dipublikasikan yang dipakai).

## 3. Kode yang dipakai ulang

TODO: isi sesuai kenyataan. Jika tidak ada kode Tugas 1 yang disalin, tulis: "Tidak ada kode Tugas 1 yang dipakai ulang; seluruh kode ditulis untuk tugas ini." Jika tata letak halaman mengacu pada website lain, sebutkan repo dan bagian yang dimaksud.

## 4. Kontribusi anggota

TODO (hapus bagian ini jika dikerjakan sendiri).

| Anggota | Bagian yang dikerjakan |
|---|---|
| TODO | TODO |

## 5. Arsitektur

```mermaid
flowchart LR
    B[Browser] -->|HTTPS| FE["Frontend Vite + React<br/>Vercel (prm-setabelan.newoceanwave.my.id)"]
    FE -->|REST API + JWT| API["Backend Django + DRF<br/>Vercel (prm-setabelan.vercel.app)"]
    API --> DB[("PostgreSQL<br/>Supabase")]
    API --> ST[("Supabase Storage<br/>gambar unggahan")]
```

| Komponen | Teknologi | Platform | Alasan |
|---|---|---|---|
| Frontend | Vite + React + React Router | Vercel | Dukungan bawaan untuk Vite, domain kustom dan HTTPS otomatis |
| Backend | Django 6 + DRF, Gunicorn/WhiteNoise di Docker | Vercel | Satu platform dengan frontend, deploy otomatis dari GitHub |
| Database | PostgreSQL | Supabase (Session/Transaction pooler) | Gratis, koneksi pooler cocok untuk serverless |
| Media | Supabase Storage (S3) lewat django-storages | Supabase | Satu akun dengan database; disk Vercel tidak permanen |

## 6. Menjalankan di laptop

Prasyarat: Python 3.12+, [uv](https://docs.astral.sh/uv/), Node.js LTS.

**Backend**
```
cd backend
uv sync
uv run python manage.py migrate
uv run python manage.py seed_data
uv run python manage.py createsuperuser
uv run python manage.py runserver     # http://127.0.0.1:8000
uv run python manage.py test          # menjalankan seluruh test
```

**Frontend**
```
cd frontend
cp .env.example .env                  # VITE_API_URL=http://127.0.0.1:8000
npm install
npm run dev                           # http://localhost:5173
```

## 7. Menjalankan dengan Docker

```
docker compose up --build
docker compose exec api python manage.py seed_data
docker compose exec api python manage.py createsuperuser
```
- Website: http://localhost:3000
- API: http://localhost:8000/api/ · Dokumentasi: http://localhost:8000/api/docs/
- Data dan gambar unggahan disimpan di volume Docker, jadi tetap ada setelah `docker compose down` lalu `up` lagi. Gunakan `docker compose down -v` hanya jika ingin menghapus semuanya.

## 8. URL produksi

| | URL |
|---|---|
| Frontend | TODO: https://prm-setabelan.newoceanwave.my.id |
| API | https://prm-setabelan.vercel.app/api/ |
| Dokumentasi API | https://prm-setabelan.vercel.app/api/docs/ |
| Admin Django | https://prm-setabelan.vercel.app/admin/ |

## 9. Domain dan DNS

| | |
|---|---|
| Registrar | TODO |
| Domain | newoceanwave.my.id |
| Subdomain frontend | prm-setabelan.newoceanwave.my.id |

| Tipe | Nama | Nilai | Keterangan |
|---|---|---|---|
| TODO (biasanya CNAME) | prm-setabelan | TODO: nilai dari Vercel | Frontend |

## 10. Environment variable

Daftar lengkap dengan penjelasan ada di `backend/.env.example` dan `frontend/.env.example`. Nilai rahasia hanya diatur di dashboard platform, tidak pernah di repo.

| Variabel | Dipakai di | Keterangan |
|---|---|---|
| `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS` | backend | Pengaturan Django; `DEBUG=False` di produksi |
| `CORS_ALLOWED_ORIGINS` | backend | Hanya domain frontend (dan localhost untuk pengembangan) |
| `DATABASE_URL` | backend | Kosong = SQLite; berisi URL PostgreSQL untuk produksi |
| `SUPABASE_*` | backend | Penyimpanan gambar di Supabase Storage |
| `VITE_API_URL` | frontend | Alamat API; ditanam saat build, jadi perubahan butuh redeploy |

## 11. Autentikasi dan penyimpanan token

- Login memakai JWT (`djangorestframework-simplejwt`). Token dikirim lewat header `Authorization: Bearer ...`, bukan cookie.
- Token disimpan di **`sessionStorage`** browser: hilang saat tab ditutup, dan tidak dibagikan antar tab.
- **Risiko:** `sessionStorage` dapat dibaca skrip apa pun yang berjalan di halaman, jadi serangan XSS bisa mencurinya. Mitigasinya: React meng-escape isi halaman secara bawaan, isi berita ditampilkan sebagai teks biasa (bukan HTML), dan masa berlaku token dibuat pendek.
- **Kedaluwarsa:** access token berlaku 30 menit, refresh token 1 hari. Saat access token kedaluwarsa, frontend memperbaruinya otomatis dengan refresh token. Jika refresh token juga tidak berlaku, sesi dihapus dan pengguna diarahkan ke `/masuk` dengan pesan "Sesi berakhir".
- Tombol **Keluar** menghapus token dari browser.

## 12. Akun demo

Akun staf untuk penilaian dikirim terpisah (tidak ada di repo).

## 13. Atribusi

Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons, lisensi CC BY-SA 4.0. TODO: kredit untuk foto lain jika ada.
