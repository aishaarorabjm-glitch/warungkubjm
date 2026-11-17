import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { getRole } from "@/lib/warung";
import { AppShell } from "@/components/AppShell";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
    const role = await getRole();
    return { user: data.user, role: role ?? "user" };
  },
  component: Layout,
});

function Layout() {
  const { role, user } = Route.useRouteContext();
  return (
    <AppShell role={role} email={user.email ?? ""}>
      <Outlet />
    </AppShell>
  );
}
