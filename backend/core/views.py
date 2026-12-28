from django.utils import timezone
from rest_framework import mixins, viewsets
from rest_framework.filters import SearchFilter
from rest_framework.generics import CreateAPIView
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from .models import Agenda, Berita, Layanan, Pengurus, Pesan, Profil, Tautan
from .permissions import IsStaf
from .serializers import (
    AgendaSerializer,
    BeritaDetailSerializer,
    BeritaKelolaSerializer,
    BeritaRingkasSerializer,
    LayananDetailSerializer,
    LayananRingkasSerializer,
    PengurusSerializer,
    PesanKelolaSerializer,
    PesanSerializer,
    ProfilSerializer,
    TautanSerializer,
)


class BerandaView(APIView):
    """Semua bahan halaman beranda dalam satu panggilan."""

    def get(self, request):
        ctx = {"request": request}
        profil = Profil.objects.first()
        return Response({
            "profil": ProfilSerializer(profil, context=ctx).data if profil else None,
            "statistik": profil.angka_penting() if profil else [],
            "amal_usaha": LayananRingkasSerializer(Layanan.objects.all()[:3], many=True, context=ctx).data,
            "berita": BeritaRingkasSerializer(Berita.objects.terbit()[:3], many=True, context=ctx).data,
            "agenda": AgendaSerializer(
                Agenda.objects.filter(tanggal_mulai__gte=timezone.now())[:3], many=True
            ).data,
            "tautan": TautanSerializer(Tautan.objects.all(), many=True).data,
        })


class ProfilView(APIView):
    """Profil organisasi (satu objek, bukan list)."""

    def get(self, request):
        profil = Profil.objects.first()
        if profil is None:
            return Response(None)
        return Response(ProfilSerializer(profil, context={"request": request}).data)


class PengurusViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer
    pagination_class = None


class LayananViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Layanan.objects.all()
    lookup_field = "slug"
    pagination_class = None

    def get_serializer_class(self):
        if self.action == "retrieve":
            return LayananDetailSerializer
        return LayananRingkasSerializer


class BeritaViewSet(viewsets.ReadOnlyModelViewSet):
    """Berita terbit saja. ?search= mencari di judul dan isi."""

    lookup_field = "slug"
    filter_backends = [SearchFilter]
    search_fields = ["judul", "isi"]

    def get_queryset(self):
        # dihitung per permintaan, bukan sekali saat server menyala
        return Berita.objects.terbit()

    def get_serializer_class(self):
        if self.action == "retrieve":
            return BeritaDetailSerializer
        return BeritaRingkasSerializer


class AgendaViewSet(viewsets.ReadOnlyModelViewSet):
    """?waktu=akan-datang (terdekat dulu) atau ?waktu=selesai (terbaru dulu)."""

    serializer_class = AgendaSerializer
    pagination_class = None

    def get_queryset(self):
        qs = Agenda.objects.all()
        waktu = self.request.query_params.get("waktu")
        sekarang = timezone.now()
        if waktu == "akan-datang":
            qs = qs.filter(tanggal_mulai__gte=sekarang).order_by("tanggal_mulai")
        elif waktu == "selesai":
            qs = qs.filter(tanggal_mulai__lt=sekarang).order_by("-tanggal_mulai")
        return qs


class TautanViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Tautan.objects.all()
    serializer_class = TautanSerializer
    pagination_class = None


class PesanCreateView(CreateAPIView):
    """Pengunjung mengirim pesan lewat formulir kontak (dibatasi 5/jam)."""

    serializer_class = PesanSerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "kontak"


class BeritaKelolaViewSet(viewsets.ModelViewSet):
    """CRUD berita untuk dashboard (termasuk draf). Hanya staf."""

    queryset = Berita.objects.all()
    serializer_class = BeritaKelolaSerializer
    permission_classes = [IsStaf]
    filter_backends = [SearchFilter]
    search_fields = ["judul", "ringkasan"]


class PesanKelolaViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    """Pesan masuk: lihat, tandai dibaca, hapus. Hanya staf."""

    queryset = Pesan.objects.all()
    serializer_class = PesanKelolaSerializer
    permission_classes = [IsStaf]
