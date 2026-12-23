# Fundi Connect Technical Audit Log

All timestamps use ISO 8601 with the Africa/Dar_es_Salaam offset (UTC+03:00). Never put secrets or private customer data in this file. Add a new entry for every review, incident, vulnerability, bug, ignored error, failed check, accepted risk, or meaningful verification.

## Entry format

```md
### [AUDIT-ID] Short finding title
- **Date/time:** YYYY-MM-DDTHH:mm:ss+03:00
- **Project / branch / commit / deployment:**
- **Area:**
- **Finding and evidence:**
- **Severity:** Critical | High | Medium | Low | Info
- **Impact:**
- **Status:** Open | In progress | Fixed | Accepted risk | False positive | Blocked
- **Recommended fix:**
- **Future prevention:**
- **Verification performed:**
- **Limitations / checks not run:**
- **Owner:**
- **Next review date:**
```

## Audit entries

### FC-2026-12-23-001 — TanStack Start security upgrade and preview validation
- **Date/time:** 2026-12-23T13:16:00+03:00
- **Project / branch / commit / deployment:** `itecandcompany/fundiconec-with-open-code-main`; merged to `master` via PR #2; merge commit `12ae6e621a1f7f8a37be221edc4777eddb8d2264`; code-only preview `dpl_CSJwy6A7UdXvSiJtd9NTpJN5DJgf`.
- **Area:** Dependencies, build pipeline, release safety.
- **Finding and evidence:** The original `master` package manifest specified `@tanstack/react-start ^1.167.14`, below the vendor-patched threshold for CVE-2026-102989. The merged manifest pins `@tanstack/react-start 1.168.60`. The official TanStack/GitHub advisory confirms 1.168.60 as the first patched React Start release and 1.169.39 as the first patched `@tanstack/start-server-core` release.
- **Severity:** Critical (original exposure); remediation status tracked below.
- **Impact:** The affected server-function response handling could allow attacker-controlled HTML/JavaScript to execute on the application's origin when a visitor opens a crafted link.
- **Status:** In progress — security fix and review documentation merged; production deployment is queued and has not yet been verified.
- **Recommended fix:** Complete a successful production deployment from merge commit `12ae6e621a1f7f8a37be221edc4777eddb8d2264`; confirm the resolved `@tanstack/start-server-core` is at least `1.169.39`; verify the public domain and critical user journeys.
- **Future prevention:** Keep framework dependencies patched; commit a reproducible lockfile; add automated dependency/security checks; require preview smoke tests before production.
- **Verification performed:** Vercel code-only preview deployment `dpl_CSJwy6A7UdXvSiJtd9NTpJN5DJgf` reached READY; its build logs ended with “Build Completed” and “Deployment completed”; GitHub Vercel status and repository scan checks succeeded. PR #2 was merged.
- **Limitations / checks not run:** The docs-inclusive preview and production deployment are still queued. No local clean install, full test suite, independent runtime/browser smoke test, or patched production-domain verification has been completed. Do not claim production is fixed until these checks pass.
- **Owner:** Fundi Connect maintainers
- **Next review date:** 2026-12-24

### FC-2026-12-23-002 — Missing committed dependency lockfile
- **Date/time:** 2026-12-23T13:16:00+03:00
- **Project / branch / commit / deployment:** `itecandcompany/fundiconec-with-open-code-main`; merged `master` commit `12ae6e621a1f7f8a37be221edc4777eddb8d2264`.
- **Area:** Supply-chain security and build reproducibility.
- **Finding and evidence:** The previous remediation deleted `package-lock.json`; no npm/pnpm/Bun lockfile was present in the inspected project branch. Vercel ran `npm install`, which can resolve transitive dependencies differently on later builds.
- **Severity:** Medium
- **Impact:** Future builds may resolve different transitive versions, making builds less reproducible and potentially reintroducing vulnerable or incompatible packages.
- **Status:** Open
- **Recommended fix:** Generate a fresh `package-lock.json` using the project's intended Node/npm version, review the resolved dependency tree, commit it, and use `npm ci` for clean CI/deploy installs where appropriate. Confirm that npm is the sole intended package manager.
- **Future prevention:** Enforce exactly one package manager and commit its lockfile; fail CI when the manifest and lockfile are out of sync; run dependency audits against the locked tree.
- **Verification performed:** Confirmed the merged package manifest pins TanStack Start to `1.168.60`; the initial code-only Vercel preview build completed.
- **Limitations / checks not run:** Exact resolved transitive package versions and a full `npm audit` result have not yet been independently captured.
- **Owner:** Fundi Connect maintainers
- **Next review date:** 2026-12-24

