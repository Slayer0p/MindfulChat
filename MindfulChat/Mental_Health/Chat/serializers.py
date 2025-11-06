from rest_framework import serializers
from .models import Chat , ChatHistory , ChatSession

class ChatSerializer(serializers.ModelSerializer):
    class Meta:
        model = Chat
        fields = '__all__'
        read_only_fields = ['user', 'created_at']


class ChatHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatHistory
        fields = ['id', 'text', 'is_user', 'timestamp']
        read_only_fields = ['timestamp']

class ChatSessionSerializer(serializers.ModelSerializer):
    messages = ChatHistorySerializer(many=True, read_only=True)  # nested messages

    class Meta:
        model = ChatSession
        fields = ['id', 'title', 'created_at', 'last_message_at', 'messages']
        read_only_fields = ['created_at', 'last_message_at', 'messages']

