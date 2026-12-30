import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, AlertTriangle, Github, Globe, Database, ShieldAlert, CheckCircle2,
  Clock3, Bug, GitPullRequest, Server, MailWarning, ExternalLink, RefreshCw,
  Search, Filter, CircleDot, CheckCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  getOperationsSnapshot,
  getOperationsIncidents,
  updateOperationsIncident,
} from "@/lib/operations.functions";

export const Route = createFileRoute("/admin/operations")({ component: TechnicalOperations });

type Status = "Open" | "Investigating" | "Resolved";
type Incident = {
  id: string; code: string; severity: string; title: string; area: string;
  description: string; nextAction: string; status: Status; updatedAt?: string;
};
type Provider = {
  state: "connected" | "needs_configuration" | "error" | string;
  detail: string;
  pullRequestState?: string;
  checksDetail?: string;
  draft?: boolean;
  headSha?: string | null;
  url?: string | null;
  deploymentState?: string;
  deploymentUrl?: string | null;
  createdAt?: number | null;
  projectStatus?: string;
};
type Snapshot = {
  checkedAt: string;
  database: { state: string; profiles: number | null; jobs: number | null; fundis: number | null; detail: string };
  providers: { github: Provider; vercel: Provider; supabase: Provider };
};

function statusTone(state: string) {
  if (state === "connected") return "border-emerald-500/30 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300";
  if (state === "error" || state === "degraded") return "border-red-500/30 bg-red-500/5 text-red-700 dark:text-red-300";
  return "border-amber-500/30 bg-amber-500/5 text-amber-700 dark:text-amber-300";
}
function severityTone(severity: string) {
  if (severity === "Critical") return "border-red-500/30 bg-red-500/5 text-red-700 dark:text-red-300";
  if (severity === "High") return "border-amber-500/30 bg-amber-500/5 text-amber-700 dark:text-amber-300";
  return "border-border bg-muted/40 text-muted-foreground";
}
function niceDate(value?: string) {
  if (!value) return "No status change recorded";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function TechnicalOperations() {
  const getSnapshot = useServerFn(getOperationsSnapshot);
  const getIncidents = useServerFn(getOperationsIncidents);
  const saveIncident = useServerFn(updateOperationsIncident);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [severity, setSeverity] = useState("All");
  const [status, setStatus] = useState("All");

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [live, list] = await Promise.all([getSnapshot(), getIncidents()]);
      setSnapshot(live as Snapshot);
      setIncidents(list as Incident[]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to load operations diagnostics");
    } finally {
      setLoading(false);
    }
  }, [getSnapshot, getIncidents]);

  useEffect(() => { void refresh(); }, [refresh]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return incidents.filter((item) => {
      const matchesTerm = !term || [item.code, item.title, item.area, item.description, item.nextAction].some((v) => v.toLowerCase().includes(term));
      return matchesTerm && (severity === "All" || item.severity === severity) && (status === "All" || item.status === status);
    });
  }, [incidents, query, severity, status]);

  const updateStatus = async (incident: Incident, next: Status) => {
    setSavingId(incident.id);
    try {
      await saveIncident({ data: { incidentId: incident.id, status: next } });
      setIncidents((current) => current.map((item) => item.id === incident.id ? { ...item, status: next, updatedAt: new Date().toISOString() } : item));
      toast.success(`${incident.code} updated to ${next}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save incident status");
    } finally {
      setSavingId(null);
    }
  };

  const providers = snapshot ? [
    { name: "GitHub", icon: Github, data: snapshot.providers.github, link: "https://github.com/itecandcompany/fundiconec-with-open-code-main", detail: snapshot.providers.github.pullRequestState ? `PR #3 · ${snapshot.providers.github.pullRequestState}${snapshot.providers.github.draft ? " · draft" : ""}${snapshot.providers.github.checksDetail ? ` · ${snapshot.providers.github.checksDetail}` : ""}` : snapshot.providers.github.detail },
    { name: "Vercel", icon: Globe, data: snapshot.providers.vercel, link: "https://vercel.com/itecandcompany-3805s-projects/fundiconec-with-open-code-main", detail: snapshot.providers.vercel.deploymentState ? `Latest preview · ${snapshot.providers.vercel.deploymentState}` : snapshot.providers.vercel.detail },
    { name: "Supabase Management", icon: Database, data: snapshot.providers.supabase, link: "https://supabase.com/dashboard/project/kmdgxvhstsbyeihacjwa", detail: snapshot.providers.supabase.projectStatus ?? snapshot.providers.supabase.detail },
  ] : [];

  const openCount = incidents.filter((item) => item.status !== "Resolved").length;
  const criticalCount = incidents.filter((item) => item.severity === "Critical" && item.status !== "Resolved").length;
  const highCount = incidents.filter((item) => item.severity === "High" && item.status !== "Resolved").length;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold tracking-wide text-primary"><Activity className="h-4 w-4" /> OPERATIONS CENTRE</div>
          <h1 className="mt-2 font-display text-2xl font-bold">Technical Operations</h1>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">Live, admin-authorized diagnostics for platform services, with searchable and auditable incident tracking.</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void refresh()} disabled={loading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} /> {loading ? "Refreshing…" : "Refresh diagnostics"}
        </Button>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Open incidents" value={String(openCount)} note="Not resolved" icon={Bug} />
        <Metric label="Critical" value={String(criticalCount)} note="Requires immediate attention" icon={ShieldAlert} tone="critical" />
        <Metric label="High priority" value={String(highCount)} note="Security and reliability" icon={AlertTriangle} tone="warning" />
        <Metric label="Database records" value={snapshot?.database.jobs == null ? "—" : snapshot.database.jobs.toLocaleString()} note="Jobs · live count" icon={Database} />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <div className="rounded-xl border bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div><h2 className="font-semibold">Provider diagnostics</h2><p className="text-xs text-muted-foreground">Server-side API checks; credentials never reach the browser</p></div>
            <span className="text-[11px] text-muted-foreground">{snapshot ? `Checked ${new Date(snapshot.checkedAt).toLocaleTimeString()}` : "Waiting for first check"}</span>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {providers.map(({ name, icon: Icon, data, link, detail }) => <article key={name} className="rounded-lg border p-4">
              <div className="flex items-center justify-between"><span className="grid h-9 w-9 place-items-center rounded-lg bg-muted"><Icon className="h-4 w-4" /></span><span className={`rounded-full border px-2 py-1 text-[10px] font-semibold ${statusTone(data.state)}`}>{data.state.replaceAll("_", " ")}</span></div>
              <h3 className="mt-3 font-semibold">{name}</h3>
              <p className="mt-2 min-h-12 text-xs leading-5 text-muted-foreground">{detail}</p>
              {data.headSha && <p className="mt-1 text-[10px] text-muted-foreground">Commit {data.headSha.slice(0, 7)}</p>}
              {data.deploymentUrl && <a className="mt-2 block truncate text-xs text-primary hover:underline" href={data.deploymentUrl} target="_blank" rel="noreferrer">Open latest preview</a>}
              <a className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline" href={link} target="_blank" rel="noreferrer">Provider console <ExternalLink className="h-3 w-3" /></a>
            </article>)}
            {!snapshot && <div className="col-span-full rounded-lg border p-5 text-sm text-muted-foreground">{loading ? "Connecting to diagnostics…" : "Diagnostics are not available."}</div>}
          </div>
          {snapshot && <div className="mt-3 grid gap-2 rounded-lg bg-muted/40 p-3 text-xs sm:grid-cols-3">
            <div><span className="text-muted-foreground">Profiles</span><p className="font-semibold tabular-nums">{snapshot.database.profiles ?? "Unavailable"}</p></div>
            <div><span className="text-muted-foreground">Jobs</span><p className="font-semibold tabular-nums">{snapshot.database.jobs ?? "Unavailable"}</p></div>
            <div><span className="text-muted-foreground">Fundi profiles</span><p className="font-semibold tabular-nums">{snapshot.database.fundis ?? "Unavailable"}</p></div>
          </div>}
          {snapshot && <p className="mt-2 text-[11px] text-muted-foreground">{snapshot.database.detail}</p>}
        </div>

        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center gap-2"><Server className="h-4 w-4 text-primary" /><h2 className="font-semibold">Release and service gate</h2></div>
          <div className="mt-4 space-y-3">
            <GateItem label="Supabase database queries" value={snapshot?.database.state ?? "Not checked"} ok={snapshot?.database.state === "connected"} />
            <GateItem label="GitHub API" value={snapshot?.providers.github.state.replaceAll("_", " ") ?? "Not checked"} ok={snapshot?.providers.github.state === "connected"} />
            <GateItem label="Vercel API" value={snapshot?.providers.vercel.state.replaceAll("_", " ") ?? "Not checked"} ok={snapshot?.providers.vercel.state === "connected"} />
            <GateItem label="Supabase Management API" value={snapshot?.providers.supabase.state.replaceAll("_", " ") ?? "Not checked"} ok={snapshot?.providers.supabase.state === "connected"} />
          </div>
          <p className="mt-4 text-xs leading-5 text-muted-foreground">GitHub, Vercel and Supabase Management API credentials must be configured as server-only Vercel environment variables. Missing credentials are shown as needs configuration, never healthy.</p>
        </div>
      </section>

      <section className="rounded-xl border bg-card p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div><h2 className="font-semibold">Incident management</h2><p className="text-xs text-muted-foreground">Search findings, filter by severity or state, and save status changes to the audit log.</p></div>
          <span className="rounded-full border px-2.5 py-1 text-xs text-muted-foreground">{openCount} open · {incidents.length} total</span>
        </div>
        <div className="mt-4 grid gap-2 md:grid-cols-[1fr_170px_170px]">
          <label className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><input aria-label="Search incidents" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search incident, ID, area or action…" className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-ring" /></label>
          <label className="relative"><Filter className="absolute left-3 top-3 h-3.5 w-3.5 text-muted-foreground" /><select aria-label="Filter severity" value={severity} onChange={(event) => setSeverity(event.target.value)} className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm"><option>All</option><option>Critical</option><option>High</option><option>Medium</option></select></label>
          <label className="relative"><CircleDot className="absolute left-3 top-3 h-3.5 w-3.5 text-muted-foreground" /><select aria-label="Filter status" value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm"><option>All</option><option>Open</option><option>Investigating</option><option>Resolved</option></select></label>
        </div>
        <div className="mt-4 space-y-3">
          {filtered.map((item) => <article key={item.id} className="rounded-lg border p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${severityTone(item.severity)}`}>{item.severity}</span><span className="text-[10px] text-muted-foreground">{item.code} · {item.area}</span></div><h3 className="mt-2 text-sm font-semibold">{item.title}</h3></div>
              <label className="flex items-center gap-2 text-xs text-muted-foreground">Status
                <select aria-label={`Status for ${item.code}`} value={item.status} disabled={savingId === item.id} onChange={(event) => void updateStatus(item, event.target.value as Status)} className="rounded-md border bg-background px-2 py-1.5 text-xs text-foreground disabled:opacity-50"><option>Open</option><option>Investigating</option><option>Resolved</option></select>
              </label>
            </div>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">{item.description}</p>
            <div className="mt-3 rounded-md bg-muted/50 px-3 py-2"><p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Next action</p><p className="mt-1 text-xs">{item.nextAction}</p></div>
            <p className="mt-2 text-[10px] text-muted-foreground">Last status change: {niceDate(item.updatedAt)}</p>
          </article>)}
          {filtered.length === 0 && <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">No incidents match those search and filter settings.</div>}
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center gap-2"><MailWarning className="h-4 w-4 text-primary" /><h2 className="font-semibold">Authentication watch</h2></div>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">Previously confirmed Supabase Auth email-send HTTP 429 events remain in the incident queue. Platform-level Auth logs and security advisor checks require SUPABASE_ACCESS_TOKEN.</p>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center gap-2"><GitPullRequest className="h-4 w-4 text-primary" /><h2 className="font-semibold">Release gate</h2></div>
          <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
            <li className="flex gap-2"><AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" /> Lockfile and clean npm ci still outstanding.</li>
            <li className="flex gap-2"><AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" /> High-severity npm advisory package needs identification.</li>
            <li className="flex gap-2"><AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" /> Authenticated client-to-fundi end-to-end tests remain outstanding.</li>
            <li className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-muted-foreground" /> Preview deployment for the previous dashboard commit reached READY.</li>
          </ul>
        </div>
      </section>
      <footer className="flex flex-col gap-1 border-t pt-4 text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span>Live checks run when this page is refreshed. Incident status changes are appended to Supabase audit_log.</span>
        <span>{snapshot ? `Last check: ${new Date(snapshot.checkedAt).toLocaleString()}` : "No successful check yet"}</span>
      </footer>
    </div>
  );
}

function Metric({ label, value, note, icon: Icon, tone = "default" }: { label: string; value: string; note: string; icon: typeof Activity; tone?: "default" | "critical" | "warning" }) {
  return <div className="rounded-xl border bg-card p-4"><div className="flex items-center justify-between"><p className="text-xs text-muted-foreground">{label}</p><Icon className={`h-4 w-4 ${tone === "critical" ? "text-red-600" : tone === "warning" ? "text-amber-600" : "text-primary"}`} /></div><p className="mt-2 text-2xl font-bold tabular-nums">{value}</p><p className="mt-1 text-[11px] text-muted-foreground">{note}</p></div>;
}
function GateItem({ label, value, ok }: { label: string; value: string; ok: boolean }) {
  return <div className="flex items-center justify-between gap-2 border-b pb-2 text-xs"><span className="text-muted-foreground">{label}</span><span className="inline-flex items-center gap-1 font-medium">{ok ? <CheckCircle className="h-3.5 w-3.5 text-emerald-600" /> : <Clock3 className="h-3.5 w-3.5 text-amber-600" />}{value}</span></div>;
}
