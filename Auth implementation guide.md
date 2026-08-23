# Auth Module — Implementation Guide

## Scope

Implement: `register`, `login`, `logout`, `me`, `verify-token`, `refresh-token`, `authMiddleware`, `requireRole` middleware.

## Assumption (confirm or correct before/while implementing)

`verify-token` = validate an access token and return the decoded payload/user (a lightweight "is my token still good" endpoint), **not** email verification. The `email_verification` table exists in the schema but is out of scope here unless you say otherwise.

## Relevant Prisma models

- `users` — `id, username, email (unique), role (superadmin|admin|staff), is_verified, is_active, created_at, updated_at`
- `passwords` — `id, user_id, password_hash, created_at, updated_at` (password stored in a separate table, not on `users`)
- `login_sessions` — `id, user_id, refresh_token, expires_at, created_at` (this is your refresh-token store)
- `email_verification` — not touched by this task

## Token strategy

- **Access token**: short-lived JWT (10–15 min), `Authorization: Bearer <token>`, payload = `{ sub: user.id, role: user.role }`.
- **Refresh token**: long-lived opaque/random token (or JWT), stored in `login_sessions.refresh_token` with `expires_at`. Return it as an **httpOnly, secure, sameSite=strict cookie** — do not put it in the JSON body if you can avoid it.
- **Rotation**: on every `/refresh-token` call, invalidate the old `login_sessions` row and create a new one (prevents replay of stolen refresh tokens).
- **Logout**: delete the matching `login_sessions` row (by refresh token or session id), clear the cookie.

## Endpoints (`src/shared/routes/AuthRoutes.ts`)

| Method | Path                  | Auth required                  | Body                               | Notes                                                                                                                                     |
| ------ | --------------------- | ------------------------------ | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| POST   | `/auth/register`      | no                             | `username, email, password, role?` | `role` defaults to `staff`; only `superadmin` should be able to set `role` on register — enforce in service, not DTO                      |
| POST   | `/auth/login`         | no                             | `email, password`                  | checks `is_active`, verifies against `passwords.password_hash`, issues access + refresh token, writes `login_sessions` row                |
| POST   | `/auth/logout`        | yes (access token)             | — (refresh token from cookie)      | deletes `login_sessions` row, clears cookie                                                                                               |
| GET    | `/auth/me`            | yes                            | —                                  | returns current user (no password fields) from `req.user`                                                                                 |
| GET    | `/auth/verify-token`  | yes                            | —                                  | returns `{ valid: true, userId, role }` if access token is valid; middleware already does the heavy lifting, this is just a thin endpoint |
| POST   | `/auth/refresh-token` | no (refresh token from cookie) | —                                  | validates refresh token against `login_sessions`, checks `expires_at`, rotates it, issues new access token                                |

## File-by-file plan (matches your existing structure)

```
src/features/auth/
  AuthDto.ts          // zod/class-validator schemas: RegisterDto, LoginDto
  AuthInterface.ts     // TokenPayload, AuthTokens, SafeUser types
  AuthRepository.ts    // all prisma calls: findUserByEmail, createUser, createPasswordRecord,
                        // createSession, findSessionByToken, deleteSession, rotateSession
  AuthService.ts       // business logic: hash/compare passwords, sign/verify JWTs,
                        // orchestrates repository calls, throws BaseError subclasses on failure
  AuthController.ts    // req/res only — calls AuthService, sets/clears cookies, returns responses

src/shared/middleware/
  AuthMiddleware.ts     // (NEW) verifies Authorization: Bearer <token>, attaches req.user, else 401
  RoleMiddleware.ts     // (NEW) requireRole('admin', 'superadmin') factory — 403 if req.user.role not in list
  Validation.ts          // existing — reuse for DTO validation

src/shared/routes/
  AuthRoutes.ts          // wires controller methods + middleware to paths

src/shared/utils/
  passwordUtils.ts       // bcrypt hash/compare (extend if partially built)
  Errors.ts              // add UnauthorizedError, ForbiddenError, ConflictError if not present
  BaseError.ts            // existing base — reuse

src/lib/
  Env.ts                  // add JWT_ACCESS_SECRET, JWT_REFRESH_SECRET (or reuse one secret + rotation), JWT_ACCESS_EXPIRY, JWT_REFRESH_EXPIRY
  prisma.ts               // existing prisma client — reuse, do not instantiate a new one in the repo
```

