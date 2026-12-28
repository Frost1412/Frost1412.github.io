# Kaiser Kim, a portfolio that plays like a film

**[frost1412.github.io](https://frost1412.github.io/)**

Fourteen scenes on one page, and your scroll is the camera: fly through the ring, travel from Hanoi to Lecce, watch an island fill with settlements, let files pour into a book, see a voice change its mood, win a turn-based fight. A slow painting flows behind everything and changes colour from scene to scene. English and Vietnamese.

In a hurry? The [one-page résumé](https://frost1412.github.io/#resume) has everything on one sheet, ready to print.

## Controls

| Action | Keyboard | Gamepad |
| :-- | :-- | :-- |
| Play the film | Scroll, or jump from the bar | Left stick, D-pad |
| Move inside a list or the menu | Arrow keys, mouse | D-pad |
| Choose | Enter | A / Cross |
| Open or close the menu, leave the fight | Esc | B / Circle, Start |
| Settings, résumé (in the menu) | C, R | |
| The site's own music on or off | M | |

## How it is made

Plain HTML, CSS and JavaScript. No framework, no build step, no audio files: open `index.html` and it runs.

| File | What it does |
| :-- | :-- |
| `js/data.js` | every word, project, skill and link, in both languages |
| `js/acts.js` | the scenes: what stands in each and how it moves |
| `js/film.js` | the projector: turns scroll into the progress of each pinned scene |
| `js/burst.js` | the explosion of the opening scene |
| `js/awake.js` | something behind the portrait |
| `js/sky.js` | the living painting (WebGL) and the drifting chips of paint |
| `js/main.js` | loading, the bar, pause menu and radio, jumps by `#hash`, save file, keyboard and gamepad |
| `js/trial.js` | the fight |
| `js/art.js` | foes, the pixel world, and loading of pictures |
| `js/audio.js` | sound effects and music, synthesised with Web Audio |
| `js/mf.js`, `css/mf.css` | the paint: brush strokes, torn paper, fan menu, wipes |
| `css/game.css` | where things stand in each scene |
| `js/pics.js` | picture sizes and the tiny silhouettes shown while they load |

An element moves when it carries `data-t="in0 in1 out0 out1|from|to"`; the letters are explained at the top of `js/film.js`. To change a text, edit `js/data.js`.

## Credits

The interface is inspired by role-playing game menus. It is a personal work, not affiliated with any game company, and hosts no game assets. The optional soundtrack in the radio is the official Spotify player for ATLUS's album; nothing is loaded from Spotify until you press its button. Fonts: [Chonburi](https://fonts.google.com/specimen/Chonburi) and [Noto Serif](https://fonts.google.com/noto/specimen/Noto+Serif), both under the SIL Open Font License.
