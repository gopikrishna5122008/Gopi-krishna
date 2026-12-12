# Firestore Security Specification (`sample_videos`)

## 1. Data Invariants
1. Public visitors can read (`get`, `list`) `/sample_videos/{videoId}` to view portfolio edits without authentication.
2. Only the verified owner account (`request.auth.token.email_verified == true && request.auth.token.email == 'gopikrishna29360@gmail.com'`) can create, update, or delete documents in `/sample_videos/{videoId}`.
3. Document IDs must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
4. `authorUid` must equal `request.auth.uid` on create and remain immutable on update.
5. `createdAt` must equal `request.time` on create and remain immutable on update; `updatedAt` must equal `request.time` on create and update.
6. All strings, URLs, enums, numbers, and `editingHighlights` arrays are strictly bounded in type, format, and size; no shadow/unknown keys are allowed.

## 2. Adversarial Payloads Tested ("Dirty Dozen")
1. Unauthenticated `create` on `/sample_videos/test-1` -> DENIED (`isAdmin()` requires `request.auth != null`).
2. Signed-in non-owner email (`other@gmail.com`, `email_verified: true`) `create` -> DENIED (`email == 'gopikrishna29360@gmail.com'` fails).
3. Spoofed email (`gopikrishna29360@gmail.com`, `email_verified: false`) `create` -> DENIED (`email_verified == true` fails).
4. Owner `create` with mismatched `authorUid` (`'someone-else'`) -> DENIED (`data.authorUid == request.auth.uid` fails).
5. Owner `create` with shadow/ghost field (`isFeatured: true`) -> DENIED (`keys().hasOnly(...)` fails).
6. Owner `create` with forged client `createdAt` (`Timestamp(2020-01-01)`) -> DENIED (`incoming().createdAt == request.time` fails).
7. Owner `create` with invalid document ID (`'bad/id$123'` or >128 chars) -> DENIED (`isValidId(videoId)` fails).
8. Owner `create` with oversized `summary` (>500 chars) or `title` (>100 chars) -> DENIED (`.size()` check fails).
9. Owner `create` with non-URL `videoUrl` (`'javascript:alert(1)'`) -> DENIED (`matches('^(https://|http://|/assets/).+')` fails).
10. Owner `create` with invalid `aspectLabel` (`'21:9 Ultra'`) -> DENIED (`in [...]` check fails).
11. Owner `update` attempting to mutate `authorUid` or `createdAt` -> DENIED (`affectedKeys().hasOnly(...)` + immutability check fails).
12. Non-owner `delete` on `/sample_videos/test-1` or arbitrary path `/users/u1` read/write -> DENIED (default-deny catch-all and `isAdmin()` check).
