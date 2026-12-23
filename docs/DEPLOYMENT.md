# Deployment

## 1. Set the web address

The live address is `https://mauryatech.shop`, without `www`. Every production build uses it for canonical links, the sitemap, Open Graph and structured data. `npm run dev` uses localhost.

`NEXT_PUBLIC_SITE_URL` overrides it at build time. If it is set on the host, it must be exactly `https://mauryatech.shop`.

### Domain direction on Vercel

The address without `www` must be the main one, or canonical links point at a redirect. In the project, open Settings > Domains:

1. Edit `mauryatech.shop`: choose "No Redirect" and connect it to Production.
2. Edit `www.mauryatech.shop`: redirect to `mauryatech.shop` with status 308.

Change both in one sitting. Do not add the same redirect in `next.config.ts`: together with a redirect on Vercel it can loop.
DNS at the registrar already points to Vercel, and Vercel provides HTTPS.

## 2a. Vercel

The GitHub repository is connected to Vercel: **every push to `main` goes live**. Push another branch to get a preview first.
Redeploy after changing an environment variable. To undo a release, use Deployments > Instant Rollback.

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
3. Submit `https://mauryatech.shop/sitemap.xml`.

## 4. Google Business Profile and the map

The map currently shows the town of Ratanpura, because Google does not recognise the full shop address.
Once the profile is verified, copy its links into `business.maps` in `src/lib/site.ts`:

- `placeUrl`: Share > Copy link
- `embedUrl`: Share > Embed a map, then the address inside `src="..."`

Keep the name, address, phone number and opening hours identical on Google and on this site.

Details to enter, all taken from this site:

- Name: MAURYA RO & ELECTRICALS
- Main category: Electrician. Others, if Google offers them: Plumber, Lighting contractor, Water purification company
- Address: Ratanpura Sabzi Mandi, NH 36, Mau, Uttar Pradesh 221706
- Phone: +91 96549 22408. Website: https://mauryatech.shop
- Hours, once the owner confirms: Monday to Saturday 9:00 AM to 5:00 PM, Sunday closed
- Services: home electrical wiring, lighting, plumbing and RO water purifier installation
- Description: "MAURYA RO & ELECTRICALS installs home wiring, lighting, plumbing and RO water purifiers in Ratanpura and Mau. The shop is owned and run by Ram Bhavan Maurya, with professional experience since 2009, and is a Udyam registered micro enterprise. Send your plan and photos on WhatsApp to ask for a quotation."

Search Google Maps for the shop first and claim a listing if one exists. Google decides how the business is verified.

## 5. Check after going live

- [ ] Call and WhatsApp buttons work from a real phone
- [ ] `https://www.mauryatech.shop` redirects to `https://mauryatech.shop`, and not the other way round
- [ ] The quotation form opens WhatsApp with every detail, and the short inquiry form with its four
- [ ] `/sitemap.xml` and `/robots.txt` show `https://mauryatech.shop`
- [ ] The home page passes search.google.com/test/rich-results
- [ ] Sharing the link on WhatsApp shows the preview image
