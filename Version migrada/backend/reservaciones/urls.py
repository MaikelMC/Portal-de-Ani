from django.urls import path, include
from rest_framework.routers import SimpleRouter

from .views import (
    ReservacionViewSet,
    MesaViewSet,
    DisponibilidadViewSet,
    FechaEspecialViewSet
)

router = SimpleRouter()
router.register(r'reservaciones', ReservacionViewSet, basename='reservacion')
router.register(r'mesas', MesaViewSet, basename='mesa')
router.register(r'disponibilidad', DisponibilidadViewSet, basename='disponibilidad')
router.register(r'fechas-especiales', FechaEspecialViewSet, basename='fecha-especial')

urlpatterns = [
    path('', include(router.urls)),
]
