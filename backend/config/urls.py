from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from accounts.views import MeView, RegisterView
from accounts.social_views import GoogleLogin, LinkedInLogin
from articles.views import (
    ArticleViewSet,
    CommentViewSet,
    LikeToggleView,
    ReviewViewSet,
)
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView


router = DefaultRouter()
router.register(r"articles", ArticleViewSet, basename="article")
router.register(r"comments", CommentViewSet, basename="comment")
router.register(r"reviews", ReviewViewSet, basename="review")


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/register/", RegisterView.as_view(), name="register"),
    path("api/auth/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/auth/me/", MeView.as_view(), name="me"),
    path("api/auth/social/google/", GoogleLogin.as_view(), name="google-login"),
    path("api/auth/social/linkedin/", LinkedInLogin.as_view(), name="linkedin-login"),
    path("api/likes/toggle/", LikeToggleView.as_view(), name="like-toggle"),
    path("api/", include(router.urls)),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

