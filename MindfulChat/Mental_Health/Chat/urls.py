from django.urls import path
from .views import chat_view , session_chat_view , session_history , chat_sessions

urlpatterns = [
    path('chat/', chat_view, name='chat_view'),
    path('chat-sessions/', chat_sessions, name='chat_sessions'),
    path('session-chat/', session_chat_view, name='session_chat'),
    path('session-chat/<int:session_id>/', session_chat_view, name='session_chat_detail'),
    path('session-history/<int:session_id>/', session_history, name='session_history'),
]
