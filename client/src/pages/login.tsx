import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { loginSchema } from "@shared/schema";
import { Gift, Snowflake, ArrowLeft, Loader2, LogIn } from "lucide-react";
import { Link } from "wouter";
import { z } from "zod";

type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      department: "",
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginForm) => {
      const response = await apiRequest("POST", "/api/login", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Welcome back!",
        description: "You've successfully logged in.",
      });
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Login Failed",
        description: error.message.includes("Invalid") 
          ? "Email or department doesn't match our records. Please try again."
          : error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: LoginForm) => {
    loginMutation.mutate(data);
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
            <h1 className="text-xl font-bold">Welcome Back</h1>
          </div>
        </div>
      </header>

      {/* Form */}
      <main className="px-4 py-6 max-w-md mx-auto">
        <Card className="border-t-4 border-t-[#FFD700]">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg text-center text-foreground">
              Participant Login
            </CardTitle>
            <p className="text-sm text-muted-foreground text-center">
              Use your registered email and department to log in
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

                <Button
                  type="submit"
                  className="w-full bg-[#C41E3A] hover:bg-[#a01830] text-white py-6 text-lg font-medium mt-6"
                  disabled={loginMutation.isPending}
                  data-testid="button-submit-login"
                >
                  {loginMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Logging in...
                    </>
                  ) : (
                    <>
                      <LogIn className="w-5 h-5 mr-2" />
                      Log In
                    </>
                  )}
                </Button>
              </form>
            </Form>

            <div className="mt-4 text-center">
              <Link href="/register">
                <span className="text-sm text-[#C41E3A] hover:underline cursor-pointer" data-testid="link-register">
                  New participant? Register here
                </span>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Help text */}
        <div className="mt-6 p-4 bg-muted/50 rounded-lg">
          <p className="text-sm text-muted-foreground text-center">
            <strong>Login Help:</strong> Use the same email and department 
            you provided during registration.
          </p>
        </div>
      </main>
    </div>
  );
}
