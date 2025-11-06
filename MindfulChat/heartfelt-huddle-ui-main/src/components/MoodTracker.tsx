import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Calendar, 
  TrendingUp, 
  Heart, 
  Smile, 
  Meh, 
  Frown, 
  MoreHorizontal,
  Sun,
  Cloud,
  CloudRain,
  Zap
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface MoodEntry {
  id: string;
  mood: number; // 1-5 scale
  emotions: string[];
  note: string;
  date: Date;
}

const moodLabels = {
  1: { label: "Very Low", icon: Frown, color: "text-red-500" },
  2: { label: "Low", icon: CloudRain, color: "text-orange-500" },
  3: { label: "Neutral", icon: Meh, color: "text-yellow-500" },
  4: { label: "Good", icon: Smile, color: "text-green-500" },
  5: { label: "Excellent", icon: Sun, color: "text-emerald-500" },
};

const emotionsList = [
  "Happy", "Sad", "Anxious", "Calm", "Excited", "Tired", "Energetic",
  "Frustrated", "Grateful", "Lonely", "Content", "Overwhelmed", "Hopeful",
  "Angry", "Peaceful", "Worried", "Confident", "Stressed", "Relaxed", "Motivated"
];

const STORAGE_KEY = "mood-tracker-entries";

export const MoodTracker = () => {
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [selectedMood, setSelectedMood] = useState<number>(3);
  const [selectedEmotions, setSelectedEmotions] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const { toast } = useToast();

  // Load entries from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved).map((entry: any) => ({
          ...entry,
          date: new Date(entry.date),
        }));
        setEntries(parsed);
      } catch (error) {
        console.error("Failed to load mood entries:", error);
      }
    }
  }, []);

  // Save entries to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries]);

  const handleEmotionToggle = (emotion: string) => {
    setSelectedEmotions(prev =>
      prev.includes(emotion)
        ? prev.filter(e => e !== emotion)
        : [...prev, emotion]
    );
  };

  const handleSaveMood = () => {
    const newEntry: MoodEntry = {
      id: Date.now().toString(),
      mood: selectedMood,
      emotions: selectedEmotions,
      note: note.trim(),
      date: new Date(),
    };

    setEntries(prev => [newEntry, ...prev]);
    
    // Reset form
    setSelectedMood(3);
    setSelectedEmotions([]);
    setNote("");

    toast({
      title: "Mood logged successfully!",
      description: "Your mood has been saved. Great job checking in with yourself!",
    });
  };

  const getAverageMood = () => {
    if (entries.length === 0) return 0;
    const sum = entries.reduce((acc, entry) => acc + entry.mood, 0);
    return (sum / entries.length).toFixed(1);
  };

  const getRecentTrend = () => {
    if (entries.length < 2) return null;
    const recent = entries.slice(0, 7); // Last 7 entries
    const older = entries.slice(7, 14);
    
    if (older.length === 0) return null;
    
    const recentAvg = recent.reduce((acc, entry) => acc + entry.mood, 0) / recent.length;
    const olderAvg = older.reduce((acc, entry) => acc + entry.mood, 0) / older.length;
    
    return recentAvg > olderAvg ? "improving" : recentAvg < olderAvg ? "declining" : "stable";
  };

  const MoodIcon = moodLabels[selectedMood as keyof typeof moodLabels].icon;
  const trend = getRecentTrend();

  return (
    <div className="space-y-6">
      {/* Current Mood Logger */}
      <Card className="shadow-gentle border-0 bg-gradient-calm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-therapeutic">
            <Heart className="w-5 h-5 text-primary" />
            How are you feeling right now?
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Mood Scale */}
          <div className="space-y-4">
            <label className="text-sm font-medium font-therapeutic">Mood Level</label>
            <div className="flex gap-2">
              {Object.entries(moodLabels).map(([value, { label, icon: Icon, color }]) => (
                <Button
                  key={value}
                  variant={selectedMood === Number(value) ? "default" : "outline"}
                  className={`flex-1 h-20 flex flex-col gap-1 transition-all duration-200 ${
                    selectedMood === Number(value) ? "shadow-gentle scale-105" : ""
                  }`}
                  onClick={() => setSelectedMood(Number(value))}
                >
                  <Icon className={`w-6 h-6 ${selectedMood === Number(value) ? "text-primary-foreground" : color}`} />
                  <span className="text-xs font-therapeutic">{label}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Emotions */}
          <div className="space-y-3">
            <label className="text-sm font-medium font-therapeutic">What emotions are you experiencing?</label>
            <div className="flex flex-wrap gap-2">
              {emotionsList.map((emotion) => (
                <Badge
                  key={emotion}
                  variant={selectedEmotions.includes(emotion) ? "default" : "outline"}
                  className="cursor-pointer transition-all duration-200 hover:scale-105 font-therapeutic"
                  onClick={() => handleEmotionToggle(emotion)}
                >
                  {emotion}
                </Badge>
              ))}
            </div>
          </div>

          {/* Note */}
          <div className="space-y-2">
            <label className="text-sm font-medium font-therapeutic">Add a note (optional)</label>
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What's on your mind? Any thoughts about your current mood..."
              className="min-h-[100px] font-therapeutic"
            />
          </div>

          <Button
            onClick={handleSaveMood}
            className="w-full bg-primary hover:bg-primary-glow shadow-gentle transition-all duration-300"
          >
            <Heart className="w-4 h-4 mr-2" />
            Log My Mood
          </Button>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="shadow-gentle border-0">
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center mb-2">
              <MoodIcon className="w-8 h-8 text-primary" />
            </div>
            <div className="text-2xl font-bold font-therapeutic">{getAverageMood()}</div>
            <div className="text-sm text-muted-foreground font-therapeutic">Average Mood</div>
          </CardContent>
        </Card>

        <Card className="shadow-gentle border-0">
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center mb-2">
              <Calendar className="w-8 h-8 text-primary" />
            </div>
            <div className="text-2xl font-bold font-therapeutic">{entries.length}</div>
            <div className="text-sm text-muted-foreground font-therapeutic">Days Tracked</div>
          </CardContent>
        </Card>

        <Card className="shadow-gentle border-0">
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center mb-2">
              {trend === "improving" && <TrendingUp className="w-8 h-8 text-green-500" />}
              {trend === "declining" && <TrendingUp className="w-8 h-8 text-red-500 rotate-180" />}
              {(trend === "stable" || !trend) && <MoreHorizontal className="w-8 h-8 text-yellow-500" />}
            </div>
            <div className="text-sm font-medium font-therapeutic capitalize">
              {trend || "Building data"}
            </div>
            <div className="text-xs text-muted-foreground font-therapeutic">Recent Trend</div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Entries */}
      {entries.length > 0 && (
        <Card className="shadow-gentle border-0">
          <CardHeader>
            <CardTitle className="font-therapeutic">Recent Mood Entries</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-64">
              <div className="space-y-3">
                {entries.slice(0, 10).map((entry) => {
                  const EntryIcon = moodLabels[entry.mood as keyof typeof moodLabels].icon;
                  const entryColor = moodLabels[entry.mood as keyof typeof moodLabels].color;
                  
                  return (
                    <div key={entry.id} className="p-3 rounded-lg bg-muted/30 border border-border/50">
                      <div className="flex items-start gap-3">
                        <EntryIcon className={`w-5 h-5 mt-0.5 ${entryColor}`} />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium font-therapeutic">
                              {moodLabels[entry.mood as keyof typeof moodLabels].label}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {entry.date.toLocaleDateString()} at {entry.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          {entry.emotions.length > 0 && (
                            <div className="flex flex-wrap gap-1 mb-2">
                              {entry.emotions.map((emotion) => (
                                <Badge key={emotion} variant="secondary" className="text-xs font-therapeutic">
                                  {emotion}
                                </Badge>
                              ))}
                            </div>
                          )}
                          {entry.note && (
                            <p className="text-sm text-muted-foreground font-therapeutic leading-relaxed">
                              {entry.note}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
};