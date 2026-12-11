from django.utils import timezone
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.generics import ListAPIView, RetrieveAPIView
from rest_framework.filters import SearchFilter

from .models import Profil, Pengurus, Berita, Agenda, Tautan, Statistik
from .serializers import (
    ProfilSerializer,
    StatistikSerializer,
    BeritaRingkasSerializer,
    TautanSerializer,
    AgendaSerializer,
    PengurusSerializer,
    BeritaDetailSerializer,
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