from datetime import timedelta

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from core.models import Agenda, Berita, Layanan, Pengurus, Profil, Tautan

# ============================================================
# DATA. Isi dengan data riil setelah narasumber mengirim datanya,
# lalu jalankan ulang seed_data.
# ============================================================

PROFIL = {
    "nama": "PRM Setabelan",
    "nama_singkat": "PRM Setabelan",
    "jenis": "prm",
    "organisasi_induk": "PCM Banjarsari",
    "tagline": "",
    "tentang": "Belum ada data yang dapat ditampilkan.",
    "sejarah": "Belum ada data yang dapat ditampilkan.",
    "visi": "Belum ada data yang dapat ditampilkan.",
    "misi": "",
    "alamat": "Belum ada data yang dapat ditampilkan.",
    "telepon": "",
    "email": "",
    "jam_layanan": "",
    "tahun_pendirian": None,
    "periode": "",
    "nomor_sk": "",
    "angka_1_label": "", "angka_1_nilai": "",
    "angka_2_label": "", "angka_2_nilai": "",
    "angka_3_label": "", "angka_3_nilai": "",
}

PENGURUS = []   # ("Nama", "Jabatan", "Periode")
LAYANAN = []    # ("Nama", "Ringkasan", "Deskripsi")
BERITA = []     # ("Judul", "Ringkasan", "Isi lengkap")
AGENDA = []     # ("Judul", "Deskripsi", jumlah_hari_dari_sekarang, "Lokasi")

TAUTAN = [
    ("PDM Kota Surakarta", "https://muhammadiyahsolo.com"),
    ("PWM Jawa Tengah", "https://pwmjateng.com"),
    ("PP Muhammadiyah", "https://muhammadiyah.or.id"),
]


class Command(BaseCommand):
    help = "Mengisi database dengan data PRM Setabelan. Aman dijalankan berulang."

    @transaction.atomic
    def handle(self, *args, **options):
        Profil.objects.update_or_create(pk=1, defaults=PROFIL)

        # Konten dikosongkan lalu diisi ulang. Pesan dan akun tidak disentuh.
        for model in (Pengurus, Layanan, Berita, Agenda, Tautan):
            model.objects.all().delete()

        for i, (nama, jabatan, periode) in enumerate(PENGURUS, start=1):
            Pengurus.objects.create(nama=nama, jabatan=jabatan, periode=periode, urutan=i)

        for i, (nama, ringkasan, deskripsi) in enumerate(LAYANAN, start=1):
            Layanan.objects.create(nama=nama, ringkasan=ringkasan, deskripsi=deskripsi, urutan=i)

        sekarang = timezone.now()
        for i, (judul, ringkasan, isi) in enumerate(BERITA):
            Berita.objects.create(
                judul=judul, ringkasan=ringkasan, isi=isi,
                tanggal_terbit=sekarang - timedelta(days=i),
            )

        for judul, deskripsi, hari, lokasi in AGENDA:
            Agenda.objects.create(
                judul=judul, deskripsi=deskripsi,
                tanggal_mulai=sekarang + timedelta(days=hari), lokasi=lokasi,
            )

        for i, (nama, url) in enumerate(TAUTAN, start=1):
            Tautan.objects.create(nama=nama, url=url, urutan=i)

        self.stdout.write(self.style.SUCCESS("Data PRM Setabelan berhasil diisi."))
