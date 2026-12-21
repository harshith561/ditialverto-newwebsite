# DigitalVerto Website — Project Structure & Maintenance Guide

Welcome! This guide explains how the integrated **DigitalVerto** website is organised and how you can safely update text, images, videos, styles, and navigation.

---

## 1. Folder Structure

```text
digitalverto-website/
│
├── index.html                  # Home page
├── about.html                  # About Us page
├── work.html                   # Work / Portfolio page
├── services.html               # Services page
├── training.html               # Training & Academy page
├── contact.html                # Contact Us page
├── privacy.html                # Privacy Policy page
├── refund.html                 # Refund Policy page
├── terms.html                  # Terms and Conditions page
│
├── blog/
│   ├── index.html              # Blog & Insights page (73 articles, archive, bento)
│   ├── css/
│   │   └── style.css           # Blog custom styles, glowing hovers & animations
│   └── images/                 # Blog cover & collage images
│
├── partials/
│   ├── header.html             # Master shared Navbar markup
│   └── footer.html             # Master shared Footer markup
│
├── css/
│   ├── global.css              # Shared brand colours, font defaults, base html/body rules
│   ├── navbar.css              # Fixed top bar & slide-over navigation drawer styles
│   ├── footer.css              # Shared footer layout, wordmark, newsletter & social icons
│   ├── home.css                # Home page sections, scroll choreography & animations
│   ├── about.css               # About Us sections, timeline, team carousel & FAQ styles
│   ├── work.css                # Work page hero, project cards, filters & CTA styles
│   ├── services.css            # Services page custom effects, zigzag gallery & count-ups
│   ├── tailwind.css            # Pre-compiled Tailwind utility classes used by services.html
│   ├── contact.css             # Contact page hero video stage, card glow & form styles
│   └── terms.css               # Shared legal layout, sticky TOC & clause cards (used by terms.html, privacy.html & refund.html)
│
├── js/
│   ├── navbar.js               # Menu drawer open/close, Services dropdown, focus trap & scroll hide/show
│   ├── footer.js               # Dynamic copyright year, spotlight glow & newsletter validation
│   ├── home.js                 # Hero wordmark fit, scroll progress, count-ups, reviews carousel & FAQ
│   ├── about.js                # Hero canvas & video, 17-member team carousel, FAQ & parallax
│   ├── work.js                 # Category filters, hero reel handling, count-ups & reveal animations
│   ├── services.js             # Typewriter hero text, service filters, lazy video loading & stats
│   ├── training.js             # Curriculum filter, pathway stepper, student reviews, modals & count-ups
│   └── contact.js              # Hero video & spotlight, scroll reveals & contact form validation
│
├── assets/
│   ├── images/                 # All website photos, logos, posters, and team portraits
│   ├── icons/                  # SVG icons used on the Services page
│   └── videos/                 # All local .mp4 videos
│
└── documentation/
    └── project-structure.md    # This guide
```

---

## 2. What Each HTML Page Does

| File | Purpose |
| :--- | :--- |
| `index.html` | Main landing page featuring the DigitalVerto hero collage, Verto Principle statement, Selected Work showcase, 8 featured Services, Showreel visual, Client logos, Google Reviews carousel, FAQ accordion, and Ready to Connect CTA. |
| `about.html` | Company story featuring the full-screen background video hero, CEO message (Prasad Naik), Why Choose Us pillars, Who We Are, 6-D Process, Mission & Vision, 2020–Present Journey timeline, 17-member Team carousel, FAQ, and Closing CTA. |
| `work.html` | Portfolio showcase with hero creative reel video, agency experience metrics, interactive 6-category project filter (`Show All`, `Branding and design`, `Digital Marketing`, `Digital Marketing For Politicians`, `Event Marketing`, `Web design`), and Contact CTA. |
| `services.html` | Services showcase with animated typewriter hero, filterable 11-service zigzag gallery (`#service-01` through `#service-11`), Integrated Marketing cards, What We Stand For methodology cards, Team Collaboration video & metrics, and Connect video CTA. |
| `training.html` | Digital Marketing Course showcase in Vijayawada with 18-module curriculum filter, 5-stage Digital Growth Pathway stepper, student reviews carousel, and accessible brochure & pillar modals. |
| `blog/index.html` | Editorial magazine & insights hub with Digital Verto hero, MUVERA featured article, 9-category filter, dark Bento showcase, curated popular list, searchable paginated archive (73 titles), and newsletter signup. |
| `contact.html` | Contact page with background video hero, direct phone/email/WhatsApp/address details, Google Maps office embed, social media links, and interactive contact form with client-side validation. |
| `privacy.html` | Privacy Policy page with sticky clause navigation, 8 numbered privacy clauses (data collection, usage, cookies, sharing, security, user rights), and DigitalVerto contact details. |
| `refund.html` | Refund Policy page with sticky clause navigation and 5 numbered clauses covering service payments, eligibility, 10-working-day processing, and non-refundable services. |
| `terms.html` | Legal Terms and Conditions page with sticky clause navigation, 8 numbered legal clauses, and Digital Verto Consulting Pvt Ltd contact details. |

