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
- **Project / branch / commit / deployment:** `itecandcompany/fundiconec-with-open-code-main`; `fix/tanstack-start-security`; preview commit `cd48d467b7a0a2b75deb3e1e4425aee794eacc62`; Vercel deployment `dpl_CSJwy6A7UdXvSiJtd9NTpJN5DJgf`.
- **Area:** Dependencies, build pipeline, release safety.
- **Finding and evidence:** The default branch package manifest still specified `@tanstack/react-start ^1.167.14`, below the patched version threshold communicated by the Vercel security block. The security branch pins `@tanstack/react-start 1.168.60`. Vercel completed the preview build and reported the deployment as READY; the GitHub Vercel status was success.
- **Severity:** High
- **Impact:** An affected framework dependency can expose server-side request/function handling to the reported vulnerability. Shipping the vulnerable release could compromise application integrity or user data.
- **Status:** In progress — preview build passed; pull request merge and production verification remain required.
- **Recommended fix:** Merge the reviewed security branch only after confirming the final branch head, dependency resolution, and all required checks. Verify production deployment and the production domain after merge.
- **Future prevention:** Keep framework dependencies patched; use a committed npm lockfile and reproducible clean installs; add automated dependency/security checks to pull requests; require preview smoke tests before production.
- **Verification performed:** Vercel preview deployment reported READY; Vercel build logs ended with “Build Completed” and “Deployment completed”; GitHub Vercel status reported success.
- **Limitations / checks not run:** No local clean install, full test suite, independent runtime/browser smoke test, or production-domain check was completed in this review. A reproducible dependency lockfile was not present on the inspected security branch at review time. Do not treat preview success as production verification.
- **Owner:** Fundi Connect maintainers
- **Next review date:** 2026-12-24

### FC-2026-12-23-002 — Missing committed dependency lockfile
- **Date/time:** 2026-12-23T13:16:00+03:00
- **Project / branch / commit / deployment:** `itecandcompany/fundiconec-with-open-code-main`; `fix/tanstack-start-security`; preview commit `cd48d467b7a0a2b75deb3e1e4425aee794eacc62`.
- **Area:** Supply-chain security and build reproducibility.
- **Finding and evidence:** The previous remediation deleted `package-lock.json`, and the inspected branch did not show a committed npm lockfile. Vercel's build ran `npm install`, which can resolve transitive dependencies differently on later builds.
- **Severity:** Medium
- **Impact:** Future builds may resolve different transitive versions, making builds less reproducible and potentially reintroducing vulnerable or incompatible packages.
- **Status:** Open
- **Recommended fix:** Generate a fresh `package-lock.json` with the intended Node/npm version, review the dependency tree, commit it, and change CI/Vercel installation to `npm ci` where appropriate. Confirm no alternate package manager or lockfile is intended before doing so.
- **Future prevention:** Enforce exactly one package manager and commit its lockfile; fail CI when the manifest and lockfile are out of sync; run dependency audits against the locked tree.
- **Verification performed:** Confirmed the security branch package manifest pins TanStack Start to `1.168.60`; Vercel preview build completed.
- **Limitations / checks not run:** Exact resolved transitive package versions and a full `npm audit` result have not yet been independently captured.
- **Owner:** Fundi Connect maintainers
- **Next review date:** 2026-12-24
