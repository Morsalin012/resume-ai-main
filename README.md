# Resume AI

To run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## About

Resume AI is a web app for job seekers and HR professionals. Job seekers can create a profile from a PDF CV, browse job posts, apply, and track applications. HR professionals can publish job posts and review applications.

## What is implemented

- Account registration, login, password reset, and social sign-in screens
- Profile viewing and editing, including profile creation from a PDF CV
- A job-post feed with categories and job-post creation
- Job applications, application tracking, and application review/status screens
- Notifications

This project includes a local SQLite development API for registration, login, profiles, job posts and categories, job applications, application status updates, notifications, and basic local CV text extraction. It is a single-machine MVP, not a production deployment.

## Tech stack

Next.js 14, React 18, TypeScript, Tailwind CSS, and Redux Toolkit Query.

## Getting started

Use Node.js 24 or newer, then install dependencies with `npm install`. The local demo uses SQLite and stores its database in `.local-data/`; registrations are active immediately and local profile details can be edited. The database is created and seeded with General and Jobs categories when the API starts.

CV uploads have selectable text extracted locally, then send that text to OpenRouter for structured profile extraction. Add a rotated `OPENROUTER_API_KEY` to the ignored `.env.local` file and restart the development server; `OPENROUTER_CV_MODEL` optionally overrides the default `openai/gpt-4o-mini`. Scanned/image-only PDFs need OCR and are not supported. CV attachments, email-based password reset, and OAuth sign-in require external providers and are not enabled in the local demo. CV text is sent to OpenRouter, so only upload a CV when you consent to that processing. Do not use this local backend in production.

Run the development server using one of the commands above. For an external API, set `NEXT_PUBLIC_API_BASE_URL` in `.env.local` to the full API base path (for example, `https://api.example.com/api`). To create a production build, run `npm run build`; to serve it, run `npm start`.

## Maintainer

@Morsalin012

## License

This project is licensed under the [Apache License 2.0](LICENSE).
