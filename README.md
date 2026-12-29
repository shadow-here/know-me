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
| Poem artworks | `src/art` |
| Short thoughts | `src/data/thoughts.ts` |
| Picture for shared links | `public/share.png`, 1200 x 630 |
| Coffee photos | `src/coffee`, listed in `src/data/coffee.ts` |
| Brews | `src/content/brews` |

To add a brew, fill in `src/content/brews/first-brew.md` and remove `draft: true`, or add a new file next to it. The brew log shows once there is one.

To add a poem, copy a file in `src/content/poems` and change the top part:

- `ground` and `ink` are the two colours of the page.
- `art` is the picture's file name in `src/art`, and `alt` describes it for people who can't see it. Leave both out until the picture is ready.
- Start a line with `## ` to print it larger.

A picture in `src/art` is a transparent WebP that holds only the ink. The page colours it with `ink`. `src/art/small` holds a 480px wide copy with the same name, shown when someone points at the title.

On a poem page, the left and right arrow keys move between poems, and so does swiping on a phone.

The Resume button opens `public/annepu-sagar-resume.pdf`. Replace that file to update it.
