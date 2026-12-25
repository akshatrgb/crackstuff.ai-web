# crackstuff.ai website

Marketing site: Next.js, shadcn, Motion, React Three Fiber.

```bash
npm install
npm run dev   # http://localhost:3000
```

Before deploying, set `NEXT_PUBLIC_APP_URL` (where the app runs) and `NEXT_PUBLIC_SITE_URL` (this site); see `.env.example`.

## Demo video

`public/demo.mp4` is recorded from the real app with scripted interviewer speech and a made-up candidate.

To re-record, start the app on port 54173, then:

```bash
npm i --no-save playwright sharp ffmpeg-static
npx playwright install chromium
node scripts/capture.js && node scripts/render.js
```

If `ffmpeg-static` skips its download, run `node node_modules/ffmpeg-static/install.js`. Answers are live model output, so check each take before publishing.
