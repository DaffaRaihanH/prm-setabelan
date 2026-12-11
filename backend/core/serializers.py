from rest_framework import serializers
from .models import Profil, Pengurus, Berita, Agenda, Tautan, Statistik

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