# Contributing to Bro

Thanks for your interest in contributing to **Bro**!

## Getting Started

1. Fork the repository and clone your fork locally.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env.local` and configure your local database and SMTP credentials.
4. Run `npm run dev` to start the development server.

## Guidelines

- Keep changes focused and well-scoped.
- Run `npm run lint` and `npm run build` before opening a pull request to verify there are no TypeScript, lint, or build errors.
- Avoid committing secrets, `.env.local`, or debug `console.log` statements.

## Pull Requests

Open a pull request against `main` with a clear summary of what changed and why. Screenshots or short recordings are appreciated for UI changes.
