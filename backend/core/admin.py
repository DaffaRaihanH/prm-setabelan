from django.contrib import admin

from .models import Agenda, Berita, Layanan, Pengurus, Pesan, Profil, Tautan

admin.site.site_header = "Admin Website PRM Setabelan"
admin.site.site_title = "Admin PRM Setabelan"
admin.site.index_title = "Kelola konten website"


@admin.register(Profil)
class ProfilAdmin(admin.ModelAdmin):
    list_display = ("nama", "jenis", "organisasi_induk")

    def has_add_permission(self, request):
        return not Profil.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ("nama", "jabatan", "periode", "urutan")
    search_fields = ("nama", "jabatan")
    list_filter = ("periode",)


@admin.register(Layanan)
class LayananAdmin(admin.ModelAdmin):
    list_display = ("nama", "urutan")
    search_fields = ("nama", "ringkasan")
    prepopulated_fields = {"slug": ("nama",)}


@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ("judul", "dipublikasikan", "tanggal_terbit")
    list_filter = ("dipublikasikan",)
    search_fields = ("judul", "isi")
    prepopulated_fields = {"slug": ("judul",)}
    date_hierarchy = "tanggal_terbit"


@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
    list_display = ("judul", "tanggal_mulai", "lokasi")
    list_filter = ("tanggal_mulai",)
    search_fields = ("judul", "lokasi")


@admin.register(Pesan)
class PesanAdmin(admin.ModelAdmin):
    list_display = ("nama", "email", "subjek", "dibuat", "dibaca")
    list_filter = ("dibaca",)
    search_fields = ("nama", "email", "subjek")
    readonly_fields = ("nama", "email", "subjek", "isi", "dibuat")

    def has_add_permission(self, request):
        return False


@admin.register(Tautan)
class TautanAdmin(admin.ModelAdmin):
    list_display = ("nama", "url", "urutan")
