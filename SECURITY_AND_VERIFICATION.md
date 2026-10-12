# Reliability fixes and security rollout

These changes are local source changes only. No live rules, workers, orders, or hosting
were modified. Existing order documents were not migrated or repriced.

## Behavior changes

- `order.total` is the grand total **including delivery**. Both thermal receipt copies
  subtract delivery for the subtotal and never add it to the grand total again.
- Changing delivery adds only the fee difference, preserving a manually entered total.
- Expense success/checklist clearing happens only after a valid record is acknowledged.
- Order inputs remain until the database and photos finish. If photos fail after the
  order is saved, successful uploads are retained and retry uses the same order ID.
- Navigation and form editing are blocked during saving; browser close warns while
  saving. This is not durable offline storage: do not close the app during uploads.
- Shopping lists read every current `items` entry and support legacy order fields.
  Catalog variant suffixes are not quantities; explicit `qty`/`quantity` is respected.
  Wrapper quantities remain estimates, not exact per-bouquet recipes.
- Canceled/terminal orders no longer block a scheduling slot.
- Shared money, quantity/status, persistence, catalog, and inventory code is separated
  into focused modules. This is incremental cleanup, not a full app rewrite.

Historical data uses its saved total unchanged. If older records were manually entered
with a subtotal in `total`, review them individually; do not guess or bulk rewrite them.

## Local verification

From the orders app directory:

```powershell
npm test -- --watchAll=false --runInBand
npm run test:workers
npm run build
```

App tests mock Firebase; worker tests mock network requests. They do not send Messenger
messages or access production Firestore.

Verified locally on 2026-10-12: 63 app tests and 13 worker tests passed; production
compilation passed with strict CI lint checks. Rules emulator access tests remain
blocked by the Java runtime requirement described below.

### Firestore rules access tests

The access tests use the installed Firebase SDK's `connectFirestoreEmulator` mock
tokens and the local emulator only. No extra test package is needed.

```powershell
npm run test:rules
```

Requires a current Firebase CLI and a Java runtime supported by its Firestore emulator
(Java 21 or newer for current releases). This machine currently has only Java 8, so
these rules access tests have **not** been run successfully here. The test refuses a
non-local emulator host and uses the isolated `demo-solyminx-security` project.

## Firestore rules rollout — NOT performed automatically

The brochure is hosted in `solyminx`, but both apps read catalog data from the
**`solyminxorders` database project**. Deploy these rules to that project only.

1. Save a copy of the currently deployed rules; compare any additional collections or
   integrations not represented in this workspace.
2. Run the emulator tests above. Validate both approved Google accounts and the
   public brochure. Public access is limited to `bouquets`, including `_catalog_status`.
3. Configure and deploy the updated workers with server authentication first.
4. After review and approval, deploy from this directory:

   ```powershell
   firebase deploy --only firestore:rules --project solyminxorders
   ```

5. Verify owner-scoped orders/expenses/settings and shared sessions/profiles/feedback.
   Unapproved and unverified accounts must not access private records.

The rules match the existing owner-filtered UI: each account accesses its own orders
and expenses. They do not newly share those records between accounts.

The worker must not rely on the public Firebase API key after the rules are secured.
Server OAuth service-account requests use IAM rather than client security rules.
See [Firebase REST authentication](https://firebase.google.com/docs/firestore/use-rest-api)
and [Google service-account OAuth](https://developers.google.com/identity/protocols/oauth2/service-account).

## Worker configuration — NOT deployed

Worker sources and `wrangler.*.toml` are included in this app repository's root.
Publish as bundled modules; include `workers/*.mjs`. Earlier parent-directory copies
remain local; use the version-controlled repository copies for future updates.
Match each config's worker name to your actual deployment before using it.

Set these as Cloudflare **secrets**, never in React environment variables or source:

- `FIREBASE_SERVICE_ACCOUNT`: service-account JSON for `solyminxorders`.
- `WORKER_ADMIN_TOKEN`: a long random secret for manual access. Missing token fails closed.
- Notification worker only: `FB_ACCESS_TOKEN` and `USER_PSID`.

Set `FIREBASE_PROJECT_ID=solyminxorders` and configure a supported `FB_GRAPH_VERSION`
for your Meta app. The obsolete hardcoded Graph version is no longer assumed.

Use separate least-privilege service accounts if retaining both workers. The DB-test
worker needs only order-read permission. The notification worker needs order-read
and create/update/delete access to its `notification_alerts` claims. Scope IAM as
tightly as your deployment permits; do not grant project Owner/Editor unnecessarily.

Keep the diagnostic worker disabled unless needed. Configs disable public `workers.dev`
routes; put any diagnostic route behind Cloudflare Access as an additional boundary.
Both handlers require `Authorization: Bearer <WORKER_ADMIN_TOKEN>` and return `no-store`.
The dump uses GET; a manual notification run requires POST and actually sends messages.
Never put the token in a URL/query string. Do not run manual notifications just to test
connectivity against real orders.

## Reminder semantics

- Reminds `Incoming`, legacy `Pending Orders`, and `Preparing` orders; skips ready,
  completed, canceled, and invalid/TBD times.
- Uses the delivery date with `+08:00`; queries today/tomorrow for midnight coverage.
- Cron runs every 15 minutes, using a 45–75 minute lead window around the one-hour mark.
- An atomic claim keyed by order/date/time prevents overlapping cron/manual duplicates.
  Rescheduling changes the key and permits a new reminder.
- Explicit Messenger rejection releases the claim so the next cron can retry.
- A timeout or uncertain delivery retains the claim to avoid duplicate messages.
  This favors at-most-once attempts over guaranteed delivery. Check Messenger before
  manually clearing an uncertain claim. No claim is automatically removed after an
  ambiguous send or worker crash.
- Old claim documents can be cleaned up later using a reviewed retention policy.

## Remaining live verification

Local tests/build do not prove current production access restrictions or Meta delivery.
Rules emulator verification, credential/IAM configuration, deployment, and a controlled
live smoke test are still required before calling the live security/reminders fixed.
