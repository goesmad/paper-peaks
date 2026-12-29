# PaperPeaks

Open [index.html](index.html) in a current phone or desktop browser. The game fills the window and runs offline. The artwork, courses and controls are all in that file.

<img src="gameplay.jpg" width="390" height="844" alt="A skier turning past a rock on Sun Bowl with a log beyond the blue flags and a speedometer in the snow.">

## Ski with one thumb

1. Tap to start. Drag left or right anywhere on the snow. You can keep your thumb below the skier so you can see the flags. A short swipe works too.
2. Swipe up to jump over rocks, logs and rolling snowballs. You can steer in the air. Slide your thumb back down between jumps, or lift it and swipe again. Always steer around trees.
3. Follow the marks in the snow between the flags. At a fork, either opening counts. Each consecutive gate adds speed up to a streak of five. Miss a gate and you lose the boost.
4. After a crash, choose Rewind to return to the last gate. You get one rewind per run.
5. Tap the pause button to take a break or restart. Rotating the phone or leaving the game also pauses the run.

On a computer, press Space to start. Steer with Left and Right, A and D, or a mouse drag. Jump with Space or Up. Press P or Escape to pause and resume. Press R to restart.

## Slopes

The flag shows the target before you start and counts the gates you clear during the run. Cross the finish line with enough gates to unlock the next slope. Tap the slope name to choose a run. For a personal best time, clear every gate without rewinding. The browser keeps previous unlocks and saves separate scores and times for the new courses when local storage is available.

| Slope | Distance | Gates needed | Line |
| --- | ---: | ---: | --- |
| Sun Bowl | 298 m | 7 of 10 | Dodge the opening rock and line up a jump over the log |
| Pine Run | 366 m | 11 of 14 | Weave between trees and jump the fallen trunks |
| Knife Edge | 470 m | 17 of 20 | Time each crossing between narrow gates |
| Twin Pass | 426 m | 13 of 15 | Pick a side at the forks and watch for rolling snowballs |
| Last Light | 554 m | 19 of 22 | Link quick jumps through tight slalom turns |

## Project files

1. [Art studies](concepts/styles.png) show five early alternatives. The game keeps the original paper scenery.
2. The [original demo clip](preview.mp4) shows the first version. The [hosted demo](https://goesmad.cc/paper-peaks/) is maintained separately.
3. Run `node tests/browser.cjs` from the project folder with Node.js 24 and Chrome installed. Set `CHROME` to the browser executable if needed. The test uses an isolated profile in `.chrome-test`. It checks all five courses with touch and keyboard input, phone layouts, jumps, rotation, pausing, collisions, rewind, replay and saved records.
