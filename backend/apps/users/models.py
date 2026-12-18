from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    class Role(models.TextChoices):
        ADMIN = 'ADMIN', 'Admin'
        MANAGER = 'MANAGER', 'Manager'
        DEVELOPER = 'DEVELOPER', 'Developer'
        QA = 'QA', 'QA / Tester'

    email = models.EmailField(unique=True)
    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.DEVELOPER,
    )

    REQUIRED_FIELDS = ['email', 'role']

    @property
    def is_admin(self):
        return self.role == self.Role.ADMIN or self.is_superuser

    @property
    def is_manager(self):
        return self.role == self.Role.MANAGER

    @property
    def is_developer(self):
        return self.role == self.Role.DEVELOPER

    @property
    def is_qa(self):
        return self.role == self.Role.QA

    def __str__(self):
        return f"{self.username} ({self.role})"