# Next.js + PostgreSQL Auth Starter with Email Verification & Username Support

This is a [Next.js](https://nextjs.org/) starter kit that uses [NextAuth.js](https://next-auth.js.org/) for simple email + password login, [Drizzle](https://orm.drizzle.team) as the ORM, and a [Neon Postgres](https://vercel.com/postgres) database to persist the data. **Now with email verification functionality and username support!**

## Features

- ✅ Email + Password Authentication
- ✅ Username + Password Authentication
- ✅ Email Verification Required
- ✅ Username Uniqueness Validation
- ✅ PostgreSQL Database with Drizzle ORM
- ✅ NextAuth.js v5
- ✅ TypeScript
- ✅ Tailwind CSS
- ✅ Responsive Design

## Authentication Flow

1. **Registration:** User creates account with username, email, and password → Verification email sent → Redirected to verification page
2. **Verification:** User enters 6-digit code → Email verified → Redirected to login
3. **Login:** User can sign in with either email OR username + password → Only verified users can sign in

## Username Requirements

- 3-32 characters long
- Can contain letters, numbers, underscores, and hyphens
- Must be unique across all users
- Cannot be changed after registration

## Environment Variables

You'll need to set up the following environment variables:

```bash
# Database
POSTGRES_URL="your-postgres-connection-string"

# NextAuth
AUTH_SECRET="your-auth-secret"

# Email Configuration (for Gmail example)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
SMTP_FROM="your-email@gmail.com"
```

### Email Setup Instructions

#### Gmail Setup:
1. Enable 2-factor authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
3. Use the generated password as `SMTP_PASS`

#### Other Email Providers:
- **SendGrid**: Use `smtp.sendgrid.net` as host
- **Mailgun**: Use `smtp.mailgun.org` as host
- **AWS SES**: Use `email-smtp.us-east-1.amazonaws.com` as host

## Deploy Your Own

You can clone & deploy it to Vercel with one click:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?demo-title=Next.js%20Prisma%20PostgreSQL%20Auth%20Starter&demo-description=Simple%20Next.js%2013%20starter%20kit%20that%20uses%20Next-Auth%20for%20auth%20and%20Prisma%20PostgreSQL%20as%20a%20database.&demo-url=https%3A%2F%2Fnextjs-postgres-auth.vercel.app%2F&demo-image=%2F%2Fimages.ctfassets.net%2Fe5382hct74si%2F7rsVQ1ZBSiWe9JGO6FUeZZ%2F210cba91036ca912b2770e0bd5d6cc5d%2Fthumbnail.png&project-name=Next.js%%20Prisma%20PostgreSQL%20Auth%20Starter&repository-name=nextjs-postgres-auth-starter&repository-url=https%3A%2F%2Fgithub.com%2Fvercel%2Fnextjs-postgres-auth-starter&from=templates&skippable-integrations=1&env=AUTH_SECRET&envDescription=Generate%20a%20random%20secret%3A&envLink=https://generate-secret.vercel.app/&stores=%5B%7B"type"%3A"postgres"%7D%5D)

## Developing Locally

You can clone & create this repo with the following command

```bash
npx create-next-app nextjs-typescript-starter --example "https://github.com/vercel/nextjs-postgres-auth-starter"
```

## Getting Started

1. Install dependencies:
```bash
pnpm install
```

2. Set up your environment variables (see above)

3. Run the development server:
```bash
pnpm dev
```

4. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Database Schema

The application automatically creates the following tables:

### User Table
- `id`: Primary key
- `email`: User's email address
- `username`: Unique username (3-32 characters)
- `password`: Hashed password
- `emailVerified`: Boolean indicating if email is verified

### VerificationCode Table
- `id`: Primary key
- `email`: Email address
- `code`: 6-digit verification code
- `used`: Boolean indicating if code has been used
- `expiresAt`: Timestamp when code expires (10 minutes)

## API Endpoints

- `POST /api/send-verification`: Send verification email
- `POST /api/verify-email`: Verify email with code

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!
