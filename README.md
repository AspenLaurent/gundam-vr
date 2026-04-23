# 🚀 RX-78-2 Gundam VR Cockpit

An immersive, browser-based 3D VR cockpit for the RX-78-2 Gundam — built with [Three.js](https://threejs.org/) and powered by the [Anthropic Claude API](https://docs.anthropic.com/) for the HARO AI Copilot.

![screenshot](public/screenshot-placeholder.png)

---

## ✨ Features

| Feature | Details |
|---|---|
| **3D Space Environment** | Stars, Earth, Moon, Space Colony Side 7, 4 enemy Zaku IIs with glowing mono-eyes |
| **Immersive Cockpit** | Full cockpit frame, joystick, console glow strip, HUD overlays |
| **Launch Sequence** | 7-step ignition with gauge ramp-up, cockpit shake, and screen flash |
| **Free Look** | Mouse drag on desktop · Touch swipe on mobile · Gyroscope on phones |
| **Beam Rifle** | Click / tap anywhere to fire after launch |
| **HARO AI Copilot** | Live chat with Claude — tactical intel, combat orders, lore |
| **Mobile VR** | Tilt your phone for gyroscope head-tracking |

---

## 🗂 Project Structure

```
gundam-vr/
├── index.html          # Entry point — HTML shell + HUD markup
├── src/
│   ├── main.js         # Orchestrator — renderer, loop, wires everything together
│   ├── scene.js        # All Three.js geometry (stars, earth, enemies, cockpit)
│   ├── controls.js     # LookControls — mouse, touch, gyroscope
│   ├── launch.js       # LaunchSequence — ignition countdown + gauges
│   ├── haro.js         # HARO AI — Anthropic API chat + UI
│   └── styles.css      # Full stylesheet (HUD, cockpit, AI panel)
├── public/             # Static assets (screenshots, favicon, etc.)
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start

### Option A — Open directly in browser (no build step)

```bash
git clone https://github.com/YOUR_USERNAME/gundam-vr.git
cd gundam-vr
```

Then open `index.html` in your browser.

> **Note:** Because the project uses ES Modules (`type="module"`), Chrome and Firefox require a local server — just opening the file directly will block imports. Use one of:

```bash
# Python (built-in)
python3 -m http.server 8080

# Node (npx, no install needed)
npx serve .

# VS Code — install the "Live Server" extension, then click "Go Live"
```

Then visit **http://localhost:8080**.

### Option B — VS Code Live Server

1. Install the [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension.
2. Open the `gundam-vr` folder.
3. Click **Go Live** in the bottom status bar.

---

## 🔑 API Key Setup

HARO uses the **Anthropic Claude API**. Two deployment modes:

### Running inside Claude.ai (default)
No configuration needed — the sandbox injects the API key automatically.

### Self-hosted deployment
1. Get an API key from [console.anthropic.com](https://console.anthropic.com).
2. **Never put your key directly in client-side code.** Instead, set up a lightweight backend proxy.

#### Minimal Express proxy example (`server.js`):
```js
const express = require('express');
const app = express();
app.use(express.json());
app.use(express.static('.'));

app.post('/api/chat', async (req, res) => {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify(req.body),
  });
  res.json(await r.json());
});

app.listen(8080);
```

Then update `CONFIG.endpoint` in `src/haro.js` to `'/api/chat'`.

---

## 🎮 Controls

| Action | Desktop | Mobile |
|---|---|---|
| Look around | Click + drag | Swipe |
| VR head-tracking | — | Tilt phone (gyroscope) |
| Fire beam rifle | Click (after launch) | Tap (after launch) |
| Talk to HARO | Type in chat panel | Type in chat panel |

### HARO Command Examples
- `"enemy status"` — tactical briefing
- `"fire"` / `"shoot"` — fires the beam rifle
- `"boost thrust"` — increases speed
- `"evade"` — evasive maneuver
- `"where is Char?"` — lore intel
- `"weapon loadout"` — full systems briefing

---

## 🛠 Tech Stack

- **[Three.js r128](https://threejs.org/)** — 3D rendering (CDN, no bundler required)
- **[Anthropic Claude API](https://docs.anthropic.com/)** — HARO AI Copilot (`claude-sonnet-4-20250514`)
- **Vanilla ES Modules** — zero build tooling, runs directly in browser
- **CSS custom properties** — theming and responsive layout
- **Web DeviceOrientation API** — gyroscope VR on mobile

---

## 🗺 Roadmap

- [ ] WebXR immersive-vr mode (Quest headset support)
- [ ] Weapons Bay room (beam rifle, hyper bazooka, sabers)
- [ ] Comms room (White Base crew radio)
- [ ] Hangar room (mobile suit maintenance view)
- [ ] Enemy AI movement patterns
- [ ] Sound effects (thruster roar, beam fire, HARO voice)
- [ ] Save pilot profile / mission log

---

## 📄 License

MIT — do whatever you want, just don't sell it to Zeon.

---

*"It's not the mobile suit — it's the pilot." — Amuro Rey*
