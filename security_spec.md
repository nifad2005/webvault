# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Owner-Only Mutations**: Only the verified owner (`request.auth.token.email == 'nifaduzzaman2005@gmail.com'` with `email_verified == true` or a registered `/admins/{uid}` document) can create, update, or delete records in `/websites/{websiteId}`.
2. **Public vs. Private Visibility**: Unauthenticated visitors and non-owner signed-in users can only `get` or `list` `/websites/{websiteId}` documents where `visibility == 'public'`.
3. **Immutable Ownership & Creation Timestamp**: On update, `ownerId` and `createdAt` cannot be modified, and `updatedAt` must equal `request.time`.
4. **Strict URL & Field Boundaries**: `url` must start with `http://` or `https://` and stay within 8–500 characters; `name` (1–100), `description` (1–600), `category`, and `visibility` must match allowlists.
5. **No Shadow Fields**: `keys().hasAll` + `keys().hasOnly` on create and `affectedKeys().hasOnly` on update reject any unexpected fields.
6. **Zero Privilege Escalation**: Non-owners cannot write to `/admins/{adminId}` or list `/admins`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with `PERMISSION_DENIED`)
1. Unauthenticated guest attempts `create` on `/websites/site1`.
2. Unauthenticated guest attempts `delete` on `/websites/site1`.
3. Unauthenticated guest attempts `update` on `/websites/site1`.
4. Non-owner authenticated user (`visitor@example.com`, `email_verified: true`) attempts `create` on `/websites/site1`.
5. Non-owner authenticated user attempts `delete` on `/websites/site1`.
6. Spoofed email attack: user with `email: 'nifaduzzaman2005@gmail.com'` and `email_verified: false` attempts `create`.
7. Shadow field injection: owner attempts `create` with extra field `isFeatured: true`.
8. Malicious `javascript:` URI scheme in `url` field (`javascript:alert(1)`).
9. Resource poisoning: 2KB string in `websiteId` document ID or `name` field.
10. Identity spoofing: owner attempts `update` changing `ownerId` to another UID.
11. Timestamp forgery: owner attempts `create` with backdated `createdAt` not equal to `request.time`.
12. Privilege escalation: non-owner attempts to create `/admins/{theirUid}` with `role: 'owner'`.
