from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import OrderViewSet, OrderItemViewSet, DeliveryTrackingViewSet

router = DefaultRouter()
router.register(r'ordenes', OrderViewSet, basename='order')
router.register(r'items', OrderItemViewSet, basename='orderitem')
router.register(r'tracking', DeliveryTrackingViewSet, basename='tracking')

urlpatterns = [
    path('', include(router.urls)),
]
