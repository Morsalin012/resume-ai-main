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

This project includes a local SQLite development API for registration, login, profiles, job posts and categories, job applications, application status updates, notifications, and local CV text extraction/OCR. It is a single-machine MVP, not a production deployment.

## Tech stack

Next.js 14, React 18, TypeScript, Tailwind CSS, and Redux Toolkit Query.

## Getting started

Use Node.js 24 or newer, then install dependencies with `npm install`. The local demo uses SQLite and stores its database in `.local-data/`; registrations are active immediately and local profile details can be edited. The database is created and seeded with General and Jobs categories when the API starts.

CV uploads have selectable text extracted locally, and scanned/image-only pages are OCRed locally in English. The first OCR run downloads its language model. Extracted text is sent to OpenRouter for structured profile extraction; the original PDF is not sent. Add a rotated `OPENROUTER_API_KEY` to the ignored `.env.local` file and restart the development server; `OPENROUTER_CV_MODEL` optionally overrides the default `openai/gpt-4o-mini`. CV attachments, email-based password reset, and OAuth sign-in require external providers and are not enabled in the local demo. Only upload a CV when you consent to sending its extracted text to OpenRouter. Do not use this local backend in production.

Run the development server using one of the commands above. For an external API, set `NEXT_PUBLIC_API_BASE_URL` in `.env.local` to the full API base path (for example, `https://api.example.com/api`). To create a production build, run `npm run build`; to serve it, run `npm start`.

## Local CV extraction setup

Create `.env.local` in the project root and add your OpenRouter key:

```env
OPENROUTER_API_KEY=your_rotated_openrouter_key
# Optional; defaults to openai/gpt-4o-mini
OPENROUTER_CV_MODEL=openai/gpt-4o-mini
```

Keep the real key private and do not commit it. Restart the development server after changing environment variables.

PDFs must be 10 MB or smaller and have no more than 50 pages. Selectable text is extracted locally. Scanned or image-only pages are OCRed locally in English; the first OCR run downloads its language model and requires an internet connection. Only the extracted text is sent to OpenRouter, not the original PDF. Password-protected PDFs must be unlocked before upload.

## Maintainer

@Morsalin012

## License

This project is licensed under the [Apache License 2.0](LICENSE).
