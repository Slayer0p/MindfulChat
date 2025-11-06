from rest_framework.response import Response
from rest_framework.decorators import api_view
from .models import Mood
from .serializers import MoodSerializer

@api_view(["POST"])
def log_mood(request):
    serializer = MoodSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(user=request.user)  # Associate mood with the logged-in user
        return Response({"status": "Mood saved"})
    return Response(serializer.errors, status=400)

@api_view(["GET"])
def get_moods(request, user_id):
    moods = Mood.objects.filter(user_id=user_id).order_by("-created_at")
    serializer = MoodSerializer(moods, many=True)
    return Response(serializer.data)


from rest_framework import viewsets, permissions
from .models import Mood
from .serializers import MoodSerializer

class MoodViewSet(viewsets.ModelViewSet):
    queryset = Mood.objects.all()
    serializer_class = MoodSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)