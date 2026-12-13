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

These features use an external API. This repository contains the Next.js frontend; the API service is not included.

## Tech stack

Next.js 14, React 18, TypeScript, Tailwind CSS, and Redux Toolkit Query.

## Getting started

Install dependencies with `npm install`, then configure `NEXT_PUBLIC_HOST` in `.env.local` to point to the API host. The app requests API routes under `/api`.

Run the development server using one of the commands above. To create a production build, run `npm run build`; to serve it, run `npm start`.

## Maintainer

@Morsalin012

## License

This project is licensed under the [Apache License 2.0](LICENSE).
