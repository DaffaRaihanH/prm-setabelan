from django.contrib.auth import get_user_model
from django.core.cache import cache
from rest_framework.test import APITestCase

from .models import Berita, Pesan

User = get_user_model()

VALID = {
    "nama": "admin",
    "email": "adminprm@gmail.com",
    "isi": "Halo, ini adalah test",
}

class BerandadanBeritaTest(APITestCase):
    def test_beranda_kosong_200(self):
        r = self.client.get("/api/beranda/")
        self.assertEqual(r.status_code, 200)
        self.assertIsNone(r.data["profil"])
        self.assertEqual(r.data["berita"], [])

    def test_daftar_berita_terpublikasi(self):
        Berita.objects.create(judul="Berita Terbit", isi="isi", dipublikasikan=True)
        Berita.objects.create(judul="Berita Draft", isi="isi", dipublikasikan=False)
        r = self.client.get("/api/berita/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data["count"], 1)

    def test_cari_berita(self):
        Berita.objects.create(judul="Pengajian Rutin", isi="isi")
        Berita.objects.create(judul="Bakti Sosial", isi="isi")
        r = self.client.get("/api/berita/?search=pengajian")
        self.assertEqual(r.data["count"], 1)

    def test_detail_berita_dan_slug_tidak_ada(self):
        b = Berita.objects.create(judul="Berita Satu", isi="isi lengkap")
        self.assertEqual(self.client.get(f"/api/berita/{b.slug}/").status_code, 200)
        self.assertEqual(self.client.get("/api/berita/slug-ngawur/").status_code, 404)


class PesanKontakTests(APITestCase):
    def setUp(self):
        cache.clear()  # reset hitungan throttling

    def test_kirim_pesan_valid(self):
        r = self.client.post("/api/pesan/", VALID, format="json")
        self.assertEqual(r.status_code, 201)
        self.assertEqual(Pesan.objects.count(), 1)

    def test_pesan_terlalu_pendek_ditolak(self):
        data = {**VALID, "isi": "pendek"}
        r = self.client.post("/api/pesan/", data, format="json")
        self.assertEqual(r.status_code, 400)
        self.assertEqual(Pesan.objects.count(), 0)

    def test_throttling_pesan(self):
        for _ in range(5):
            self.assertEqual(
                self.client.post("/api/pesan/", VALID, format="json").status_code,
                201,
            )
        r = self.client.post("/api/pesan/", VALID, format="json")
        self.assertEqual(r.status_code, 429)


class AuthDanKelolaTests(APITestCase):
    def setUp(self):
        self.staf = User.objects.create_user("staf", password="rahasia123", is_staff=True)
        self.biasa = User.objects.create_user("biasa", password="rahasia123")

    def test_login_memberi_token(self):
        r = self.client.post(
            "/api/auth/token/", {"username": "staf", "password": "rahasia123"}, format="json"
        )
        self.assertEqual(r.status_code, 200)
        self.assertIn("access", r.data)

    def test_login_password_salah_ditolak(self):
        r = self.client.post(
            "/api/auth/token/", {"username": "staf", "password": "salah"}, format="json"
        )
        self.assertEqual(r.status_code, 401)

    def test_kelola_tanpa_login_ditolak(self):
        r = self.client.get("/api/kelola/berita/")
        self.assertIn(r.status_code, (401, 403))

    def test_kelola_user_biasa_ditolak(self):
        self.client.force_authenticate(self.biasa)
        self.assertEqual(self.client.get("/api/kelola/berita/").status_code, 403)

    def test_staf_bisa_membuat_dan_melihat_draf(self):
        self.client.force_authenticate(self.staf)
        r = self.client.post(
            "/api/kelola/berita/",
            {"judul": "Berita Baru", "isi": "isi", "dipublikasikan": False},
            format="json",
        )
        self.assertEqual(r.status_code, 201)
        r = self.client.get("/api/kelola/berita/")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data["count"], 1)
        # draf tidak boleh muncul di API publik
        self.assertEqual(self.client.get("/api/berita/").data["count"], 0)