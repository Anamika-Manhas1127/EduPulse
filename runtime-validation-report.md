# Runtime Validation Report

**Generated:** 2026-12-03T12:37:47+05:30
**Target:** `C:\Users\Riya Manhas\OneDrive\Documents\student-management`

## Summary

| Step | Status | Exit code | Details |
|---|---|---:|---|
| Startup | PASS | 0 | Backend and Vite frontend started; both responded on localhost. |
| Production build | PASS | 0 | `npm.cmd run build`; emitted a non-blocking large-chunk warning. |
| Backend API flows | PASS | 0 | 3 test files, 3 passed, 0 failed. |
| Frontend CSV behavior | PASS | 0 | 1 test passed; CSV escaping, Blob content, and download trigger verified. |
| Browser flows | PARTIAL | 0 | Login, registration, dashboard, student CRUD, search/filter/pagination, CSV action, profile, password, and route protection exercised. Browser download event itself was not observable in the integrated browser. |
| Restart persistence | PASS | 0 | Backend restarted; admin login, health, 12 students, and dashboard count remained available. |

**Overall:** PASS for the requested local JSON mode. No MongoDB Atlas connection was configured or required.

## Environment

- Node.js: `v24.21.0`
- Docker: unavailable (Docker CLI not installed)
- Browser tier: integrated Playwright browser available and used
- Storage tier: persistent local JSON file at `backend/data/db.json`
- MongoDB URI: unset; server reported `DEMO` mode at startup and after restart

## Validation Evidence

Backend API tests:

```powershell
cd "C:\Users\Riya Manhas\OneDrive\Documents\student-management\backend"
node --test --test-concurrency=1 tests\runtime-validation\*.test.js
```

Result: **3 passed, 0 failed, exit code 0**. Covered registration and duplicate protection, invalid/valid login, JWT-protected routes, profile/password update and restore, dashboard statistics, student search/filter/pagination, create/read/update/delete, duplicate register-number rejection, and JSON persistence.

Frontend CSV test:

```powershell
cd "C:\Users\Riya Manhas\OneDrive\Documents\student-management\frontend"
node --test tests\runtime-validation\*.test.js
```

Result: **1 passed, 0 failed, exit code 0**. The browser displayed the successful export notification; its download event was unavailable to the integrated browser runner, so the CSV Blob, escaping, filename, and anchor trigger were verified separately by the test.

Browser flows also covered failed login, successful demo login, dashboard rendering, student search and filters, pagination, adding and viewing a student, editing and deleting it, profile save/restore, password validation/change/restore, account registration, logout confirmation, and protected-route redirects.

## Persistence Check

The backend was stopped and restarted after API tests. After restart:

- `/api/health` returned `ok` with storage mode `demo`.
- Demo admin login succeeded.
- Student list and dashboard both reported 12 students.
- The stored dataset remained at 1 administrator and 12 seeded students; temporary validation records were removed.

## Non-blocking Warnings / Scope

- Vite production build succeeds but warns that the generated JavaScript chunk exceeds 500 kB.
- React Router emitted v7 future-flag warnings in the development browser.
- Docker-backed infrastructure and MongoDB Atlas behavior were not tested; neither is needed for the requested local JSON mode.
