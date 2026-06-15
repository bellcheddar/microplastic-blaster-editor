# 🛠️ MicroPlastic Blaster Editor

> **Design the levels. Tune the enemies. Power the arcade.**

![type](https://img.shields.io/badge/type-single--file%20HTML-E34F26?logo=html5&logoColor=white) ![pairs with](https://img.shields.io/badge/pairs%20with-MicroPlastic%20Blaster-467FF7) ![build step](https://img.shields.io/badge/build%20step-none-00897B) ![by](https://img.shields.io/badge/by-Elora%20Therapeutics-1C244B) ![author](https://img.shields.io/badge/author-Marc%20C.%20Deller%2C%20D.Phil.-1C244B)

<table>
<tr>
<td>🌐 <b>Website</b></td><td><a href="https://marcdeller.com" target="_blank" rel="noopener noreferrer">marcdeller.com</a></td>
<td>✉️ <b>Contact</b></td><td><a href="mailto:marc@marcdeller.com">marc@marcdeller.com</a></td>
<td>🐙 <b>GitHub</b></td><td><a href="https://github.com/bellcheddar/microplastic-blaster-editor" target="_blank" rel="noopener noreferrer">bellcheddar/microplastic-blaster-editor</a></td>
</tr>
</table>

---

The companion authoring tool for [MicroPlastic Blaster](https://github.com/bellcheddar/microplastic-blaster), the browser-based arcade game by [Elora Therapeutics](https://www.eloratherapeutics.com). The editor is where the game's content lives: it lets you lay out waves, balance enemy statistics, position power-ups, and preview encounters without touching the game's source code.

Why it matters: arcade games live or die on their difficulty curve, and hand-tuning enemy health, speed, spawn timing, and scoring directly in source is slow and error-prone. The editor turns that loop into a visual, immediate one: change a value, see the effect, export the result. It is useful for rapidly iterating on game feel, building new themed levels (for outreach events, conferences, or campaigns), and keeping the public-facing awareness game fresh, all from a single self-contained HTML file with no build step.

---

## ✨ What it does

| Capability | Description |
|---|---|
| 🌊 **Wave design** | Lay out sequences of microplastic enemies and the order in which they descend |
| ⚗️ **Enemy tuning** | Adjust HP, speed, point value, and polymer type (PET, PE, PS, PP, branded sprites) |
| ⚡ **Power-up placement** | Position and weight the drop rate of each power-up in the playfield |
| 🎚️ **Difficulty curve** | Set spawn-rate acceleration and per-level scaling |
| 👁️ **Live preview** | Inspect an encounter before committing it to the game |
| 📤 **Export** | Emit a configuration the main game can load directly |

---

## 🎮 Relationship to the game

MicroPlastic Blaster is the player-facing arcade experience: fire enzyme blasts at incoming polymer particles, protect the cell, climb the leaderboard. The **Editor** is the behind-the-scenes counterpart that produces and refines the content that game serves. The two are designed to be used together:

```
microplastic-blaster-editor   →   level / balance configuration   →   microplastic-blaster
        (author)                          (export)                         (play)
```

---

## 🚀 Running locally

The editor is a single self-contained HTML file. Open it directly in any modern browser:

```bash
open microplastic_blaster_editor.html        # macOS
start microplastic_blaster_editor.html       # Windows
xdg-open microplastic_blaster_editor.html    # Linux
```

For features that require fetching local assets (sprites, audio) without browser file-origin restrictions, serve it from a lightweight local HTTP server:

```bash
# Python 3
python -m http.server 8080

# Node.js
npx serve .
```

Then navigate to `http://localhost:8080/`.

---

## 🔧 Tech stack

| Layer | Technology |
|---|---|
| UI | Vanilla HTML + CSS, no frameworks |
| Logic | Vanilla JavaScript (ES6+) |
| Rendering | HTML5 Canvas 2D for preview |
| Distribution | Single self-contained HTML file, no build step |

---

## 🏢 About Elora Therapeutics

Elora Therapeutics is developing first-in-class enzyme therapeutics, based on engineered PETase and MHETase, designed to actively depolymerise PET microplastics accumulated in human biological matrices. MicroPlastic Blaster and its editor are public-awareness and brand-engagement tools built to communicate the scale of the microplastic health problem in an accessible, interactive format.

**Website:** [eloratherapeutics.com](https://www.eloratherapeutics.com)

---

## 📄 Licence

© Elora Therapeutics. All rights reserved. Assets (logos, avatars, audio) are proprietary. The editor logic may be adapted for educational or awareness purposes with attribution.

---

## 👤 Author

**Marc C. Deller, D.Phil.**  
Structural biologist & drug discovery scientist  

<table>
<tr>
<td>🌐</td><td><a href="https://marcdeller.com" target="_blank" rel="noopener noreferrer">marcdeller.com</a></td>
<td>✉️</td><td><a href="mailto:marc@marcdeller.com">marc@marcdeller.com</a></td>
<td>🐙</td><td><a href="https://github.com/bellcheddar/microplastic-blaster-editor" target="_blank" rel="noopener noreferrer">github.com/bellcheddar/microplastic-blaster-editor</a></td>
</tr>
</table>
