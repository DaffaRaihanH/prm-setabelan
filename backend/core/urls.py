from django.urls import path
from rest_framework.routers import SimpleRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import (BerandaPRM, ProfilPRM, PengurusPRM, BeritaListViewPRM, BeritaDetailViewPRM,
                     AgendaViewPRM, BuatPesanPRM, KelolaBeritaPRM, KelolaPesanPRM)

router = SimpleRouter()
router.register("kelola/berita", KelolaBeritaPRM, basename="kelola-berita")
router.register("kelola/pesan", KelolaPesanPRM, basename="kelola-pesan")

urlpatterns = [
    path("beranda/", BerandaPRM.as_view(), name="beranda"),
    path("profil/", ProfilPRM.as_view(), name="profil"),
    path("pengurus/", PengurusPRM.as_view(), name="pengurus"),
    path("berita/", BeritaListViewPRM.as_view(), name="berita-list"),
    path("berita/<slug:slug>/", BeritaDetailViewPRM.as_view(), name="berita-detail"),
    path("agenda/", AgendaViewPRM.as_view(), name="agenda"),
    path("pesan/", BuatPesanPRM.as_view(), name="pesan"),
    path("auth/token/", TokenObtainPairView.as_view(), name="token"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
] + router.urls