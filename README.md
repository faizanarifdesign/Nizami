# Nizami Homoeopathy website

A static website: no build step and no server. GitHub Pages serves these files as they are.

## Put it on GitHub Pages

1. Upload everything in this folder to the top level of the repository, so `index.html` is not inside another folder.
2. Settings > Pages > Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. Open the address GitHub shows and check the site.
4. Settings > Pages > Custom domain: enter the domain and save, then add the DNS records at the domain provider.
5. When it is offered, tick "Enforce HTTPS".

The domain `www.nizamihomoeopathy.com` is written in `CNAME`, every page's top section, `robots.txt` and `sitemap.xml`. Change it in all of them if the site uses another one. Keep the `CNAME` file: it holds the domain setting.

## How booking works

Requests are emailed through Web3Forms to the inbox linked to `WEB3FORMS_KEY` in `js/main.js`. That key is public by design. Nothing is stored on the website, so two patients can ask for the same time; the clinic confirms each request by phone. Never put patient details in this repository.

## Change something

- Text, phone and address: `index.html`, and the same details on each concern page and `dr-imran-ahmad.html`. Address, hours and phone on the PDF: `js/pdf.js`
- Hours: `SUNDAY` and `WEEKDAY` in `js/main.js`, the booking section, footer and Google data in `index.html` and every other page, and `js/pdf.js`
- Photos: `img/`. Each has a `-small` copy, and most have a `-depth` file for the gentle movement

## Search engines

- One page per concern (`hair-fall.html`, `allergies.html` and so on) and one for the doctor. Each has its own title, description and Google data.
- After changing a page, set its new date in `sitemap.xml`. After adding a page, add it there and link to it from the home page.
- Dr. Ahmad should read any health text before it goes online. Do not promise a cure.

## Photo sources

Free photos from Unsplash (https://unsplash.com/license), cropped for this site. They do not show the clinic. `doctor-cut.webp` is the clinic's own portrait of Dr. Ahmad with the wall removed, not from Unsplash.

- `hero.jpg`: https://unsplash.com/photos/E0xu1n9yiPk
- `listen.jpg`: https://unsplash.com/photos/8WYkI3cEZm8
- `pressure.jpg`: https://unsplash.com/photos/NDOYHZ_98Rw
- `pills.jpg`: https://unsplash.com/photos/xo_HZcRbX0A
- `review.jpg`: https://unsplash.com/photos/ibZ2QiKkEsg
- `video.jpg`: https://unsplash.com/photos/VzDWL6A2uYw
- `banner.jpg`: supplied by the clinic, not from Unsplash
