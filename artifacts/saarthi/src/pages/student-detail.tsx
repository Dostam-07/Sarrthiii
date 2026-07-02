import { useState } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { 
  useGetStudent, 
  useUpdateStudent, 
  useDeleteStudent,
  useCreateImprovementStory,
  useDeleteImprovementStory,
  getGetStudentQueryKey,
  getListImprovementStoriesQueryKey,
  getListStudentsQueryKey,
  getGetInsightsSummaryQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Edit2, Trash2, Plus, Sparkles, BookOpen, UserCheck, Clock, Trophy, Heart, Loader2 } from "lucide-react";

// Schema for student update
const studentSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  grade: z.string().min(1, "Grade is required").max(50),
  notes: z.string().optional().nullable(),
});

type StudentFormValues = z.infer<typeof studentSchema>;

// Schema for improvement story
const storySchema = z.object({
  category: z.enum(["academic", "behavior", "attendance", "extracurricular", "wellbeing"]),
  title: z.string().min(3, "Title is required").max(100),
  description: z.string().min(10, "Please provide more details").max(1000),
  impact: z.enum(["small", "moderate", "significant"]),
});

type StoryFormValues = z.infer<typeof storySchema>;

const categoryIcons = {
  academic: BookOpen,
  behavior: UserCheck,
  attendance: Clock,
  extracurricular: Trophy,
  wellbeing: Heart,
};

const categoryColors = {
  academic: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800",
  behavior: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border-purple-200 dark:border-purple-800",
  attendance: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800",
  extracurricular: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
  wellbeing: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 border-rose-200 dark:border-rose-800",
};

