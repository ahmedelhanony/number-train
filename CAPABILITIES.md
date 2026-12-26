# What this workspace can do (checked 26 Dec 2026)

| Need of the plan (step 0) | Result |
|---|---|
| Node, ffmpeg, `@napi-rs/canvas` | works; 6 minutes of film at 720x1280 drawn in 91 s, 8 MB |
| Phone browser tests | Chromium works. WebKit (Safari's engine) cannot be downloaded here: needs GitHub Actions |
| American English voice | works here: Kokoro-82M (Apache-2.0), 0.54 s of work per second of sound |
| Egyptian Arabic voice | not here: the model (KemeTone, Apache-2.0) is on Hugging Face, which this workspace cannot reach. Needs GitHub Actions |
| Speech to text for the checks | Whisper weights from npm |
| HTTPS page for the full app | private preview through a Claude artifact; the real app (offline use, microphone, install) needs GitHub Pages |
| 903 films | about 24 h of drawing here; about 1 h on parallel GitHub Actions jobs |

Needed from the owner: permission to create one public GitHub repository for the app, its voice and film jobs, Safari tests and hosting. No other account, key or payment.
