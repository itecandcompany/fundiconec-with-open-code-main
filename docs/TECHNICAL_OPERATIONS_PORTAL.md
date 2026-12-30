# Fundi Connect Technical Operations Portal

## Purpose

A friendly, admin-only control room for diagnosing and tracking technical issues across GitHub, Vercel, and Supabase. The portal is intended to explain what is wrong, why it matters, and the safest next action. It is not a public status page and must not become an unrestricted production control panel.

## Initial priorities

1. **Administrator access:** administrator email/password rotation and revocation of the previously exposed session remain outstanding. Verify admin sign-in, role authorization, session invalidation, and recovery path after the owner completes those steps. Never store credentials in this repository.
2. **Email verification redirect:** after successful email verification, a user currently appears to be redirected to `http://localhost:3000/`. Configure Supabase Auth Site URL and redirect allow-list for the canonical production domain, retain localhost only for local development, inspect the confirmation email template and callback route, and verify the end-to-end flow. A newly verified ordinary signup should continue to the intended client onboarding destination unless a separately verified role assignment says otherwise.
3. **Technical operations portal:** start with a read-only dashboard, then add incident tracking and safe remediation workflows.

## Current application context

- The existing admin route layout is `src/routes/admin.tsx`; it checks the authenticated user's profile role before rendering the admin area.
- The admin navigation lives in `src/components/admin/AdminSidebar.tsx`.
- Supabase project reference: `kmdgxvhstsbyeihacjwa` (project status observed as ACTIVE_HEALTHY on 2026-12-23).
- Public schema inspection showed existing RLS-enabled `profiles` and `audit_log` tables. Do not assume the existing audit table is sufficient for portal incidents without reviewing its policies and intended semantics.
- The portal must not write to production tables or change Auth settings merely to display diagnostics.

## Planned sections

- **Overview:** open critical/high incidents, last successful deploy, current provider connectivity, and last checked timestamps.
- **GitHub:** default branch and latest commit, open PRs, failed workflow runs, dependency alerts, security advisories, and repository audit findings.
- **Vercel:** production/preview deployment state, build logs, aliases/domains, runtime errors, and environment-variable *presence* (never values).
- **Supabase:** project status, database/API reachability, migration drift, RLS/security advisors, Auth redirect configuration, and sanitized Auth/Postgres/Edge Function errors.
- **Incidents:** searchable issue register with source, title, evidence, severity, affected environment, owner, status, remediation, verification, and timestamps.
- **Runbooks:** guided fixes with prechecks, blast-radius warnings, rollback steps, and verification steps.

## Integration and security architecture

1. Browser UI calls authenticated server endpoints; provider tokens are never sent to the browser.
2. Each provider adapter uses a dedicated least-privilege credential stored only in server-side environment variables or a managed secret store.
3. Start with read-only scopes. Do not grant repository write, deployment promotion, database mutation, or Auth administration scopes until each action has a reviewed use case.
4. Require server-side admin authorization for every portal endpoint. A hidden navigation item is not authorization.
5. Re-check the current admin role from trusted server-side data; do not authorize from user-editable Supabase `user_metadata`.
6. Record every mutation in an append-only audit trail: actor, action, target, reason, before/after summary (redacted), timestamp, and result.
7. Redact access tokens, refresh tokens, API keys, passwords, email magic links, phone numbers, and sensitive customer data from logs and incident evidence.
8. Treat provider outages, rate limits, stale snapshots, and partial API results as **Unknown/Degraded**, never as healthy.
9. Production mutations require a clear impact preview, explicit confirmation, and a tested rollback/recovery path. Destructive actions remain out of scope for the initial release.

## Incident severity

- **Critical:** active credential exposure, confirmed compromise, data loss, or major security boundary failure. Block release and initiate containment.
- **High:** production authentication or core service failure, serious data exposure risk, or production deploy failure. Escalate immediately.
- **Medium:** degraded feature, reproducibility issue, or non-critical integration failure.
- **Low:** minor defect or usability issue.
- **Info:** observation, maintenance note, or improvement.

## Delivery sequence

