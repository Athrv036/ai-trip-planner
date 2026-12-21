# Deploy Roamly

Use a Node.js 22.13+ web service with the repository root as its working directory. Install with `npm ci`, run `npm test`, then start with `npm start`. The server uses the host's `PORT` or defaults to 3000. Run one persistent instance with a writable disk. Set DB_PATH to an absolute path on the volume and back it up. The default is roamly.sqlite in the working directory. The legacy Vercel serverless configuration cannot persist SQLite accounts. Use a persistent Node host. Set NODE_ENV=production behind HTTPS for secure cookies. Sessions expire after seven days.

For a public portfolio demo, leave `OPENAI_API_KEY` unset to serve the six curated guides without provider costs. For live AI, use the host's secret manager, set spending controls and allow more than 30 seconds for requests. Never commit credentials. Revoke any active key previously checked into Git.

The default limit is 15 planning requests per minute per IP per process. Behind a proxy, configure Express trust settings for your specific network so visitors do not share one proxy limit. Use a shared limiter or gateway across replicas before offering paid generation publicly.

After deployment, load the home page, check the icons and images, then generate a Kyoto plan and verify its source label. Check that saved plans survive a reload on the same origin.
