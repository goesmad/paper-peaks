# PaperPeaks

Open [index.html](index.html) in a current phone or desktop browser. The game fills the window and runs offline. The artwork, courses and controls are all in that file.

<img src="gameplay.jpg" width="390" height="844" alt="The skier turning toward a fork on Twin Pass. Two blue gates flank a pine tree.">

## Ski with one thumb

1. Tap to start. Drag left or right anywhere on the snow. You can keep your thumb below the skier so you can see the flags. A short swipe works too.
2. Follow the marks in the snow between the next pair of flags. At a fork, take either side of the tree. Each pair of openings counts as one gate.
3. If you hit a tree, rewind to the previous gate or restart. You get one rewind per run.
4. Tap the pause button to take a break or restart. Rotating the phone or leaving the game also pauses the run.

On a computer, press Space to start. Steer with the arrow keys, A and D, or a mouse drag. Press P or Escape to pause and resume. Press R to restart.

## Slopes

Cross the finish line with enough gates to unlock the next slope. Tap the slope name to choose a run. For a personal best time, clear every gate without rewinding. The browser saves your scores and times when local storage is available.

| Slope | Distance | Gates needed | Line |
| --- | ---: | ---: | --- |
| Sun Bowl | 298 m | 6 of 10 | Wide turns with room to recover |
| Pine Run | 366 m | 10 of 14 | Staggered trees beside the gates |
| Knife Edge | 470 m | 16 of 20 | Narrow gates and quick changes of direction |
| Twin Pass | 426 m | 12 of 15 | Choose a side at each fork |
| Last Light | 554 m | 18 of 22 | Forks mixed with tight slalom turns |

## Project files

1. [Art studies](concepts/styles.png) show five early alternatives. The game keeps the original paper scenery.
2. The [original demo clip](preview.mp4) shows the first version. The [hosted demo](https://goesmad.cc/paper-peaks/) is maintained separately.
3. Run `node tests/browser.cjs` from the project folder with Node.js 24 and Chrome installed. Set `CHROME` to the browser executable if needed. The test uses an isolated profile in `.chrome-test`. It checks all five courses with touch and keyboard input, phone layouts, rotation, pausing, collisions, rewind, replay and saved records.
