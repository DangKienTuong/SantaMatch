import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertParticipantSchema, type InsertParticipant } from "@shared/schema";
import { Gift, Snowflake, ArrowLeft, Loader2, Shirt, Sparkles, Heart } from "lucide-react";
import { Link } from "wouter";

export default function Register() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<InsertParticipant>({
    resolver: zodResolver(insertParticipantSchema),
    defaultValues: {
      email: "",
      fullName: "",
      department: "",
      outfitDescription: "",
      distinguishingFeatures: "",
      hobbies: "",
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: InsertParticipant) => {
      const response = await apiRequest("POST", "/api/register", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Welcome to Secret Santa!",
        description: "You've successfully registered for the event.",
      });
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Registration Failed",
        description: error.message.includes("already exists") 
          ? "This email is already registered. Please log in instead."
          : error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertParticipant) => {
    registerMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#C41E3A] to-[#8B0000] text-white py-4 px-4 relative overflow-hidden">
        <div className="absolute top-2 right-4 opacity-20">
          <Snowflake className="w-6 h-6" />
        </div>
        <div className="max-w-md mx-auto flex items-center gap-3">
          <Link href="/">
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-white hover:bg-white/20"
              data-testid="button-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Gift className="w-6 h-6" />
            <h1 className="text-xl font-bold">Join Secret Santa</h1>
          </div>
        </div>
      </header>

      {/* Form */}
      <main className="px-4 py-6 max-w-md mx-auto">
        <Card className="border-t-4 border-t-[#FFD700]">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg text-center text-foreground">
              Participant Registration
            </CardTitle>
            <p className="text-sm text-muted-foreground text-center">
              Fill in your details to join the event
            </p>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {/* Email */}
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground">Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="your.name@bosch.com"
                          className="border-2 focus:border-[#C41E3A]"
                          data-testid="input-email"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Full Name */}
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground">Full Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="John Doe"
                          className="border-2 focus:border-[#C41E3A]"
                          data-testid="input-fullname"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Department */}
                <FormField
                  control={form.control}
                  name="department"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground">Department</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., BD/SWD-XYZ"
                          className="border-2 focus:border-[#C41E3A]"
                          data-testid="input-department"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Outfit Description */}
                <FormField
                  control={form.control}
                  name="outfitDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2 text-foreground">
                        <Shirt className="w-4 h-4 text-[#C41E3A]" />
                        Outfit Description
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe what you'll be wearing at the event (e.g., Red Christmas sweater with reindeer pattern)"
                          className="border-2 focus:border-[#C41E3A] min-h-[80px] resize-none"
                          data-testid="input-outfit"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Distinguishing Features */}
                <FormField
                  control={form.control}
                  name="distinguishingFeatures"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2 text-foreground">
                        <Sparkles className="w-4 h-4 text-[#FFD700]" />
                        Distinguishing Features
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Any unique features to identify you (e.g., Wearing glasses, has a beard, tall with curly hair)"
                          className="border-2 focus:border-[#C41E3A] min-h-[80px] resize-none"
                          data-testid="input-features"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Hobbies */}
                <FormField
                  control={form.control}
                  name="hobbies"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2 text-foreground">
                        <Heart className="w-4 h-4 text-[#228B22]" />
                        Hobbies & Interests
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Your hobbies and interests (e.g., Photography, hiking, reading sci-fi novels)"
                          className="border-2 focus:border-[#C41E3A] min-h-[80px] resize-none"
                          data-testid="input-hobbies"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full bg-[#C41E3A] hover:bg-[#a01830] text-white py-6 text-lg font-medium mt-6"
                  disabled={registerMutation.isPending}
                  data-testid="button-submit-register"
                >
                  {registerMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Registering...
                    </>
                  ) : (
                    <>
                      <Gift className="w-5 h-5 mr-2" />
                      Complete Registration
                    </>
                  )}
                </Button>
              </form>
            </Form>

            <div className="mt-4 text-center">
              <Link href="/login">
                <span className="text-sm text-[#C41E3A] hover:underline cursor-pointer" data-testid="link-login">
                  Already registered? Log in here
                </span>
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