---

## 3. What Each CSS File Controls

- **`css/global.css`**: Sets site-wide `:root` CSS variables (`--dv-iris: #00b1af`, `--dv-aubergine: #231f20`, `--dv-white: #ffffff`, `--dv-aqua: #3de0dd`), Montserrat font defaults, smooth scrolling with `88px` top anchor offset, sticky footer flex layout, and text selection colours.
- **`css/navbar.css`**: Controls the fixed 76px radiant-glass top bar, brand logo framing, expanding "Get in touch" pill, animated MENU/CLOSE button, CRM Login pill, slide-over drawer, and Services submenu dropdown.
- **`css/footer.css`**: Controls the 4-column footer grid, quick links, newsletter input/status styling, oversized `DIGITALVERTO` wordmark, `GET IN TOUCH` button, cursor spotlight glow, copyright row, and social icons.
- **`css/home.css`**, **`css/about.css`**, **`css/work.css`**, **`css/services.css`**, **`css/contact.css`**: Each file contains only the custom styles and keyframe animations for its corresponding page (scoped with `.dv-home-`, `.dv-about-`, `.dv-work-`, `.dv-services-`, and `.dv-contact-` prefixes so pages never conflict).
- **`css/tailwind.css`**: Pre-compiled Tailwind CSS stylesheet used by `services.html` (the other four pages load Tailwind via `<script src="https://cdn.tailwindcss.com"></script>`).

---

## 4. What Each JavaScript File Controls

Every page loads only `js/navbar.js`, `js/footer.js`, and its own page script:

- **`js/navbar.js`**: Handles opening and closing the slide-over menu drawer, keyboard `Escape` and `Tab` focus trapping, toggling the Services submenu accordion, hiding the navbar while scrolling down and revealing it on scroll up, and the cursor sheen effect.
- **`js/footer.js`**: Updates the copyright year automatically, triggers footer scroll-reveal animations, tracks the cursor glow effect, and validates email input on the newsletter form (displaying a clear notice until a backend newsletter endpoint is connected).
- **`js/home.js`**: Scales the hero `DIGITALVERTO` wordmark, drives scroll-linked card expansion and image zoom, animates stat count-ups, powers the 6-card Google Reviews carousel, and runs the FAQ accordion.
- **`js/about.js`**: Manages the hero background video and animated constellation canvas, scroll parallax, 17-member team portrait carousel (with keyboard & swipe support), and FAQ accordion.
- **`js/work.js`**: Drives the scroll progress bar, count-up metrics, hero reel video playback/reduced-motion handling, and interactive 6-category project filter.
- **`js/services.js`**: Animates the typewriter `SERVICES` heading, category filter tabs, lazy-loading (`data-src`) and viewport-aware playback for both `.mp4` videos, and metric count-ups.
- **`js/contact.js`**: Manages the hero background video and cursor spotlight, scroll reveal animations, and full client-side validation for the contact form (ready to connect to a backend endpoint via `FORM_ENDPOINT` at the top of `js/contact.js`).

---

## 5. How the Shared Navbar and Footer Work

- The master source HTML for the shared navigation and footer lives in **`partials/header.html`** and **`partials/footer.html`**.
- Because this is a pure static HTML/CSS/JS site (with no server-side PHP or fragile client-side `fetch()`), the markup from `partials/header.html` and `partials/footer.html` is included directly inside every HTML page between clear HTML comment markers (`SECTION 1: NAVBAR (START)/(END)` and `SECTION 3: FOOTER (START)/(END)`).
- That guarantees the Navbar and Footer appear instantaneously on every page—even if opened without a server or with slow connections.
- **When updating a Navbar or Footer link**:
  1. Edit `partials/header.html` or `partials/footer.html` first so your master copy stays up to date.
  2. Copy the updated `<header>...</header>` or `<footer>...</footer>` block into the five HTML pages (`index.html`, `about.html`, `work.html`, `services.html`, `contact.html`), keeping the `is-active` class on the current page's link.

---

## 6. Where Images & Icons Are Stored

- **Images (`assets/images/`)**: All photos, brand logos, client logos, portfolio previews, video poster frames, and team member portraits are stored in `assets/images/` using lowercase, hyphenated filenames (for example `digital-verto-logo.webp`, `team-prasad-naik.png`, `work-ap-campaign-2024.png`).
- **Icons (`assets/icons/`)**: SVG principle icons (`principle-strategy.svg`, `principle-craft.svg`, `principle-transparency.svg`, `principle-execution.svg`) are stored in `assets/icons/`.
- **Fonts**: Typography uses **Montserrat** (weights `400`–`900`, plus `300` on Home) loaded from Google Fonts in each page's `<head>`. No local font files are required.

