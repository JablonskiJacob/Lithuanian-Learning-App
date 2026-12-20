# Labas! · Cloudflare setup

Only configure **sensed-learn** and **learn.sensed.fyi**. No domain, DNS, Zero Trust organization, global login method or other application needs to change. Use the existing Cloudflare account. This design uses Workers, D1 and Access without requiring another paid provider. Check your current plan and shared quotas before enabling it.

## 0. Protect the existing progress

1. On every device with separate progress, open its current copy of Labas! and select **Notebook → Export progress**. Keep the dated JSON files somewhere private outside Git. Label them by device. Do not clear site data or uninstall a PWA.
2. Note which copy is most complete. A downloaded file, GitHub Pages, an installed app and learn.sensed.fyi can each have separate browser storage. Browser saves are never uploaded automatically.

## 1. Deploy the Worker in browser-only mode first

1. In **Workers & Pages → sensed-learn → Settings → Build**, confirm the GitHub repository is JablonskiJacob/Lithuanian-Learning-App and the production branch is main. Leave automatic dependency installation enabled.
2. Set the repository root to /, build command to `npm run build`, and deploy command to `npx wrangler deploy`. Replace any previous static-only deploy command. Do not append --assets . or deploy the repository root. The build generates wrangler.json with an allowlist of public assets in dist.
3. **Leave LEARN_D1_DATABASE_ID absent.** Do not add a database or runtime secrets yet. Save. In Builds or Deployments, retry the latest production build if the GitHub push ran with the old commands. This is a new build, not a rollback to the old static artifact.
4. Look for **Browser-only bootstrap · no D1 binding** and a successful deployment with ASSETS. Check that the public home page works without login and that /cloud/save returns 403 before Access is added. The Worker now has executable code so its runtime settings should be available. If they are not, check that the deploy command and active version are the scripted ones.
5. Check that learn.sensed.fyi still points to this Worker. Leave the existing domain and route configuration alone.

## 2. Create isolated resources

1. Open **Storage & databases → D1 SQL database → Create database**. Create **labas-progress**. Copy its database UUID for step 4. Never select another app’s database. No manual SQL import or dashboard D1 binding is required.
2. In your existing **Zero Trust → Access controls → Applications**, choose **Add an application → Self-hosted**. Name it **Labas Progress**. Add a public hostname with subdomain **learn**, domain **sensed.fyi** and path **cloud/** followed by a single asterisk. The result must be `learn.sensed.fyi/cloud/*`. Do not protect the entire hostname.
3. Create a new application policy with **Action → Allow**, **Include → Emails**, and only your exact login address. Do not use Everyone, a whole domain, Bypass, or an existing shared policy. Use your existing One-time PIN login method. Save the application.
4. Copy this new application’s **Application Audience (AUD) Tag**. Confirm that opening /cloud/login in a private window now presents Access while / remains public. A 403 after successful login is expected until the backend is configured.

## 3. Add runtime secrets

In **Workers & Pages → sensed-learn → Settings → Variables and Secrets**, add three production values, each of type **Secret**. Save and deploy the changes. Keep all three out of Git and chat.

| Name | Value |
| --- | --- |
| ACCESS_ISSUER | The existing full team URL including https:// and ending in .cloudflareaccess.com |
| ACCESS_AUD | The audience tag for Labas Progress only |
| OWNER_EMAIL | The same exact address used in the new Allow policy |

These are runtime secrets. They do not belong in the build environment. The Worker verifies the JWT signature, issuer, audience, expiry, type and owner address, and rejects other hostnames.

## 4. Enable the D1 build when ready

1. Under **sensed-learn → Settings → Build → Build variables and secrets**, add **LEARN_D1_DATABASE_ID** for production only, using the new labas-progress UUID. Keep the value private. Leave preview builds unconfigured.
2. Rebuild the latest main commit. Look for **Private sync build for learn.sensed.fyi** and **LEARN_DB (labas-progress)**. The generated config provides the binding. The schema initializes on the first authenticated request.
3. Open the site online. A previously installed app may need a refresh after the update message. A new visitor should see a storage choice. Test **Use browser only** in a private window. Nothing outside /cloud/* should require Access.
4. Visit /cloud/login in a fresh browser to test the PIN flow. After authentication the Worker redirects to the public app. On a trusted device, the app remembers cloud mode and stores a separate offline profile. No private HTTP response is stored in the PWA cache.

## 5. Migrate and test

1. On the device with the best existing save, open [Labas](https://learn.sensed.fyi/). If moving from another origin, first use browser-only mode to import its exported JSON under Notebook. Export anything already on that browser before importing. Browser imports replace the browser copy and keep one local undo version.
2. Select the save indicator → **Sign in with Cloudflare**. Complete the email PIN. If the cloud is empty, select **Copy browser progress to cloud** once. The original stays separate. If you already have a cloud profile, compare counts and export before choosing **Merge browser progress**.
3. Wait for **Cloud · Synced**. On the phone use the same website or installed app and sign in. Let it download the profile. Do not import or copy the same backup again.
4. Earn XP on one device. Wait for sync, open the other and verify the XP, then test the reverse direction. Check the status after returning from offline study. A manual **Sync now** can reload the page, so finish the current exercise first.
5. In **Cloud version history**, verify previous versions appear. Restoring creates a new revision. The most recent 12 revisions are retained, including the current one. This is rolling recovery, not a long-term archive. Continue exporting JSON periodically.

## Recovery and privacy

- All edits save to the current browser first. Cloud sync checks after edits, on startup, reconnect, tab return and periodically while visible. With an expired Access session, choose **Sign in again**. The cloud cache stays on the device. Browser mode is an independent profile. Direct device pairing remains available only in browser mode.
- If another device saved while you were offline, export your local work first. **Merge both versions** combines progress using the existing Labas merge rules, including per-device XP, best test scores and timestamped edits. **Use cloud version** keeps the server winner with a local undo copy. Remote updates are deferred during active exercises. Keep one active editing tab per device.
- The Quick Five resume point, microphone recordings, private pairing codes and local recovery copies are never sent to D1. D1 receives the learner profile including phrases, worksheet drafts and corrections. Browser storage is not encrypted by Labas. Use trusted devices. **Forget cloud copy on this device** clears the Labas cloud cache after sync. It does not revoke the organization’s Access session.
- The cloud API accepts up to 1.8 MB per upload. Larger local backups remain exportable. Keep an export if storage is full or a tab reports a conflict.
- Rollback: first export unsynced changes. Remove only LEARN_D1_DATABASE_ID from the production build environment and rebuild. The browser-only app remains usable. This does not delete the database, cloud cache or browser profile. Do not delete or repoint any other application’s bindings.

## Development

Node 22.13+ with npm. Run `npm ci`, `npm run build`, `npm test`, and `npx wrangler deploy --dry-run`. No live credentials are needed. The tracked index.html and GitHub Pages are always browser-only. The generated dist directory and wrangler.json are ignored. No D1 ID goes into public JS. The test suite uses synthetic profiles, an in-memory SQLite adapter and local JWT fixtures.

References: [Worker builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/), [D1](https://developers.cloudflare.com/d1/get-started/), [Access paths](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/app-paths/), [Access token validation](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/), [Worker secrets](https://developers.cloudflare.com/workers/configuration/secrets/).
