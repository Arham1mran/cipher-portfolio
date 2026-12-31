# Cipher: a portfolio you have to break into

Haris is a made-up student, used as an example.

Haris's name arrives in code. Visitors break it by hand, or let the computer try every key.

| File | What it does |
| --- | --- |
| `projects.js` | Your projects, their shapes and colors. Start here. |
| `index.html` | The words on the page, including About. |
| `cipher.js` | The Caesar cipher: the idea behind the whole site. |
| `shapes.js` | Turns 3D objects into 15,000 points. |
| `scene.js` | Draws a glowing letter at every point. |
| `main.js` | The ruler, moving between pages, the panels. |
| `story.js` | Fills a project panel: picture, tools, story and links. |
| `pictures/` | Put your project pictures here. |
| `style.css` | Layout and colors. |
| `sounds.js` | Every sound, made in code. |
| `lib/`, `fonts/` | three.js and Spline Sans Mono, with their licenses. |

**The main idea:** give every letter a number from 0 to 25, add the key, and go back to 0 after 25. Taking the key away again undoes it.
There are only 25 possible keys, so a computer can try them all in a moment. That is why nobody uses this cipher for real secrets today.

The page needs a web server, so double-clicking index.html will not work.

Haris is a made-up student. To use this for someone real, change the name and projects in `projects.js`, the words in `index.html`, and the pictures.

## Run it

It needs a small web server, for example `npx vite` in this folder. Then open the address it prints.

Made by directing [Claude Code](https://claude.com/claude-code).
