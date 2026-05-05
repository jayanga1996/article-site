from django.db.models import Avg, Count
from django.utils import timezone
from rest_framework import mixins, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Article, Comment, Like, Review
from .permissions import IsAdminRole
from .serializers import (
    ArticleDetailSerializer,
    ArticleListSerializer,
    CommentSerializer,
    LikeToggleSerializer,
    ReviewSerializer,
)


class ArticleViewSet(viewsets.ModelViewSet):
    queryset = Article.objects.all()

    def get_queryset(self):
        qs = (
            Article.objects.all()
            .select_related("author")
            .prefetch_related("media")
            .annotate(
                like_count=Count("likes", distinct=True),
                comment_count=Count("comments", distinct=True),
                review_avg=Avg("reviews__rating"),
            )
        )
        user = self.request.user
        if user.is_authenticated and getattr(user, "is_admin", lambda: False)():
            return qs
        return qs.filter(status=Article.Status.PUBLISHED)

    def get_serializer_class(self):
        if self.action in ("list",):
            return ArticleListSerializer
        return ArticleDetailSerializer

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy"):
            return (permissions.IsAuthenticated(), IsAdminRole())
        if self.action in ("publish", "unpublish"):
            return (permissions.IsAuthenticated(), IsAdminRole())
        return (permissions.AllowAny(),)

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    @action(detail=True, methods=["post"])
    def publish(self, request, pk=None):
        article = self.get_object()
        article.status = Article.Status.PUBLISHED
        article.published_at = timezone.now()
        article.save(update_fields=["status", "published_at", "updated_at"])
        return Response(ArticleDetailSerializer(article, context={"request": request}).data)

    @action(detail=True, methods=["post"])
    def unpublish(self, request, pk=None):
        article = self.get_object()
        article.status = Article.Status.DRAFT
        article.published_at = None
        article.save(update_fields=["status", "published_at", "updated_at"])
        return Response(ArticleDetailSerializer(article, context={"request": request}).data)


class CommentViewSet(
    mixins.CreateModelMixin, mixins.ListModelMixin, mixins.DestroyModelMixin, viewsets.GenericViewSet
):
    serializer_class = CommentSerializer

    def get_queryset(self):
        qs = Comment.objects.all().select_related("user", "article")
        article_id = self.request.query_params.get("article")
        if article_id:
            qs = qs.filter(article_id=article_id)
        return qs

    def get_permissions(self):
        if self.action in ("create",):
            return (permissions.IsAuthenticated(),)
        if self.action in ("destroy",):
            return (permissions.IsAuthenticated(),)
        return (permissions.AllowAny(),)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def destroy(self, request, *args, **kwargs):
        comment = self.get_object()
        user = request.user
        if comment.user_id != user.id and not getattr(user, "is_admin", lambda: False)():
            return Response({"detail": "Not allowed."}, status=status.HTTP_403_FORBIDDEN)
        return super().destroy(request, *args, **kwargs)


class ReviewViewSet(
    mixins.CreateModelMixin, mixins.ListModelMixin, mixins.UpdateModelMixin, mixins.DestroyModelMixin, viewsets.GenericViewSet
):
    serializer_class = ReviewSerializer

    def get_queryset(self):
        qs = Review.objects.all().select_related("user", "article")
        article_id = self.request.query_params.get("article")
        if article_id:
            qs = qs.filter(article_id=article_id)
        return qs

    def get_permissions(self):
        if self.action in ("create", "update", "partial_update", "destroy"):
            return (permissions.IsAuthenticated(),)
        return (permissions.AllowAny(),)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def update(self, request, *args, **kwargs):
        review = self.get_object()
        if review.user_id != request.user.id:
            return Response({"detail": "Not allowed."}, status=status.HTTP_403_FORBIDDEN)
        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):
        review = self.get_object()
        user = request.user
        if review.user_id != user.id and not getattr(user, "is_admin", lambda: False)():
            return Response({"detail": "Not allowed."}, status=status.HTTP_403_FORBIDDEN)
        return super().destroy(request, *args, **kwargs)


class LikeToggleView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        serializer = LikeToggleSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        article_id = serializer.validated_data["article_id"]

        like, created = Like.objects.get_or_create(user=request.user, article_id=article_id)
        if not created:
            like.delete()

        like_count = Like.objects.filter(article_id=article_id).count()
        return Response({"liked": created, "like_count": like_count})

