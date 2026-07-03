import { AppLayout } from "@/components/layout/app-layout";
import { Button } from "@/components/ui/button";
import { useCreateOpenaiConversation } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Logo } from "@/components/ui/logo";
import { Sparkles } from "lucide-react";

export default function ChatIndex() {
  const [, setLocation] = useLocation();
  const createConversation = useCreateOpenaiConversation();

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

  return (
    <AppLayout>
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-background relative overflow-hidden">
        {/* Decorative background blur */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="max-w-md w-full text-center relative z-10 space-y-6">
          <div className="w-20 h-20 mx-auto bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-6 shadow-sm border border-primary/10">
            <Logo className="w-10 h-10" />
          </div>
          <h1 className="text-4xl font-serif font-medium text-foreground">Hello, Rajesh</h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            I'm SAARTHI, your education intelligence companion. What small wins or classroom moments would you like to reflect on today?
          </p>
          <div className="pt-8">
            <Button 
              size="lg" 
              className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-8 rounded-full shadow-md text-base h-14"
              onClick={handleStart}
              disabled={createConversation.isPending}
            >
              <Sparkles className="w-5 h-5" />
              {createConversation.isPending ? "Starting..." : "Start Reflection"}
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
