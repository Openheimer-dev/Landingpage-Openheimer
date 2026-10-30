// Run with node --env-file=.env.local scripts/check_neon_auth.mjs.
// Does not print credentials, tokens, cookies or upstream response bodies.
const required = ['NEON_AUTH_BASE_URL', 'NEON_AUTH_COOKIE_SECRET', 'DATABASE_URL'];
for (const name of required) {
  if (!process.env[name]) throw new Error(`Missing ${name}`);
}
if (process.env.NEON_AUTH_COOKIE_SECRET.length < 32) throw new Error('Cookie secret too short');
const auth = new URL(process.env.NEON_AUTH_BASE_URL);
const database = new URL(process.env.DATABASE_URL);
if (auth.protocol !== 'https:') throw new Error('Auth requires HTTPS');
const endpoint = host => host.split('.')[0].replace(/-pooler$/, '');
if (endpoint(auth.hostname) !== endpoint(database.hostname)) throw new Error('Auth and database endpoints differ; verify branch mapping');
console.log('Environment: required variables present, cookie secret valid, endpoint mapping consistent');
try {
  const response = await fetch(`${auth.href.replace(/\/$/, '')}/get-session`, { signal: AbortSignal.timeout(15000) });
  console.log(`Auth connectivity: HTTP ${response.status}`);
  if (!response.ok) process.exitCode = 1;
} catch (error) {
  console.error(`Auth connectivity failed: ${error.cause?.code ?? error.name}`);
  process.exitCode = 1;
}
