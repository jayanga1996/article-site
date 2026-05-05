from django.conf import settings
from django.db import models


class Article(models.Model):
    class Status(models.TextChoices):
        DRAFT = "DRAFT", "Draft"
        PUBLISHED = "PUBLISHED", "Published"

    class HomepagePlacement(models.TextChoices):
        AUTO = "AUTO", "Auto"
        FEATURED = "FEATURED", "Featured (left)"
        GRID = "GRID", "Middle cards"
        HEADLINE = "HEADLINE", "Latest headlines"

    author = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="articles"
    )
    title = models.CharField(max_length=240)
    summary = models.TextField(blank=True)
    content_html = models.TextField()

    cover_image = models.FileField(upload_to="article_covers/", blank=True, null=True)
    cover_video_url = models.URLField(blank=True)

    status = models.CharField(
        max_length=16, choices=Status.choices, default=Status.DRAFT
    )
    homepage_placement = models.CharField(
        max_length=16,
        choices=HomepagePlacement.choices,
        default=HomepagePlacement.AUTO,
        help_text="Where to show on the home page layout.",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    published_at = models.DateTimeField(blank=True, null=True)

    class Meta:
        ordering = ("-published_at", "-created_at")

    def __str__(self) -> str:
        return self.title


class ArticleMedia(models.Model):
    class Kind(models.TextChoices):
        IMAGE = "IMAGE", "Image"
        VIDEO = "VIDEO", "Video"

    article = models.ForeignKey(Article, on_delete=models.CASCADE, related_name="media")
    kind = models.CharField(max_length=16, choices=Kind.choices)

    # For IMAGE: file. For VIDEO: url.
    file = models.FileField(upload_to="article_media/", blank=True, null=True)
    url = models.URLField(blank=True)

    caption = models.CharField(max_length=240, blank=True)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ("sort_order", "id")


class Like(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="likes"
    )
    article = models.ForeignKey(Article, on_delete=models.CASCADE, related_name="likes")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "article")


class Comment(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="comments"
    )
    article = models.ForeignKey(
        Article, on_delete=models.CASCADE, related_name="comments"
    )
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)


class Review(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="reviews"
    )
    article = models.ForeignKey(
        Article, on_delete=models.CASCADE, related_name="reviews"
    )

    rating = models.PositiveSmallIntegerField()  # 1..5
    content = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "article")
        ordering = ("-created_at",)

