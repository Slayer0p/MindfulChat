# utils.py
from .models import Chat

def save_chat(user, message, response):
    Chat.objects.create(user=user, message=message, response=response)
