# Vinos Farms

Serve the repository root on GitHub Pages from main. No build or server is required.
For local testing run `python3 -m http.server 8000` and open http://localhost:8000/.

- Edit the page, farm contacts, structured data and award captions in index.html.
- The inquiry form takes its destination from the Farm Office email link in #inquiry.
  Keep the footer, contact cards and structured data in sync when changing it.
- inquiry.js validates fields and prepares a draft in the visitor’s email application.
  The visitor must send the email. The website stores no orders or payment details.
- awards.js controls the slideshow and dialog. navigation.js controls the mobile menu.
- styles.css contains the desktop and responsive styles.
- If the domain changes, update canonical, sharing, metadata, robots.txt and sitemap.xml.

## Catalogue, hours and WhatsApp
- Keep products in the same order as the form options. Each data-product is the zero-based option index. The data-group number selects the corresponding filter.
- The floating WhatsApp link and the four product links use the CEO's sales number. The form reads its destination from the floating link. Do not change the separate footer share URL.
- Keep hours consistent in the order section, map section, footer and LocalBusiness JSON-LD. Times are GMT.
- Original farm files open in the viewer. The 480px WebP images are thumbnails. Product photo names use the original JPG basename with a -480.webp suffix.
- Test menu, order drafts, zoom, swiping, keyboard controls and mobile sizes after editing. Do not send test orders without arranging this with the farm.
