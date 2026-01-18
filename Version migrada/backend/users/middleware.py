import json
from django.utils.deprecation import MiddlewareMixin
from .models import ActivityLog

class ActivityLoggingMiddleware(MiddlewareMixin):
    """Middleware simple para registrar acciones de los usuarios.

    - Registra métodos POST, PUT, PATCH, DELETE y llamadas a login
    - Guarda user (si autenticado), endpoint, method, ip, user-agent y fragmento de payload
    """

    def process_request(self, request):
        # ignore admin static/media
        path = request.path
        if path.startswith('/admin/'):
            return None

        method = request.method.upper()
        # only log write actions and login endpoint
        should_log = method in ('POST', 'PUT', 'PATCH', 'DELETE') or 'login' in path

        if not should_log:
            return None

        user = getattr(request, 'user', None)
        username = user if (hasattr(user, 'is_authenticated') and user.is_authenticated) else None

        try:
            ip = request.META.get('HTTP_X_FORWARDED_FOR', request.META.get('REMOTE_ADDR'))
            ua = request.META.get('HTTP_USER_AGENT', '')
            metadata = None
            try:
                if request.body:
                    # Attempt to parse JSON body, but limit size to avoid huge logs
                    body = request.body[:2000]
                    try:
                        metadata = json.loads(body.decode('utf-8'))
                    except Exception:
                        metadata = {'raw': str(body)[:500]}
            except Exception:
                metadata = None

            ActivityLog.objects.create(
                user=user if username else None,
                action=f"{method} {path}",
                ip_address=ip,
                user_agent=ua,
                metadata=metadata or {}
            )
        except Exception:
            # Do not break requests on logging errors
            pass

        return None
