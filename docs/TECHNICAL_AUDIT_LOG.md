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
- **Project / branch / commit / deployment:** Fundi Connect; Supabase project `kmdgxvhstsbyeihacjwa`; owner later clarified that administrator email, password, and existing sessions have not yet been changed or revoked; exact session/token values intentionally excluded.
- **Area:** Supabase Auth, email verification, session security.
- **Finding and evidence:** A full email-verification redirect URL containing an access token and refresh token was pasted into the conversation. Its redirect destination was `http://localhost:3000/`, indicating the verification flow may be using a local-development callback instead of the deployed production origin. The message also indicates a newly verified user is assigned the client role. These are two separate concerns: credential/session exposure and redirect configuration.
- **Severity:** Critical for the exposed session; High for the production redirect configuration until verified.
- **Impact:** Anyone obtaining a still-valid bearer token could potentially act as that user within the token's authorization scope. A localhost callback prevents a deployed user from returning to the production app reliably and can cause confusing or broken signup completion.
- **Status:** In progress — token exposure recorded without reproducing secrets; owner confirmed administrator email/password rotation and session revocation have not yet been performed. Production redirect verification is also required.
- **Recommended fix:** Revoke the exposed session/refresh-token family and sign the affected account out across sessions; require a fresh authentication. In Supabase Authentication URL Configuration, set the Site URL to the canonical production origin and add only the required production, preview, and localhost development redirect allow-list entries. Review the signup confirmation email template and application callback route; after successful verification, send users to the intended production onboarding route. Never put bearer tokens in logs, tickets, commits, screenshots, or audit records.
- **Future prevention:** Use short-lived one-time verification links or server-side token-hash exchange; redact URL fragments and authorization headers from telemetry; validate redirect destinations against an allow-list; add an end-to-end signup/verify/redirect test against Preview and Production.
- **Verification performed:** Reviewed the supplied URL structure and confirmed it contains bearer credentials and a localhost redirect. Confirmed the configured Supabase project is ACTIVE_HEALTHY and inspected public schema metadata; no auth setting was changed.
- **Limitations / checks not run:** Session revocation and administrator credential rotation were not performed from this conversation. Supabase Auth URL Configuration and email templates were not read or modified. Production verification redirect has not been tested.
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


### FC-2026-12-23-006 — Multi-role account blocked fundi workflow after admin promotion
- **Date/time:** 2026-12-23T16:20:00+03:00
- **Project / branch / commit / deployment:** Supabase project `kmdgxvhstsbyeihacjwa`; GitHub branch `feat/ops-portal-foundation`; PR #3; production database role assignment updated for Gene's account.
- **Area:** Authentication, authorization, fundi marketplace, role management.
- **Finding and evidence:** The account had `profiles.role = admin` and `user_roles.role = admin`, but the fundi dashboard route rendered only when the single profile role equalled `fundi`. The server-side open-jobs endpoint independently required a `user_roles` row for `fundi`. The database supports multiple roles per user through a unique constraint on `(user_id, role)`; the `app_role` enum already contains `client`, `fundi`, and `admin`. Gene's fundi profile exists with service `plumber` and availability enabled. One open `plumber` job in `searching` status was present during inspection.
- **Severity:** High
- **Impact:** Promoting a working fundi to admin made the dashboard unreachable and prevented the server function from authorizing that account to read open requests.
- **Status:** In progress — production `user_roles` now includes `admin`, `client`, and `fundi`; profile primary role remains `admin`. Feature branch now loads all assigned roles and renders the fundi workspace at `/app` while preserving client child routes. Preview/build and end-to-end request visibility remain unverified.
- **Recommended fix:** Keep `profiles.role` as the primary role for legacy/admin UI, but use the many-to-many `user_roles` relation for capabilities. Ensure server functions independently check the required assigned role and profile existence. Add regression tests for admin+fundi+client accounts and ensure client marketplace routes remain reachable.
- **Future prevention:** Never assume one profile role represents all user capabilities. Add tests for every supported role combination; do not grant roles through user-editable metadata; audit every production role change.
- **Verification performed:** Queried role table constraints and enum values; verified Gene has all three role rows; verified fundi profile service/availability; inspected route and server-function role checks; committed multi-role auth context and route updates to the feature branch.
- **Limitations / checks not run:** The updated application is not yet deployed. No browser smoke test, quote submission, client-to-fundi realtime test, or automated test suite has been run.
- **Owner:** Fundi Connect maintainers
- **Next review date:** 2026-12-24

