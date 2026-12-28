# Wedding website

Next.js site for wedding guests, opened from the QR code on the invitation. Russian, made for phones.

- `/` is the page for guests. `/?name=Денис` greets that guest by name.
- `/replies` lists the guests' answers. It asks for a password (leave the user name empty).

## Set up on Vercel

1. Import this repository as a new project.
2. In the project open **Storage**, create a **Blob** store with **private** access and connect it to the project. Vercel adds its variables itself.
3. In **Settings → Environment Variables** add `REPLIES_PASSWORD` (long, not used elsewhere). Optionally add `CONTACT_PHONE` to show a "call us" button.
4. Redeploy, send a test answer and check that it appears at `/replies`.

Until the Blob store is connected the form tells guests that the answer was not sent.

## Run locally

```
npm install
npm run dev
```

Without a Blob store, development mode saves answers to `.data/`. Set `REPLIES_PASSWORD` in `.env.local` to open `/replies`.
