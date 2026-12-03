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

- **Framework:** [Next.js 14](https://nextjs.org/) (App Router, Server Actions, API Routes)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) + custom CSS design tokens
- **Database:** [PostgreSQL](https://www.postgresql.org/) with [Drizzle ORM](https://orm.drizzle.team/)
- **Email:** [Nodemailer](https://nodemailer.com/) (SMTP)
- **Password Hashing:** `bcrypt-ts`

## Getting Started

### Prerequisites

- Node.js 18+
- A PostgreSQL database (e.g., [Neon](https://neon.tech/), Supabase, or local Postgres)
- An SMTP account for verification & friend request emails (e.g., Gmail App Password, Resend SMTP, SendGrid, or Mailgun)

### Local Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/cole-dexter/bro-app.git
   cd bro-app
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Fill in your database, auth secret, and SMTP credentials in `.env.local`:

   | Variable | Description |
   | --- | --- |
   | `POSTGRES_URL` | PostgreSQL connection string |
   | `AUTH_SECRET` | Random secret (`openssl rand -base64 32`) |
   | `NEXT_PUBLIC_APP_URL` | Base URL of your deployment (e.g., `http://localhost:3000`) |
   | `SMTP_HOST` | SMTP server host (e.g., `smtp.gmail.com`) |
   | `SMTP_PORT` | SMTP port (`587` or `465`) |
   | `SMTP_USER` | SMTP username |
   | `SMTP_PASS` | SMTP password / app password |
   | `SMTP_FROM` | Sender address for outgoing emails |

4. **Run the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser. Database tables are automatically created on first use.

## Database Schema

Bro uses four PostgreSQL tables managed automatically via `app/db.ts`:

- **`User`** — `id`, `email`, `username` (unique, 3–32 chars), `password` (bcrypt hash), `emailVerified`, `displayName`, `bio`, `profileImageUrl`
- **`VerificationCode`** — `id`, `email`, `code` (6-digit), `used`, `expiresAt`
- **`FriendRequest`** — `id`, `fromUserId`, `toUserId`, `status` (`pending` | `accepted` | `declined`), `createdAt`, `updatedAt`
- **`BroMessage`** — `id`, `fromUserId`, `toUserId`, `createdAt`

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
| `/api/activity` | `GET` | Fetch combined Bros and friend request activity |

## Deployment

Deploy easily on [Vercel](https://vercel.com/):

1. Import the repository into Vercel.
2. Connect a PostgreSQL database (such as Neon) and add the environment variables from `.env.example`.
3. Deploy.

## Contributing

Contributions, bug reports, and ideas are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) to get started.

## License

This project is open source under the [MIT License](LICENSE).
