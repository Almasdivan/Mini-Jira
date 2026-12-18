from django.db.models import Q
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from apps.users.permissions import IsProjectMemberOrAdmin
from .models import ActivityLog, Comment, Ticket
from .serializers import ActivityLogSerializer, CommentSerializer, TicketSerializer


class TicketViewSet(viewsets.ModelViewSet):
    serializer_class = TicketSerializer
    permission_classes = [IsAuthenticated, IsProjectMemberOrAdmin]

    def get_queryset(self):
        user = self.request.user
        qs = Ticket.objects.select_related('project', 'reporter', 'assignee').order_by('-created_at')
        if user.role != 'ADMIN':
            qs = qs.filter(Q(project__members=user) | Q(project__created_by=user)).distinct()
        project_id = self.request.query_params.get('project')
        if project_id:
            qs = qs.filter(project_id=project_id)
        return qs

    def perform_create(self, serializer):
        project = serializer.validated_data['project']
        count = project.tickets.count() + 1
        ticket_key = f"{project.key}-{count}"
        ticket = serializer.save(reporter=self.request.user, ticket_key=ticket_key)
        ActivityLog.objects.create(
            ticket=ticket,
            actor=self.request.user,
            action=f"Created ticket {ticket.ticket_key}",
        )

    def perform_update(self, serializer):
        old_status = self.get_object().status
        old_assignee = self.get_object().assignee_id
        ticket = serializer.save()
        if ticket.status != old_status:
            ActivityLog.objects.create(
                ticket=ticket,
                actor=self.request.user,
                action=f"Changed status from {old_status} to {ticket.status}",
            )
        if ticket.assignee_id != old_assignee:
            ActivityLog.objects.create(
                ticket=ticket,
                actor=self.request.user,
                action=f"Updated assignee to {ticket.assignee or 'Unassigned'}",
            )


class CommentViewSet(viewsets.ModelViewSet):
    serializer_class = CommentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = Comment.objects.select_related('author', 'ticket').order_by('created_at')
        ticket_id = self.request.query_params.get('ticket')
        if ticket_id:
            qs = qs.filter(ticket_id=ticket_id)
        return qs

    def perform_create(self, serializer):
        comment = serializer.save(author=self.request.user)
        ActivityLog.objects.create(
            ticket=comment.ticket,
            actor=self.request.user,
            action="Added a comment",
        )


class ActivityLogViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ActivityLogSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = ActivityLog.objects.select_related('actor', 'ticket').order_by('-created_at')
        ticket_id = self.request.query_params.get('ticket')
        if ticket_id:
            qs = qs.filter(ticket_id=ticket_id)
        return qs