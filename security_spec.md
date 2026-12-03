# LoreCard Firestore Security Specification (Phase 0)

## 1. Architectural Context
LoreCard uses a **no-login cloud save model with private edit codes** (per confirmed user choice). Anyone with a shared URL (`/card/:cardId`) can read a card via `get`, anyone can publish a new card (`create`), and **only** someone presenting the matching private edit code can update that card (`update`).

## 2. Data Invariants
1. **Atomic Lock Creation**: A `/cards/{cardId}` document cannot be created without atomically creating its matching `/cardSecrets/{cardId}` hash lock in the same Firestore write batch (`existsAfter`).
2. **Secret Isolation**: Clients can NEVER `get`, `list`, or `delete` `/cardSecrets/{cardId}` (`allow read, delete: if false`).
3. **Hash-Proof Update Gate**: Updating `/cards/{cardId}` requires an atomic batch that updates `/cardSecrets/{cardId}` with `lastProofHash == existing().editCodeHash` and `updatedAt == request.time`, ensuring the caller possesses the private edit code.
4. **Directory Scraping Prevention**: Collection queries (`list`) on `/cards` are strictly limited by rule to `resource.data.isListed == true`. Unlisted link-only cards can never be enumerated.
5. **Immutable Identity & Server Timestamps**: `cardId` and `createdAt` are immutable after creation; `createdAt` (on create) and `updatedAt` (on create/update) must equal `request.time`.
6. **Strict Bounds & URL Safety**: All strings, arrays, nested maps, and compressed image data URLs are strictly size-bounded and scheme-checked to prevent Denial-of-Wallet storage bloat and unsafe URL injection.

## 3. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unpaired Card Creation**: Creating `/cards/test1` without creating `/cardSecrets/test1` in the same batch.
2. **Unauthorized Card Update**: Updating `/cards/chaparro` without updating `/cardSecrets/chaparro` with matching `lastProofHash`.
3. **Wrong Edit Code Proof**: Updating `/cardSecrets/chaparro` with `lastProofHash != existing().editCodeHash`.
4. **Secret Hash Read/Exfiltration**: Calling `getDoc(doc(db, 'cardSecrets', 'chaparro'))` or `getDocs(collection(db, 'cardSecrets'))`.
5. **Secret Hash Overwrite**: Attempting to change `editCodeHash` on `/cardSecrets/chaparro` during an update.
6. **Private Card Enumeration**: Running `getDocs(collection(db, 'cards'))` without `where('isListed', '==', true)`.
7. **Shadow Ghost Field Injection**: Creating or updating `/cards/test1` with an extra unlisted key (`isAdmin: true`, `editCode: '1234'`).
8. **ID Poisoning**: Creating `/cards/invalid..path$$123` or a `cardId` exceeding 64 characters.
9. **CardId Mismatch / Spoof**: Creating `/cards/alpha` with `data.cardId == 'beta'`.
10. **Timestamp Spoofing**: Sending a client-forged `createdAt` or `updatedAt` instead of `serverTimestamp()`.
11. **Oversized Image / String Bloat**: Sending a 900KB `portraitDataUrl` (> 280,000 chars) or a 10KB `displayName`.
12. **Unsafe Image Scheme**: Setting `portraitDataUrl` to `javascript:alert(1)` or an unapproved external URL.
