# Security notes

## Current protections

- Access UI is locked until Supabase confirms the current user with `auth.getUser()`.
- Legacy client-side passwords, daily codes, and localStorage bypass flags are absent.
- Local Dynamics records are normalized, length-limited, and escaped before HTML rendering.
- The browser SDK URL is pinned and protected with an SRI hash.
- Both HTML entry points include a restrictive baseline Content Security Policy.

## Deployment headers

The HTML meta policy is a fallback for static hosting. The hosting platform should also send these response headers where supported.

```text
Content-Security-Policy: default-src 'self'; script-src 'self' https://cdn.jsdelivr.net 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' https://oamazitpkyzfqlmmmebw.supabase.co; font-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
Referrer-Policy: strict-origin-when-cross-origin
X-Content-Type-Options: nosniff
Permissions-Policy: camera=(), geolocation=(), microphone=(self)
```

## Known limitation

Static HTML, JavaScript, and bundled data can be downloaded by anyone who can reach the site. Confidential content requires a server-side data boundary with RLS or an Edge Function. Supabase is intentionally unchanged in this branch.

## Reporting

Do not commit passwords, service-role keys, database credentials, or private user exports. Report security issues privately to the repository maintainer.
