# Hocine // Retro Unit

A single-page retro terminal interface built with plain HTML, CSS, and JavaScript. The design mirrors the provided mockup with neon accents, faux CRT effects, and animated status indicators.

## Features

- Responsive retro console layout with layered glow, scanlines, and grid backdrop
- Simulated boot log with animated caret and status LED that switches between **ONLINE** and **STANDBY**
- Interactive control strip: jump to the portfolio via **Power**, surface quick help with **Commands**, or intensify visuals with **Contrast**
- Live command-line input with built-in responses for `projects`, `skills`, `contact`, `contrast`, `launch`, `clear`, `commands`, and `help`
- Dedicated `portfolio.html` page showcasing projects, skills, and contact details in the same neon theme
- Lightweight implementation—no build tooling or external dependencies required

## Getting Started

Use any static file server or open `index.html` directly in your browser.

```powershell
# Optionally serve the site with the built-in PowerShell static server
Start-Process powershell "-NoExit -Command cd '$pwd'; python -m http.server 8080"
```

Then visit `http://localhost:8080` in your browser.

## Project Structure

- `index.html` – semantic layout for the terminal UI
- `portfolio.html` – simple destination page the power button redirects to
- `styles.css` – all visual styling, including animations, portfolio layout, and theme variables
- `script.js` – button interactions, commands panel toggling, and redirect logic
- `.github/copilot-instructions.md` – automation checklist driving this workspace

## Customization Tips

- Update the boot log text inside `index.html` for different greetings or instructions.
- Tweak theme colors in `:root` within `styles.css` to adjust the neon palette.
- Adjust the commands list in `index.html` to reflect the topics you want to highlight.
- Replace the placeholder email in `portfolio.html` with your own contact address.
- Customize command replies in `script.js` inside `handleCommand` to add new automations or integrations.
- Extend `script.js` with additional button actions or keyboard shortcuts if needed.
