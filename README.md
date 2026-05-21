# 🎯 Arrow Target

> **HEXOR is always watching…**

A fast-paced browser-based archery game built with vanilla HTML, CSS, and JavaScript. Draw your bow, aim at the moving target, and survive as long as you can — 3 lives stand between you and game over.

---

## 📸 Screenshots

| Menu | Gameplay | Game Over |
|------|----------|-----------|
| ![Menu](screenshots/menu.png) | ![Gameplay](screenshots/gameplay.png) | ![Game Over](screenshots/gameover.png) |

---

## 🎮 How to Play

1. **Click & Hold** anywhere on screen to draw your bow
2. **Move your mouse** up or down to aim at the target
3. **Release** the mouse button to fire your arrow
4. Hit the target to score — miss and you lose a life

| Result | Points | Effect |
|--------|--------|--------|
| 🔴 Bullseye (dead center) | +10 pts | — |
| ⚪ Hit (outer ring) | +5 pts | — |
| ✕ Miss | 0 pts | −1 life |

You have **3 lives**. Lose them all and it's **Game Over**.  
The target moves **faster every level** — good luck.

---

## ✨ Features

- 🏹 **Realistic bow mechanics** — pull further for more power, GSAP-animated arrow flight along a bezier path
- 🎯 **Moving target** — bounces up and down, speeds up each level
- ❤️ **3-life system** — HUD heart display with shake feedback on miss
- 🔊 **Web Audio API sounds** — bow draw, string twang, arrow whoosh, hit thud, miss buzz, level-up chime (zero external audio files)
- 🏆 **Persistent best score & games played** — stored in `localStorage`
- 📊 **End-of-game stats** — final score, level reached, arrows shot, accuracy %
- ⏸️ **Pause / Resume** — press the Pause button mid-game
- 🎚️ **3 difficulty levels** — Easy / Normal / Hard (target speed scales accordingly)
- 📈 **Level progression** — score threshold triggers level-up with banner + chime
- 📱 **Fullscreen SVG field** — scales to any browser window size

---

## 🗂️ Project Structure

```
ArrowTarget/
├── index.html   # Game markup — all screens, SVG field, HUD
├── style.css    # All styles, animations, and screen layouts
└── arrow.js     # Game logic, bow/arrow mechanics, sounds, state
```

No build tools. No dependencies to install. Just three files.

---

## 🚀 Getting Started

### Play instantly
```bash
# Clone the repo
git clone https://github.com/jagbiryadav/ArrowTarget-game.git

# Open in your browser — no server needed
open ArrowTarget/index.html
```

Or simply **download the ZIP**, extract it, and double-click `index.html`.

### CDN dependencies (loaded automatically)
| Library | Purpose |
|---------|---------|
| [GSAP 1.19 (TweenMax)](https://cdnjs.cloudflare.com/ajax/libs/gsap/1.19.1/TweenMax.min.js) | Arrow flight & bow animations |
| [MorphSVGPlugin](https://s3-us-west-2.amazonaws.com/s.cdpn.io/16327/MorphSVGPlugin.min.js) | Bezier path conversion for arrow trajectory |
| [Google Fonts — Rajdhani & Barlow Condensed](https://fonts.google.com) | UI typography |

> ⚠️ An internet connection is required on first load to fetch the CDN scripts and fonts. After that the game runs fully client-side.

---

## 🔊 Sound Design

All sounds are synthesized in real-time using the **Web Audio API** — no `.mp3` or `.wav` files needed.

| Event | Sound |
|-------|-------|
| Draw bow | Low sawtooth rumble |
| Release arrow | Triangle wave twang + white noise whoosh |
| Hit | Sine thud |
| Bullseye | Sine thud + bright ascending ding |
| Miss | Descending sawtooth buzz |
| Level up | 4-note ascending chime (C5 → E5 → G5 → C6) |

---

## 🎚️ Difficulty Levels

| Difficulty | Base Target Speed | Level-up Threshold |
|------------|------------------|--------------------|
| Easy | Slow | Every 50 pts |
| Normal | Medium | Every 40 pts |
| Hard | Fast | Every 30 pts |

Target speed increases by a fixed amount each level on top of the base speed.

---

## 🛠️ Tech Stack

- **HTML5** — semantic markup, inline SVG game field
- **CSS3** — custom properties, keyframe animations, grid/flex layouts
- **Vanilla JavaScript (ES6+)** — no frameworks
- **GSAP (GreenSock)** — smooth bow/arrow tweens and bezier motion
- **Web Audio API** — procedural sound synthesis
- **localStorage** — persistent best score and play count

---

## 🤝 Contributing

Pull requests are welcome! Some ideas for contributions:

- [ ] Touch / mobile support
- [ ] Moving target on X-axis as well
- [ ] Arrow count limit per level
- [ ] Wind mechanic that nudges arrow trajectory
- [ ] Online leaderboard

---

## 📄 License

MIT License — feel free to use, modify, and distribute.

---

<p align="center">Made with ❤️ · HEXOR is always watching</p>
