from __future__ import annotations

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from articles.models import Article, ArticleMedia, Comment, Like, Review


class Command(BaseCommand):
    help = "Seed sample users/articles/comments/reviews/likes for local demo."

    def add_arguments(self, parser):
        parser.add_argument("--reset", action="store_true", help="Delete existing sample data first")

    def handle(self, *args, **options):
        User = get_user_model()
        reset = bool(options.get("reset"))

        if reset:
            ArticleMedia.objects.all().delete()
            Comment.objects.all().delete()
            Review.objects.all().delete()
            Like.objects.all().delete()
            Article.objects.all().delete()

        admin, _ = User.objects.get_or_create(
            username="admin",
            defaults={"email": "admin@example.com", "role": "ADMIN", "is_staff": True},
        )
        if not admin.check_password("admin12345"):
            admin.set_password("admin12345")
            admin.save(update_fields=["password"])

        user1, _ = User.objects.get_or_create(
            username="jane",
            defaults={"email": "jane@example.com", "role": "USER"},
        )
        if not user1.check_password("user12345"):
            user1.set_password("user12345")
            user1.save(update_fields=["password"])

        user2, _ = User.objects.get_or_create(
            username="john",
            defaults={"email": "john@example.com", "role": "USER"},
        )
        if not user2.check_password("user12345"):
            user2.set_password("user12345")
            user2.save(update_fields=["password"])

        now = timezone.now()

        a1, _ = Article.objects.get_or_create(
            title="The next generation of electricity is almost here",
            defaults={
                "author": admin,
                "summary": "Breakthroughs in clean energy are accelerating — from grid-scale storage to next-gen nuclear.",
                "content_html": """
<p>Welcome to <b>Dilan Articles</b> — this is a sample post created by the backend seed.</p>
<p>Below are related images and videos attached as <i>article media</i>.</p>
<h3>Why it matters</h3>
<ul>
  <li>Lower cost renewables</li>
  <li>Better storage</li>
  <li>Smarter grids</li>
</ul>
<p>Try liking, commenting, and reviewing this post.</p>
""".strip(),
                "cover_video_url": "https://www.youtube.com/embed/dQw4w9WgXcQ",
                "status": Article.Status.PUBLISHED,
                "published_at": now,
            },
        )

        a2, _ = Article.objects.get_or_create(
            title="The future of energy is subatomic",
            defaults={
                "author": admin,
                "summary": "A simple explainer for fission vs fusion and what’s realistic in the next decade.",
                "content_html": """
<p>This sample article explains the difference between <b>fission</b> and <b>fusion</b>.</p>
<p>It also shows how image media appears on the details page.</p>
""".strip(),
                "status": Article.Status.PUBLISHED,
                "published_at": now,
            },
        )

        # Media (URLs only so it works without S3/local uploads)
        ArticleMedia.objects.get_or_create(
            article=a1,
            kind=ArticleMedia.Kind.IMAGE,
            url="https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1600&q=80",
            caption="Earth at night (sample)",
            sort_order=0,
        )
        ArticleMedia.objects.get_or_create(
            article=a1,
            kind=ArticleMedia.Kind.VIDEO,
            url="https://player.vimeo.com/video/76979871",
            caption="Sample Vimeo embed",
            sort_order=1,
        )
        ArticleMedia.objects.get_or_create(
            article=a2,
            kind=ArticleMedia.Kind.IMAGE,
            url="https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1600&q=80",
            caption="Subatomic energy (sample)",
            sort_order=0,
        )

        # Interactions
        Like.objects.get_or_create(user=user1, article=a1)
        Like.objects.get_or_create(user=user2, article=a1)
        Like.objects.get_or_create(user=user1, article=a2)

        Comment.objects.get_or_create(user=user1, article=a1, content="Great article — very clear explanation!")
        Comment.objects.get_or_create(user=user2, article=a1, content="Can you add more about storage technologies?")
        Comment.objects.get_or_create(user=user2, article=a2, content="Nice comparison between fission and fusion.")

        Review.objects.get_or_create(user=user1, article=a1, defaults={"rating": 5, "content": "Loved it!"})
        Review.objects.get_or_create(user=user2, article=a1, defaults={"rating": 4, "content": "Very useful read."})
        Review.objects.get_or_create(user=user1, article=a2, defaults={"rating": 4, "content": "Good overview."})

        self.stdout.write(self.style.SUCCESS("Seeded sample data."))
        self.stdout.write("Users:")
        self.stdout.write("  admin / admin12345  (ADMIN)")
        self.stdout.write("  jane  / user12345   (USER)")
        self.stdout.write("  john  / user12345   (USER)")

