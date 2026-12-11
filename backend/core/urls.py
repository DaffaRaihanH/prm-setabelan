from django.urls import path
from .views import BerandaPRM, ProfilPRM, PengurusPRM, BeritaListViewPRM, BeritaDetailViewPRM

urlpatterns = [
    path("beranda/", BerandaPRM.as_view(), name="beranda"),
    path("profil/", ProfilPRM.as_view(), name="profil"),
    path("pengurus/", PengurusPRM.as_view(), name="pengurus"),
    path("berita/", BeritaListViewPRM.as_view(), name="berita-list"),
    path("berita/<slug:slug>/", BeritaDetailViewPRM.as_view(), name="berita-detail"),
]
