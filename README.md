# Jatan Rajbhar — Portfolio

Personal portfolio website for Jatan Rajbhar, full-stack developer based in Mumbai, India. Features an immersive night-forest theme with animated trees, a live starry sky, forest ambience audio, and timed creature animations.

## Live Features

- **Starry night background** — canvas-rendered sky with drifting nebula, 420 stars, parallax layers, and shooting stars
- **Fractal tree system** — seeded recursive SVG trees growing from both screen edges with per-branch bezier curves, scattered leaf clusters, and layered wind sway
- **Forest ambience audio** — togglable soundtrack with fade in/out; timed creature animations (flies, bird, dragonfly) synced to audio timestamps
- **Falling leaves** — canvas-based leaf physics with oscillating wind model
- **Responsive** — mobile-optimized tree density, hamburger nav, and adjusted branch reach for narrow screens

## Stack

| Layer | Technology |
| --- | --- |
| Framework | React 18 + TypeScript |
| Build | Vite |
| Styling | Tailwind CSS + shadcn/ui |
| Animation | Framer Motion |
| 3D / Canvas | React Three Fiber, Three.js |
| Font | Space Grotesk · JetBrains Mono |

## Project Structure

```text
src/
├── components/
│   ├── StarryBackground.tsx   # Canvas sky — stars, nebula, shooting stars
│   ├── ForestAmbience.tsx     # Trees, falling leaves, audio, creature SVGs
│   ├── Navbar.tsx             # Fixed nav with mobile hamburger + Resume link
│   ├── HeroSection.tsx        # Intro, CTA, headphones hint
│   ├── ExperienceSection.tsx  # Work history timeline
│   ├── ProjectsSection.tsx    # Project cards with live/GitHub links
│   ├── SkillsSection.tsx      # Tech stack grid
│   └── ContactSection.tsx     # Contact links + resume download
├── pages/
│   └── Index.tsx              # Page composition
└── index.css                  # Keyframe animations, theme variables
public/
├── forest-ambience.mp3        # Night forest soundscape
├── jatanr.pdf                 # Resume
└── favicon.svg                # JR. monogram favicon
```

## Getting Started

```bash
npm install
npm run dev
```

Open <http://localhost:8080>.

```bash
npm run build     # production build
npm run preview   # preview production build locally
npm run lint      # eslint
npm test          # vitest
```

## Projects Featured

| Project | Tech | Link |
| --- | --- | --- |
| GST 2B Reconciliation Tool | Python · Pandas · Tkinter | [GitHub](https://github.com/jatanrajbhar/GST_Reconciliation_Application) |
| Office Management Portal | Node.js · Express · MySQL | [Live](https://jatanofficeportal.vercel.app/) |
| PDF Redact & Merge Tool | PDF.js · pdf-lib · Tailwind CSS | [Live](https://redact-and-merge-tool.vercel.app/) |
| Zepto & OLA Data Analytics | SQL · Data Cleaning · BI | [GitHub](https://github.com/jatanrajbhar/Data_Analyst_Portfolio_Project_On_Zepto) |

## Contact

- Email: jatanrajbhar34@gmail.com
- LinkedIn: [linkedin.com/in/jatanrajbhar](https://linkedin.com/in/jatanrajbhar)
- GitHub: [github.com/jatanrajbhar](https://github.com/jatanrajbhar)

---

© 2026 Jatan Rajbhar · Mumbai, India
