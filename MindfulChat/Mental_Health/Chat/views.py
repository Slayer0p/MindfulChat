from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from .models import ChatSession, ChatHistory
from .serializers import ChatSessionSerializer
from .ai_engine import get_ai_response, generate_topic_from_message
from .utils import save_chat

# Anonymous chat → ephemeral, no DB storage
@api_view(["POST"])
@permission_classes([AllowAny])
def chat_view(request):
    user_message = request.data.get("message")
    if not user_message:
        return Response({"error": "Message required"}, status=400)

    ai_response = get_ai_response(user_message)

    # Save only if authenticated
    if request.user.is_authenticated:
        save_chat(request.user, user_message, ai_response)

    return Response({"reply": ai_response})


# Authenticated chat → session-based, persistent
@api_view(["POST", "DELETE"])
@permission_classes([IsAuthenticated])
def session_chat_view(request, session_id=None):
    user = request.user

    if request.method == "DELETE":
        session = ChatSession.objects.filter(id=session_id, user=user).first()
        if not session:
            return Response({"error": "Session not found"}, status=404)
        session.delete()
        return Response({"detail": "Session deleted"})

    # POST
    user_message = request.data.get("message", "")
    session_id_post = request.data.get("session_id")

    # Get or create session
    session = None
    if session_id_post:
        session = ChatSession.objects.filter(id=session_id_post, user=user).first()
        if not session:
            return Response({"error": "Session not found"}, status=404)
    else:
        session = ChatSession.objects.create(user=user)

    # Save messages
    if user_message:
        ChatHistory.objects.create(session=session, is_user=True, text=user_message)

        if session.title == "New Conversation":
            session.title = generate_topic_from_message(user_message)[:50]
            session.save()

    ai_response_text = get_ai_response(user_message) if user_message else "Welcome! 💙"
    ChatHistory.objects.create(session=session, is_user=False, text=ai_response_text)
    session.save()

    return Response({
        "session_id": session.id,
        "reply": ai_response_text,
        "title": session.title
    })


# Get user sessions
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def chat_sessions(request):
    sessions = ChatSession.objects.filter(user=request.user).order_by("-last_message_at")
    serializer = ChatSessionSerializer(sessions, many=True)
    return Response(serializer.data)


# Get messages for a session
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def session_history(request, session_id):
    session = ChatSession.objects.filter(id=session_id, user=request.user).first()
    if not session:
        return Response({"error": "Session not found"}, status=404)

    messages = session.messages.order_by("timestamp").values("id", "is_user", "text", "timestamp")
    return Response({
        "session_id": session.id,
        "title": session.title,
        "messages": list(messages),
    })