## Middleware contracts

**`AuthMiddleware.ts`**

```ts
// Reads Authorization: Bearer <token>
// Verifies with JWT_ACCESS_SECRET
// On success: req.user = { id, role }; next()
// On missing/invalid/expired: next(new UnauthorizedError(...))
```

**`RoleMiddleware.ts`**

```ts
// requireRole(...roles: UserRole[]) => (req, res, next) => {
//   if (!req.user) return next(new UnauthorizedError())
//   if (!roles.includes(req.user.role)) return next(new ForbiddenError())
//   next()
// }
// Usage: router.delete('/products/:id', authMiddleware, requireRole('admin', 'superadmin'), controller.delete)
```

## Security checklist

- [ ] Passwords hashed with bcrypt (cost ≥ 12), never returned in any response
- [ ] `users.email` lookups are case-insensitive (lowercase on write and on query)
- [ ] Login does not leak whether it was the email or password that was wrong ("Invalid credentials" for both)
- [ ] `is_active: false` blocks login even with correct credentials
- [ ] Refresh token is httpOnly + secure + sameSite, never exposed to JS
- [ ] Refresh token rotated on every use; old `login_sessions` row deleted, not reused
- [ ] Expired `login_sessions` rows rejected even if the JWT signature is valid
- [ ] `AuthDto` validation happens before anything touches the repository
- [ ] Rate limiting on `/login` and `/register` (flag as a follow-up if not in scope now)

## Env vars to confirm/add

```
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
COOKIE_SECRET=
```

---

# Start prompt for Claude Code

```
I'm building auth for a POS system (Express + TypeScript + Prisma + PostgreSQL, uuid PKs).
Follow the guide in AUTH_IMPLEMENTATION_GUIDE.md exactly — folder structure, endpoint table,
token strategy, and security checklist are all specified there. Read it first.

Implement, in this order:
1. src/lib/Env.ts — add the JWT/cookie env vars from the guide
2. src/shared/utils/passwordUtils.ts — bcrypt hash/compare helpers
3. src/shared/utils/Errors.ts — add UnauthorizedError, ForbiddenError, ConflictError extending BaseError
4. src/features/auth/AuthInterface.ts — TokenPayload, AuthTokens, SafeUser types
5. src/features/auth/AuthDto.ts — RegisterDto, LoginDto with validation
6. src/features/auth/AuthRepository.ts — all Prisma calls (users, passwords, login_sessions tables)
7. src/features/auth/AuthService.ts — register, login, logout, me, verifyToken, refreshToken logic
8. src/features/auth/AuthController.ts — thin req/res layer, sets/clears refresh token cookie
9. src/shared/middleware/AuthMiddleware.ts — verifies access token, sets req.user
10. src/shared/middleware/RoleMiddleware.ts — requireRole(...roles) factory
11. src/shared/routes/AuthRoutes.ts — wire it all together per the endpoint table

Use the existing prisma client from src/lib/prisma.ts — don't instantiate a new one.
Match the existing code style/conventions already in the repo (check AuthController.ts,
AuthDto.ts, AuthInterface.ts which already exist as stubs — extend them, don't rewrite
unrelated parts).

Stop and ask me if:
- you're unsure whether "verify-token" should also check email verification status
- the existing AuthDto.ts/AuthInterface.ts stubs conflict with what the guide describes

After implementation, show me a summary of what changed per file and flag anything from
the security checklist you couldn't complete (e.g. rate limiting) so I can track it separately.
```
