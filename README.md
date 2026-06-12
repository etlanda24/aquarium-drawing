# 🐠 Drawing Aquarium

A two-screen experience: kids color sea creatures on one device (iPad, laptop),
publish them, and they swim into a shared aquarium screen — live. Each aquarium
gets its own private session, so multiple groups can run side by side.

## Run

Requires **Node.js 18+** (no npm install — zero dependencies).

```bash
node server.js
```

Then open:

- **Aquarium** (big screen / TV): `http://localhost:3000/`
  On first visit it redirects to `http://localhost:3000/?s=<session-id>` — that
  session is your aquarium.
- **Drawing page** (iPad / other device on same Wi-Fi): use the
  **🎨 Draw a Sea Friend** button on the aquarium screen, or open
  `http://<your-LAN-IP>:3000/draw?s=<session-id>` directly.

The server prints the LAN URL on startup. Both screens must share the same
`?s=<session-id>` to belong to the same aquarium.

Custom port:

```bash
PORT=8080 node server.js
```

## How it works

- **Drawing page** (`/draw`): pick a template, then color it. Tools: fill bucket,
  brush, see-through marker, rainbow, spray, glitter, star/heart stamps, and
  eraser. Pick a color on the left, tools on the right. Set a fish size (1×–10×),
  name your friend, and publish. Paint is clipped to the creature outline.
- **Aquarium** (`/`): creatures are stored as transparent PNGs and animated by
  type — fish/turtles swim with a sine slice-warp (tail wags more than head),
  crabs scuttle sideways, snails crawl. New creatures appear instantly via
  server-sent events (SSE). Tap a creature to see its name.
- **Sessions**: each aquarium is keyed by a 12-hex `?s=` id. Creatures, the live
  SSE stream, and the draw link are all scoped to that session.
- **Storage**: one JSON file per session under `data/sessions/<id>.json`
  (last 60 creatures kept per session). Survives server restarts.

## Maintenance

The aquarium screen has a **🗑️ Clear** button (with confirmation). Or via curl:

```bash
# empty one session's tank
curl -X DELETE "http://localhost:3000/api/creatures?s=<session-id>"

# remove a single creature
curl -X DELETE "http://localhost:3000/api/creatures/<creature-id>?s=<session-id>"
```

## Background

The backdrop is a cartoon underwater scene drawn entirely in code (no image
files) and pre-rendered once per resize, so per-frame cost stays tiny: water
gradient, light beams, distant fish school, rock ridges, green plateaus, sandy
floor with corals, shells and rocks. Animated touches (rays, caustics, swaying
weeds, bubbles, particles) are sprite-based and cheap.
