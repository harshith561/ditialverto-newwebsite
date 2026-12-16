# DigitalVerto Website

Official marketing and agency portfolio website for **DigitalVerto** — a creative, digital marketing, video production, and web development agency based in Vijayawada, Andhra Pradesh.

Built as a pure static **HTML, CSS, and Vanilla JavaScript** website with **Tailwind CSS**, requiring no build step or backend server to preview or deploy.

---

## Pages

| Page | File | Description |
| :--- | :--- | :--- |
| **Home** | [`index.html`](index.html) | Landing page with hero collage, Verto Principle statement, Selected Work, featured Services, Showreel, Client logos, Google Reviews carousel, FAQ accordion, and CTA. |
| **About Us** | [`about.html`](about.html) | Company story, background video hero, CEO message, Why Choose Us pillars, 6-D Process, Mission & Vision, 2020–Present Journey timeline, 17-member Team carousel, and FAQ. |
| **Work** | [`work.html`](work.html) | Portfolio showcase with hero creative reel, agency metrics, and interactive 6-category project filtering (`Show All`, `Branding and design`, `Digital Marketing`, `Digital Marketing For Politicians`, `Event Marketing`, `Web design`). |
| **Services** | [`services.html`](services.html) | Typewriter hero, filterable 11-service zigzag gallery (`#service-01` to `#service-11`), Integrated Marketing, methodology cards, collaboration video, and Connect CTA. |
| **Contact Us** | [`contact.html`](contact.html) | Hero video stage, direct phone/email/WhatsApp/address details, Google Maps embed, social links, and contact form with client-side validation. |

---

## Project Structure

```text
digitalverto-website/
├── index.html
├── about.html
├── work.html
├── services.html
├── contact.html
├── partials/
│   ├── header.html              # Master shared navbar markup
│   └── footer.html              # Master shared footer markup
├── css/
│   ├── global.css               # Brand variables, Montserrat defaults, base layout
│   ├── navbar.css               # Fixed top bar & slide-over navigation drawer
│   ├── footer.css               # Shared footer layout, wordmark & newsletter styles
│   ├── tailwind.css             # Pre-compiled Tailwind utilities (used by services.html)
│   └── home.css / about.css / work.css / services.css / contact.css
├── js/
│   ├── navbar.js                # Drawer toggle, focus trap, Services submenu & scroll behaviour
│   ├── footer.js                # Dynamic copyright year, glow effect & newsletter validation
│   └── home.js / about.js / work.js / services.js / contact.js
├── assets/
│   ├── images/                  # Photos, logos, posters & team portraits
│   ├── icons/                   # SVG icons
│   └── videos/                  # Local .mp4 hero and section videos
└── documentation/
    └── project-structure.md     # Detailed structure & maintenance guide
```

---

## Tech Stack

- **Markup:** Semantic HTML5
- **Styling:** Custom modular CSS (`css/`) + Tailwind CSS (via CDN on `index.html`, `about.html`, `work.html`, `contact.html`; pre-compiled `css/tailwind.css` on `services.html`)
- **Typography:** [Montserrat](https://fonts.google.com/specimen/Montserrat) (Google Fonts)
- **Interactivity:** Vanilla JavaScript (`js/`), with page-scoped scripts and shared navbar/footer behaviour

---

## Running Locally

Serve the project over HTTP from the `digitalverto-website/` folder so relative paths and `<video>` playback work properly:

**Using Node.js:**
```bash
npx serve .
```

**Using Python:**
```bash
python -m http.server 8080
```

**Using VS Code:**
Open the folder in VS Code, right-click `index.html`, and choose **Open with Live Server**.

Then open `http://localhost:8080` (or the port printed in your terminal).

---

## Maintenance & Customization

See [`documentation/project-structure.md`](documentation/project-structure.md) for full details on:
- Updating the shared Navbar (`partials/header.html`) and Footer (`partials/footer.html`) across all 5 pages
- Adding images (`assets/images/`), icons (`assets/icons/`), and videos (`assets/videos/`)
- Editing Google Reviews (`js/home.js`) and Team Members (`js/about.js`)
- Connecting live form/newsletter endpoints (`FORM_ENDPOINT` in `js/contact.js` and `#dvFooterNewsletterForm` in `js/footer.js`)

---

## Saving to GitHub

If this folder is not yet initialized as a Git repository:

```bash
git init
git add .
git commit -m "Initial commit: DigitalVerto website"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```
