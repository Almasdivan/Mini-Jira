from rest_framework.permissions import BasePermission


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == 'ADMIN')


class IsAdminOrManager(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role in ('ADMIN', 'MANAGER')
        )


class IsQAOrManagerOrAdmin(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role in ('ADMIN', 'MANAGER', 'QA')
        )


class IsProjectMemberOrAdmin(BasePermission):
    """Object-level check: Admins see all; others must be members of the project."""
    def has_object_permission(self, request, view, obj):
        if request.user.role == 'ADMIN':
            return True
        project = getattr(obj, 'project', obj)
        return project.members.filter(id=request.user.id).exists() or project.created_by_id == request.user.id