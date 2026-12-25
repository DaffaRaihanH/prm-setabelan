from datetime import timedelta

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from core.models import (
    Agenda, Berita, Layanan, Pengurus, Profil, Statistik, Tautan,
)

PROFIL = {
    "nama": "PRM Setabelan",
    "tagline": "",
    "tahun_pendirian": None,
    "sejarah": "Belum ada data yang dapat ditampilkan",
    "visi": "Belum ada data yang dapat ditampilkan",
    "misi": "Belum ada data yang dapat ditampilkan",
    "alamat": "Belum ada data yang dapat ditampilkan",
    "email": "",
    "telepon": "",
    "periode": "",
    "nomor_sk": "",
}

STATISTIK = []
PENGURUS = []
LAYANAN = []
BERITA = []
AGENDA = []

TAUTAN = [
    ("PDM Kota Surakarta", "https://muhammadiyahsolo.com"),
    ("PWM Jawa Tengah", "https://muhammadiyahjateng.or.id"),
    ("PP Muhammadiyah", "https://muhammadiyah.or.id/"),
]

class Command(BaseCommand):
    help = "Mengisi data, Aman dijalankan berulang."

    @transaction.atomic
    def handle(self, *args, **options):
        Profil.objects.update_or_create(pk=1, defaults=PROFIL)

        for model in (Statistik, Pengurus, Layanan, Berita, Agenda, Tautan):
            model.objects.all().delete()

        for i, (label, angka) in enumerate(STATISTIK, start=1):
            Statistik.objects.create(label=label, angka=angka, urutan=i)

        for n, (nama, jabatan) in enumerate(PENGURUS, start=1):
            Pengurus.objects.create(nama=nama, jabatan=jabatan, urutan=n)

        for d, (nama, deskripsi) in enumerate(LAYANAN, start=1):
            Layanan.objects.create(nama=nama, deskripsi=deskripsi, urutan=d)

        sekarang = timezone.now()
        for i, (judul, ringkasan, isi) in enumerate(BERITA):
            Berita.objects.create(
                judul=judul,
                ringkasan=ringkasan,
                isi=isi,
                tanggal_terbit=sekarang - timedelta(days=i),
            )

        for judul, deskripsi,hari, lokasi in AGENDA:
            Agenda.objects.create(
                judul=judul,
                deskripsi=deskripsi,
                tanggal_mulai=sekarang + timedelta(days=hari),
                lokasi=lokasi,
            )

        for i, (nama, url) in enumerate(TAUTAN, start=1):
            Tautan.objects.create(nama=nama, url=url, urutan=i)

        self.stdout.write(self.style.SUCCESS("Data berhasil diisi."))