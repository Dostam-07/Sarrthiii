import { useState } from "react";
import { Link } from "wouter";
import { useListStudents, useCreateStudent, getListStudentsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, User, Search, ChevronRight, Loader2 } from "lucide-react";

const studentSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  grade: z.string().min(1, "Grade is required").max(50),
  notes: z.string().optional().nullable(),
});

type StudentFormValues = z.infer<typeof studentSchema>;

export function StudentsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: students, isLoading, error } = useListStudents();
  const createMutation = useCreateStudent();

  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      name: "",
      grade: "",
      notes: "",
    },
  });

  const onSubmit = (data: StudentFormValues) => {
    createMutation.mutate(
      { data },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListStudentsQueryKey() });
          toast({ title: "Student added successfully", description: `${data.name} has been added to your roster.` });
          setIsDialogOpen(false);
          form.reset();
        },
        onError: () => {
          toast({ title: "Failed to add student", variant: "destructive" });
        },
      }
    );
  };

  const filteredStudents = students?.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.grade.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <div className="max-w-5xl mx-auto p-6 md:p-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div>
          <h1 className="text-4xl font-serif font-bold text-foreground tracking-tight mb-2">Your Students</h1>
          <p className="text-muted-foreground text-lg">Keep track of their journeys and celebrate their growth.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="rounded-xl shadow-sm gap-2">
              <Plus className="w-5 h-5" />
              Add Student
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] rounded-2xl">
            <DialogHeader>
              <DialogTitle className="font-serif text-2xl">Add a Student</DialogTitle>
              <DialogDescription>
                Add someone new to your roster to start tracking their progress.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 pt-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Jane Doe" className="rounded-xl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="grade"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Grade / Class</FormLabel>
                      <FormControl>
                        <Input placeholder="10th Grade, Room 4B" className="rounded-xl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Background Notes (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Struggles with math anxiety but loves art..." 
                          className="resize-none rounded-xl" 
                          rows={3}
                          {...field}
                          value={field.value || ""} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  className="w-full rounded-xl h-12 mt-2" 
                  disabled={createMutation.isPending}
                >
                  {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Save Student
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative mb-8 max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input 
          placeholder="Search by name or grade..." 
          className="pl-11 h-12 rounded-xl bg-card border-card-border shadow-sm text-base"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <div className="p-8 text-center bg-destructive/10 text-destructive rounded-2xl border border-destructive/20">
          <p>Failed to load students. Please try refreshing the page.</p>
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center px-4 bg-card rounded-3xl border border-dashed shadow-sm">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-6">
            <User className="w-10 h-10 text-muted-foreground opacity-50" />
          </div>
          <h3 className="font-serif text-2xl font-medium mb-2">No students found</h3>
          <p className="text-muted-foreground max-w-md mb-8">
            {searchQuery 
              ? "We couldn't find anyone matching your search." 
              : "Your roster is empty. Add your first student to start tracking their journey."}
          </p>
          {!searchQuery && (
            <Button onClick={() => setIsDialogOpen(true)} className="rounded-xl shadow-sm">
              Add Your First Student
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStudents.map((student, index) => (
            <Link key={student.id} href={`/students/${student.id}`}>
              <Card className="group cursor-pointer hover-elevate transition-all duration-300 rounded-2xl overflow-hidden border-card-border hover:border-primary/30 h-full">
                <CardContent className="p-6 h-full flex flex-col relative z-10 bg-card">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center text-lg font-serif font-medium shrink-0">
                      {student.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="bg-secondary/10 text-secondary px-2.5 py-1 rounded-full text-xs font-medium">
                      {student.grade}
                    </div>
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="font-serif text-xl font-medium text-foreground mb-1 group-hover:text-primary transition-colors">
                      {student.name}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-2 leading-relaxed">
                      {student.notes || "No additional notes."}
                    </p>
                  </div>
                  
                  <div className="mt-6 flex items-center justify-between text-xs text-muted-foreground/80 border-t pt-4">
                    <span>Added {format(new Date(student.createdAt), "MMM yyyy")}</span>
                    <ChevronRight className="w-4 h-4 text-primary opacity-0 group-hover:opacity-100 transition-opacity translate-x-2 group-hover:translate-x-0" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
