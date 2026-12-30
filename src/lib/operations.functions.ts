import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

const PROJECT_ID = "prj_8Ayiw1xeB9FpCTYx92am9u5fK0K7";
const TEAM_ID = "team_WvsmGwiQYpbbG9tlplaqHadV";
const SUPABASE_PROJECT_REF = "kmdgxvhstsbyeihacjwa";
const REPOSITORY = "itecandcompany/fundiconec-with-open-code-main";
const BRANCH = "feat/ops-portal-foundation";

const seedIncidents = [
  { id: "a0000000-0000-4000-8000-000000000004", code: "FC-004", severity: "Critical", title: "Previously exposed authentication session", area: "Account security", description: "A verification URL containing bearer credentials was shared. Follow-up token-revocation evidence must be reviewed and the administrator credential rotation still needs owner confirmation.", nextAction: "Verify all affected sessions are revoked, rotate administrator credentials, and test a fresh sign-in.", status: "Open" },
  { id: "a0000000-0000-4000-8000-000000000007", code: "FC-007", severity: "High", title: "Email confirmation sends rate-limited", area: "Supabase Auth", description: "Supabase Auth previously recorded HTTP 429 over_email_send_rate_limit for signup confirmation sends.", nextAction: "Configure verified SMTP, confirm production redirect allow-list and add resend cooldown.", status: "Open" },
  { id: "a0000000-0000-4000-8000-000000000008", code: "FC-008", severity: "High", title: "High-severity npm advisory", area: "Dependency security", description: "A Vercel install log reported one high-severity npm advisory. The exact package and dependency path have not yet been identified.", nextAction: "Run npm audit against a committed lockfile and remediate the affected package without blind force upgrades.", status: "Open" },
  { id: "a0000000-0000-4000-8000-000000000010", code: "FC-010", severity: "Medium", title: "Missing dependency lockfile", area: "Build reproducibility", description: "The repository still needs a committed package-lock.json and a verified clean npm ci.", nextAction: "Generate and commit package-lock.json, then verify npm ci, lint and production build.", status: "Open" },
] as const;

type Incident = {
  id: string; code: string; severity: string; title: string; area: string;
  description: string; nextAction: string; status: string; updatedAt?: string;
};

async function requireOperationsAdmin(context: { supabase: SupabaseClient<Database>; userId: string }) {
  const { data, error } = await context.supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", context.userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error || !data) throw new Response("Forbidden", { status: 403 });
}

function safeString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

async function readProvider<T>(url: string, token: string, init: RequestInit = {}): Promise<{ ok: boolean; status: number; data: T | null }> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(url, {
    ...init,
    headers,
    signal: AbortSignal.timeout(9000),
  });
  const data = response.ok ? (await response.json() as T) : null;
  return { ok: response.ok, status: response.status, data };
}

