from django.urls import path
from .views import Beranda, ProfilPRM

urlpatterns = [
    path("beranda/", Beranda.as_view(), name="beranda"),
    path("profil/", ProfilPRM.as_view(), name="profil"),
]