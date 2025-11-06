import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChatInterface } from "@/components/ChatInterface";
import { MoodTracker } from "@/components/MoodTracker";
import { SuggestionScreen } from "@/components/SuggestionScreen";
import { MessageCircle, Heart, Sparkles, Brain } from "lucide-react";


const Index = () => {
  const [activeTab, setActiveTab] = useState<"chat" | "mood" | "activities" | "history">("chat");
  const [username, setUsername] = useState<string | null>(null);

  // Load username on mount
  useEffect(() => {
    const storedUsername = localStorage.getItem("username");
    if (storedUsername) {
      setUsername(storedUsername);
    }
  }, []);

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("username");
    setUsername(null);
    window.location.reload(); // redirect to login
  };

  // Tabs (History tab only visible if logged in)
  const tabs = [
    {
      id: "chat" as const,
      label: "Chat",
      icon: MessageCircle,
      description: "Talk with your companion",
    },
    {
      id: "mood" as const,
      label: "Mood",
      icon: Heart,
      description: "Track how you're feeling",
    },
    {
      id: "activities" as const,
      label: "Activities",
      icon: Sparkles,
      description: "Find ways to feel better",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-therapeutic-sky/10 to-therapeutic-mint/10 font-therapeutic">
      {/* Header */}
      <header className="bg-background/80 backdrop-blur-sm border-b border-border/50 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
                <img src="/Logo.png" alt="Logo" className="w-8 h-8" />
              <div>
                <h1 className="text-2xl font-bold text-foreground">MindfulChat</h1>
                <p className="text-sm text-muted-foreground">Your Mental Health Companion</p>
              </div>
            </div>

            {/* Right side: auth controls */}
            <div className="flex items-center gap-2">
              {username ? (
                <>
                  <span className="text-sm font-medium">Hello, {username}</span>
                  <Button variant="outline" size="sm" onClick={handleLogout}>
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" size="sm" asChild>
                    <a href="/login">Sign In</a>
                  </Button>
                  <Button size="sm" asChild>
                    <a href="/register">Get Started</a>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Welcome Message */}
          <Card className="mb-8 bg-gradient-hero text-primary-foreground shadow-floating border-0">
            <CardContent className="p-6 text-center">
              <h2 className="text-2xl font-bold mb-2 font-therapeutic">
                Welcome to Your Safe Space 💙
              </h2>
              <p className="text-primary-foreground/90 leading-relaxed font-therapeutic">
                Take a moment to breathe. You're in a judgment-free zone where your feelings matter.
                Whether you need to chat, track your mood, or find helpful activities, I'm here to support you.
              </p>
            </CardContent>
          </Card>

          {/* Navigation Tabs */}
          <div className="flex flex-wrap gap-2 mb-8 p-2 bg-muted/30 rounded-2xl">
            {tabs.map((tab) => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? "default" : "ghost"}
                className={`flex-1 h-16 flex flex-col gap-1 transition-all duration-300 ${
                  activeTab === tab.id
                    ? "bg-primary shadow-gentle scale-105"
                    : "hover:bg-background/50 hover:scale-[1.02]"
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <tab.icon className="w-5 h-5" />
                <div className="text-center">
                  <div className="font-medium text-sm">{tab.label}</div>
                  <div className="text-xs opacity-80">{tab.description}</div>
                </div>
              </Button>
            ))}
          </div>

          {/* Content Area */}
          <div className="transition-all duration-500 ease-in-out">
            {activeTab === "chat" && <div className="animate-fade-in"><ChatInterface /></div>}
            {activeTab === "mood" && <div className="animate-fade-in"><MoodTracker /></div>}
            {activeTab === "activities" && <div className="animate-fade-in"><SuggestionScreen /></div>}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 bg-muted/20 border-t border-border/30">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center text-sm text-muted-foreground">
            <p className="mb-2 font-therapeutic">
              Remember: This is a supportive tool, not a replacement for professional help.
            </p>
            <p className="font-therapeutic">
              If you're in crisis, please contact a mental health professional or emergency services.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
