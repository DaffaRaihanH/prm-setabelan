from rest_framework import serializers
from .models import Profil, Pengurus, Berita, Agenda, Tautan, Statistik, Pesan

class ProfilSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profil
        fields = [
            "nama", "tagline", "tahun_pendirian", "sejarah", "visi", "misi",
            "alamat", "email", "telepon", "logo", "foto_hero", 
            "periode", "nomor_sk"
        ]

class BeritaRingkasSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = ["id", "judul", "slug", "ringkasan", "gambar", "tanggal_terbit"]

class StatistikSerializer(serializers.ModelSerializer):
    class Meta:
        model = Statistik
        fields = ["label", "angka"]

class TautanSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tautan
        fields = ["nama", "url"]

class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = ["id", "judul", "deskripsi", "tanggal_mulai", "lokasi"]

class PengurusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pengurus
        fields = ["id", "nama", "jabatan", "foto", "urutan"]

class BeritaDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = ["id", "judul", "slug", "ringkasan", "isi", "gambar", "tanggal_terbit"]

class PesanSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pesan
        fields = ["nama", "email", "isi"]

    def validate_isi(self, value):
        if len(value) < 10:
            raise serializers.ValidationError("Pesan harus berisi minimal 10 karakter.")
        return value

class KelolaBeritaPRMSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = [
            "id", 'judul', "slug", "ringkasan", "isi", "gambar", "dipublikasikan", "tanggal_terbit",
        ]
        read_only_fields = ["slug"]

class KelolaPesanPRMSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pesan
        fields = ["id", "nama", "email", "isi", "dibuat", "dibaca"]
        read_only_fields = ["nama", "email", "isi","dibuat"]