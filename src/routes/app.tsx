import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import FundiLivePanel from "@/components/FundiLivePanel";
import AppTabBar from "@/components/AppTabBar";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/app")({ component: AppLayout });

function AppLayout() {
  const { user, profile, roles, loading } = useAuth();
  const userId = user?.id;
  const hasFundiRole = roles.includes("fundi") || profile?.role === "fundi";
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [fundiChecked, setFundiChecked] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth", search: { role: "client" } });
  }, [user, loading, navigate]);

  // Any account with the fundi role must have a fundi profile, even when
  // admin or client is its primary profile role.
  useEffect(() => {
    if (loading || !userId || !hasFundiRole) {
      setFundiChecked(true);
      return;
    }
    let cancelled = false;
    setFundiChecked(false);
    supabase
      .from("fundis")
      .select("id")
      .eq("id", userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        setFundiChecked(true);
        if (!error && !data) navigate({ to: "/fundi/setup" });
      });
    return () => {
      cancelled = true;
    };
  }, [userId, hasFundiRole, loading, navigate]);

  if (loading || !profile) {
    return (
      <div className="min-h-screen grid place-items-center text-muted-foreground">Loading…</div>
    );
  }

  // /app is the fundi workspace; /app/ and its child routes remain the
  // client marketplace. This lets multi-role users choose either workflow.
  if (hasFundiRole && pathname === "/app") {
    if (!fundiChecked) {
      return (
        <div className="min-h-screen grid place-items-center text-muted-foreground">Loading…</div>
      );
    }
    return (
      <div className="min-h-[var(--app-100vh)] bg-background pb-24 lg:pb-8 lg:pl-60">
        <main className="max-w-3xl mx-auto px-4 py-6 space-y-6 lg:px-8 lg:py-6">
          <FundiLivePanel />
        </main>
        <AppTabBar />
      </div>
    );
  }

  return <Outlet />;
}
