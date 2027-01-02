# I ROCK · Family ledger
The production Worker builds from main, directory /cloud. Use Node 24 and run npm install, npm test, node viewtest.mjs and npm run build. Deploy with Wrangler. Never commit passwords, email addresses, private keys, subscriptions or real customer records.

The shell is public. Ledger and push endpoints require a valid device session issued after PIN verification. Existing PIN rows are retained. Only a signed-in member can initialize the missing family PIN from the dashboard. Empty databases require private provisioning. Sessions last 30 days or until locked. Both members share ledger permissions. Avoid banking PINs.

The DB binding holds ledger events, sign-in state and push settings. ARCHIVE is updated from the event log at minute 15 of each hour. Verify both databases after a scheduled run. Time Travel and the additional archive are within the same Cloudflare account. Before recovery pause writes and compare histories. Never mix diverged sequences.

The app sends a Web Push signal at 16:30 UTC, with a retry for unacknowledged subscriptions at 16:35. The service worker on each opted-in browser displays the day's local message. No ledger data accompanies the push. The main app needs internet access. The service worker does not cache private responses. Update sw.txt for messages and icons.mjs for generated icons. Build images.js with node icons.mjs.
