# PaperPeaks

Open [index.html](index.html) in a current phone or desktop browser. The game fills the window and runs offline. The artwork, courses and controls are all in that file.

<img src="gameplay.jpg" width="270" alt="Glacier Run, a downhill turn above a turquoise alpine lake."> <img src="concepts/polar-night.jpg" width="270" alt="The same turn in Polar Night, under the northern lights.">

Tap the moon or sun before a run to switch between Glacier Run and Polar Night. Both share the same slopes and records. The browser remembers which look you picked.

## Ski with one thumb

1. Tap to start. Drag left or right anywhere on the snow. Keep your thumb below the skier to see the next gate.
2. Swipe up to jump rocks, logs and rolling snowballs. Line up the turn before takeoff. You can make small corrections in the air. Always steer around trees.
3. Ski onto a striped ramp to take off. Swipe up for a flip or down to cross your skis. The dial counts down the seconds until you land.
4. Try a quick up-and-down swipe just after takeoff to chain both tricks with the same thumb.
5. Tap pause to take a break or restart. Rotating the phone or leaving the game also pauses the run.

On a computer, press Space to start. Steer with Left and Right, A and D, or a mouse drag. Space or Up jumps on the snow and flips off a ramp. Down crosses your skis. Press P or Escape to pause and resume. Press R to restart.

## Scoring

1. Each gate earns 100 points. At a fork, either opening counts. Up to six gates in a row build speed. A miss breaks the streak.
2. Jump directly over a rock, log or snowball for 100 points. A flip adds 400 points and a ski cross adds 250. Do both in one jump for an extra 200.
3. The yellow number shows the points you stand to earn in the air. Land cleanly to add them to your total. Hit an obstacle or touch down mid-trick and you lose the jump bonus and up to 150 points. The skier gets back up automatically.

## Stars

| Stars | Result |
| --- | --- |
| 0 | Miss the gate target or fall more than once. |
| 1 | Meet the gate target with one fall. |
| 2 | Meet the gate target without falling. |
| 3 | Clear every gate, land at least one trick and finish without falling. |

## Slopes

Tap the slope name to choose a run and see your best rating. Earn at least one star to unlock the next slope. For a personal best time, clear every gate without falling. The browser keeps previous unlocks and saves your best results locally when storage is available.

| Slope | Distance | Gates needed | Ramps | Line |
| --- | ---: | ---: | ---: | --- |
| Sun Bowl | 309 m | 8 of 10 | 3 | Take the first ramp over the rock and turn right in the air |
| Pine Run | 434 m | 12 of 14 | 4 | Weave between trees and jump the fallen trunks |
| Knife Edge | 570 m | 18 of 20 | 5 | Aim past the marked pines before you flip |
| Twin Pass | 505 m | 14 of 15 | 5 | Pick a side at the forks and watch for rolling snowballs |
| Last Light | 704 m | 20 of 22 | 6 | Link quick jumps through tight slalom turns |

## Project files

1. The [mobile art studies](concepts/mobile-styles.png) show five directions. Glacier Run uses the first and Polar Night the fourth. See the [art references and prompts](concepts/mobile-art.md) or the [earlier studies](concepts/styles.png).
2. The [original demo clip](preview.mp4) shows the first version. The [hosted demo](https://goesmad.cc/paper-peaks/) is maintained separately.
3. Run `node tests/browser.cjs` from the project folder with Node.js 24 and Chrome installed. Set `CHROME` to the browser executable if needed. The test uses an isolated profile in `.chrome-test`. It checks both looks, phone layouts, touch and keyboard input, air steering, jump scores, falls, rotation, pausing, replay, saved records and three-star routes through all five slopes.
