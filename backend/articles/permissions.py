from rest_framework import permissions


class IsAdminRole(permissions.BasePermission):
    message = "Admin role required."

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        return getattr(user, "is_admin", lambda: False)()

