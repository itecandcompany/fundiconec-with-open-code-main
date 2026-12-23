import { createFileRoute } from "@tanstack/react-router";
import {
  Activity, AlertTriangle, Github, Globe, Database, ShieldAlert, CheckCircle2,
  Clock3, Bug, GitPullRequest, Server, MailWarning, ExternalLink, RefreshCw,
} from "lucide-react";

export const Route = createFileRoute("/admin/operations")({ component: TechnicalOperations });

const incidents = [
  { id: "FC-004", severity: "Critical", title: "Exposed authentication session", area: "Account security", status: "Owner action required", detail: "A verification URL containing bearer credentials was shared. The admin email, password and old sessions have not yet been rotated or revoked.", next: "Secure the admin account, revoke affected sessions, then verify a fresh sign-in.", updated: "23 Dec 2026" },
  { id: "FC-007", severity: "High", title: "Email confirmation sends are rate-limited", area: "Supabase Auth", status: "Cause confirmed · fix pending", detail: "Auth logs recorded HTTP 429 over_email_send_rate_limit from the built-in email sender. This is not proof of an incorrect password.", next: "Configure verified custom SMTP, add a resend cooldown and test production confirmation redirects.", updated: "23 Dec 2026" },
  { id: "FC-008", severity: "High", title: "Dependency security advisory", area: "Build pipeline", status: "Package not yet identified", detail: "Vercel install reported one high-severity npm advisory. The exact package and dependency path still need a complete audit.", next: "Generate a lockfile, run npm audit --json and upgrade the affected dependency safely.", updated: "23 Dec 2026" },
  { id: "FC-010", severity: "Medium", title: "Reproducible installs not guaranteed", area: "Dependencies", status: "Open", detail: "The repository does not yet contain package-lock.json or another package-manager lockfile.", next: "Generate and commit package-lock.json, then verify npm ci and a production build.", updated: "23 Dec 2026" },
];

const sources = [
  { name: "GitHub", description: "Repository, pull requests, workflow checks and dependency alerts", state: "Not connected to this dashboard", detail: "Repository access is available separately; automated diagnostics are not wired into the app.", icon: Github, href: "https://github.com/itecandcompany/fundiconec-with-open-code-main" },
  { name: "Vercel", description: "Deployments, build logs, domains and runtime errors", state: "Not connected to this dashboard", detail: "Latest feature-branch preview status was queued; an earlier preview was ready. Current live state is unverified.", icon: Globe, href: "https://vercel.com/itecandcompany-3805s-projects/fundiconec-with-open-code-main" },
  { name: "Supabase", description: "Project health, Auth, database and platform logs", state: "Last checked: ACTIVE_HEALTHY", detail: "Project status was healthy at the last direct check. Auth logs still contain confirmed email-send 429 errors.", icon: Database, href: "https://supabase.com/dashboard/project/kmdgxvhstsbyeihacjwa" },
];

function severityClass(severity: string) {
  if (severity === "Critical") return "border-red-500/30 bg-red-500/5 text-red-700 dark:text-red-300";
  if (severity === "High") return "border-amber-500/30 bg-amber-500/5 text-amber-700 dark:text-amber-300";
  return "border-border bg-muted/40 text-muted-foreground";
}

