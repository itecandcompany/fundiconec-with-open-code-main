# Mandatory AI and Code Review Policy

**Applies to:** every AI agent, coding assistant, developer, reviewer, automation, and maintenance task that reads or changes this repository.

**Effective date:** 2026-12-23  
**Timezone for project records:** Africa/Dar_es_Salaam (EAT, UTC+03:00)

## Non-negotiable rule: no silent failures

Do not silently ignore, suppress, dismiss, defer, or omit a bug, warning, vulnerability, failed check, suspicious behavior, risky TODO, or operational weakness discovered during repository inspection. If it cannot be fixed safely in the current task, record it in `docs/TECHNICAL_AUDIT_LOG.md` with its evidence, impact, severity, owner, and next action. State explicitly when something was not checked or could not be verified.

A clean build does not mean the application is secure or correct. A successful preview does not mean production is healthy. A passing scanner does not prove that application logic, authorization, database policies, or business workflows are correct.

## Required review scope

For every task, inspect all files directly involved and trace related dependencies and data flows. Expand the review where the change affects shared infrastructure. At minimum, consider:

1. **Security and dependencies**
   - Known vulnerabilities, dependency age, unsupported packages, unsafe transitive dependencies, lockfile integrity, install scripts, and supply-chain risks.
   - Secrets, tokens, credentials, PII, logging of sensitive data, unsafe client exposure, CORS, CSP, input validation, injection, XSS, SSRF, and file upload handling.
2. **Authentication and authorization**
   - Login, session handling, password/reset flows, admin privilege boundaries, role checks, server-side authorization, and privilege escalation.
3. **Supabase and data integrity**
   - RLS policies, grants, functions, triggers, storage bucket visibility, migrations, indexes, backups, data retention, and destructive operations.
   - Check both allowed and denied access paths; do not assume the UI is an authorization boundary.
4. **Application correctness**
   - Runtime exceptions, race conditions, stale state, broken routes, null/empty states, validation gaps, duplicate submissions, time/date/currency handling, and mobile/accessibility issues.
5. **Silent or ignored errors**
   - Empty catch blocks, swallowed promise rejections, ignored API responses, unchecked status codes, misleading success messages, TODO/FIXME/HACK markers, disabled tests, skipped checks, and fallback behavior that hides failures.
6. **Operations and deployment**
   - Vercel build/runtime logs, environment-variable targets, domain/alias routing, preview vs production differences, monitoring, alerting, backups, rollback, CI permissions, and deployment provenance.

## Review workflow

1. Confirm repository, branch, commit, deployment project, and target environment before making changes.
2. Read relevant source files, tests, configs, migrations, package manifests, and lockfiles. Never infer unseen file contents.
3. Establish the baseline: build, lint, tests, dependency audit, existing warnings, and current deployment status where tools allow.
4. Review the proposed diff for security, correctness, maintainability, backwards compatibility, and data migration impact.
5. Run appropriate checks after the change. Use a clean install and a committed lockfile for reproducible dependency resolution.
6. Test the preview deployment and critical user journeys. For database-backed changes, verify RLS and real database behavior using safe test accounts/data.
7. Record every finding and check result in the audit log. Include blocked/unavailable checks as explicit limitations.
8. Do not merge or promote a release with unresolved Critical or High findings. If an owner explicitly accepts a risk, document the decision, rationale, mitigation, expiry/review date, and approver.
9. After release, verify the production URL, key routes, authentication, database connectivity, and runtime errors. Record the result.

## Severity levels

| Severity | Meaning | Required response |
| --- | --- | --- |
| Critical | Active compromise, exposed privileged secrets, destructive data loss, or a direct path to major unauthorized access | Stop release; contain and remediate immediately |
| High | Exploitable security flaw, broken authorization, major data-integrity risk, or core service outage | Block merge/release until fixed or formally risk-accepted |
| Medium | Material defect, reliability gap, privacy weakness, or important workflow failure with limited scope | Fix before release where practical; otherwise track with owner and deadline |
| Low | Minor defect, maintainability issue, non-critical UX/accessibility problem | Record and schedule |
| Info | Observation, improvement, or verified false positive | Record the evidence and disposition |

## Required audit record format

Each entry in `docs/TECHNICAL_AUDIT_LOG.md` must contain:

- **ID**
- **Date and time** in ISO 8601, including timezone offset
- **Project / branch / commit / deployment**
- **Area**
- **Finding and evidence** (file path, line, log, check, request ID, or reproduction)
- **Severity**
- **Impact / what could go wrong**
- **Status** (Open, In progress, Fixed, Accepted risk, False positive, Blocked)
- **Recommended fix**
- **Future prevention** (tests, guardrails, monitoring, ownership, or process)
- **Verification performed and remaining limitations**
- **Owner and next review date**

Never record secret values, passwords, tokens, private customer data, or raw sensitive production records. Redact them and refer to secure secret storage instead.

## Completion rule

A review is incomplete until the audit log has been updated and the response to the project owner clearly lists:
- what was inspected;
- checks that passed and failed;
- findings fixed;
- findings still open or blocked;
- checks that could not be performed;
- deployment status and exact environment verified.

If no issues are found, record the scope and checks performed. Do not claim “no bugs” or “fully secure” based only on a partial scan.
