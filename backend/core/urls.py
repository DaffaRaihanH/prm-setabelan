from django.urls import path
from .views import BerandaPRM, ProfilPRM, PengurusPRM

urlpatterns = [
    path("beranda/", BerandaPRM.as_view(), name="beranda"),
    path("profil/", ProfilPRM.as_view(), name="profil"),
    path("pengurus/", PengurusPRM.as_view(), name="pengurus"),
]