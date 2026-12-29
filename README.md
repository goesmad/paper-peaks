# PaperPeaks

Open [index.html](index.html) in a current desktop or mobile browser. The game fills the window and runs offline. All the code and artwork are in that file.

![A skier carving toward the blue gates on Sun Bowl](gameplay.jpg)

## Ski the course

1. Press Space or choose Start run. Steer with the arrow keys, A and D, or drag across the snow. Release to straighten out.
2. Ski between each pair of flags. A missed gate scores nothing. Hit a tree and the run ends.
3. Cross the checkered line with enough gates to unlock the next slope. Select the slope name to replay an unlocked course. The browser saves your best finished runs when local storage is available.
4. Press P or Escape to pause and resume. Press R to restart the current slope.

| Slope | Distance | Gates needed | Line |
| --- | ---: | ---: | --- |
| Sun Bowl | 298 m | 6 of 10 | Wide turns with room to recover |
| Pine Run | 366 m | 10 of 14 | Staggered trees beside the gates |
| Knife Edge | 470 m | 16 of 20 | Narrow gates and quick changes of direction |

## Project files

1. [Five art studies](concepts/styles.png) compare possible directions for the game.
2. The [original demo clip](preview.mp4) and [hosted demo](https://goesmad.cc/paper-peaks/) predate the three-course version.
3. Run `node tests/browser.cjs` from the project folder with Node.js 24 and Chrome installed. Set `CHROME` to the browser executable if needed. The test uses its own profile in `.chrome-test` and checks progression, replay, collisions, saved scores and controls.
