from django.db import models
from django.utils import timezone
from django.utils.text import slugify


def buat_slug_unik(model, teks, pk=None):
    dasar = slugify(teks)[:200] or "item"
    slug, n = dasar, 2
    qs = model.objects.all()
    if pk:
        qs = qs.exclude(pk=pk)
    while qs.filter(slug=slug).exists():
        slug = f"{dasar}-{n}"
        n += 1
    return slug


class Profil(models.Model):
    """Hanya boleh ada 1 baris."""

    JENIS = [
        ("prm", "PRM"),
        ("aum_pendidikan", "AUM pendidikan"),
        ("aum_kesehatan", "AUM kesehatan"),
        ("aum_sosial", "AUM sosial"),
        ("aum_ekonomi", "AUM ekonomi"),
        ("aum_lainnya", "AUM lainnya"),
    ]

    nama = models.CharField(max_length=150)
    nama_singkat = models.CharField(max_length=60, blank=True)
    jenis = models.CharField(max_length=20, choices=JENIS, default="prm")
    organisasi_induk = models.CharField(max_length=150, blank=True)
    tagline = models.CharField(max_length=500, blank=True)
    tentang = models.TextField(blank=True)
    sejarah = models.TextField(blank=True)
    visi = models.TextField(blank=True)
    misi = models.TextField(blank=True, help_text="Satu misi per baris.")
    alamat = models.TextField(blank=True)
    telepon = models.CharField(max_length=30, blank=True)
    email = models.EmailField(blank=True)
    jam_layanan = models.CharField(max_length=200, blank=True)
    tahun_pendirian = models.PositiveIntegerField(null=True, blank=True)
    periode = models.CharField(max_length=50, blank=True)
    nomor_sk = models.CharField(max_length=100, blank=True)
    logo = models.ImageField(upload_to="logo-prm/", blank=True)
    foto_hero = models.ImageField(upload_to="hero/", blank=True)
    angka_1_label = models.CharField(max_length=60, blank=True)
    angka_1_nilai = models.CharField(max_length=30, blank=True)
    angka_2_label = models.CharField(max_length=60, blank=True)
    angka_2_nilai = models.CharField(max_length=30, blank=True)
    angka_3_label = models.CharField(max_length=60, blank=True)
    angka_3_nilai = models.CharField(max_length=30, blank=True)

    class Meta:
        verbose_name_plural = "Profil"

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    def angka_penting(self):
        hasil = []
        for i in (1, 2, 3):
            label = getattr(self, f"angka_{i}_label")
            nilai = getattr(self, f"angka_{i}_nilai")
            if label and nilai:
                hasil.append({"label": label, "angka": nilai})
        return hasil

    def __str__(self):
        return self.nama


class Pengurus(models.Model):
    nama = models.CharField(max_length=200)
    jabatan = models.CharField(max_length=200)
    periode = models.CharField(max_length=30, blank=True)
    foto = models.ImageField(upload_to="pengurus-prm/", blank=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "nama"]
        verbose_name_plural = "Pengurus"

    def __str__(self):
        return f"{self.nama} - {self.jabatan}"


class Layanan(models.Model):
    nama = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    ringkasan = models.CharField(max_length=300, blank=True)
    deskripsi = models.TextField(blank=True)
    gambar = models.ImageField(upload_to="layanan-prm/", blank=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "nama"]
        verbose_name_plural = "Amal Usaha"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = buat_slug_unik(Layanan, self.nama, self.pk)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.nama


class BeritaQuerySet(models.QuerySet):
    def terbit(self):
        """Hanya berita terbit yang tanggalnya sudah tiba."""
        return self.filter(dipublikasikan=True, tanggal_terbit__lte=timezone.now())


class Berita(models.Model):
    judul = models.CharField(max_length=300)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    ringkasan = models.CharField(max_length=500, blank=True)
    isi = models.TextField()
    gambar = models.ImageField(upload_to="berita-prm/", blank=True)
    dipublikasikan = models.BooleanField(default=True)
    tanggal_terbit = models.DateTimeField(default=timezone.now)

    objects = BeritaQuerySet.as_manager()

    class Meta:
        ordering = ["-tanggal_terbit"]
        verbose_name_plural = "Berita"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = buat_slug_unik(Berita, self.judul, self.pk)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.judul


class Agenda(models.Model):
    judul = models.CharField(max_length=300)
    deskripsi = models.TextField(blank=True)
    tanggal_mulai = models.DateTimeField()
    lokasi = models.CharField(max_length=200, blank=True)

    class Meta:
        ordering = ["tanggal_mulai"]
        verbose_name_plural = "Agenda"

    def __str__(self):
        return self.judul


class Pesan(models.Model):
    nama = models.CharField(max_length=200)
    email = models.EmailField()
    subjek = models.CharField(max_length=150)
    isi = models.TextField()
    dibuat = models.DateTimeField(auto_now_add=True)
    dibaca = models.BooleanField(default=False)

    class Meta:
        ordering = ["-dibuat"]
        verbose_name_plural = "Pesan"

    def __str__(self):
        return f"{self.nama}: {self.subjek}"


class Tautan(models.Model):
    nama = models.CharField(max_length=80)
    url = models.URLField()
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "nama"]
        verbose_name_plural = "Tautan"

    def __str__(self):
        return self.nama
