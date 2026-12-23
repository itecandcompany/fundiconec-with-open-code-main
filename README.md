# Fundi Connect

Fundi Connect is the web platform for connecting customers with local fundis (service professionals). This repository is the source of truth for the application deployed through Vercel and backed by Supabase.

## Project links

- **Production domain:** https://fundiconec-with-open-code-main.vercel.app/
- **Vercel project:** `fundiconec-with-open-code-main`
- **GitHub repository:** https://github.com/itecandcompany/fundiconec-with-open-code-main
- **Supabase project reference:** `kmdgxvhstsbyeihacjwa`
- **Default branch:** `master`

> Deployment note (2026-12-23): a patched TanStack Start preview build completed successfully on branch `fix/tanstack-start-security`. It must be merged and the production deployment verified before this release is considered complete. A successful preview build is not proof that the production domain is healthy.

## Technology

- React 19 and TypeScript
- TanStack Start / TanStack Router
- Vite 7
- Supabase (Postgres, Auth, Storage, Row Level Security)
- Vercel deployments

## Local development

Use a currently supported Node.js LTS release and npm.

```bash
npm install
npm run dev
```

Useful scripts:

```bash
npm run build
npm run preview
npm run lint
```

Before opening a pull request, run the build and lint checks and review the full diff. Do not commit local environment files, credentials, service-role keys, or production data.

## Environment configuration

Configure values in Vercel Project Settings → Environment Variables and in a local, untracked `.env` file when developing. Never put secret values in this README or source control.

Client-side variables (publishable/anonymous values only):

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Server-side variables (only if the corresponding server functions require them):

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- Any service-role or privileged key must remain server-only, be least-privilege, and never use a `VITE_` prefix.

Check the actual code paths and Vercel environment targets before changing environment variables. Keep Preview and Production values aligned with the intended Supabase project. Never print or paste secrets into chat, issues, logs, commits, or screenshots.

## Database and migrations

Supabase is the system of record for application data. Database schema changes belong in versioned SQL files under `supabase/migrations/`.

- Review each migration for data loss, lock duration, RLS impact, grants, indexes, and rollback/recovery options.
- Apply migrations to a non-production environment first whenever available.
- Confirm the target Supabase project before applying any migration.
- Verify the resulting schema and RLS behavior after applying.
- Do not delete, reset, or replace a database to resolve an application issue without an explicit backup/recovery plan and owner approval.

## Release process

1. Create a focused branch from `master`.
2. Inspect the relevant code, configuration, dependencies, migrations, and existing tests before editing.
3. Run the required AI/code review process in [AI Review Policy](docs/AI_REVIEW_POLICY.md).
4. Record every finding, including unresolved, accepted-risk, and non-blocking findings, in [Technical Audit Log](docs/TECHNICAL_AUDIT_LOG.md).
5. Run lint, tests, dependency/security checks, and a production-mode build. Record checks that cannot be run and why.
6. Deploy a Vercel Preview and smoke-test the main routes, authentication, customer/fundi flows, and Supabase-backed operations.
7. Merge only when required checks pass and no unresolved Critical/High issue remains without an explicit, documented owner decision.
8. Verify the production deployment, production domain, runtime logs, and critical user journeys after merge. Keep the previous known-good deployment available for rollback.

## Mandatory AI and code-review rule

**Every AI agent, developer, or automated code reviewer that inspects or changes this repository must follow [docs/AI_REVIEW_POLICY.md].** Security issues, defects, silent failures, ignored errors, risky TODOs, data-integrity problems, and operational risks must never be silently skipped. Every finding must be recorded with evidence, severity, date/time, impact, recommended fix, future prevention, owner, and status. Update the audit log even when a finding is fixed or determined to be a false positive.

## Troubleshooting

- **Blank page / route 404:** inspect Vercel deployment output and server-function routing; verify the configured Nitro preset and SSR entry behavior.
- **Supabase connection failure:** verify the Vercel environment target, URL, publishable key, project status, Auth redirect URLs, and browser/server network errors. Never expose a service-role key to the client.
- **Permission denied / missing records:** inspect RLS policies, grants, auth claims, and the exact query path before changing policies.
- **Build failure:** inspect the first causal error in Vercel logs, verify Node/npm versions and dependency compatibility, then reproduce with a clean install and production build.
- **Unexpected behavior after release:** preserve logs and request IDs, open an incident entry in the audit log, and roll back if customer data, security, or core workflows are at risk.

## Operational roadmap

Administrator email, password, and existing sessions have **not** yet been changed or revoked; these remain security actions for the project owner. Supabase Auth logs also confirm email-confirmation sends are being rate-limited (HTTP 429). The current priorities are to secure administrator access, configure production email delivery and redirects, preserve multi-role accounts, and build the user-friendly technical operations portal. The portal foundation is being started on `feat/ops-portal-foundation`; see [Technical Operations Portal](docs/TECHNICAL_OPERATIONS_PORTAL.md). It should centralize actionable issues from GitHub, Vercel, and Supabase, with clear ownership, severity, evidence, remediation steps, and status. It must not expose secrets or allow unsafe production changes without authorization and audit trails.
