# Kaiser Kim, a portfolio you can play

**[frost1412.github.io](https://frost1412.github.io/)**

A personal site that reads as one long road and feels like a role-playing game: a title, a journal you talk to, five real projects with something to touch in each, skills, a turn-based fight and a way to write to me. The flagship project is pinned while the scroll settles its island. English and Vietnamese.

In a hurry? The [one-page résumé](https://frost1412.github.io/#resume) has everything on one sheet, ready to print.

## Controls

| Action | Keyboard | Gamepad |
| :-- | :-- | :-- |
| Travel | Scroll, or jump from the bar | Left stick, D-pad |
| Move inside a list or the menu | Arrow keys, mouse | D-pad |
| Choose | Enter | A / Cross |
| Open or close the menu, leave the fight | Esc | B / Circle, Start |
| Settings, résumé (in the menu) | C, R | |
| Music on or off | M | |

## How it is made

Plain HTML, CSS and JavaScript. No framework, no build step, no audio files: open `index.html` and it runs.

| File | What it does |
| :-- | :-- |
| `js/data.js` | every word, project, skill and link, in both languages |
| `js/main.js` | the chapters, the bar and pause menu, jumps by `#hash`, save file, keyboard and gamepad |
| `js/trial.js` | the fight |
| `js/art.js` | foes, the pixel world, the voice, and loading of pictures |
| `js/audio.js` | sound effects and music, synthesised with Web Audio |
| `js/mf.js`, `css/mf.css` | the paint: brush strokes, torn paper, fan menu, wipes |
| `css/game.css` | the layout of each chapter |
| `js/pics.js` | picture sizes and the tiny silhouettes shown while they load |

To add a project, add one entry to `quests` in `js/data.js` and its picture to `img/`, then list the picture's size in `js/pics.js`.

## Credits

The interface is inspired by role-playing game menus. It is a personal work, not affiliated with any game company, and uses no game assets. Fonts: [Chonburi](https://fonts.google.com/specimen/Chonburi) and [Noto Serif](https://fonts.google.com/noto/specimen/Noto+Serif), both under the SIL Open Font License.
