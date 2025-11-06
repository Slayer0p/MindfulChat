import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import VirtualBubbleWrap from "@/components/activities/VirtualBubbleWrap";
import { useNavigate } from "react-router-dom";

import {
  Sparkles,
  Wind,
  Heart,
  Headphones,
  PenTool,
  Moon,
  Phone,
} from "lucide-react";
import BubbleFountain from "./activities/BubbleFountain";
import MagneticParticles from "./activities/MagneticParticles";

interface Activity {
  id: string;
  title: string;
  description: string;
  duration: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  category: "breathing" | "mindfulness" | "creative" | "support";
  color: string;
  component?: React.FC<any>;
}

const activities: Activity[] = [
  {
    id: "1",
    title: "Virtual Bubble Wrap",
    description: "Pop virtual bubbles to relieve stress and calm your mind",
    duration: "3-5 min",
    icon: Sparkles,
    category: "breathing",
    color: "therapeutic-sky",
    component: VirtualBubbleWrap,
  },
  {
    id: "2",
    title: "Bubble Fountain",
    description: "Colourful Bubble Fountain",
    duration: "10-15 min",
    icon: Heart,
    category: "mindfulness",
    color: "therapeutic-lavender",
    component: BubbleFountain
  },
  {
    id: "3",
    title: "Magnetic Particles",
    description: "Write down your thoughts and feelings",
    duration: "10-20 min",
    icon: PenTool,
    category: "creative",
    color: "therapeutic-peach",
    component:MagneticParticles
  },
  {
    id: "4",
    title: "Calming Music",
    description: "Listen to soothing sounds and melodies",
    duration: "5-30 min",
    icon: Headphones,
    category: "mindfulness",
    color: "therapeutic-mint",
  },
  {
    id: "5",
    title: "Crisis Hotline",
    description: "Speak with a trained crisis counselor",
    duration: "Available 24/7",
    icon: Phone,
    category: "support",
    color: "primary",
  },
  {
    id: "6",
    title: "Sleep Stories",
    description: "Relaxing stories to help you unwind",
    duration: "15-30 min",
    icon: Moon,
    category: "mindfulness",
    color: "accent",
  },
];

const helplines = [
  { name: "Crisis Text Line", contact: "Text HOME to 741741", available: "24/7" },
  { name: "National Suicide Prevention Lifeline", contact: "988", available: "24/7" },
  { name: "SAMHSA Helpline", contact: "1-800-662-4357", available: "24/7" },
];

export const SuggestionScreen = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const navigate = useNavigate();

  const categories = [
    { id: "all", label: "All Activities", icon: Sparkles },
    { id: "breathing", label: "Breathing", icon: Wind },
    { id: "mindfulness", label: "Mindfulness", icon: Heart },
    { id: "creative", label: "Creative", icon: PenTool },
    { id: "support", label: "Support", icon: Phone },
  ];

  const filteredActivities =
    selectedCategory === "all"
      ? activities
      : activities.filter((activity) => activity.category === selectedCategory);

  const handleActivityStart = (activity: Activity) => {
    switch (activity.title) {
      case "Virtual Bubble Wrap":
        navigate("/bubble-wrap");
        break;
      case "Bubble Fountain":
        navigate("/bubble-fountain");
        break;
      case "Magnetic Particles":
        navigate("/magnetic-part")
        break;
      default:
        console.log(`Starting ${activity.title}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Category Filter */}
      <Card className="bg-gradient-warm shadow-gentle border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-therapeutic">
            <Sparkles className="w-5 h-5 text-primary animate-gentle-pulse" />
            Stress Relief Activities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "outline"}
                size="sm"
                className={`transition-all duration-300 hover:scale-105 ${selectedCategory === category.id
                  ? "bg-primary shadow-gentle"
                  : "border-border/50 hover:border-primary/50"
                  }`}
                onClick={() => setSelectedCategory(category.id)}
              >
                <category.icon className="w-4 h-4 mr-1" />
                {category.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Activities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredActivities.map((activity) => (
          <Card
            key={activity.id}
            className="bg-card hover:shadow-floating transition-all duration-300 hover:scale-[1.02] border border-border/50 group"
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-xl bg-${activity.color}/20 group-hover:animate-bounce-gentle`}
                  >
                    <activity.icon className={`w-5 h-5 text-${activity.color}`} />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-therapeutic">{activity.title}</CardTitle>
                    <p className="text-sm text-primary">{activity.duration}</p>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4 font-therapeutic leading-relaxed">
                {activity.description}
              </p>
              <Button
                onClick={() => handleActivityStart(activity)}
                className="
    w-full 
    bg-gradient-calm 
    hover:shadow-lg hover:scale-105 
    transition-all duration-300 transform 
    hover:bg-gradient-to-r hover:from-primary hover:to-accent
  "
              >
                Start Activity
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Crisis Support */}
      <Card className="bg-destructive/5 border-destructive/20 shadow-warm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-therapeutic text-destructive">
            <Phone className="w-5 h-5" />
            Need Immediate Support?
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-foreground mb-4 font-therapeutic">
            If you're in crisis or having thoughts of self-harm, please reach out immediately:
          </p>
          <div className="space-y-3">
            {helplines.map((helpline, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-background rounded-xl border border-border/50"
              >
                <div>
                  <p className="font-medium font-therapeutic">{helpline.name}</p>
                  <p className="text-sm text-muted-foreground">{helpline.available}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  {helpline.contact}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
