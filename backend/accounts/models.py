from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    class Role(models.TextChoices):
        ADMIN = "ADMIN", "Admin"
        USER = "USER", "User"

    role = models.CharField(max_length=16, choices=Role.choices, default=Role.USER)

    def is_admin(self) -> bool:
        return self.role == self.Role.ADMIN or self.is_superuser

