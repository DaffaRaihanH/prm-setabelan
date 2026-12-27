from rest_framework import serializers

from .models import Agenda, Berita, Layanan, Pengurus, Pesan, Profil, Tautan


class ProfilSerializer(serializers.ModelSerializer):
    jenis_label = serializers.CharField(source="get_jenis_display", read_only=True)
    misi_daftar = serializers.SerializerMethodField()
    angka_penting = serializers.SerializerMethodField()

    class Meta:
        model = Profil
        fields = [
            "nama", "nama_singkat", "jenis", "jenis_label", "organisasi_induk",
            "tagline", "tentang", "sejarah", "visi", "misi", "misi_daftar",
            "alamat", "telepon", "email", "jam_layanan", "tahun_pendirian",
            "periode", "nomor_sk", "logo", "foto_hero", "angka_penting",
        ]

    def get_misi_daftar(self, obj):
        return [b.strip() for b in obj.misi.splitlines() if b.strip()]

    def get_angka_penting(self, obj):
        return obj.angka_penting()


class PengurusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pengurus
        fields = ["id", "nama", "jabatan", "periode", "foto", "urutan"]


class LayananRingkasSerializer(serializers.ModelSerializer):
    class Meta:
        model = Layanan
        fields = ["id", "nama", "slug", "ringkasan", "gambar"]


class LayananDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = Layanan
        fields = ["id", "nama", "slug", "ringkasan", "deskripsi", "gambar"]


class BeritaRingkasSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = ["id", "judul", "slug", "ringkasan", "gambar", "tanggal_terbit"]


class BeritaDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = ["id", "judul", "slug", "ringkasan", "isi", "gambar", "tanggal_terbit"]


class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = ["id", "judul", "deskripsi", "tanggal_mulai", "lokasi"]


class TautanSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tautan
        fields = ["id", "nama", "url"]


class PesanSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pesan
        fields = ["nama", "email", "subjek", "isi"]

    def validate_isi(self, value):
        value = value.strip()
        if len(value) < 20:
            raise serializers.ValidationError("Pesan minimal 20 karakter.")
        return value


class BeritaKelolaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = [
            "id", "judul", "slug", "ringkasan", "isi", "gambar",
            "dipublikasikan", "tanggal_terbit",
        ]
        read_only_fields = ["slug"]


class PesanKelolaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pesan
        fields = ["id", "nama", "email", "subjek", "isi", "dibuat", "dibaca"]
        read_only_fields = ["nama", "email", "subjek", "isi", "dibuat"]