- [x] Inspect existing admin gate and navigation.
- [x] Confirm the linked Supabase project is reachable and inspect public table metadata.
- [x] Create feature branch and begin portal foundation.
- [x] Add an admin-only Technical Operations dashboard with service-state panels, deployment evidence, severity metrics, authentication watch, release gate, and a prioritized incident queue. Provider-console links are secondary shortcuts, not the dashboard itself.
- [x] Add admin-only server-side diagnostics: live Supabase database counts plus optional GitHub PR and Vercel deployment API adapters; provider tokens remain server-side. GitHub/Vercel API tokens and the Supabase Management API token are not yet present in the linked Vercel project, so those adapters report needs_configuration until the owner adds them.
- [x] Inspect Supabase Auth logs and identify the email confirmation 429 rate-limit error.
- [x] Add multi-role support foundation and assign Gene the admin, fundi, and client role rows.
- [ ] Validate multi-role fundi/client workflows in a Vercel preview with authenticated browser sessions. Code now supports admin/fundi/client capability checks, marketplace switching and separate client/fundi job-history modes; database role assignments are verified, but end-to-end actions remain untested.
- [x] Review existing audit_log RLS policies; reuse its service-role write and admin-read policies for append-only incident status history, without adding a new production table.
- [x] Add searchable incident management with severity/status filters and status updates appended to the existing Supabase audit_log. Initial incidents are seeded in code; automated provider-event ingestion/deduplication and ownership/verification fields remain future work.
- [ ] Add safe runbooks and production mutation approval gates.
- [ ] Add tests for authorization, secret redaction, provider failures, stale data, and audit events.
- [ ] Verify production email confirmation redirects and administrator access.
- [ ] Generate and commit a fresh npm lockfile; validate using `npm ci` and a production build.

## Known open items

- The exposed verification URL contained bearer credentials. Treat that session as compromised; owner-led session revocation and fresh authentication remain required. The URL and its tokens are intentionally not reproduced here.
- Supabase Auth logs confirm project-wide email confirmation send throttling (429 `over_email_send_rate_limit`) and localhost as the signup referer. Custom SMTP and production Auth URL configuration still need review.
- The missing `package-lock.json` remains an open reproducibility finding.
- The portal route is registered in the generated TanStack route tree. The UI now presents a real operations-dashboard layout (service-state panels, deployment evidence, incident queue, auth watch, and release gate) rather than link cards. Provider connections are not yet wired into the application: the displayed incidents and deployment states are evidence snapshots, not live feeds. The latest dashboard commit `7bb4a33` has a Vercel preview deployment in BUILDING state; build result and browser rendering are not yet verified.


## Current integration configuration (2026-12-30)

The dashboard now calls an admin-protected server function. It checks live Supabase database reachability and record counts using the existing server-only Supabase service key. GitHub PR metadata and Vercel preview deployment data are fetched only when the corresponding server environment variables are present.

Required Vercel project environment variables (server-only; never prefix with `VITE_`):
- `GITHUB_TOKEN`: fine-grained GitHub token with read-only repository metadata, pull requests, and checks access for `itecandcompany/fundiconec-with-open-code-main`.
- `VERCEL_API_TOKEN`: Vercel token with read access to the Fundi Connect project and its deployments.
- `SUPABASE_ACCESS_TOKEN`: optional Supabase personal access token used only for the Supabase Management API project status endpoint. The database data-plane check works without it.

These variables were not present in the linked Vercel project when checked on 2026-12-30. Until added, GitHub, Vercel and Supabase Management API cards correctly display `needs_configuration`. The Supabase database card is independently live.

Incident status changes are appended to `public.audit_log` with the authenticated admin as actor, target table `ops_incidents`, stable incident UUID and a JSON status delta. The server endpoint verifies the caller's `user_roles.role = admin` before using the service-role client. It does not expose service credentials to the browser. The initial incident definitions remain code-seeded; automated event ingestion and provider alert deduplication are not implemented.

## Validation status (2026-12-30)

- Vercel preview for commit `198421a0bc1548125df15caf20455f834e19d208` reached READY and the GitHub Vercel commit status was success. That commit predates the live diagnostics and incident-management code; the latest commits still need a new preview build.
- Vercel runtime error query over the last 24 hours returned no runtime error clusters.
- Supabase advisor query reported leaked-password protection disabled and 30 RLS initialization-plan performance warnings.
- GitHub/Vercel/Supabase Management API live integration is incomplete until the missing provider tokens are added.
- Authenticated browser tests for admin/non-admin access, incident status persistence, and the admin+fundi+client workflow have not yet been run. The following docs-only audit commit triggered another queued preview.
- No production merge or deployment is authorized by this change.


The multi-role UI also displays all assigned roles in Admin > Users & Fundis. The admin route uses the assigned `admin` capability rather than only the primary profile role. The fundi dashboard includes a client-marketplace switch for accounts that also have the client role; the job-history page provides separate Client requests / Fundi jobs views. These are code-path changes pending authenticated browser verification.
