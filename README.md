# Buildr Vidz
Image-to-video app: Supabase auth + storage, Stripe Pro subscription, fal.ai video generation, hosted on Vercel.

## Setup
1. Supabase: create project, run `supabase/schema.sql` in the SQL editor. Copy the project URL + anon key into the `C` object at the top of the script in `index.html`. Put the service role key in Vercel env vars (never in index.html).
2. fal.ai: create an API key, set `FAL_KEY` and `FAL_MODEL`. Set `MODEL_MAX_SEC` to your model's max clip length.
3. Stripe: create a recurring Pro price -> `STRIPE_PRICE_ID`. Add a webhook to `https://YOUR_APP/api/webhook` for `checkout.session.completed` and `customer.subscription.deleted` -> `STRIPE_WEBHOOK_SECRET`.
4. Vercel: `npm i -g vercel && vercel --prod`, add all vars from `.env.example` first.

## Clip length
The UI offers 5-30s. Most image-to-video models cap at 5-10s per clip, so the server clamps to `MODEL_MAX_SEC`. For true 30s, chain clips (last frame -> next clip) and stitch with ffmpeg; extend `api/generate.js` for that.

## Selling on Gumroad
Zip this folder (without .env) and sell it as a source-code product, or deploy it and sell Pro access via your own Stripe flow. Check Gumroad's terms for software/SaaS listings before launch.

## Long clips (chaining)
Clips longer than `MODEL_MAX_SEC` are built from segments: each poll of `/api/status` extracts the last frame of the finished segment, feeds it to the next one, then merges all segments. Total length is rounded up to whole segments. Free accounts are limited to 10s; long form is Pro. Uses fal's `ffmpeg-api` extract-frame and merge-videos endpoints; check their current input/output fields on fal.ai and adjust `api/status.js` if they differ. Cost per long clip is several provider calls.

## Gumroad license keys
Create a Gumroad product with license keys enabled, put its product ID in `GUMROAD_PRODUCT_ID`. Users paste the key in the paywall ("Redeem key"); valid, non-refunded keys unlock Pro. Each key works on one account. Revoking Pro after a later refund is not automatic.

## Upgrading an existing database
Run `supabase/002_chaining_license.sql`. New installs only need `schema.sql`.
