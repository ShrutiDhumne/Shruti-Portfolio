# Shruti Dhumne, portfolio

The site opens in the dark. Shruti's portrait is drawn in lines; a circle of light shows the face and follows the pointer, and scrolling turns the lights on. Then there's a corridor with eight doors, one per project. Each opens into that project's page: a short film you can play with sound, then how it works as you scroll. Experience has its own page, and the contact form emails every message to Shruti and keeps it. It always opens dark; the button in the bar switches to light.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000, updates as you edit
```

To see exactly what visitors would get:

```bash
npm run build    # writes the finished site to out/
npm start        # http://localhost:3400
```

Needs Node 20.11 or newer. The result is plain files: no server, no cookies, no requests to other sites until someone sends the contact form or opens the call page.

## Change the avatar

The avatar is a drawing made in code, not a photo. It's in `studio/avatar/avatar.mjs`, with the colours of the skin, hair, blazer and top at the start. After a change:

```bash
npm run avatar    # a few seconds, Mac only
npm run build
```

To use a photo or another drawing instead, run `npm run portrait -- ~/Pictures/me.jpg` and build. It cuts out the background and finds the face on your Mac, so the picture never leaves your computer. Pick one that's waist up, facing the camera, in good light.

## Change the words

| What | Where |
|---|---|
| Projects: names, the line on each door, text, colours, order | `src/content/projects.ts` |
| Jobs, results, education, links | `src/content/resume.ts` |
| Headline and text on the front page | `src/app/page.tsx` |
| Colours, type sizes, movement | `src/app/globals.css` |

Every colour is written once, as `light-dark(light, dark)`, at the top of `globals.css`. The site always opens dark. Pressing the sun or moon switches it until the page is loaded again.

### Two rules for the content

1. **Nothing made up about the work.** Every claim about what was built, and every number about Shruti's results, has to be true and easy to defend in an interview.
2. **Nothing real on the screens.** Every name, figure and message in the films and pictures is invented. Client names, client data and screenshots of real dashboards never go in this repo, including in comments, file names and commit messages. Projects appear under descriptive names, not the ones their owners use.

## The other three designs

The same content in three other looks, each at its own address, next to the main site:

| Address | Design | Folder |
|---|---|---|
| `/metro-map/` | Metro map | `public/metro-map` |
| `/retro-tv/` | Retro TV | `public/retro-tv` |
| `/night-sky/` | Night sky | `public/night-sky` |

These are finished pages, each folder complete with its own code, fonts and films. They're written by a generator that isn't in this repo, so a change made here by hand is lost the next time they're written. Search engines are asked not to list them. To take one offline, delete its folder.

## The films

The films are drawn in code in `studio/`, then recorded frame by frame into `public/media/`, once per theme. A manager asks the questions and a guide answers them, over a quiet music bed.

```bash
cd studio && npm install
npm run preview                                # http://localhost:4310/?scene=automatic-ads&theme=dark&play
node render.mjs automatic-ads --sheet          # a contact sheet, to check a change quickly
node render.mjs --voices                       # speak new or changed lines, then write timings and captions
node render.mjs automatic-ads                  # the film, its silent preview and its three pictures
```

- **What is said** is in each scene, in the lines that start with `k.say`. The manager's lines end with a direction in plain words, such as "Worried, talking fast". It changes how he says it, so try different ones. After changing a line, run `--voices` first: the picture waits for the voices, so the timing depends on them.
- **The guide's voice** comes with macOS. Apple's licence covers personal, non-commercial use.
- **The manager's voice** is acted by [Qwen3-TTS](https://huggingface.co/Qwen), a free speech model (Apache 2.0) that runs on this Mac, so nothing is sent anywhere. No two takes are the same. `studio/takes.json` keeps the number of the best take for each line; change the number to hear another. The model needs a one-time download of about 2.9 GB:

  ```bash
  python3 -m venv ~/.cache/portfolio-voice/venv
  ~/.cache/portfolio-voice/venv/bin/pip install -U pip mlx-audio
  ~/.cache/portfolio-voice/venv/bin/hf download mlx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice-4bit --local-dir ~/.cache/portfolio-voice/model
  ```

- Both voices are set at the top of `studio/sound.mjs`. To use your own recordings, that file is the only one to change.
- **The music and interface sounds** are made from sine waves in the same file, so there is nothing to license. Films are mixed to -16 LUFS.
- **Keep every film under a minute.** `--voices` prints a warning if one runs over.

Rendering needs `ffmpeg` and Google Chrome (or set `CHROME_PATH`). One film takes about a minute and a half for both themes on an M1 laptop. It runs one job at a time to keep the laptop cool; don't run a site build alongside it.

## Contact form and calls

Messages go into the Google Form **Portfolio website: new message** in Shruti's Google account. Every answer is kept under **Responses**, and Google sends an email for each one. To see them as a table, press **Link to Sheets** there. The form's address and question numbers are in `src/lib/form.ts`.

If a message can't be sent, the text stays in the form and the visitor can send it by email instead.

**Schedule a call**, in the bar and in the contact section, opens `/call/`, which shows Shruti's Calendly page inside the site. Calendly keeps the bookings, emails both people and adds the call to the calendar it's connected to. Its address is `calendly` in `src/content/resume.ts`.

The days, hours, time zone and kind of meeting are set in [Calendly](https://calendly.com/app), not here. Calendly has no dark version, so the site turns its colours round in the dark.

## Put it online

`render.yaml` sets up a static site on [Render](https://dashboard.render.com): New, then Blueprint, then pick this repo. If the site is already connected there, **every push to `main` publishes it**. The `out/` folder also works on any other static host.

## Keep these true

- With JavaScript off, every word is still there and the films still play.
- With "reduce motion" on, nothing moves by itself: the lights are on and the doors stand in rows.
- Every door is a plain link to its project page, and Back returns you to that door.
- Nothing makes a sound until someone presses play.
- No sideways scrolling at 390 px wide.
- Everything works with a keyboard.
- Only films you can see are playing.

Built with Next.js 16 (static export), React 19, TypeScript and Lenis. The typefaces are Anton, Geist and Instrument Serif.

## /projects/

A page with only the projects and their silent films, made for the Upwork profile to link to. Upwork doesn't allow
contact details, so it has no menu, email, LinkedIn or booking link, and it says "Shruti D.". It sits outside
`src/app/(site)`, which holds the menu and footer for every other page. Keep it that way.
