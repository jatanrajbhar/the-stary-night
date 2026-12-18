# Jatan Rajbhar — Portfolio

Personal portfolio website for Jatan Rajbhar, full-stack developer based in Mumbai, India. An animated, painted night sky over Mumbai.

## What's here

- **Painted sky**: a WebGL2 shader draws moving brushstrokes around a moon, stars and swirls, at full strength in the hero and contact sections and dimmed behind the content. Recovers by itself if the GPU resets, and falls back to a still of the same painting (`src/assets/sky-*.webp`) where WebGL2 isn't available.
- **Mumbai skyline**: always fully visible on the first screen. SVG towers, Gateway of India and Bandra-Worli Sea Link.
- **Shooting stars and a UFO**: occasional visitors, only in the hero and contact sections. Timing is in `src/components/SpaceVisitors.tsx`.
- **Contact form**: sends to Telegram through a serverless function. A UFO beams up the Send button's label while the message is in flight.
- **Accessible and responsive**: keyboard friendly, and still when the visitor prefers reduced motion.

## Stack

React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, WebGL2 and one Vercel Function. Fonts are Young Serif and Hanken Grotesk, self-hosted (SIL Open Font License).

## Getting started

```bash
npm install
npm run dev       # http://localhost:8080, including /api/contact
npm run build     # production build
npm run lint
npm test
```

## Connect the form to Telegram

1. In Telegram, open **@BotFather**, send `/newbot`, and copy the token it gives you.
2. Open your new bot and send it any message. Bots can't write to you first.
3. Visit `https://api.telegram.org/bot<TOKEN>/getUpdates` and copy the number at `message.chat.id`.
4. Locally, copy `.env.example` to `.env.local`, fill in both values, and restart `npm run dev`.
5. On Vercel, add `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` under **Settings > Environment Variables**, then redeploy.

Never prefix these with `VITE_`: that would publish the token to every visitor. Until both are set, the form tells visitors the message didn't send and offers an email link.

## Where to change things

| What | File |
| --- | --- |
| Colours and shared styles | `src/index.css` |
| Email and profile links | `src/lib/profile.ts` |
| Projects and their diagrams | `src/components/ProjectsSection.tsx`, `ProjectDiagrams.tsx` |
| Skills star chart | `src/components/SkillsSection.tsx` |
| Form and Send animation | `src/components/ContactForm.tsx`, `SendButton.tsx` |
| Telegram delivery | `api/contact.ts` |
| Resume | `public/Resume.pdf` |
| Link preview image | `public/og.jpg` |

## Contact

- Email: jatanrajbhar34@gmail.com
- LinkedIn: [linkedin.com/in/jatanrajbhar](https://linkedin.com/in/jatanrajbhar)
- GitHub: [github.com/jatanrajbhar](https://github.com/jatanrajbhar)

---

© 2026 Jatan Rajbhar · Mumbai, India