function TechnicalOperations() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold tracking-wide text-primary"><Activity className="h-4 w-4" /> OPERATIONS CENTRE</div>
          <h1 className="mt-2 font-display text-2xl font-bold">Technical Operations</h1>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">A control room for platform reliability, security, deployments and defects. Provider data is labelled with its verification state.</p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border bg-background px-3 py-1.5 text-xs text-muted-foreground"><ShieldAlert className="h-4 w-4 text-primary" /> Admin-only · Read-only diagnostics</span>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Open findings" value="4" note="Across current audit log" icon={Bug} />
        <Metric label="Critical" value="1" note="Requires owner action" icon={ShieldAlert} tone="critical" />
        <Metric label="High priority" value="2" note="Auth and dependency risk" icon={AlertTriangle} tone="warning" />
        <Metric label="Provider integrations" value="1 / 3" note="Supabase checked; GitHub and Vercel pending" icon={Activity} />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <div><h2 className="font-semibold">Platform services</h2><p className="text-xs text-muted-foreground">Connection and evidence state, not just console shortcuts</p></div>
            <span className="text-[11px] text-muted-foreground">Last evidence review · 23 Dec 2026</span>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {sources.map((source) => {
              const Icon = source.icon;
              return <article key={source.name} className="rounded-lg border p-4">
                <div className="flex items-center justify-between"><span className="grid h-9 w-9 place-items-center rounded-lg bg-muted"><Icon className="h-4 w-4" /></span><span className="h-2 w-2 rounded-full bg-amber-500" /></div>
                <h3 className="mt-3 font-semibold">{source.name}</h3>
                <p className="mt-1 min-h-10 text-xs text-muted-foreground">{source.description}</p>
                <p className="mt-3 text-xs font-semibold">{source.state}</p>
                <p className="mt-1 min-h-14 text-xs leading-5 text-muted-foreground">{source.detail}</p>
                <a className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline" href={source.href} target="_blank" rel="noreferrer">Open provider console <ExternalLink className="h-3 w-3" /></a>
              </article>;
            })}
          </div>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center gap-2"><Server className="h-4 w-4 text-primary" /><h2 className="font-semibold">Deployment overview</h2></div>
          <div className="mt-4 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b pb-3"><div><p className="text-sm font-medium">Feature branch preview</p><p className="text-xs text-muted-foreground">feat/ops-portal-foundation · 5f31bda</p></div><span className="rounded-full border border-amber-500/30 bg-amber-500/5 px-2 py-1 text-[10px] font-medium text-amber-700">Queued / unverified</span></div>
            <div className="flex items-start justify-between gap-3 border-b pb-3"><div><p className="text-sm font-medium">Earlier preview</p><p className="text-xs text-muted-foreground">Previous commit · build completed</p></div><span className="rounded-full border border-emerald-500/30 bg-emerald-500/5 px-2 py-1 text-[10px] font-medium text-emerald-700">Ready</span></div>
            <div className="flex items-start gap-2 text-xs text-muted-foreground"><Clock3 className="mt-0.5 h-4 w-4 shrink-0" /> This is the latest recorded evidence, not a live deployment poll. Automated Vercel integration is still pending.</div>
          </div>
        </div>
      </section>

      <section className="rounded-xl border bg-card p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div><h2 className="font-semibold">Incident and defect queue</h2><p className="text-xs text-muted-foreground">Evidence-backed findings requiring investigation or verification</p></div>
          <span className="rounded-full border px-2.5 py-1 text-xs text-muted-foreground">4 open · 1 critical</span>
        </div>
        <div className="mt-4 space-y-3">
          {incidents.map((item) => <article key={item.id} className="rounded-lg border p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${severityClass(item.severity)}`}>{item.severity}</span><span className="text-[10px] text-muted-foreground">{item.id} · {item.area}</span></div><h3 className="mt-2 text-sm font-semibold">{item.title}</h3></div>
              <span className="text-xs text-muted-foreground">{item.status}</span>
            </div>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">{item.detail}</p>
            <div className="mt-3 rounded-md bg-muted/50 px-3 py-2"><p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Recommended next action</p><p className="mt-1 text-xs">{item.next}</p></div>
            <p className="mt-2 text-[10px] text-muted-foreground">Last recorded: {item.updated}</p>
          </article>)}
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center gap-2"><MailWarning className="h-4 w-4 text-primary" /><h2 className="font-semibold">Authentication watch</h2></div>
          <div className="mt-3 space-y-2 text-sm">
            <div className="flex items-center justify-between gap-2"><span className="text-muted-foreground">Email send throttling</span><span className="font-medium text-amber-700">Confirmed · HTTP 429</span></div>
            <div className="flex items-center justify-between gap-2"><span className="text-muted-foreground">Custom SMTP</span><span className="font-medium">Not configured / unverified</span></div>
            <div className="flex items-center justify-between gap-2"><span className="text-muted-foreground">Production redirect</span><span className="font-medium">Needs verification</span></div>
            <p className="pt-2 text-xs leading-5 text-muted-foreground">Do not increase rate limits as a first response. Verify SMTP, redirect allow-list and resend cooldown first.</p>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center gap-2"><GitPullRequest className="h-4 w-4 text-primary" /><h2 className="font-semibold">Release gate</h2></div>
          <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
            <li className="flex gap-2"><AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" /> Lockfile and clean npm ci still outstanding.</li>
            <li className="flex gap-2"><AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" /> High-severity dependency advisory needs identification.</li>
            <li className="flex gap-2"><AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" /> Authenticated browser and client-to-fundi workflow tests not yet verified.</li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-muted-foreground" /> Route registration and admin-only layout are present on the feature branch.</li>
          </ul>
        </div>
      </section>
      <footer className="flex flex-col gap-1 border-t pt-4 text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span>Evidence snapshot · 23 Dec 2026 · provider feeds are not yet live</span>
        <span>Unknown and stale results are never presented as healthy.</span>
      </footer>
    </div>
  );
}

function Metric({ label, value, note, icon: Icon, tone = "default" }: { label: string; value: string; note: string; icon: typeof Activity; tone?: "default" | "critical" | "warning" }) {
  return <div className="rounded-xl border bg-card p-4"><div className="flex items-center justify-between"><p className="text-xs text-muted-foreground">{label}</p><Icon className={`h-4 w-4 ${tone === "critical" ? "text-red-600" : tone === "warning" ? "text-amber-600" : "text-primary"}`} /></div><p className="mt-2 text-2xl font-bold tabular-nums">{value}</p><p className="mt-1 text-[11px] text-muted-foreground">{note}</p></div>;
}
