import { useGetInsightsSummary } from "@workspace/api-client-react";
import { Link } from "wouter";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Users, 
  Sparkles, 
  TrendingUp, 
  BookOpen, 
  UserCheck, 
  Clock, 
  Trophy, 
  Heart,
  ChevronRight
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts";

const categoryConfig = {
  academic: { icon: BookOpen, color: "#3b82f6", label: "Academic" },
  behavior: { icon: UserCheck, color: "#8b5cf6", label: "Behavior" },
  attendance: { icon: Clock, color: "#f59e0b", label: "Attendance" },
  extracurricular: { icon: Trophy, color: "#10b981", label: "Activities" },
  wellbeing: { icon: Heart, color: "#f43f5e", label: "Wellbeing" },
};

export function InsightsPage() {
  const { data: insights, isLoading, error } = useGetInsightsSummary();

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto p-6 md:p-10 space-y-8">
        <Skeleton className="h-12 w-64 rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !insights) {
    return (
      <div className="max-w-6xl mx-auto p-6 md:p-10">
        <div className="p-8 bg-destructive/10 text-destructive rounded-2xl border border-destructive/20 text-center">
          <p>Failed to load insights dashboard. Please try refreshing.</p>
        </div>
      </div>
    );
  }

  // Format data for chart
  const chartData = insights.categoryBreakdown.map(item => ({
    name: categoryConfig[item.category as keyof typeof categoryConfig]?.label || item.category,
    value: item.count,
    color: categoryConfig[item.category as keyof typeof categoryConfig]?.color || "#ccc"
  })).sort((a, b) => b.value - a.value); // Sort descending

  const hasData = insights.totalStories > 0;

  return (
    <div className="max-w-6xl mx-auto p-6 md:p-10 pb-20">
      <div className="mb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <h1 className="text-4xl font-serif font-bold text-foreground tracking-tight mb-2">Classroom Insights</h1>
        <p className="text-muted-foreground text-lg">A big-picture view of the positive moments you've captured.</p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
        <Card className="rounded-2xl border-card-border shadow-sm overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Users className="w-24 h-24" />
          </div>
          <CardContent className="p-6 relative z-10">
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Total Students</p>
            <div className="flex items-end gap-3">
              <span className="text-5xl font-serif font-bold text-primary">{insights.totalStudents}</span>
              <span className="text-sm text-muted-foreground mb-1.5 pb-0.5">on roster</span>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-card-border shadow-sm overflow-hidden relative bg-primary text-primary-foreground border-transparent">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Sparkles className="w-24 h-24 text-white" />
          </div>
          <CardContent className="p-6 relative z-10">
            <p className="text-sm font-medium text-primary-foreground/80 uppercase tracking-wider mb-2">Total Wins Logged</p>
            <div className="flex items-end gap-3">
              <span className="text-5xl font-serif font-bold">{insights.totalStories}</span>
              <span className="text-sm text-primary-foreground/80 mb-1.5 pb-0.5">all time</span>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-card-border shadow-sm overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <TrendingUp className="w-24 h-24" />
          </div>
          <CardContent className="p-6 relative z-10">
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Recent Momentum</p>
            <div className="flex items-end gap-3">
              <span className="text-5xl font-serif font-bold text-secondary">{insights.storiesThisWeek}</span>
              <span className="text-sm text-muted-foreground mb-1.5 pb-0.5">wins this week</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {!hasData ? (
        <div className="p-12 text-center bg-card rounded-3xl border border-dashed shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
            <Sparkles className="w-8 h-8 text-muted-foreground opacity-50" />
          </div>
          <h3 className="font-serif text-2xl font-medium mb-2">Your dashboard is waiting</h3>
          <p className="text-muted-foreground max-w-md mx-auto mb-6">
            Once you start logging improvement stories for your students, charts and patterns will appear here.
          </p>
          <Link href="/students">
            <button className="text-primary font-medium hover:underline">Go to roster to add stories</button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
          {/* Chart */}
          <Card className="rounded-3xl border-card-border shadow-sm flex flex-col">
            <CardHeader className="p-8 pb-2">
              <CardTitle className="font-serif text-2xl">Wins by Category</CardTitle>
              <CardDescription className="text-base">Where your students are showing the most growth</CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-6 flex-1 min-h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    allowDecimals={false}
                  />
                  <Tooltip 
                    cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={60}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="space-y-8">
            {/* Top Students */}
            <Card className="rounded-3xl border-card-border shadow-sm">
              <CardHeader className="p-6 pb-2">
                <CardTitle className="font-serif text-xl">Top Growers</CardTitle>
                <CardDescription>Students with the most logged wins</CardDescription>
              </CardHeader>
              <CardContent className="p-6 pt-4">
                <div className="space-y-4">
                  {insights.topStudents.slice(0, 3).map((student, i) => (
                    <Link key={student.studentId} href={`/students/${student.studentId}`}>
                      <div className="flex items-center justify-between p-3 -mx-3 rounded-xl hover:bg-muted/50 cursor-pointer transition-colors group">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-serif font-medium shrink-0">
                            {student.studentName.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-medium group-hover:text-primary transition-colors">{student.studentName}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-bold bg-secondary/10 text-secondary px-2.5 py-1 rounded-full">
                            {student.storyCount} wins
                          </span>
                          <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </div>
                    </Link>
                  ))}
                  {insights.topStudents.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">No data available yet.</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Recent Feed */}
            <Card className="rounded-3xl border-card-border shadow-sm flex-1 flex flex-col overflow-hidden max-h-[400px]">
              <CardHeader className="p-6 pb-2 shrink-0 border-b bg-card z-10">
                <CardTitle className="font-serif text-xl">Recent Highlights</CardTitle>
              </CardHeader>
              <ScrollArea className="flex-1">
                <div className="p-6 pt-4 space-y-6">
                  {insights.recentStories.slice(0, 5).map((story) => {
                    const Icon = categoryConfig[story.category as keyof typeof categoryConfig]?.icon || Sparkles;
                    const color = categoryConfig[story.category as keyof typeof categoryConfig]?.color || "#ccc";
                    
                    return (
                      <Link key={story.id} href={`/students/${story.studentId}`}>
                        <div className="relative pl-6 pb-2 group cursor-pointer">
                          <div className="absolute left-0 top-1 w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                          <div className="absolute left-[3px] top-4 bottom-[-16px] w-px bg-border group-last:hidden" />
                          
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium group-hover:text-primary transition-colors">{story.studentName}</span>
                            <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">{story.category}</span>
                          </div>
                          <h4 className="text-base font-serif font-bold leading-tight mb-1">{story.title}</h4>
                          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{story.description}</p>
                        </div>
                      </Link>
                    );
                  })}
                  {insights.recentStories.length === 0 && (
                    <p className="text-sm text-muted-foreground text-center py-4">No recent stories.</p>
                  )}
                </div>
              </ScrollArea>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