### FC-2026-12-23-007 — Supabase email confirmation send quota exceeded
- **Date/time:** 2026-12-23T16:19:00+03:00
- **Project / branch / commit / deployment:** Supabase project `kmdgxvhstsbyeihacjwa`; Auth logs on 2026-12-23; application auth route `src/routes/auth.tsx`.
- **Area:** Authentication, email delivery, signup experience.
- **Finding and evidence:** Supabase Auth logs show repeated `POST /signup` requests for email confirmation with HTTP 429 and error code `over_email_send_rate_limit` / message `email rate limit exceeded`. The requests came from the same project/IP window and used the built-in Supabase mail sender. These are email-send quota failures, not evidence of incorrect passwords. Logs also show the request referer was localhost, reinforcing the outstanding production redirect configuration finding.
- **Severity:** High for signup/confirmation availability; Medium for UX handling.
- **Impact:** New users and users requesting another confirmation email may see “Too many attempts” even when their credentials are correct. Built-in email delivery quota is shared across the project and is restrictive for production use.
- **Status:** In progress — exact cause confirmed from Auth logs; application error copy updated on `feat/ops-portal-foundation` to distinguish email quota exhaustion from generic auth throttling. Supabase rate limits and SMTP settings have not been changed.
- **Recommended fix:** Configure a verified custom SMTP provider and sender domain for production, check Auth > Rate Limits and email provider configuration, and test confirmation delivery with a controlled test account. Keep the current limits until SMTP and abuse controls are reviewed; do not simply raise quotas. Prevent repeated resend actions with a visible cooldown and clear error handling.
- **Future prevention:** Monitor Auth 429s by endpoint/error code; add resend cooldown and user-facing status; use custom SMTP in production; include signup-confirmation tests in release checks.
- **Verification performed:** Queried Supabase Auth logs and observed 429 `over_email_send_rate_limit` events on `/signup`; queried Supabase documentation for current Auth rate-limit behavior; updated the auth error message mapping on the feature branch.
- **Limitations / checks not run:** No SMTP credentials or provider configuration were changed; no test email was sent; rate-limit configuration was not modified. Need to verify the production Site URL and redirect allow-list.
- **Owner:** Fundi Connect maintainers
- **Next review date:** 2026-12-24


### FC-2026-12-23-008 — Vercel install reports one high-severity npm advisory
- **Date/time:** 2026-12-23T16:23:00+03:00
- **Project / branch / commit / deployment:** `itecandcompany/fundiconec-with-open-code-main`; Vercel preview build for `feat/ops-portal-foundation`.
- **Area:** Dependency security, build pipeline, supply-chain review.
- **Finding and evidence:** Vercel's `npm install` output reported “1 high severity vulnerability” while installing 580 packages. The same build also emitted an unknown npm `cache-dir` configuration warning, install-script allow-list warnings for build dependencies, and TanStack Start deprecation warnings for `createServerFn().inputValidator()` in `src/lib/adminUsers.functions.ts`.
- **Severity:** High for the unresolved dependency advisory; Low for the configuration/deprecation warnings pending impact review.
- **Impact:** The dependency advisory may expose production users or build infrastructure to a known vulnerability. The missing lockfile also means the exact resolved dependency tree can change between builds. Deprecated APIs may become incompatible in a future framework release.
- **Status:** Open — exact advisory/package not present in the captured build summary; latest preview deployment is queued and has not completed.
- **Recommended fix:** Run a full `npm audit --json` against the exact dependency tree after generating the committed lockfile; identify the affected package and dependency path; upgrade to a compatible patched release without using `npm audit fix --force` blindly. Review allowed install scripts and remove or correct the obsolete npm cache config. Replace deprecated `inputValidator()` with the supported `validator()` API after checking the installed TanStack version and tests.
- **Future prevention:** Commit one lockfile; use `npm ci`; run dependency scanning in CI; fail release on unresolved high/critical advisories; review deprecation warnings during framework upgrades.
- **Verification performed:** Inspected Vercel build events showing the npm audit summary and the specific install/deprecation warnings.
- **Limitations / checks not run:** Full advisory details, package path, npm audit JSON, local clean install, and remediation tests are not yet available. Do not claim the vulnerability is identified or fixed.
- **Owner:** Fundi Connect maintainers
- **Next review date:** 2026-12-24


