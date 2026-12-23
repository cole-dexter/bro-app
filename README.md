<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/logo/bro-logo-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="public/logo/bro-logo.svg" />
    <img src="public/logo/bro-logo.svg" alt="Bro" width="160" />
  </picture>
</p>

<h1 align="center">Bro</h1>

<p align="center">
  <strong>Say everything in one word.</strong><br />
  A minimalist social platform where the only message you can send is <code>Bro</code>.
</p>

<p align="center">
  <a href="https://bro-app-seven.vercel.app">Live Demo</a> ·
  <a href="#features">Features</a> ·
  <a href="#getting-started">Getting Started</a> ·
  <a href="#api-overview">API Overview</a>
</p>

---

## About

**Bro** strips social media down to a single interaction: add your friends, tap one button, and send them a **Bro**. No feeds to doomscroll, no algorithms, and no long messages to write—just a fast, low-friction way to stay loosely in touch.

## Features

- **One-Tap Bros** — Send a "Bro" to any friend from your friends list, their public profile, or reply with **Bro back** directly from your activity feed.
- **Live Activity Feed** — View incoming Bros, pending friend requests, and newly accepted friendships in one place with filter tabs (`All`, `Bros`, `Requests`).
- **Bro Book Directory** — Browse verified people on Bro, live-search by name, handle, or bio, accept incoming requests, or copy your shareable Bro link in one tap.
- **Email & Username Auth** — Sign up with email + unique username, verify via a 6-digit emailed code, and sign in using either email or username.
- **Custom Profiles** — Personalize your display name, bio, handle, and profile photo (drag-and-drop file upload or image URL) with shareable `/profile/[username]` pages.
- **Light & Dark Mode** — Follows your system preference by default with a persistent one-click Light / Dark / System toggle.
- **Interactive Landing Demo** — Try sending a Bro right on the homepage before creating an account.

## Tech Stack

Bro runs on Cloudflare Workers using Vinext, Vite, React, Tailwind CSS and Liqui Glass. D1 stores the relational data through Drizzle, R2 stores avatars, and Nodemailer delivers verification emails.

## Getting Started

Use Node.js 24 and npm. The Vite plugin runs local D1 and R2 emulators.

```sh
npm ci
cp .env.example .dev.vars
# Fill in the local settings before starting Vite.
npm run dev
```

Set a random `AUTH_SECRET` of at least 16 characters and set `NEXT_PUBLIC_APP_URL` to `http://localhost:3001`. Email verification uses the Cloudflare Email Sending binding, which is simulated locally; no SMTP credentials are required. The production sender domain must be enabled for Email Sending. Open [Bro](http://localhost:3001). Run `npm run build` and then `npx tsc --noEmit` to check the build and generated Worker types.

Home shows up to four friends ranked by total Bros exchanged, then most recent exchange. **See all** opens the full searchable list with optional counts. Replies within a minute of an incoming Bro trigger a Double Bro celebration.

### Optional browser notifications

Run `npx @pushforge/builder vapid` once. Store the public key as `VAPID_PUBLIC_KEY`, the single-line private JWK as `VAPID_PRIVATE_JWK`, and a contact URI such as `mailto:admin@example.com` as `VAPID_CONTACT`. Keep the private JWK in Worker secrets or your ignored local settings.

Set `BRO_WEB_PUSH=1` in the shell running dev, build and deploy to declare the optional secrets. Users can opt in under **Profile** on supported browsers with HTTPS or localhost. The app supports Google, Mozilla and Apple push endpoints. Notification actions depend on browser support. Signing out unsubscribes the browser.

## Database Schema

Bro uses D1 tables managed automatically via `app/db.ts`:

- **`User`** — `id`, `email`, `username` (unique, 3–32 chars), `password` (bcrypt hash), `emailVerified`, `displayName`, `bio`, `profileImageUrl`
- **`VerificationCode`** — `id`, `email`, `code` (6-digit), `used`, `expiresAt`
- **`FriendRequest`** — `id`, `fromUserId`, `toUserId`, `status` (`pending` | `accepted` | `declined`), `createdAt`, `updatedAt`
- **`BroMessage`** — `id`, `fromUserId`, `toUserId`, `createdAt`
- **`PushDevice`** — per-browser notification subscriptions linked to a user

## API Overview

| Endpoint | Methods | Description |
| --- | --- | --- |
| `/api/auth/signin` | `POST` | Authenticate with email or username + password |
| `/api/auth/signout` | `POST` | Clear session cookies |
| `/api/send-verification` | `POST` | Generate and email a 6-digit verification code |
| `/api/verify-email` | `POST` | Verify an account using a 6-digit code |
| `/api/profile` | `GET`, `PUT` | Fetch or update the signed-in user's profile |
| `/api/profile/[username]` | `GET` | Fetch a user's public profile |
| `/api/upload-profile-image-file` | `POST` | Upload a profile image file (up to 5MB) |
| `/api/bro-book` | `GET` | Browse and search the verified Bro Book directory with friendship status |
| `/api/search-users` | `GET` | Search verified users by username, display name, or email (`?q=`) |
| `/api/friend-requests` | `GET`, `POST` | List requests or `send`, `accept`, `decline`, `cancel`, `unfriend` |
| `/api/friends` | `GET` | List accepted friends and last Bro timestamps |
| `/api/send-bro` | `POST` | Send a Bro to an accepted friend |
| `/api/push` | `GET`, `POST` | Check the signed-in account or register and remove a browser subscription |
| `/api/activity` | `GET` | Fetch combined Bros and friend request activity |

## Deployment

Update the D1 and R2 bindings in `cloudflare.config.ts` for your Cloudflare account. Configure Worker secrets from `.env.example` and run `npm run deploy` with Cloudflare credentials.

## Contributing

Contributions, bug reports, and ideas are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) to get started.

## License

This project is open source under the [MIT License](LICENSE).