export function StudentDetailPage() {
  const [, params] = useRoute("/students/:id");
  const studentId = parseInt(params?.id || "0", 10);
  const [, setLocation] = useLocation();
  
  const [isEditStudentOpen, setIsEditStudentOpen] = useState(false);
  const [isStoryOpen, setIsStoryOpen] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: studentData, isLoading, error } = useGetStudent(studentId);
  const updateStudentMutation = useUpdateStudent();
  const deleteStudentMutation = useDeleteStudent();
  const createStoryMutation = useCreateImprovementStory();
  const deleteStoryMutation = useDeleteImprovementStory();

  const editStudentForm = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      name: "",
      grade: "",
      notes: "",
    },
  });

  // Update form when data loads
  if (studentData && editStudentForm.getValues("name") === "") {
    editStudentForm.reset({
      name: studentData.name,
      grade: studentData.grade,
      notes: studentData.notes || "",
    });
  }

  const storyForm = useForm<StoryFormValues>({
    resolver: zodResolver(storySchema),
    defaultValues: {
      category: "academic",
      title: "",
      description: "",
      impact: "small",
    },
  });

  const onEditStudentSubmit = (data: StudentFormValues) => {
    updateStudentMutation.mutate(
      { id: studentId, data },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetStudentQueryKey(studentId) });
          queryClient.invalidateQueries({ queryKey: getListStudentsQueryKey() });
          toast({ title: "Student updated successfully" });
          setIsEditStudentOpen(false);
        },
      }
    );
  };

  const onDeleteStudent = () => {
    deleteStudentMutation.mutate(
      { id: studentId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListStudentsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetInsightsSummaryQueryKey() });
          toast({ title: "Student deleted" });
          setLocation("/students");
        },
      }
    );
  };

  const onStorySubmit = (data: StoryFormValues) => {
    createStoryMutation.mutate(
      { 
        data: {
          studentId,
          ...data
        }
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetStudentQueryKey(studentId) });
          queryClient.invalidateQueries({ queryKey: getListImprovementStoriesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetInsightsSummaryQueryKey() });
          toast({ title: "Story saved", description: "This moment has been added to their timeline." });
          setIsStoryOpen(false);
          storyForm.reset();
        },
      }
    );
  };

  const onDeleteStory = (storyId: number) => {
    deleteStoryMutation.mutate(
      { id: storyId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetStudentQueryKey(studentId) });
          queryClient.invalidateQueries({ queryKey: getGetInsightsSummaryQueryKey() });
          toast({ title: "Story removed" });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-6 md:p-10 space-y-8">
        <Skeleton className="h-10 w-32 rounded-lg mb-8" />
        <div className="flex items-start gap-8">
          <Skeleton className="h-24 w-24 rounded-full" />
          <div className="space-y-4 flex-1">
            <Skeleton className="h-12 w-1/3" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-20 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !studentData) {
    return (
      <div className="max-w-4xl mx-auto p-6 md:p-10 text-center">
        <div className="p-8 bg-destructive/10 text-destructive rounded-2xl">
          <h2 className="text-xl font-bold mb-2">Student not found</h2>
          <p className="mb-6">We couldn't find the student profile you're looking for.</p>
          <Link href="/students">
            <Button variant="outline">Back to Roster</Button>
          </Link>
        </div>
      </div>
    );
  }

  const stories = studentData.stories || [];

  return (
    <div className="max-w-4xl mx-auto p-6 md:p-10 pb-20">
      <Link href="/students">
        <Button variant="ghost" className="mb-8 pl-0 text-muted-foreground hover:text-foreground hover:bg-transparent group">
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to roster
        </Button>
      </Link>

      {/* Profile Header */}
      <div className="bg-card border shadow-sm rounded-3xl p-8 mb-12 relative overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        
        <div className="flex flex-col md:flex-row gap-8 items-start relative z-10">
          <div className="w-24 h-24 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-4xl font-serif font-medium shadow-md shrink-0">
            {studentData.name.charAt(0).toUpperCase()}
          </div>
          
          <div className="flex-1 w-full">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3">
              <div>
                <h1 className="text-4xl font-serif font-bold text-foreground tracking-tight">{studentData.name}</h1>
                <div className="flex items-center gap-3 mt-2">
                  <span className="bg-secondary/10 text-secondary px-3 py-1 rounded-full text-sm font-medium">
                    {studentData.grade}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    Added {format(new Date(studentData.createdAt), "MMMM yyyy")}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center gap-2 self-start">
                <Dialog open={isEditStudentOpen} onOpenChange={setIsEditStudentOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="rounded-lg h-9 gap-2">
                      <Edit2 className="w-3.5 h-3.5" />
                      Edit
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px] rounded-2xl">
                    <DialogHeader>
                      <DialogTitle className="font-serif text-2xl">Edit Profile</DialogTitle>
                    </DialogHeader>
                    <Form {...editStudentForm}>
                      <form onSubmit={editStudentForm.handleSubmit(onEditStudentSubmit)} className="space-y-5 pt-4">
                        <FormField
                          control={editStudentForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Full Name</FormLabel>
                              <FormControl>
                                <Input className="rounded-xl" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={editStudentForm.control}
                          name="grade"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Grade / Class</FormLabel>
                              <FormControl>
                                <Input className="rounded-xl" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={editStudentForm.control}
                          name="notes"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Background Notes</FormLabel>
                              <FormControl>
                                <Textarea className="resize-none rounded-xl" rows={4} {...field} value={field.value || ""} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button type="submit" className="w-full rounded-xl h-12 mt-2" disabled={updateStudentMutation.isPending}>
                          {updateStudentMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                          Save Changes
                        </Button>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="sm" className="rounded-lg h-9 w-9 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10 hover:border-destructive/20 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="rounded-2xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="font-serif">Delete Student Profile?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete {studentData.name} and all their recorded improvement stories. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={onDeleteStudent} className="rounded-xl bg-destructive hover:bg-destructive/90 text-destructive-foreground">
                        {deleteStudentMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Delete"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>

            {studentData.notes && (
              <div className="mt-6 pt-6 border-t border-border/50">
                <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-2">Teacher Notes</h3>
                <p className="text-foreground leading-relaxed whitespace-pre-wrap">{studentData.notes}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Timeline Section */}
      <div className="flex items-center justify-between mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
        <h2 className="text-2xl font-serif font-bold text-foreground flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          Growth Timeline
        </h2>
        
        <Dialog open={isStoryOpen} onOpenChange={setIsStoryOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl shadow-sm gap-2">
              <Plus className="w-4 h-4" />
              Log a Win
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] rounded-2xl">
            <DialogHeader>
              <DialogTitle className="font-serif text-2xl">Log a Small Win</DialogTitle>
              <DialogDescription>
                Record a moment of growth, effort, or breakthrough for {studentData.name}.
              </DialogDescription>
            </DialogHeader>
            <Form {...storyForm}>
              <form onSubmit={storyForm.handleSubmit(onStorySubmit)} className="space-y-5 pt-4">
                <FormField
                  control={storyForm.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="rounded-xl h-12">
                            <SelectValue placeholder="Select a category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="academic">Academic Progress</SelectItem>
                          <SelectItem value="behavior">Behavior & Focus</SelectItem>
                          <SelectItem value="attendance">Attendance & Punctuality</SelectItem>
                          <SelectItem value="extracurricular">Extracurricular</SelectItem>
                          <SelectItem value="wellbeing">Social & Wellbeing</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={storyForm.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Short Title</FormLabel>
                      <FormControl>
                        <Input placeholder="E.g., Finally grasped fractions" className="rounded-xl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={storyForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>The Story</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe what happened and why it matters..." 
                          className="resize-none rounded-xl" 
                          rows={4} 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={storyForm.control}
                  name="impact"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Impact Level</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="rounded-xl h-12">
                            <SelectValue placeholder="Select impact" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="small">Small Win (A step forward)</SelectItem>
                          <SelectItem value="moderate">Moderate (Noticeable shift)</SelectItem>
                          <SelectItem value="significant">Significant (Major breakthrough)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full rounded-xl h-12 mt-4" disabled={createStoryMutation.isPending}>
                  {createStoryMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Save to Timeline
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-6 relative before:absolute before:inset-0 before:ml-6 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-border before:via-border/50 before:to-transparent">
        {stories.length === 0 ? (
          <div className="relative pl-14 md:pl-0 pt-10 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
            <div className="md:max-w-[45%] md:ml-auto p-6 bg-card rounded-2xl border border-dashed text-center">
              <h3 className="font-serif text-xl mb-2">The journey begins here</h3>
              <p className="text-sm text-muted-foreground mb-4">You haven't logged any wins for {studentData.name} yet. Every big success starts with a small step.</p>
              <Button variant="outline" size="sm" className="rounded-xl" onClick={() => setIsStoryOpen(true)}>
                Log their first win
              </Button>
            </div>
          </div>
        ) : (
          stories.map((story, i) => {
            const Icon = categoryIcons[story.category as keyof typeof categoryIcons] || Sparkles;
            const colorClass = categoryColors[story.category as keyof typeof categoryColors] || "bg-gray-100 text-gray-700";
            const isEven = i % 2 === 0;
            
            return (
              <div 
                key={story.id} 
                className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group animate-in fade-in slide-in-from-bottom-4 duration-500"
                style={{ animationDelay: `${200 + (i * 100)}ms` }}
              >
                {/* Timeline Dot */}
                <div className={`absolute left-6 md:left-1/2 -translate-x-1/2 w-10 h-10 rounded-full border-4 border-background flex items-center justify-center z-10 shadow-sm ${colorClass.split(' ')[0]} ${colorClass.split(' ')[1]}`}>
                  <Icon className="w-4 h-4" />
                </div>
                
                {/* Content Card */}
                <div className="w-full pl-16 md:pl-0 md:w-[calc(50%-2.5rem)]">
                  <Card className="hover-elevate transition-all duration-300 rounded-2xl border-card-border overflow-hidden">
                    <CardContent className="p-5">
                      <div className="flex justify-between items-start mb-2">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${colorClass}`}>
                          {story.category} • {story.impact}
                        </span>
                        
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-muted-foreground font-medium">
                            {format(new Date(story.createdAt), "MMM d")}
                          </span>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive -mr-2">
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="rounded-2xl">
                              <AlertDialogHeader>
                                <AlertDialogTitle className="font-serif">Remove this entry?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently remove "{story.title}" from the timeline.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => onDeleteStory(story.id)} className="rounded-xl bg-destructive hover:bg-destructive/90">
                                  {deleteStoryMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Delete"}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                      
                      <h4 className="text-lg font-serif font-bold mt-3 mb-2">{story.title}</h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {story.description}
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