---

## 7. Where Videos Are Stored

All local `.mp4` videos are stored in **`assets/videos/`**:

| Video File | Page | Purpose & Settings |
| :--- | :--- | :--- |
| `about-hero-background.mp4` | `about.html` | Full-screen Hero background (`autoplay`, `muted`, `loop`, `playsinline`, paused if reduced-motion is enabled). |
| `work-hero-creative-reel.mp4` | `work.html` | Hero creative showcase reel (`autoplay`, `muted`, `loop`, `playsinline`, `preload="metadata"`, poster `work-hero-reel-poster.webp`). |
| `services-about-collaboration.mp4` | `services.html` | Team collaboration card video (lazy-loaded via `data-src`, `muted`, `loop`, `playsinline`, interactive pause/play toggle, poster `services-about-collaboration-poster.webp`). |
| `services-connect-background.mp4` | `services.html` | Full-bleed Connect CTA background video (lazy-loaded via `data-src`, `muted`, `loop`, `playsinline`, poster `services-connect-poster.webp`). |
| `contact-hero-background.mp4` | `contact.html` | Contact Hero background video (`autoplay`, `muted`, `loop`, `playsinline`, `preload="metadata"`, poster `contact-hero-poster.jpg`). |

---

## 8. How to Add New Images

1. Save your new image inside `assets/images/` using **lowercase letters and hyphens** (for example: `work-new-client-2026.webp`). Avoid spaces or uppercase letters.
2. Reference it in HTML with a relative path:
   ```html
   <img src="assets/images/work-new-client-2026.webp" alt="Clear description of the image" loading="lazy" />
   ```
3. To add a new team member on `about.html`, add their photo to `assets/images/` and add an entry to the `DV_TEAM_MEMBERS` array at the top of `js/about.js`.

---

## 9. How to Add New Videos

1. Save your `.mp4` video inside `assets/videos/` using a lowercase hyphenated filename (for example: `work-project-demo.mp4`), and place a matching poster image in `assets/images/`.
2. Add a `<video>` element with `muted`, `loop`, `playsinline`, and a `poster` attribute so autoplay works smoothly across desktop and mobile browsers:
   ```html
   <video autoplay muted loop playsinline preload="metadata" poster="assets/images/work-project-demo-poster.webp">
     <source src="assets/videos/work-project-demo.mp4" type="video/mp4" />
   </video>
   ```

---

## 10. How to Update Page Content

- **Text, headings, and links**: Open the corresponding `.html` file (`index.html`, `about.html`, `work.html`, `services.html`, or `contact.html`) in any code editor (like VS Code) and edit the text inside the clearly labelled `SECTION` comments.
- **Reviews on Home**: Edit the `DV_GOOGLE_REVIEWS` array in `js/home.js`.
- **Team members on About Us**: Edit the `DV_TEAM_MEMBERS` array in `js/about.js`.
- **Contact Form endpoint**: Set `FORM_ENDPOINT` at the top of `js/contact.js` to your live backend API or form service URL when ready.
- **Newsletter endpoint**: Set `action="https://your-endpoint"` on `<form id="dvFooterNewsletterForm">` (or listen for the `dv:newsletterSubmit` custom event handled in `js/footer.js`).

---

## 11. How to Run the Website Locally

Run a local static web server inside `digitalverto-website/` so all relative paths, `<video>` range requests, and browser features work just like production:

- **Option A — VS Code Live Server**: Open the `digitalverto-website` folder in VS Code, right-click `index.html`, and select **Open with Live Server**.
- **Option B — Node.js**:
  ```bash
  npx serve .
  ```
- **Option C — Python**:
  ```bash
  python -m http.server 8080
  ```
Then open `http://localhost:8080` (or the port shown in your terminal) in your browser.

---

## 12. How to Maintain the Project

- **Keep concerns separated**: Put shared layout styles in `global.css`, navigation in `navbar.css`/`navbar.js`, footer in `footer.css`/`footer.js`, and page-only changes in that page's own CSS/JS file.
- **Stick to brand colours**: Iris Blue (`#00b1af`), Aubergine (`#231f20`), White (`#ffffff`), and Luminous Aqua (`#3de0dd`).
- **Respect placeholder links**: Links currently marked with `data-dv-placeholder="..."` (`Blog`, `CRM Login`, `YouTube`, `Privacy Policy`, `Terms of Use`, `Support`, `Careers`, and individual service detail cards on `services.html`) can be replaced with live URLs as soon as those pages are built.
- **Test before publishing**: After edits, check all five pages on desktop, tablet, and mobile widths, verify console logs are error-free, and confirm all images and videos load with `200`/`206` status codes.
