import { AppLayout } from "@/components/layout/app-layout";
import { Button } from "@/components/ui/button";
import { useCreateOpenaiConversation } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Logo } from "@/components/ui/logo";
import { Input } from "@/components/ui/input";
import { MessageSquare, Target, BookOpen, BarChart3, Mic, Send } from "lucide-react";
import { useState } from "react";

const actionCards = [
  {
    icon: MessageSquare,
    title: "Record a discussion",
    subtitle: "From a Chaupal or meeting",
    color: "text-[#7C3AED]",
    bgColor: "bg-[#7C3AED]/10",
  },
  {
    icon: Target,
    title: "Plan a next step",
    subtitle: "Turn a challenge into a plan",
    color: "text-[#D97706]",
    bgColor: "bg-[#D97706]/10",
  },
  {
    icon: BookOpen,
    title: "Tell a story",
    subtitle: "Share what you tried and learned",
    color: "text-[#E11D48]",
    bgColor: "bg-[#E11D48]/10",
  },
  {
    icon: BarChart3,
    title: "Ask about data",
    subtitle: "See what worked, what didn't",
    color: "text-[#0891B2]",
    bgColor: "bg-[#0891B2]/10",
  },
];

export default function ChatIndex() {
  const [, setLocation] = useLocation();
  const createConversation = useCreateOpenaiConversation();
  const [inputValue, setInputValue] = useState("");

  const handleStart = () => {
    createConversation.mutate(
      { data: { title: "New Conversation" } },
      {
        onSuccess: (conv) => {
          setLocation(`/chat/${conv.id}`);
        },
      }
    );
  };

  const handleCardClick = (title: string) => {
    createConversation.mutate(
      { data: { title } },
      {
        onSuccess: (conv) => {
          setLocation(`/chat/${conv.id}`);
        },
      }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    createConversation.mutate(
      { data: { title: inputValue.slice(0, 50) } },
      {
        onSuccess: (conv) => {
          setLocation(`/chat/${conv.id}`);
        },
      }
    );
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-full">
        {/* Top Bar */}
        <div className="h-14 flex items-center px-6 bg-[#F5F1EC] shrink-0">
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              <div className="w-2 h-2 rounded-full bg-[#E8554E]" />
              <div className="w-2 h-2 rounded-full bg-[#F59E0B]" />
              <div className="w-2 h-2 rounded-full bg-[#10B981]" />
            </div>
            <span className="text-sm font-medium text-foreground ml-1">New Conversation</span>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto px-6 pb-4">
          <div className="max-w-2xl mx-auto pt-8 pb-8 flex flex-col items-center">
            {/* Welcome */}
            <div className="flex flex-col items-center mb-10">
              <div className="w-14 h-14 rounded-2xl bg-white shadow-sm border border-primary/10 flex items-center justify-center text-primary mb-4">
                <Logo className="w-8 h-8" />
              </div>
              <p className="text-sm text-muted-foreground mb-2">Namaste, Akash</p>
              <h1 className="text-2xl md:text-3xl font-semibold text-center leading-snug max-w-md">
                <span className="bg-gradient-to-r from-[#6B46C1] via-[#9333EA] to-[#C026D3] bg-clip-text text-transparent">
                  Tell me what's on your mind, in
                </span>
                <br />
                <span className="bg-gradient-to-r from-[#6B46C1] via-[#9333EA] to-[#C026D3] bg-clip-text text-transparent">
                  your own words. I'll find the right
                </span>
                <br />
                <span className="bg-gradient-to-r from-[#6B46C1] via-[#9333EA] to-[#C026D3] bg-clip-text text-transparent">
                  help for it.
                </span>
              </h1>
            </div>

            {/* Action Cards */}
            <div className="grid grid-cols-2 gap-3 w-full max-w-lg mb-8">
              {actionCards.map((card) => {
                const Icon = card.icon;
                return (
                  <button
                    key={card.title}
                    onClick={() => handleCardClick(card.title)}
                    className="flex flex-col items-start gap-2 p-4 rounded-xl bg-white border border-border/40 shadow-sm hover:shadow-md hover:border-primary/20 transition-all text-left group"
                  >
                    <div className={`w-9 h-9 rounded-lg ${card.bgColor} flex items-center justify-center ${card.color} group-hover:scale-105 transition-transform`}>
                      <Icon className="w-4.5 h-4.5" />
                    </div>
                    <div>
                      <div className="font-medium text-sm text-foreground">{card.title}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{card.subtitle}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Input Area */}
        <div className="px-6 pb-5 pt-2 bg-[#F5F1EC] shrink-0">
          <div className="max-w-3xl mx-auto">
            <form onSubmit={handleSubmit} className="relative flex items-center">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="I want to record a micro-improvement story"
                className="w-full h-12 rounded-full border-input bg-white shadow-sm text-sm px-5 pr-32 focus-visible:ring-primary focus-visible:ring-offset-0"
              />
              <div className="absolute right-2 flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 px-3 text-xs text-muted-foreground hover:text-foreground gap-1"
                >
                  <Mic className="w-3.5 h-3.5" />
                  Voice
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={!inputValue.trim() || createConversation.isPending}
                  className="h-8 px-4 rounded-full bg-[#6B46C1] hover:bg-[#5a3aa8] text-white text-xs gap-1 disabled:opacity-50"
                >
                  <Send className="w-3 h-3" />
                  Send
                </Button>
              </div>
            </form>
            <p className="text-center text-[11px] text-muted-foreground mt-2.5">
              SAARTHI may occasionally make mistakes. Verify important information independently.
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
