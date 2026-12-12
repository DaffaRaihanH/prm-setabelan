from django.utils import timezone
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.generics import ListAPIView, RetrieveAPIView, CreateAPIView
from rest_framework.filters import SearchFilter
from rest_framework.throttling import ScopedRateThrottle
from rest_framework import mixins, viewsets
from rest_framework.permissions import IsAdminUser

from .models import Profil, Pengurus, Berita, Agenda, Tautan, Statistik, Pesan
from .serializers import (
    ProfilSerializer,
    StatistikSerializer,
    BeritaRingkasSerializer,
    TautanSerializer,
    AgendaSerializer,
    PengurusSerializer,
    BeritaDetailSerializer,
    PesanSerializer,
    KelolaBeritaPRMSerializer,
    KelolaPesanPRMSerializer,
)

class BerandaPRM(APIView):
    def get(self, request):
        ctx = {"request": request}
        profil = Profil.objects.first()
        berita = Berita.objects.filter(dipublikasikan=True)[:3]
        agenda = Agenda.objects.filter(tanggal_mulai__gte=timezone.now())[:3]

        return Response({
            "profil": ProfilSerializer(profil, context=ctx).data if profil else None,
            "statistik": StatistikSerializer(Statistik.objects.all(), many=True).data,
            "berita": BeritaRingkasSerializer(berita, many=True, context=ctx).data,
            "agenda": AgendaSerializer(agenda, many=True).data,
            "tautan": TautanSerializer(Tautan.objects.all(), many=True).data,
        })

class ProfilPRM(APIView):
    def get(self, request):
        profil = Profil.objects.first()
        if profil is None:
            return Response(None)
        return Response(ProfilSerializer(profil, context={"request": request}).data)

class PengurusPRM(ListAPIView):
    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer
    pagination_class = None

class BeritaListViewPRM(ListAPIView):  # Daftar berita yang terbit
    queryset = Berita.objects.filter(dipublikasikan=True)
    serializer_class = BeritaRingkasSerializer
    filter_backends = [SearchFilter]
    search_fields = ["judul", "ringkasan", "isi"]

class BeritaDetailViewPRM(RetrieveAPIView):    # Satu berita berdasarkan slug
    queryset = Berita.objects.filter(dipublikasikan=True)
    serializer_class = BeritaDetailSerializer
    lookup_field = "slug"

class AgendaViewPRM(ListAPIView):
    serializer_class = AgendaSerializer

    def get_queryset(self):
        qs = Agenda.objects.all()
        waktu = self.request.query_params.get("waktu")
        if waktu == "mendatang":
            qs = qs.filter(tanggal_mulai__gte=timezone.now())
        elif waktu == "berlalu":
            qs = qs.filter(tanggal_mulai__it=timezone.now()).order_by("-tanggal_mulai")
        return qs

class BuatPesanPRM(CreateAPIView):
    serializer_class = PesanSerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "kontak"

class KelolaBeritaPRM(viewsets.ModelViewSet):
    queryset = Berita.objects.all()
    serializer_class = KelolaBeritaPRMSerializer
    permission_classes = [IsAdminUser]
    filter_backends = [SearchFilter]
    search_fields = ["judul", "ringkasan"]

class KelolaPesanPRM(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):

    queryset = Pesan.objects.all()
    serializer_class = KelolaPesanPRMSerializer
    permission_classes = [IsAdminUser]