from django.db import models
from django.utils import timezone
from django.utils.text import slugify

class Profil(models.Model):
    nama = models.CharField(max_length=150)
    tagline = models.CharField(max_length=500, blank=True)
    tahun_pendirian = models.PositiveIntegerField(null=True, blank=True)
    sejarah = models.TextField(blank=True)
    visi = models.TextField(blank=True)
    misi = models.TextField(blank=True)
    alamat = models.TextField(blank=True)
    email = models.EmailField(blank=True)
    telepon = models.CharField(max_length=30, blank=True)
    logo = models.ImageField(upload_to="logo-prm/", blank=True)
    foto_hero = models.ImageField(upload_to="hero/", blank=True)
    periode = models.CharField(max_length=50, blank=True)
    nomor_sk = models.CharField(max_length=100, blank=True)

    class Meta:
        verbose_name_plural = "Profil-PRM"

    def save(self, *args, **kwargs):
        self.pk = 1
        super().save(*args, **kwargs)

    def __str__(self):
        return self.nama

class Pengurus(models.Model):
    nama = models.CharField(max_length=500)
    jabatan = models.CharField(max_length=200)
    foto = models.ImageField(upload_to="pengurus-prm/", blank=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "nama"]
        verbose_name_plural = "Pengurus-PRM"

    def __str__(self):
        return f"{self.nama} - {self.jabatan}"

class Layanan(models.Model):
    nama = models.CharField(max_length=500)
    deskripsi = models.TextField(blank=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "nama"]
        verbose_name_plural = "Layanan-PRM"

    def __str__(self):
        return self.nama

class Berita(models.Model):
    judul = models.CharField(max_length=500)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    ringkasan = models.CharField(max_length=500, blank=True)
    isi = models.TextField()
    gambar = models.ImageField(upload_to="berita-prm/", blank=True)
    dipublikasikan = models.BooleanField(default=True)
    tanggal_terbit = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ["-tanggal_terbit"]
        verbose_name_plural = "Berita-PRM"

    def save(self, *args, **kwargs):
        if not self.slug:
            dasar = slugify(self.judul)[:200] or "berita"
            slug, n = dasar, 2
            while Berita.objects.filter(slug=slug).exists():
                slug = f"{dasar}-{n}"
                n += 1
            self.slug = slug
        super().save(*args, **kwargs)

    def __str__(self):
        return self.judul

class Agenda(models.Model):
    judul = models.CharField(max_length=500)
    deskripsi = models.TextField(blank=True)
    tanggal_mulai = models.DateTimeField()
    lokasi = models.CharField(max_length=200, blank=True)

    class Meta:
        ordering = ["tanggal_mulai"]
        verbose_name_plural = "Agenda-PRM"

    def __str__(self):
        return self.judul

class Pesan(models.Model):
    nama = models.CharField(max_length=500)
    email = models.EmailField()
    isi = models.TextField()
    dibuat = models.DateTimeField(auto_now_add=True)
    dibaca = models.BooleanField(default=False)

    class Meta:
        ordering = ["-dibuat"]
        verbose_name_plural = "Pesan"

    def __str__(self):
        return f"{self.nama} ({self.dibuat:%d-%m-%Y})"

class Tautan(models.Model):
    nama = models.CharField(max_length=80)
    url = models.URLField()
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "nama"]
        verbose_name_plural = "Tautan"

    def __str__(self):
        return self.nama

class Statistik(models.Model):
    label = models.CharField(max_length=60)
    angka = models.PositiveIntegerField()
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan"]
        verbose_name_plural = "Statistik-PRM"

    def __str__(self):
        return f"{self.label}: {self.angka}"