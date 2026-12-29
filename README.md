# PaperPeaks

Open [index.html](index.html) in a current phone or desktop browser. The game fills the window and runs offline. The artwork, courses and controls are all in that file.

<img src="gameplay.jpg" width="390" height="844" alt="A skier in a red jacket flipping over a rock on Sun Bowl. The dial shows a second left in the air.">

## Ski with one thumb

1. Tap to start. Drag left or right anywhere on the snow. Keep your thumb below the skier to see the next gate.
2. Swipe up to jump rocks, logs and rolling snowballs. Steer around trees, even in the air.
3. Ski onto a striped ramp to take off. Swipe up for a flip or down to cross your skis. The dial counts down the seconds until you land.
4. Try a quick up-and-down swipe just after takeoff. You can steer through the whole combo with the same thumb.
5. Tap pause to take a break or restart. Rotating the phone or leaving the game also pauses the run.

On a computer, press Space to start. Steer with Left and Right, A and D, or a mouse drag. Space or Up jumps on the snow and flips off a ramp. Down crosses your skis. Press P or Escape to pause and resume. Press R to restart.

## Scoring

1. Each gate earns 100 points. At a fork, either opening counts. Up to six gates in a row build speed. A miss breaks the streak.
2. Land a flip for 400 points or a ski cross for 250. Land both in one jump for an extra 200, bringing the combo to 850.
3. If you hit an obstacle or touch down mid-trick, you lose the trick bonus and up to 150 points. The skier gets back up automatically.

## Slopes

Tap the slope name to choose a run. Meet the gate target with at most one fall to unlock the next slope. For a personal best time, clear every gate without falling. The browser keeps previous unlocks and saves separate scores and times for these courses when local storage is available.

| Slope | Distance | Gates needed | Ramps | Line |
| --- | ---: | ---: | ---: | --- |
| Sun Bowl | 309 m | 8 of 10 | 3 | Take the first ramp over the rock and turn right in the air |
| Pine Run | 434 m | 12 of 14 | 4 | Weave between trees and jump the fallen trunks |
| Knife Edge | 554 m | 18 of 20 | 5 | Steer past the marked pines on the way down from a flip |
| Twin Pass | 489 m | 14 of 15 | 5 | Pick a side at the forks and watch for rolling snowballs |
| Last Light | 658 m | 20 of 22 | 6 | Link quick jumps through tight slalom turns |

## Project files

1. [Art studies](concepts/styles.png) show five early alternatives. The game keeps the original paper style with a painted mountain panorama, firs and chalets.
2. The [original demo clip](preview.mp4) shows the first version. The [hosted demo](https://goesmad.cc/paper-peaks/) is maintained separately.
3. Run `node tests/browser.cjs` from the project folder with Node.js 24 and Chrome installed. Set `CHROME` to the browser executable if needed. The test uses an isolated profile in `.chrome-test`. It checks all five courses with touch and keyboard input, phone layouts, jumps, combos, landings, rotation, pausing, collisions, replay and saved records.
