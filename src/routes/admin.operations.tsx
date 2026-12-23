import { createFileRoute } from "@tanstack/react-router";
import { Activity, AlertTriangle, Github, Globe, ShieldCheck, Database, ArrowUpRight, LockKeyhole, ClipboardList } from "lucide-react";

export const Route = createFileRoute("/admin/operations")({ component: TechnicalOperations });

const providers = [
  {
    name: "GitHub",
    detail: "Repository, pull requests, workflow runs and security alerts",
    state: "Integration pending",
    icon: Github,
    href: "https://github.com/itecandcompany/fundiconec-with-open-code-main",
  },
  {
    name: "Vercel",
    detail: "Production and preview deployments, build logs and domains",
    state: "Integration pending",
    icon: Globe,
    href: "https://vercel.com/itecandcompany-3805s-projects/fundiconec-with-open-code-main",
  },
  {
    name: "Supabase",
    detail: "Database health, Auth configuration, RLS and platform logs",
    state: "Project reachable · diagnostics pending",
    icon: Database,
    href: "https://supabase.com/dashboard/project/kmdgxvhstsbyeihacjwa",
  },
];

function TechnicalOperations() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-primary">
            <Activity className="h-4 w-4" /> OPERATIONS CENTRE
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold">Technical Operations</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            One calm place to understand platform health, investigate failures and track fixes.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border bg-background px-3 py-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-primary" /> Admin-only workspace
        </span>
      </div>

      <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <h2 className="text-sm font-semibold">Security action required</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              A verification link containing session credentials was exposed. Revoke that session and
              require a fresh sign-in. The verification callback also needs to be checked because it
              currently appears to point to localhost rather than the production site.
            </p>
          </div>
        </div>
      </div>

      <section className="grid gap-3 md:grid-cols-3">
        {providers.map((provider) => {
          const Icon = provider.icon;
          return (
            <a key={provider.name} href={provider.href} target="_blank" rel="noreferrer"
              className="group rounded-xl border bg-card p-4 transition-colors hover:border-primary/40">
              <div className="flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-muted">
                  <Icon className="h-5 w-5" />
                </span>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </div>
              <h3 className="mt-4 font-semibold">{provider.name}</h3>
              <p className="mt-1 min-h-10 text-xs leading-5 text-muted-foreground">{provider.detail}</p>
              <div className="mt-3 border-t pt-3 text-xs font-medium text-muted-foreground">{provider.state}</div>
            </a>
          );
        })}
      </section>

      <section className="rounded-xl border bg-card p-5">
        <div className="flex items-center justify-between gap-3">
          <div><h2 className="font-semibold">Open technical findings</h2><p className="text-xs text-muted-foreground">Manual evidence snapshot · 23 Dec 2026 · not a live feed</p></div>
          <span className="text-xs text-muted-foreground">4 open</span>
        </div>
        <div className="mt-4 space-y-3">
          <div className="border-b pb-3"><p className="text-sm font-medium">Critical · Exposed authentication session</p><p className="text-xs text-muted-foreground">Revoke exposed session and rotate admin email/password. Owner action remains outstanding.</p></div>
          <div className="border-b pb-3"><p className="text-sm font-medium">High · Email confirmation rate limit</p><p className="text-xs text-muted-foreground">Supabase Auth returned HTTP 429 over_email_send_rate_limit. Configure custom SMTP and verify production redirect.</p></div>
          <div className="border-b pb-3"><p className="text-sm font-medium">High · npm dependency advisory</p><p className="text-xs text-muted-foreground">Vercel install reported one high-severity vulnerability. Exact package and dependency path remain unidentified.</p></div>
          <div><p className="text-sm font-medium">Medium · Missing package lockfile</p><p className="text-xs text-muted-foreground">Commit package-lock.json and verify a clean npm ci install.</p></div>
        </div>
      </section>
      <section className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Priority queue</h2>
          </div>
          <ol className="mt-4 space-y-4">
            <li className="flex gap-3">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-destructive/10 text-xs font-bold text-destructive">1</span>
              <div><p className="text-sm font-medium">Secure administrator access</p><p className="text-xs text-muted-foreground">Admin email/password rotation and revocation of the previously exposed session are still outstanding.</p></div>
            </li>
            <li className="flex gap-3">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-amber-500/10 text-xs font-bold text-amber-700">2</span>
              <div><p className="text-sm font-medium">Fix email verification destination</p><p className="text-xs text-muted-foreground">Set the production Site URL and redirect allow-list; verify confirmation callback and custom SMTP delivery.</p></div>
            </li>
            <li className="flex gap-3">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">3</span>
              <div><p className="text-sm font-medium">Connect diagnostics</p><p className="text-xs text-muted-foreground">Connect server-side read-only diagnostics and incident ingestion; never expose provider secrets.</p></div>
            </li>
          </ol>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center gap-2">
            <LockKeyhole className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Safety by default</h2>
          </div>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>• Provider secrets stay on the server; never in browser code.</li>
            <li>• Read-only integrations first; no silent production mutations.</li>
            <li>• Every issue needs evidence, severity, owner and verification.</li>
            <li>• Unknown or stale provider data is never labelled healthy.</li>
            <li>• Production changes require explicit approval and an audit trail.</li>
          </ul>
        </div>
      </section>
      <p className="text-xs text-muted-foreground">
        Foundation view only. Provider cards link to their consoles; automated health checks and incident
        ingestion are not connected yet. No live provider status is being claimed here.
      </p>
    </div>
  );
}
