import { AppLayout } from "@/components/layout/app-layout";
import { useGetStudent, getGetStudentQueryKey } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export default function StudentDetail() {
  const params = useParams();
  const studentId = parseInt(params.id || "0", 10);
  
  const { data: student, isLoading } = useGetStudent(studentId, {
    query: {
      enabled: !!studentId,
      queryKey: getGetStudentQueryKey(studentId)
    }
  });

  if (isLoading) {
    return (
      <AppLayout>
        <div className="p-8 max-w-5xl mx-auto w-full space-y-6">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </AppLayout>
    );
  }

  if (!student) {
    return (
      <AppLayout>
        <div className="p-8 max-w-5xl mx-auto w-full text-center py-20">
          <h2 className="text-xl font-medium">Student not found</h2>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex-1 overflow-y-auto p-8 max-w-5xl mx-auto w-full">
        <header className="mb-10 flex items-center gap-6">
          <Avatar className="w-20 h-20 border-4 border-background shadow-sm bg-primary/10 text-primary text-2xl font-serif">
            <AvatarFallback>{student.name.substring(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-3xl font-serif text-foreground mb-1">{student.name}</h1>
            <p className="text-muted-foreground text-lg">Grade {student.grade}</p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
            <section>
              <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-4">Improvement Stories</h2>
              {student.stories && student.stories.length > 0 ? (
                <div className="space-y-4">
                  {student.stories.map((story) => (
                    <Card key={story.id}>
                      <CardContent className="p-5">
                        <div className="flex justify-between items-start mb-3">
                          <h3 className="font-semibold text-lg">{story.title}</h3>
                          <Badge variant="outline" className="capitalize bg-muted/50">{story.category}</Badge>
                        </div>
                        <p className="text-foreground/80 text-sm leading-relaxed mb-4">{story.description}</p>
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>Impact: <span className="font-medium text-foreground capitalize">{story.impact}</span></span>
                          <span>{new Date(story.createdAt).toLocaleDateString()}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-muted/20 rounded-xl border border-dashed">
                  <p className="text-muted-foreground">No stories recorded for {student.name} yet.</p>
                </div>
              )}
            </section>
          </div>

          <div>
            <Card className="bg-primary/5 border-none shadow-none">
              <CardHeader>
                <CardTitle className="text-base">About {student.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-foreground/80 leading-relaxed">
                  {student.notes || "No notes available for this student."}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
