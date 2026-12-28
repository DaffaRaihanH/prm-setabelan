from django.urls import path
from rest_framework.routers import SimpleRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .views import (
    AgendaViewSet,
    BerandaView,
    BeritaKelolaViewSet,
    BeritaViewSet,
    LayananViewSet,
    PengurusViewSet,
    PesanCreateView,
    PesanKelolaViewSet,
    ProfilView,
    TautanViewSet,
)

router = SimpleRouter()
router.register("pengurus", PengurusViewSet, basename="pengurus")
router.register("amal-usaha", LayananViewSet, basename="amal-usaha")
router.register("berita", BeritaViewSet, basename="berita")
router.register("agenda", AgendaViewSet, basename="agenda")
router.register("tautan", TautanViewSet, basename="tautan")
router.register("kelola/berita", BeritaKelolaViewSet, basename="kelola-berita")
router.register("kelola/pesan", PesanKelolaViewSet, basename="kelola-pesan")

urlpatterns = [
    path("beranda/", BerandaView.as_view(), name="beranda"),
    path("profil/", ProfilView.as_view(), name="profil"),
    path("pesan/", PesanCreateView.as_view(), name="pesan"),
    path("auth/token/", TokenObtainPairView.as_view(), name="token"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
] + router.urls
