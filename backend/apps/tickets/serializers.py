from rest_framework import serializers

from apps.users.serializers import UserSerializer
from .models import ActivityLog, Comment, Ticket


class CommentSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)

    class Meta:
        model = Comment
        fields = ['id', 'ticket', 'author', 'body', 'created_at']
        read_only_fields = ['id', 'author', 'created_at']


class ActivityLogSerializer(serializers.ModelSerializer):
    actor = UserSerializer(read_only=True)

    class Meta:
        model = ActivityLog
        fields = ['id', 'ticket', 'actor', 'action', 'created_at']
        read_only_fields = ['id', 'actor', 'created_at']


class TicketSerializer(serializers.ModelSerializer):
    reporter = UserSerializer(read_only=True)
    assignee_detail = UserSerializer(source='assignee', read_only=True)

    class Meta:
        model = Ticket
        fields = [
            'id',
            'project',
            'ticket_key',
            'title',
            'description',
            'status',
            'priority',
            'reporter',
            'assignee',
            'assignee_detail',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'ticket_key', 'reporter', 'created_at', 'updated_at']