### FC-2026-12-23-009 — Technical Operations route registration and status copy corrected
- **Date:** 2026-12-23
- **Project / branch:** `itecandcompany/fundiconec-with-open-code-main`, `feat/ops-portal-foundation`, PR #3.
- **Area:** Admin routing, operations UI, security-status accuracy.
- **Finding and evidence:** The new `src/routes/admin.operations.tsx` file existed and appeared in the admin sidebar, but the committed `src/routeTree.gen.ts` did not contain its import, route definition, path types, or admin child registration. The portal also contained stale copy implying administrator credentials had been changed, contrary to the owner's correction.
- **Severity:** High for route discoverability; Medium for misleading security status.
- **Impact:** The sidebar could point to a route not represented in the checked-in route tree, and the portal could falsely imply critical account-hardening actions were complete.
- **Status:** Corrected on the feature branch. Added the operations route import, route definition, route type entries, module augmentation, and admin child registration. Corrected the portal's administrator security status text and updated the operations documentation.
- **Verification performed:** Inspected route-tree registration points and confirmed one import, one route definition, and one admin-child mapping. Latest Vercel deployment before this correction was READY; a new preview build is required to validate these latest commits.
- **Limitations:** No authenticated browser smoke test has yet confirmed the `/admin/operations` page renders for an admin and is denied to a non-admin. No production deployment or merge performed.
- **Future prevention:** Route additions must be checked in the generated route tree or validated through the router generator in CI; add a route smoke test. Security status copy must be evidence-based and corrected immediately when owner-reported state changes.


### FC-2026-12-23-011 — Role-change endpoint could erase multi-role assignments
- **Date/time:** 2026-12-23T16:36:00+03:00
- **Project / branch / commit:** `itecandcompany/fundiconec-with-open-code-main`, `feat/ops-portal-foundation`; remediation commit `6bcab90`.
- **Area:** Authorization, role management, multi-role accounts.
- **Finding and evidence:** Review of `src/lib/adminUsers.functions.ts` found that the admin role-change endpoint deleted every `user_roles` row for a target user before inserting only the newly selected role. This would silently remove unrelated capabilities from multi-role accounts.
- **Severity:** High
- **Impact:** An administrator changing a user's primary role could unintentionally strip admin, fundi, or client capabilities. This conflicts with the new multi-role account model.
- **Status:** Remediated on feature branch; preview build queued, not yet verified.
- **Recommended fix:** Role assignment now uses an idempotent upsert on the `(user_id, role)` unique key and preserves all other assigned roles. Role removal must be implemented as a separate explicit operation with last-admin protection and audit logging.
- **Future prevention:** Add tests for additive role assignment, explicit role removal, last-admin protection, and all supported role combinations. Never delete all role rows as part of a single-role update.
- **Verification performed:** Inspected the existing endpoint and replaced the delete-all/insert-one sequence with a targeted upsert. Vercel preview for commit `6bcab90` is QUEUED at time of record.
- **Limitations / checks not run:** Typecheck, automated tests, authenticated admin UI test, and preview build are pending.
- **Owner:** Fundi Connect maintainers
- **Next review date:** 2026-12-24


### FC-2026-12-30-001 — Live operations diagnostics and incident status tracking added
- **Date/time:** 2026-12-30T13:00:00+03:00
- **Project / branch:** `itecandcompany/fundiconec-with-open-code-main`, `feat/ops-portal-foundation`.
- **Area:** Operations portal, observability, incident management.
- **Finding and evidence:** The previous portal displayed hardcoded provider snapshots and non-searchable incident cards. The linked Vercel project environment variable inventory contained the existing Supabase application keys but no `GITHUB_TOKEN`, `VERCEL_API_TOKEN`, or `SUPABASE_ACCESS_TOKEN`.
- **Severity:** Medium
- **Impact:** The dashboard could not honestly show live provider connectivity, and administrators could not search or track incident status changes.
- **Status:** Partially remediated on feature branch. Added admin-protected server diagnostics for live Supabase database record counts and optional GitHub PR / Vercel preview API calls. Missing provider credentials return `needs_configuration`; no secrets are exposed to the browser. Added incident search, severity/status filters, and append-only status history through `public.audit_log`.
- **Recommended fix:** Owner should add the missing least-privilege server-only tokens to Vercel, redeploy the preview, and verify each provider card reports a real API response. Then add provider-event ingestion and deduplication.
- **Future prevention:** Keep provider tokens server-only, use read-only scopes, time out provider requests, show stale/unknown states honestly, and audit every incident status change.
- **Verification performed:** Inspected Vercel environment variable names without decrypting values; confirmed the latest previously completed preview and no runtime error clusters in the 24-hour query; confirmed Supabase database queries can be performed with the existing server-side client. Supabase advisor results include leaked-password protection disabled and 30 RLS initialization-plan warnings.
- **Limitations / checks not run:** Newest preview build is queued/pending at time of record. GitHub, Vercel and Supabase Management API tokens are not configured, so those live adapters cannot yet be tested end-to-end. No production settings or data were changed.
- **Owner:** Fundi Connect maintainers
- **Next review date:** 2026-12-31

