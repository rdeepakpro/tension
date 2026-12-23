# Tension

A drought, seen from inside a tree. A 3D beech lives through a real summer while a plant hydraulics model runs in your browser. Watch water climb, the leaf pores close and air break the water lines. Then try to save the tree with a single watering.

## Run it

You need Python 3 for the local server and an internet connection for the 3D library and fonts.

    npm start      # then open http://localhost:8791
    npm test       # needs Node 22 or later

There is nothing to install or build.

## How it works

| File | Job |
| --- | --- |
| `solver.js` | The model: soil, roots, stem, leaves and vessel failure, in half-hour steps |
| `season.js` | Runs one tree through one season of hourly weather |
| `tree.js` | Grows and draws the beech |
| `index.html` | The guided opening, the watering challenge and the controls |
| `weather.json` | Hourly weather near Fontainebleau for 2003, 2007 and 2018 |
| `test.js` | Checks the model, the challenge and the claims made in the guided opening |

Every change to a slider reruns the season, then repeats it for 40 beeches whose traits vary by up to 20%.

## What it can and cannot tell you

Tension explains how drought works inside a tree. It is not a forecast or watering advice.

- The solver reproduces the published dry-down benchmark closely: failure on day 82.5, against about 90 in the paper. Two values were calibrated to that benchmark.
- It cannot reliably rank one real drought against another. Across seven Central European sites it scored 2003 and 2018 level, while published reports found 2018 worse.
- It overlooks most of the expected beech losses at Toulouse.
- The saving window in the challenge (about 24 July to 5 August 2003, for 30 mm) belongs to this one modelled tree. Other beeches would differ.
- Pests, disease, early leaf drop and carbon reserves are not modelled.
- Leaf browning is a drawing choice that shows vessel failure. The model has no leaf colour.
- Clicks are synthesised when modelled vessels fail. They are not recordings.

## Credits

- Model equations and beech traits: Ruffault et al. 2022, [SurEau-Ecos v2.0](https://gmd.copernicus.org/articles/15/5593/2022/), CC BY 4.0. The code here was written from the paper, not from the SurEau source.
- Weather: [Open-Meteo](https://open-meteo.com/), CC BY 4.0, based on ERA5 from the Copernicus Climate Change Service.
- Tree growth method: space colonisation, Runions et al. 2007.
- 3D drawing: [three.js](https://threejs.org/) 0.149, MIT.
- Type: Besley and Instrument Sans, SIL Open Font License.

## Who made it

The project team chose the concept, set the priorities and directed the design. Claude, Anthropic's AI model, did the research and wrote the code, text and demo video under that direction.

## Licence

No licence has been chosen for this project's own code yet, so all rights are reserved. Third-party material keeps the licences listed above.

## Screenshots

![The tree](screenshots/1-the-tree.jpg)

More in `screenshots/`. The project description is in `DESCRIPTION.md`.
