import { AppLayout } from "@/components/layout/app-layout";
import { useListStudents } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function Students() {
  const { data: students, isLoading } = useListStudents();

  return (
    <AppLayout>
      <div className="flex-1 overflow-y-auto p-8 max-w-5xl mx-auto w-full">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-serif text-foreground mb-2">Student Roster</h1>
            <p className="text-muted-foreground">Track progress and stories for all your students.</p>
          </div>
        </header>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-32 w-full rounded-xl" />
            ))}
          </div>
        ) : students && students.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {students.map((student) => (
              <Link key={student.id} href={`/student/${student.id}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer group">
                  <CardContent className="p-6 flex items-start gap-4">
                    <Avatar className="w-12 h-12 border bg-primary/5 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      <AvatarFallback>{student.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold text-lg text-foreground group-hover:text-primary transition-colors">{student.name}</h3>
                      <p className="text-sm text-muted-foreground">Grade {student.grade}</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed">
            <h3 className="text-lg font-medium text-foreground mb-2">No students yet</h3>
            <p className="text-muted-foreground">Students will appear here once added or mentioned in stories.</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