### FC-2026-12-30-002 — Multi-role admin and job-history capability checks improved
- **Date/time:** 2026-12-30T13:00:00+03:00
- **Project / branch:** `itecandcompany/fundiconec-with-open-code-main`, `feat/ops-portal-foundation`.
- **Area:** Authorization, client/fundi workflows.
- **Finding and evidence:** Admin layout authorization and job-history mode previously depended on `profiles.role`, even though the app now supports multiple role rows in `user_roles`. A user whose primary role was admin could therefore be denied secondary admin capability in some paths or have fundi job history misclassified as client history.
- **Severity:** High
- **Impact:** Multi-role accounts could have inconsistent admin navigation and incorrect job-history queries.
- **Status:** Remediated on feature branch: admin layout now checks assigned admin capability; job history offers separate Client requests and Fundi jobs modes for accounts with both roles.
- **Verification performed:** Read-only SQL query on 2026-12-30 confirmed Gene's primary role is admin, assigned roles include admin/client/fundi, account is not suspended, and a fundi profile exists. Existing fundi open-jobs server function already checks the assigned fundi role independently of the primary profile role.
- **Limitations / checks not run:** No authenticated browser test has confirmed that Gene can open the admin console, receive a live matching job, submit a quote, switch job-history modes, or create a client request. Latest Vercel preview for commit `69ae814` was queued/pending at time of record.
- **Future prevention:** Use assigned roles for capability checks; preserve primary profile role only for legacy display/compatibility; add regression coverage for every supported role combination.
- **Owner:** Fundi Connect maintainers
- **Next review date:** 2026-12-31


### FC-2026-12-30-003 — Latest Vercel install reports moderate and high npm vulnerabilities
- **Date/time:** 2026-12-30T13:08:00+03:00
- **Project / branch / deployment:** `itecandcompany/fundiconec-with-open-code-main`, `feat/ops-portal-foundation`; preview deployment `dpl_3JUkADGeJXiPDNrsLSNj9TjwB5tE` for commit `405cecb`.
- **Area:** Dependency security, build pipeline, supply-chain.
- **Finding and evidence:** Vercel install output reports 580 packages audited and `2 vulnerabilities (1 moderate, 1 high)`. It also warns that four packages have install scripts not covered by the current allow-list (`esbuild` and `workerd`) and reports an unknown npm `cache-dir` configuration. TanStack Start warned that `createServerFn().inputValidator()` is deprecated.
- **Severity:** High for the unresolved high-severity npm advisory; Medium for the moderate advisory; Low pending review for install-script and npm config warnings.
- **Impact:** Dependency vulnerabilities may affect runtime or build supply-chain security. Unreviewed install scripts expand the build-time execution surface. Deprecated server-function validation APIs may be removed in a future framework release.
- **Status:** Open for dependency vulnerabilities and install-script/config warnings. The deprecated `inputValidator()` calls were replaced with the supported `.validator()` API on the feature branch after the warning was observed.
- **Recommended fix:** Obtain the exact npm audit report from a clean install using a committed lockfile; identify package names, dependency paths and patched versions; review and explicitly approve only required install scripts; identify and remove the source of the obsolete `cache-dir` config. Do not use `npm audit fix --force` blindly.
- **Future prevention:** Commit a lockfile, use `npm ci`, scan dependencies in CI, review install scripts and fail release on unresolved high/critical advisories.
- **Verification performed:** Inspected Vercel build output; confirmed the deployment reached READY for the earlier portal code. Updated TanStack server-function validators on the branch.
- **Limitations / checks not run:** Exact advisory IDs and affected package paths remain unknown. Preview for commit `dc0f913a63b79e30e00eb441b0a1db31521a6f8b` reached READY, and HTTP smoke checks returned 200 for `/admin/operations`, `/app/jobs`, and `/app/`. The subsequent audit-log-only commit triggered another queued preview. No dependency upgrade or install-script approval was made.
- **Owner:** Fundi Connect maintainers
- **Next review date:** 2026-12-31
