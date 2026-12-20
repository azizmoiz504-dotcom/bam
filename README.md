# Bait Al Maqdis website prototype

An upscaled prototype of bambmt.com: a static site (no server) published with GitHub Pages.

- Products come from the salesman catalogue app (620 products, 1,741 sizes). **No prices are ever published.**
- `python3 tools/build_data.py <bam-catalogue folder>` rebuilds `assets/data/catalogue.js` and the product images.
- `python3 tools/build_pages.py` rebuilds every `.html` page from `tools/pages/` and the shared shell `tools/pages/_shell.html`.
- Motion: GSAP + ScrollTrigger, Lenis smooth scroll (desktop only), CSS 3D for the warehouse-aisle hero. Licences in `assets/vendor/NOTICE.txt` and `assets/fonts/OFL-NOTICE.txt`.
- Quote list is stored in the visitor's browser and sent by WhatsApp or email.
