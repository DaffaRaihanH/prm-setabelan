from django.urls import path
from .views import Beranda

urlpatterns = [
    path("beranda/", Beranda.as_view(), name="beranda")
]