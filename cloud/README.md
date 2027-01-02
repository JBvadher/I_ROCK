# I ROCK · Family ledger
The production Worker builds from main, directory /cloud. Use Node 24 and run npm install, npm test, node viewtest.mjs and npm run build. Deploy with Wrangler. Never commit passwords, email addresses, private keys, subscriptions or real customer records.

The public shell has one shared PIN. The historical admin row is the sole PIN verifier. No public enrollment. Device sessions expire ten minutes after login, regardless of refresh. Only authenticated requests can read or change the ledger. Corrections append versioned events. The separate /recover page reads old browser files locally and adds only unseen IDs after review.

The DB binding holds ledger events, sign-in state and push settings. ARCHIVE is updated from the event log at minute 15 of each hour. Verify both databases after a scheduled run. Time Travel and the additional archive are within the same Cloudflare account. Before recovery pause writes and compare histories. Never mix diverged sequences.

The app sends a Web Push signal at 16:30 UTC, with a retry for unacknowledged subscriptions at 16:35. The service worker on each opted-in browser displays the day's local message. No ledger data accompanies the push. The main app needs internet access. The service worker does not cache private responses. Update sw.txt for messages and icons.mjs for generated icons. Build images.js with node icons.mjs.
