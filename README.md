# Dinakshie Priyasad — "A Star Chart"

A concept portfolio drawn as a night-sky chart: her career is plotted star by star.

Static site (HTML, CSS, vanilla JS). No build step. Double-click `index.html`, or serve the folder (YouTube videos may only play inside the page when served):

```powershell
python -m http.server 5180 --bind 127.0.0.1 --directory "D:\Companies\SYNCODE\Client Projects\Portfolio\dinakshie-priyasad"
```

## What is on it

| Section | What it does |
|---|---|
| Loading screen | Stars light up and join into a "D", her name sharpens into view, then the screen closes like an iris |
| Background | Twinkling stars that connect to the mouse pointer |
| Hero | Portrait in an arch with slowly turning rings; tilts with the mouse. "Make a wish" sends shooting stars |
| Photo ribbon | Two tilted rows of photos that slide as you scroll |
| Her world | Four tall photo panels (actress, presenter, scholar, at home) that open on hover or tap |
| Cinema | A 3D carousel of 15 films plus one upcoming, with drawn posters; drag, tap or press "Play the reel" |
| Television | A globe of 20 drama titles that can be dragged and spun |
| Music videos | Four round stills; tap to play the video |
| Journey | A timeline on drafting paper whose line draws as you scroll |
| Gallery | 23 photos with filters and a full-screen viewer |
| Contact | Social links |

## Sources (collected 10 December 2026)

| Source | Used for |
|---|---|
| [Wikipedia](https://en.wikipedia.org/wiki/Dinakshie_Priyasad) | Biography, filmography, television list, music videos |
| [IMDb](https://www.imdb.com/name/nm6512505/) | Extra credits and role names |
| [Instagram @dinakshie](https://www.instagram.com/dinakshie/) | Photos, follower count (1.2M), YouTube link, diploma |
| [YouTube @saranga-dinakshie](https://www.youtube.com/@saranga-dinakshie) | Stills from her videos |
| YouTube music videos ([Unuhuma](https://www.youtube.com/watch?v=BW3to4PKTGo), [Yahamin Duka Kiyaganna](https://www.youtube.com/watch?v=woZWucUOv-k), [Aya Enathura](https://www.youtube.com/watch?v=ooT45A21Fig), [Ra Ahase](https://www.youtube.com/watch?v=rDP9fFnRJKM)) | `mv-*.jpg` stills and the embedded players |
| [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Dinakshie_P.jpg) | `assets/img/2016.jpg`, by Preveen, CC BY-SA 4.0 (credited in the footer; keep that credit) |

## Confirm with Dinakshie before going live

1. **Permission for the photos.** Several show other people: Saranga (`lakeside`, `evening`, `laugh`, `red-carpet`), friends and guests (`fairy-lights`, `night-out`, `sarees`, `red-carpet`), strangers (`journey`). `orange.jpg` has a photographer's watermark (Gayashan Kavinda). The `mv-*` stills belong to the video producers.
2. **Better photos.** Many are video stills or small previews. Replace them under `assets/img/` with originals using the same names. The main portrait is from 2016.
3. **Debut year.** Wikipedia's text says 1992 (age two); its summary box says active since 1997. The site uses 1992, and "34 years" depends on it.
4. **Credits from one source only.** *Seeni*, *Dharmaduddhaya 2*, *Yaaluwoda? Yaaluida?* and the role in *Wishma* are from IMDb. *Mr. Missis* and *Cricket Sadu* are from Wikipedia.
5. **Awards.** Wikipedia notes merit awards at the Sarasaviya and Presidential Film Awards beside *Me Wage Adarayak* without saying they were hers. Confirm, or remove that line.
6. **Diploma date.** The title was read from the certificate in her 3 December 2026 post. It is dated 31 December, but the year is hidden behind the case (probably 2025). The timeline shows it under 2026 as the year she posted it.
7. **Family.** The site mentions her marriage, parents and sisters. It deliberately leaves out her children, in text and photos. Confirm what she wants shown.
8. **Music videos.** The four videos were matched by title and artist on YouTube. Check they are the right versions and that she is the actress in the stills.
9. **Stage work.** Her Instagram was promoting a stage play (11 December 2026). Ask whether it deserves a section.
10. **Booking contact.** None is on the site yet.
11. **Wording.** Headlines, descriptions and photo captions were written for this site.

## Files

`index.html`, `style.css`, `script.js`, `assets/`. Fonts load from Google Fonts.
