from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.utils import timezone
from rest_framework.test import APITestCase

from .models import Agenda, Berita, Layanan, Pesan

User = get_user_model()

PESAN_VALID = {
    "nama": "Budi",
    "email": "budi@example.com",
    "subjek": "Tanya kegiatan",
    "isi": "Assalamu'alaikum, saya ingin menanyakan jadwal pengajian rutin.",
}


class EndpointPublikTests(APITestCase):
    def test_semua_endpoint_publik_200(self):
        for url in [
            "/api/beranda/", "/api/profil/", "/api/pengurus/", "/api/amal-usaha/",
            "/api/berita/", "/api/agenda/", "/api/tautan/",
        ]:
            with self.subTest(url=url):
                self.assertEqual(self.client.get(url).status_code, 200)

    def test_berita_draf_dan_masa_depan_tidak_tampil(self):
        terbit = Berita.objects.create(judul="Berita Terbit", isi="isi")
        draf = Berita.objects.create(judul="Berita Draf", isi="isi", dipublikasikan=False)
        depan = Berita.objects.create(
            judul="Berita Besok", isi="isi",
            tanggal_terbit=timezone.now() + timedelta(days=1),
        )
        r = self.client.get("/api/berita/")
        self.assertEqual(r.data["count"], 1)
        self.assertEqual(self.client.get(f"/api/berita/{terbit.slug}/").status_code, 200)
        self.assertEqual(self.client.get(f"/api/berita/{draf.slug}/").status_code, 404)
        self.assertEqual(self.client.get(f"/api/berita/{depan.slug}/").status_code, 404)

    def test_berita_6_per_halaman_dan_pencarian(self):
        for i in range(7):
            Berita.objects.create(judul=f"Berita {i}", isi="isi")
        Berita.objects.create(judul="Pengajian Rutin", isi="isi")
        r = self.client.get("/api/berita/")
        self.assertEqual(r.data["count"], 8)
        self.assertEqual(len(r.data["results"]), 6)
        r = self.client.get("/api/berita/?search=pengajian")
        self.assertEqual(r.data["count"], 1)

    def test_slug_berita_unik_untuk_judul_sama(self):
        a = Berita.objects.create(judul="Judul Sama", isi="isi")
        b = Berita.objects.create(judul="Judul Sama", isi="isi")
        self.assertNotEqual(a.slug, b.slug)

    def test_detail_layanan_dan_slug_tidak_ada(self):
        lay = Layanan.objects.create(nama="Pengajian Rutin")
        self.assertEqual(self.client.get(f"/api/amal-usaha/{lay.slug}/").status_code, 200)
        self.assertEqual(self.client.get("/api/amal-usaha/tidak-ada/").status_code, 404)

    def test_filter_waktu_agenda(self):
        Agenda.objects.create(judul="Depan", tanggal_mulai=timezone.now() + timedelta(days=3))
        Agenda.objects.create(judul="Lalu", tanggal_mulai=timezone.now() - timedelta(days=3))
        depan = self.client.get("/api/agenda/?waktu=akan-datang")
        lalu = self.client.get("/api/agenda/?waktu=selesai")
        self.assertEqual([a["judul"] for a in depan.data], ["Depan"])
        self.assertEqual([a["judul"] for a in lalu.data], ["Lalu"])


class PesanKontakTests(APITestCase):
    def setUp(self):
        cache.clear()  # reset hitungan throttling

    def test_pesan_valid_201(self):
        r = self.client.post("/api/pesan/", PESAN_VALID, format="json")
        self.assertEqual(r.status_code, 201)
        self.assertEqual(Pesan.objects.count(), 1)

    def test_pesan_tidak_valid_400(self):
        r = self.client.post("/api/pesan/", {**PESAN_VALID, "isi": "pendek"}, format="json")
        self.assertEqual(r.status_code, 400)
        self.assertIn("isi", r.data)
        self.assertEqual(Pesan.objects.count(), 0)

    def test_throttling_pesan(self):
        for _ in range(5):
            self.assertEqual(self.client.post("/api/pesan/", PESAN_VALID, format="json").status_code, 201)
        self.assertEqual(self.client.post("/api/pesan/", PESAN_VALID, format="json").status_code, 429)


class AuthDanKelolaTests(APITestCase):
    def setUp(self):
        self.staf = User.objects.create_user("staf", password="rahasia123", is_staff=True)
        self.biasa = User.objects.create_user("biasa", password="rahasia123")

    def _token(self, username):
        r = self.client.post(
            "/api/auth/token/", {"username": username, "password": "rahasia123"}, format="json"
        )
        return r.data["access"]

    def test_login_salah_401(self):
        r = self.client.post("/api/auth/token/", {"username": "staf", "password": "salah"}, format="json")
        self.assertEqual(r.status_code, 401)

    def test_kelola_tanpa_token_401(self):
        self.assertEqual(self.client.get("/api/kelola/berita/").status_code, 401)
        self.assertEqual(self.client.get("/api/kelola/pesan/").status_code, 401)

    def test_non_staf_403(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self._token('biasa')}")
        self.assertEqual(self.client.get("/api/kelola/berita/").status_code, 403)

    def test_staf_dengan_token_membuat_berita_201(self):
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self._token('staf')}")
        r = self.client.post(
            "/api/kelola/berita/",
            {"judul": "Berita Baru", "isi": "isi", "dipublikasikan": False},
            format="json",
        )
        self.assertEqual(r.status_code, 201)
        # draf terlihat di kelola tetapi tidak di API publik
        self.assertEqual(self.client.get("/api/kelola/berita/").data["count"], 1)
        self.assertEqual(self.client.get("/api/berita/").data["count"], 0)

    def test_staf_menandai_pesan_dibaca(self):
        p = Pesan.objects.create(nama="A", email="a@example.com", subjek="S", isi="x" * 25)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self._token('staf')}")
        r = self.client.patch(f"/api/kelola/pesan/{p.pk}/", {"dibaca": True}, format="json")
        self.assertEqual(r.status_code, 200)
        p.refresh_from_db()
        self.assertTrue(p.dibaca)
