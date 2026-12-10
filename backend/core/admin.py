from django.contrib import admin
from .models import Profil, Pengurus, Layanan, Berita, Agenda, Pesan, Tautan, Statistik

@admin.register(Profil)
class ProfilAdmin(admin.ModelAdmin):
    def has_add_permission(self, request):
        return not Profil.objects.exists()

@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ("nama", "jabatan", "urutan")

@admin.register(Layanan)
class LayananAdmin(admin.ModelAdmin):
    list_display = ("nama", "urutan")

@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ("judul", "dipublikasikan", "tanggal_terbit")
    search_fields = ("judul",)

@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
    list_display = ("judul", "tanggal_mulai", "lokasi")

@admin.register(Pesan)
class PesanAdmin(admin.ModelAdmin):
    list_display = ("nama", "email", "dibuat", "dibaca")

@admin.register(Tautan)
class TautanAdmin(admin.ModelAdmin):
    list_display = ("nama", "url", "urutan")

@admin.register(Statistik)
class StatistikAdmin(admin.ModelAdmin):
    list_display = ("label", "angka", "urutan")