export const getOperationsSnapshot = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireOperationsAdmin(context);

    const [profiles, jobs, fundis] = await Promise.all([
      supabaseAdmin.from("profiles").select("id", { count: "exact", head: true }),
      supabaseAdmin.from("jobs").select("id", { count: "exact", head: true }),
      supabaseAdmin.from("fundis").select("id", { count: "exact", head: true }),
    ]);
    const dbErrors = [profiles.error, jobs.error, fundis.error].filter(Boolean);
    const supabaseState = dbErrors.length ? "degraded" : "connected";

    const githubToken = process.env.GITHUB_TOKEN;
    const vercelToken = process.env.VERCEL_API_TOKEN;
    const supabaseAccessToken = process.env.SUPABASE_ACCESS_TOKEN;

    const [github, vercel, advisors] = await Promise.all([
      (async () => {
        if (!githubToken) return { state: "needs_configuration", detail: "Add GITHUB_TOKEN to Vercel server environment variables." };
        try {
          const result = await readProvider<{ state?: string; draft?: boolean; title?: string; head?: { sha?: string }; html_url?: string }>(
            `https://api.github.com/repos/${REPOSITORY}/pulls/3`, githubToken,
            { headers: { "X-GitHub-Api-Version": "2022-11-28" } },
          );
          if (!result.ok || !result.data) return { state: "error", detail: `GitHub API returned HTTP ${result.status}.` };
          let checksDetail = "Commit checks unavailable";
          if (result.data.head?.sha) {
            const checks = await readProvider<{ total_count?: number; check_runs?: Array<{ status?: string; conclusion?: string }> }>(
              `https://api.github.com/repos/${REPOSITORY}/commits/${result.data.head.sha}/check-runs`,
              githubToken,
              { headers: { "X-GitHub-Api-Version": "2022-11-28" } },
            );
            if (checks.ok && checks.data) {
              const runs = checks.data.check_runs ?? [];
              const failed = runs.filter((run) => run.conclusion === "failure").length;
              const pending = runs.filter((run) => run.status !== "completed").length;
              checksDetail = `${runs.length} checks · ${failed} failed · ${pending} pending`;
            } else {
              checksDetail = `Checks API HTTP ${checks.status}`;
            }
          }
          return { state: "connected", detail: result.data.title ?? "PR #3", pullRequestState: result.data.state ?? "unknown", draft: !!result.data.draft, headSha: result.data.head?.sha ?? null, url: result.data.html_url ?? null, checksDetail };
        } catch {
          return { state: "error", detail: "GitHub API request failed or timed out." };
        }
      })(),
      (async () => {
        if (!vercelToken) return { state: "needs_configuration", detail: "Add VERCEL_API_TOKEN to Vercel server environment variables." };
        try {
          const url = new URL("https://api.vercel.com/v6/deployments");
          url.searchParams.set("projectId", PROJECT_ID);
          url.searchParams.set("teamId", TEAM_ID);
          url.searchParams.set("limit", "5");
          url.searchParams.set("target", "preview");
          url.searchParams.set("meta-gitBranch", BRANCH);
          const result = await readProvider<{ deployments?: Array<{ uid?: string; state?: string; url?: string; createdAt?: number; meta?: { githubCommitSha?: string } }> }>(url.toString(), vercelToken);
          if (!result.ok || !result.data) return { state: "error", detail: `Vercel API returned HTTP ${result.status}.` };
          const latest = result.data.deployments?.[0];
          return { state: "connected", detail: latest ? (latest.state ?? "unknown") : "No preview deployments returned.", deploymentState: latest?.state ?? "unknown", deploymentUrl: latest?.url ? `https://${latest.url}` : null, createdAt: latest?.createdAt ?? null, commitSha: latest?.meta?.githubCommitSha ?? null };
        } catch {
          return { state: "error", detail: "Vercel API request failed or timed out." };
        }
      })(),
      (async () => {
        if (!supabaseAccessToken) return { state: "needs_configuration", detail: "Add SUPABASE_ACCESS_TOKEN to enable platform-level security advisor and Auth diagnostics." };
        try {
          const result = await readProvider<{ id?: string; status?: string; name?: string }>(`https://api.supabase.com/v1/projects/${SUPABASE_PROJECT_REF}`, supabaseAccessToken);
          if (!result.ok || !result.data) return { state: "error", detail: `Supabase Management API returned HTTP ${result.status}.` };
          return { state: "connected", detail: result.data.status ?? "Project reachable.", projectStatus: result.data.status ?? "unknown", projectName: result.data.name ?? "Fundi Connect" };
        } catch {
          return { state: "error", detail: "Supabase Management API request failed or timed out." };
        }
      })(),
    ]);

    return {
      checkedAt: new Date().toISOString(),
      database: {
        state: supabaseState,
        profiles: profiles.count ?? null,
        jobs: jobs.count ?? null,
        fundis: fundis.count ?? null,
        detail: dbErrors.length ? "One or more database health queries failed." : "Live database count queries succeeded.",
      },
      providers: { github, vercel, supabase: advisors },
    };
  });

export const getOperationsIncidents = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireOperationsAdmin(context);
    const { data, error } = await supabaseAdmin
      .from("audit_log")
      .select("target_id, delta, created_at")
      .eq("target_table", "ops_incidents")
      .order("created_at", { ascending: true })
      .limit(500);
    if (error) throw new Response("Unable to load incident history", { status: 500 });

    const latest = new Map<string, { status?: string; updatedAt?: string }>();
    for (const row of data ?? []) {
      const delta = row.delta && typeof row.delta === "object" && !Array.isArray(row.delta) ? row.delta : {};
      latest.set(row.target_id, { status: safeString(delta.status, "Open"), updatedAt: row.created_at });
    }
    return seedIncidents.map((incident) => ({
      ...incident,
      ...(latest.get(incident.id) ?? {}),
    })) as Incident[];
  });

export const updateOperationsIncident = createServerFn({ method: "POST" })
  .validator((input: unknown) => z.object({
    incidentId: z.string().uuid(),
    status: z.enum(["Open", "Investigating", "Resolved"]),
  }).parse(input))
  .middleware([requireSupabaseAuth])
  .handler(async ({ data, context }) => {
    await requireOperationsAdmin(context);
    const known = seedIncidents.some((incident) => incident.id === data.incidentId);
    if (!known) throw new Response("Unknown incident", { status: 404 });
    const { error } = await supabaseAdmin.from("audit_log").insert({
      actor_user_id: context.userId,
      action: "ops_incident_status_changed",
      target_table: "ops_incidents",
      target_id: data.incidentId,
      delta: { status: data.status, updated_at: new Date().toISOString() },
    });
    if (error) throw new Response("Unable to save incident status", { status: 500 });
    return { ok: true as const };
  });
