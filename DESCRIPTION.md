# Tension

**See a drought from inside a tree, then try to save it with one watering.**

## In short

Tension is an interactive simulation of how drought damages a beech. A green 3D tree stands in a black void. As a real summer plays out, you watch water climb through its wood, its leaf pores close, and air break the columns of water that keep it alive.

## Why it matters

The key damage in a drought happens inside the wood, where nobody can see it. Tension makes that process visible to people who have never read a plant physiology paper.

## What you do

1. **Follow the 2003 drought.** Six short steps move from the trunk to the leaves and the roots.
2. **Take the challenge.** You have 30 mm of water and one day to give it. Too early and it is used up. Too late and the damage is done. For this modelled tree, only about two weeks work.
3. **Explore.** Compare the summers of 2003, 2007 and 2018. Change the water, the leaves or the warmth, and see how 40 similar beeches fare.

## How it works

A plant hydraulics model runs in the browser, solving soil, roots, stem and leaves for every half hour of the season. It is a new implementation of the published SurEau-Ecos equations, driven by hourly weather data from near Fontainebleau. The streaks in the wood, the blue points in the soil, the leaves and the click sounds all follow the model's results. The tree is grown by a branching algorithm.

## What was tested

- In the paper's benchmark drought, the modelled tree fails on day 82.5. The published model fails at about day 90. Two values were calibrated to that benchmark.
- Automated tests check the season results, the main claims in the guided story, the watering challenge and that no water is created or lost.

## What it does not do

Tension explains. It does not predict which real trees will die, and it is not watering advice. In testing, it could not reliably rank the 2003 and 2018 droughts against each other. It leaves out pests, disease and early leaf drop. Leaves turn brown to show vessel damage; the model has no leaf colour.

## Credits

Model equations and beech traits: Ruffault et al. 2022, SurEau-Ecos v2.0 (CC BY 4.0). Weather: Open-Meteo (CC BY 4.0), based on ERA5 from the Copernicus Climate Change Service. Tree growth method: Runions et al. 2007. 3D: three.js (MIT). Type: Besley and Instrument Sans (SIL Open Font License).

The project team chose the concept, set the priorities and directed the design. Claude, Anthropic's AI model, did the research and wrote the code, text and demo video under that direction.
