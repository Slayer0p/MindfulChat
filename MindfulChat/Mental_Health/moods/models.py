# moods/models.py
from django.db import models
from django.contrib.auth.models import User

class Mood(models.Model):
    MOOD_CHOICES = [
        ("Happy", "Happy"),
        ("Calm", "Calm"),
        ("Tired", "Tired"),
        ("Anxious", "Anxious"),
        ("Sad", "Sad"),
        ("Stressed", "Stressed"),
        ("Confused", "Confused"),
        ("Grateful", "Grateful"),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="moods")
    mood = models.CharField(max_length=50, choices=MOOD_CHOICES)
    emoji = models.CharField(max_length=5)
    note = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user.username} - {self.mood} at {self.created_at.strftime('%Y-%m-%d %H:%M')}"
