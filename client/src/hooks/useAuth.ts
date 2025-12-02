import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Participant } from "@shared/schema";

export function useAuth() {
  const queryClient = useQueryClient();
  
  const { data: user, isLoading, error, refetch } = useQuery<Participant | null>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  const logout = () => {
    queryClient.setQueryData(["/api/auth/user"], null);
    queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
  };

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    isAdmin: user?.isAdmin ?? false,
    logout,
    refetch,
  };
}
