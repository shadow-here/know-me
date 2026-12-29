# Annepu Sagar, portfolio

My personal site: founder's office work, cyber security, poems and coffee. Built with [Astro](https://astro.build) and one small script for the motion.

## Run it

```
npm install
npm run dev
```

Then open http://localhost:4321.

- `npm run build` writes the finished site to `dist`.
- `npm run check` checks every internal link.

## Change the content

| What | Where |
| --- | --- |
| Name, intro, principles, achievements | `src/data/home.ts` |
| Case studies | `src/content/work` |
| Security write-ups | `src/content/labs` |
| Poems | `src/content/poems` |
| Brews | `src/content/brews` |

To add a poem or a brew, add a new file next to the first one and remove `placeholder: true`.
