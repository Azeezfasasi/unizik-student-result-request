# UNIZIK CPGS: result and transcript requests

The public site where postgraduate students request and pay for a statement of result or an academic transcript.

This site stores nothing. Student records, requests, payments and gateway keys live in the CPGS Results Repository (`unizik-cpgs`), and this site calls its `/api/v1/student-requests` API from the server.

| Page | What it does |
| --- | --- |
| `/request` | Matric number → record → document and delivery → payment |
| `/request/[requestNo]` | Progress, receipt, and paying again if a payment failed |
| `/track` | Find a request by its number |
| `/payment/callback` | Where the payment gateway returns the student |

## Run locally

1. Start `unizik-cpgs` on port 3000 (see its README, "Student document requests"). Set `PAYMENT_TEST_MODE=1` there to use the test checkout.
2. Copy `.env.example` to `.env.local` and add the API key.
3. `npm install`, then `npm run dev` and open http://localhost:3001.

## Deploy

Set `CPGS_API_URL` and `CPGS_API_KEY` here, and set `REQUEST_SITE_URL` in `unizik-cpgs` to this site's public address. Gateway webhooks point to `unizik-cpgs`, not here.
