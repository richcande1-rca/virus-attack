# Virus Attack!

An original arcade clicker in which the player contains spreading infections across a stylized body map and live microscopic scopes.

## v1.1 — Burst fire

- Optional burst fire, switched on from the start screen and off by default. One click, or one press of Z, fires three quick shots at the target, so an infected cell takes one click instead of three.
- A burst stays locked on the cell that was clicked. After a virus, the remaining shots take only viruses right beside it, such as the halves of a splitter. Accuracy counts a burst as one shot, and the case report notes rounds that used it.
- Scoring, difficulty and default firing are unchanged.

## v1.0

- Z now does whatever a click would do at the pointer: fire in the scope, choose a region on the body map, or press any button. A shot fired just as a round ends cannot skip the case report.
- Optional aim assist, switched on from the start screen and off by default. Near misses count: the margin around viruses doubles, and around infected cells slightly more than doubles. An accurate shot always takes the target it is on. The case report notes rounds that used it.
- Region buttons are no longer cut off in browser windows around 800 pixels wide.
- Scoring, difficulty and default aiming are unchanged.

## v0.10 — Darkfield visual overhaul

- New high-detail anatomical scan and three-dimensional tissue texture, with animated organ movement, circulation, and a slow scanning light.
- A restrained unified darkfield instrument, multilayer optical depth, cell infection filaments, capsid fragments and a distinct neutralization pulse.
- Switching regions creates a short optical zoom in the background only. Target centers, hit radii, all input, scoring, timings, difficulties and the adaptive music are unchanged.
- Reduced-motion preference freezes decorative motion and disables transitions. New images have the original artwork as a fallback.

## v0.9.2 — Keys for touchpads

- Z fires at the pointer, one shot per press, so a touchpad only has to steer.
- Q, W, E and R use Soup, Water, Rest and Antibodies. Keys 1–6 still switch regions.
- Key labels appear on the buttons, except on phones, touch screens and narrow windows.

## v0.9.1 — Music

- An original dark ambient score, generated in code with no audio files. A drone and airy pads play throughout, a synth pulse builds with the outbreak, and a tense upper layer joins when health is low. It resolves when the infection is contained and sinks away when the host is lost.
- Separate Music and Sound buttons; each setting is remembered on the device.

## v0.9 — Living body

- The body map is alive: a heartbeat glow, breathing lungs and faint circulation along the main vessels. Below 50% health the pulse quickens with the heartbeat sound, and breathing speeds up.
- Amber rings and a warm stain spread from infected regions in proportion to the outbreak, then fade back to green over about four seconds once nothing there is active.
- The motion freezes when the game is paused or lost. Devices set to reduce motion get a still map with the amber stain only.
- Decoration only: gameplay, scoring and difficulty are unchanged.

## v0.8.1 — Level display

- The current level is shown beside the score, or with the version number on phones and narrow windows.

## v0.8 — Three levels

- Choose Mild, Acute or Critical on the start screen. The choice is remembered on the device, and Reset returns to the start screen to change it.
  - Mild: waking cells release no viruses.
  - Acute: the v0.7 game, unchanged.
  - Critical: infected cells rupture after 11 seconds instead of 14, and the last incubating cell wakes by 1:30 instead of 1:53.
- Scoring rules are the same on every level. Each level keeps its own best score; an earlier best carries over to Acute.
- The case report shows the level played.

## v0.7 — Sound and case report

- Synthesised sound with no audio files: scope hum, virus pops, cell taps, rupture thuds (quieter for regions not in view), an antibody shimmer, and a heartbeat that starts below 50% health and quickens as it falls. The Sound button's setting is remembered on the device, and sound stops while the tab is in the background.
- A case report after every round: cells saved and ruptures by region, the worst-hit region, accuracy, time, power-ups used, and the best score stored on that device.
- Gameplay and scoring are unchanged.

## v0.6 — Antibodies

