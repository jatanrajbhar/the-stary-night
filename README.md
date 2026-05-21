# Jatan Rajbhar — Portfolio

Personal portfolio website for Jatan Rajbhar, full-stack developer based in Mumbai, India. Features an immersive space theme with a live starry sky, drifting nebulae, random comets, and UFO flyovers.

## Live Features

- **Starry night background** — GPU-accelerated canvas with 350 stars (twinkling, colored halos on large stars), drifting nebula clouds, and shooting stars
- **Random comets** — tapered gradient tails with glowing nuclei; spawn every 2–7 s from random screen edges in cyan, blue, gold, or purple
- **UFO flyovers** — detailed flying saucer with dome, glow ring, green tractor beam, and 5 independently blinking colored lights; crosses the screen every 10–24 s with a gentle bob
- **Space color theme** — electric blue accent (`hsl(210 100% 62%)`) across all UI elements, with blue→purple gradient text
- **Responsive** — mobile hamburger nav, fluid layout across all screen sizes

## Stack

| Layer | Technology |
| --- | --- |
| Framework | React 18 + TypeScript |
| Build | Vite |
| Styling | Tailwind CSS + shadcn/ui |
| Animation | Framer Motion + Canvas API |
| Font | Space Grotesk · JetBrains Mono |

## Project Structure

```text
src/
├── components/
│   ├── StarryBackground.tsx   # Canvas sky — stars, nebula, shooting stars (GPU-accelerated, no parallax)
│   ├── SpaceVisitors.tsx      # Canvas overlay — comets and UFO flyovers
│   ├── Navbar.tsx             # Fixed nav with mobile hamburger + Resume link
│   ├── HeroSection.tsx        # Intro and CTA
│   ├── ExperienceSection.tsx  # Work history timeline
│   ├── ProjectsSection.tsx    # Project cards with live/GitHub links
│   ├── SkillsSection.tsx      # Tech stack grid
│   └── ContactSection.tsx     # Contact links + resume download
├── pages/
│   └── Index.tsx              # Page composition
└── index.css                  # Keyframe animations, space theme variables
public/
├── Resume.pdf                 # Resume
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
