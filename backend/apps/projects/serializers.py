from django.contrib.auth import get_user_model
from rest_framework import serializers

from apps.users.serializers import UserSerializer
from .models import Project

User = get_user_model()


class ProjectSerializer(serializers.ModelSerializer):
    created_by = UserSerializer(read_only=True)
    members = UserSerializer(many=True, read_only=True)
    member_ids = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        many=True,
        write_only=True,
        source='members',
        required=False,
    )

    class Meta:
        model = Project
        fields = [
            'id',
            'name',
            'key',
            'description',
            'created_by',
            'members',
            'member_ids',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_by', 'created_at', 'updated_at']