- Every incubating cell releases one virus as it activates.
- New power-up with two uses: antibodies swarm the region being viewed for about ten seconds, latch onto viruses and destroy them. They ignore infected cells, and their kills award no points.

## v0.5 — Six regions, three strains

- Each region now behaves differently; its trait is shown beside its name in the scope header.
  - Head: fewer cells, each worth 1.5x points and double the health loss on rupture.
  - Lungs: viruses drift faster and sway with the breath.
  - Heart: a steady pulse pushes viruses outward; ruptures cost double health.
  - Abdomen: more, smaller cells and slow viruses.
  - Arms and Legs: slower viruses, but a neglected outbreak spreads to other regions sooner.
- Three virus strains, told apart by shape: standard (round), splitter (two lobes; breaks into two small viruses when hit) and cloaked (long, fades in and out; can be hit even while faded).
- Incubation schedule, three-hit cells, power-ups and scoring rules are otherwise unchanged.

## v0.4 — Escalating containment

- All 36 latent sites are still assigned at the start. A jittered, smoothly increasing activation density concentrates more deadlines toward the finale without scripted waves or new sites.
- Successful hits and virus destruction always award visible points. Penalties stop at zero; there is no hidden debt.
- Original infection sites yield a larger reward for rapid containment. Secondary infections offer smaller recovery rewards; re-infecting a cleared cell cannot earn another original-site bonus.
- Victory awards a separate containment bonus for preserved health, saved original sites and limited spread/ruptures. A capped recovery credit recognizes progress even in a lost round.
- The v0.3 artwork, hit radii, virus replication, power-ups and health mechanics are unchanged.

## v0.3 — Clinical scope visual upgrade

- Original detailed anatomical scan, translucent host-cell and copper-red virus sprites.
- Darkfield tissue texture, subtle optical depth, seeded organic fibers, animated cell membranes and drifting debris.
- Amber infection heat, clearer status markers, hit flashes and rupturing membrane fragments.
- Four optimized local WebP assets; no external dependencies or requests. The procedural sprites remain as a fallback when images are unavailable.
- v0.2 gameplay, scoring, timings and hit radii are unchanged.

## v0.2

- Six selectable body regions; infections keep evolving in the background.
- Incubating sites are seeded into all six regions at the start and activate on independent timers. Dashed rings and countdowns identify sites before activation. There are no externally scripted enemy waves.
- Click/tap viruses to destroy them. Three hits neutralize an active infected cell before it ruptures. Rupture releases three particles; large outbreaks can spread to other regions.
- All sites, including incubating cells, must clear, followed by an eight-second containment scan.
- Limited-use soup, water and rest power-ups.
- Points reward destroyed viruses and neutralized cells. New infections, ruptures and cross-region spread penalize the score; victory rewards health preservation.
- Fixed Space-to-pause behavior after using a button; responsive desktop viewport, arm marker alignment and mobile layout.
- Dependency-free HTML5 Canvas, keyboard and touch support.

Open `index.html` directly in a browser with the `assets/` directory alongside it, or serve the repository using a static web host such as GitHub Pages.

The visual direction is a restrained, phosphor-green clinical scope. Biological processes and remedies are deliberately simplified, fictional game mechanics, not medical claims.

## Controls

- Select a body map hotspot or a region button (keys 1–6). Region counts show active / incubating sites.
- Click/tap viruses and active infected cells. Dashed incubating cells cannot be neutralized until they activate.
- Or press Z to click or fire at the pointer, once per press.
- Use the remedy buttons (keys Q, W, E, R) when needed; Space or Pause suspends the outbreak.

## Logic and pacing tests

Run `node tests/logic.cjs` from the repository root. The dependency-free test harness exercises state transitions, viral multiplication, scoring, remedies, pause and reset, then runs 960 seeded simulated rounds at various action rates, delays and aim accuracies. Switching regions consumes an action. The harness reports time with no active targets, score ranges and win/loss rates. These are approximate gameplay benchmarks, not substitutes for human playtesting.