### FC-2026-12-23-003 — Production release queued; public aliases still on previous deployment
- **Date/time:** 2026-12-23T13:18:43+03:00
- **Project / branch / commit / deployment:** Vercel project `fundiconec-with-open-code-main`; merge commit `12ae6e621a1f7f8a37be221edc4777eddb8d2264`; production deployment `dpl_GJv4PPnKYeQgwHSihhEzM57KN8wG`.
- **Area:** Deployment, availability, release verification.
- **Finding and evidence:** After PR #2 merged, Vercel created production deployment `dpl_GJv4PPnKYeQgwHSihhEzM57KN8wG`, but it remained QUEUED and had no build events at the time of review. The Vercel project API reported `live: false`. The public aliases `fundiconec-with-open-code-main.vercel.app`, `fundi-conect.com`, and `www.fundi-conect.com` were still listed on the previous READY deployment `dpl_BZxnhetAnaaNy9fnKVTUzLD1pi9v`, which uses the old master commit.
- **Severity:** High
- **Impact:** Visitors may still receive the previous application release rather than the patched code. The new production build is not yet serving the public aliases.
- **Status:** In progress
- **Recommended fix:** Resolve the Vercel production deployment queue; wait for the merge-commit deployment to reach READY; confirm the public aliases are assigned to that deployment; run HTTP/browser smoke tests and verify Supabase-backed authentication and core workflows.
- **Future prevention:** Alert on deployments that remain queued or fail; make production alias assignment and post-deploy smoke tests explicit release gates; keep a known-good rollback target.
- **Verification performed:** Inspected Vercel project metadata, production deployment history, deployment state, and aliases. Confirmed the old deployment is READY and the new merge-commit deployment is QUEUED.
- **Limitations / checks not run:** No live HTTP response or interactive browser smoke test was available from this environment. Production health and public-domain routing remain unverified.
- **Owner:** Fundi Connect maintainers
- **Next review date:** 2026-12-24

 
### FC-2026-12-23-004 — Authentication token exposed in shared verification redirect
- **Date/time:** 2026-12-23T13:26:00+03:00
- **Project / branch / commit / deployment:** Fundi Connect; Supabase project `kmdgxvhstsbyeihacjwa`; user-reported administrator credential change; exact session/token values intentionally excluded.
- **Area:** Supabase Auth, email verification, session security.
- **Finding and evidence:** A full email-verification redirect URL containing an access token and refresh token was pasted into the conversation. Its redirect destination was `http://localhost:3000/`, indicating the verification flow may be using a local-development callback instead of the deployed production origin. The message also indicates a newly verified user is assigned the client role. These are two separate concerns: credential/session exposure and redirect configuration.
- **Severity:** Critical for the exposed session; High for the production redirect configuration until verified.
- **Impact:** Anyone obtaining a still-valid bearer token could potentially act as that user within the token's authorization scope. A localhost callback prevents a deployed user from returning to the production app reliably and can cause confusing or broken signup completion.
- **Status:** In progress — token exposure recorded without reproducing secrets; session revocation and production redirect verification are required. Administrator credential changes are user-reported and have not been independently verified.
- **Recommended fix:** Revoke the exposed session/refresh-token family and sign the affected account out across sessions; require a fresh authentication. In Supabase Authentication URL Configuration, set the Site URL to the canonical production origin and add only the required production, preview, and localhost development redirect allow-list entries. Review the signup confirmation email template and application callback route; after successful verification, send users to the intended production onboarding route. Never put bearer tokens in logs, tickets, commits, screenshots, or audit records.
- **Future prevention:** Use short-lived one-time verification links or server-side token-hash exchange; redact URL fragments and authorization headers from telemetry; validate redirect destinations against an allow-list; add an end-to-end signup/verify/redirect test against Preview and Production.
- **Verification performed:** Reviewed the supplied URL structure and confirmed it contains bearer credentials and a localhost redirect. Confirmed the configured Supabase project is ACTIVE_HEALTHY and inspected public schema metadata; no auth setting was changed.
- **Limitations / checks not run:** Session revocation was not performed from this conversation. Supabase Auth URL Configuration and email templates were not read or modified. Production verification redirect has not been tested.
- **Owner:** Fundi Connect maintainers
- **Next review date:** 2026-12-24

### FC-2026-12-23-005 — Technical operations portal foundation started
- **Date/time:** 2026-12-23T13:26:00+03:00
- **Project / branch / commit / deployment:** `itecandcompany/fundiconec-with-open-code-main`; branch `feat/ops-portal-foundation`.
- **Area:** Developer operations, observability, incident management.
- **Finding and evidence:** The project has an existing admin-only route layout protected by the current profile role check. GitHub, Vercel, and Supabase are the intended operational systems. Supabase project `kmdgxvhstsbyeihacjwa` reports ACTIVE_HEALTHY and has existing RLS-enabled application tables including `profiles` and `audit_log`.
- **Severity:** Info
- **Impact:** A central operations view can make deployment failures, authentication issues, data/API problems, and unresolved defects easier to triage without exposing infrastructure secrets.
- **Status:** In progress
- **Recommended fix:** Build the portal behind the existing admin gate; add server-side, least-privilege integrations for GitHub/Vercel/Supabase; persist sanitized incidents with evidence, severity, owner, remediation, and verification; require explicit confirmation and audit logging for production mutations.
- **Future prevention:** Keep provider credentials server-only; use read-only integrations by default; enforce RLS and admin authorization server-side; redact tokens/PII; test provider failures and stale data; never present unverified service status as healthy.
- **Verification performed:** Inspected the current admin route guard, admin sidebar, Supabase project status, and public schema metadata. Created the feature branch.
- **Limitations / checks not run:** No provider API integration, database schema change, deployment action, or live portal build has yet been verified.
- **Owner:** Fundi Connect maintainers
- **Next review date:** 2026-12-24
