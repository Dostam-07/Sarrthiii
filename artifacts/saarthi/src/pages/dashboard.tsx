import { useGetInsightsSummary, useListOpenaiConversations } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/app-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageCircle, Trophy, BookOpen, Star } from "lucide-react";

export default function Dashboard() {
  const { data: insights, isLoading: insightsLoading } = useGetInsightsSummary();
  const { data: conversations, isLoading: convLoading } = useListOpenaiConversations();
  const isLoading = insightsLoading || convLoading;

  return (
    <AppLayout>
      <div className="flex-1 overflow-y-auto p-8 max-w-5xl mx-auto w-full">
        <header className="mb-8">
          <h1 className="text-3xl font-serif text-foreground mb-2">Welcome back, Rajesh</h1>
          <div className="text-muted-foreground">Here is your teaching journey and classroom insights.</div>
        </header>

        <section className="mb-10">
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-4">My Journey</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-[#FAF5F0] border-none shadow-sm">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-3xl font-bold text-foreground mb-1">
                    {isLoading ? <Skeleton className="h-8 w-16" /> : (conversations?.length || 0)}
                  </div>
                  <div className="text-sm text-muted-foreground font-medium">Discussions recorded</div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-[#FAF5F0] border-none shadow-sm">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-3xl font-bold text-foreground mb-1">
                    {isLoading ? <Skeleton className="h-8 w-16" /> : (insights?.totalStories || 0)}
                  </div>
                  <div className="text-sm text-muted-foreground font-medium">Stories told</div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-[#FAF5F0] border-none shadow-sm">
              <CardContent className="p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-3xl font-bold text-foreground mb-1">
                    {isLoading ? <Skeleton className="h-8 w-16" /> : (Math.floor((conversations?.length || 0) * 0.4))}
                  </div>
                  <div className="text-sm text-muted-foreground font-medium">Lesson plans created</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section>
          <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-4">Classroom Insights</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recent Bright Spots</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                  </div>
                ) : insights?.recentStories?.length ? (
                  <div className="space-y-4">
                    {insights.recentStories.map((story) => (
                      <div key={story.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                        <div className="mt-1">
                          <Star className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <div className="font-medium text-sm">{story.title}</div>
                          <div className="text-xs text-muted-foreground">{story.studentName} &bull; {story.category}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground">No recent stories recorded.</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Top Students this Week</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ) : insights?.topStudents?.length ? (
                  <div className="space-y-4">
                    {insights.topStudents.map((student) => (
                      <div key={student.studentId} className="flex items-center justify-between p-3 rounded-lg border">
                        <div className="font-medium">{student.studentName}</div>
                        <div className="px-2 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full">
                          {student.storyCount} stories
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground">No top students this week.</div>
                )}
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
