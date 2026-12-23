# Deployment

## 1. Set the web address

`NEXT_PUBLIC_SITE_URL` controls canonical links, the sitemap, Open Graph and structured data. It is read at build time.

    NEXT_PUBLIC_SITE_URL=https://your-domain.in

Without it, a Vercel build uses the project's production address. Any other build uses `http://localhost:3000`, which must not go live.

## 2a. Vercel

1. Put this folder in a Git repository and import it at vercel.com/new.
2. Add `NEXT_PUBLIC_SITE_URL` under Settings > Environment Variables.
3. Deploy, then add your domain under Settings > Domains.
4. Redeploy after changing any environment variable.

Vercel's free Hobby plan is for non-commercial use. Check its current terms and choose a suitable plan.

## 2b. Your own server

    npm ci
    npm run build
    npm run start -- -p 3000

Keep it running with a process manager, and put HTTPS (Nginx or Caddy) in front.
Static-only hosting does not work without changes, because images are optimised by the server.

## 3. Google Search Console

1. Add your domain as a property at search.google.com/search-console.
2. DNS verification is simplest. For the HTML tag method, put the code in `GOOGLE_SITE_VERIFICATION` and redeploy.
3. Submit `https://your-domain.in/sitemap.xml`.

## 4. Google Business Profile and the map

The map currently shows the town of Ratanpura, because Google does not recognise the full shop address.
Once the profile is verified, copy its links into `business.maps` in `src/lib/site.ts`:

- `placeUrl`: Share > Copy link
- `embedUrl`: Share > Embed a map, then the address inside `src="..."`

Keep the name, address and phone number identical on Google and on this site.

## 5. Check after going live

- [ ] Call and WhatsApp buttons work from a real phone
- [ ] The inquiry form opens WhatsApp with all four details
- [ ] `/sitemap.xml` and `/robots.txt` show your real domain
- [ ] The home page passes search.google.com/test/rich-results
- [ ] Sharing the link on WhatsApp shows the preview image
