import { useEffect, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useNavigator } from "@/context/navigator-context";

export function AdminGuard({ children }: { children: ReactNode }) {
  const { authReady, accountLoading, authUser, role } = useNavigator();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authReady || accountLoading) return;
    if (!authUser) {
      void navigate({ to: "/login", replace: true });
    } else if (role !== "admin") {
      void navigate({ to: "/", replace: true });
    }
  }, [accountLoading, authReady, authUser, navigate, role]);

  if (!authReady || accountLoading) {
    return (
      <p role="status" className="p-8 text-center text-sm text-muted-foreground">
        Verifying administrator access…
      </p>
    );
  }

  if (!authUser || role !== "admin") {
    return (
      <p role="status" className="p-8 text-center text-sm text-muted-foreground">
        Redirecting to a permitted page…
      </p>
    );
  }

  return children;
}
