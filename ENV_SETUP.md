# Environment setup

Basic local development does not require an environment file. The app uses a JSON database under `data/` and creates a private development JWT secret there. Keep `.env.local` private and never commit real credentials.

## Production values

Configure these in the hosting provider's private environment settings. Use `.env.production.example` as a checklist and replace every sample value.

| Variable | Required use | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Production | Private PostgreSQL connection string. Use the Supabase transaction pooler for Netlify and `sslmode=verify-full`. |
| `JWT_SECRET` | Production | Unique random secret, at least 32 characters. |
| `NEXTAUTH_SECRET` | Production | Separate random secret, at least 32 characters. |
| `APP_ORIGIN` | Production | HTTPS origin used for request origin checks. |
| `SITE_URL` | Production | HTTPS canonical site URL, sitemap, and scheduled reminders. |
| `NEXTAUTH_URL` | Production | HTTPS site URL used by NextAuth. |
| `ADMIN_EMAIL_WHITELIST` | Google OAuth admin access | Comma-separated trusted email addresses. |
| `CRON_SECRET` | Scheduled reminders | Random secret sent by the scheduled job. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in | Optional OAuth integration. Configure the matching callback URL below. |
| `RESEND_API_KEY`, `RESEND_FROM`, `CONTACT_EMAIL` | Contact form delivery | Optional. Verify the sender domain with Resend before enabling. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Public email link | Optional public address; only publish an address the salon has approved. |
| `NEXT_PUBLIC_GA_ID` | Analytics | Optional Google Analytics measurement ID. |
| `GOOGLE_SITE_VERIFICATION` | Search Console | Optional verification token. |

`DATABASE_SSL` defaults to certificate-verified TLS. Set it to `disable` only for an explicitly trusted local database; do not use that setting for hosted production databases. Never use `NEXT_PUBLIC_` for secrets.

## Google OAuth callback

Register `https://yourdomain.com/api/auth/callback/google` as the production authorized redirect URI. For local development, use `http://localhost:3000/api/auth/callback/google`. The provider is enabled only when both Google credentials are set. An email must also appear in `ADMIN_EMAIL_WHITELIST` to receive Google-based admin access.

## Local optional integrations

Copy `.env.example` to `.env.local` only if you need to set public site/contact values or optional integration credentials. Local Google sign-in, email delivery, and the scheduled reminder job remain unavailable until their credentials are configured.

## Operational limitations

- Password recovery is not implemented.
- Login and contact rate limits are process-local and do not coordinate across serverless instances. Configure a shared rate-limiting service before relying on them at scale.
- Database backups and restore checks are operational tasks; see [deploy/README.md](deploy/README.md).
