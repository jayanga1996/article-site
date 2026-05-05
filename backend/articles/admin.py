from django.contrib import admin

from .models import Article, ArticleMedia, Comment, Like, Review


class ArticleMediaInline(admin.TabularInline):
    model = ArticleMedia
    extra = 0


@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "status", "author", "published_at", "created_at")
    list_filter = ("status", "published_at", "created_at")
    search_fields = ("title", "summary", "content_html")
    inlines = (ArticleMediaInline,)


admin.site.register(Comment)
admin.site.register(Like)
admin.site.register(Review)

