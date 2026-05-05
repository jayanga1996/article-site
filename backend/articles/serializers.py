from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Article, ArticleMedia, Comment, Like, Review

User = get_user_model()


class AuthorSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "username", "role")


class ArticleMediaSerializer(serializers.ModelSerializer):
    class Meta:
        model = ArticleMedia
        fields = ("id", "kind", "file", "url", "caption", "sort_order")


class ArticleListSerializer(serializers.ModelSerializer):
    author = AuthorSerializer(read_only=True)
    like_count = serializers.IntegerField(read_only=True)
    comment_count = serializers.IntegerField(read_only=True)
    review_avg = serializers.FloatField(read_only=True)
    cover_image_url = serializers.SerializerMethodField()

    class Meta:
        model = Article
        fields = (
            "id",
            "title",
            "summary",
            "cover_image_url",
            "cover_video_url",
            "status",
            "published_at",
            "homepage_placement",
            "author",
            "like_count",
            "comment_count",
            "review_avg",
        )

    def get_cover_image_url(self, obj: Article):
        if not obj.cover_image:
            return ""
        try:
            return obj.cover_image.url
        except Exception:
            return ""


class ArticleDetailSerializer(serializers.ModelSerializer):
    author = AuthorSerializer(read_only=True)
    media = ArticleMediaSerializer(many=True, required=False)
    like_count = serializers.IntegerField(read_only=True)
    comment_count = serializers.IntegerField(read_only=True)
    review_avg = serializers.FloatField(read_only=True)
    cover_image_url = serializers.SerializerMethodField()

    class Meta:
        model = Article
        fields = (
            "id",
            "title",
            "summary",
            "content_html",
            "cover_image",
            "cover_image_url",
            "cover_video_url",
            "status",
            "homepage_placement",
            "created_at",
            "updated_at",
            "published_at",
            "author",
            "media",
            "like_count",
            "comment_count",
            "review_avg",
        )

    def get_cover_image_url(self, obj: Article):
        if not obj.cover_image:
            return ""
        try:
            return obj.cover_image.url
        except Exception:
            return ""

    def create(self, validated_data):
        media_data = validated_data.pop("media", [])
        article = Article.objects.create(**validated_data)
        for media in media_data:
            ArticleMedia.objects.create(article=article, **media)
        return article

    def update(self, instance, validated_data):
        media_data = validated_data.pop("media", None)
        for k, v in validated_data.items():
            setattr(instance, k, v)
        instance.save()
        if media_data is not None:
            instance.media.all().delete()
            for media in media_data:
                ArticleMedia.objects.create(article=instance, **media)
        return instance


class CommentSerializer(serializers.ModelSerializer):
    user = AuthorSerializer(read_only=True)

    class Meta:
        model = Comment
        fields = ("id", "article", "user", "content", "created_at")
        read_only_fields = ("user", "created_at")


class ReviewSerializer(serializers.ModelSerializer):
    user = AuthorSerializer(read_only=True)

    class Meta:
        model = Review
        fields = ("id", "article", "user", "rating", "content", "created_at")
        read_only_fields = ("user", "created_at")

    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError("Rating must be between 1 and 5.")
        return value


class LikeToggleSerializer(serializers.Serializer):
    article_id = serializers.IntegerField()

    def validate_article_id(self, value):
        if not Article.objects.filter(id=value).exists():
            raise serializers.ValidationError("Article not found.")
        return value

