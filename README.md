# Oil Field App

A simple oil field drilling app that demonstrates hydrostatic pressure calculation and balanced mud system concepts.

## Features

- Hydrostatic pressure calculator using mud weight and depth.
- Balanced mud system guidance comparing hydrostatic pressure with pore pressure and fracture gradient.
- Basic oil field documentation for drilling fluid balance.

## How to use

1. Open `index.html` in a browser.
2. Enter the mud weight in pounds per gallon (ppg).
3. Enter the true vertical depth in feet.
4. Click `Calculate Pressure` to compute hydrostatic pressure.
5. Enter the formation pore pressure and fracture gradient.
6. Click `Evaluate Balance` to see if the system is underbalanced, balanced, or overbalanced.

## Hydrostatic pressure formula

Hydrostatic pressure is calculated as:

`pressure (psi) = mud weight (ppg) × depth (ft) × 0.052`

This simple app can help visualize how drilling fluid weight and depth affect wellbore pressure.

## Git Setup and Push

If Git is installed and available in your terminal, run this script from the `Oil_App` folder:

```powershell
.\setup-git.ps1
```

The script will:

- initialize a local git repository if needed
- add all current files
- commit them with `Initial oil field app`
- configure the GitHub remote `https://github.com/movergaard-alt/Oil-App.git`
- push to the `main` branch

If the script fails because `git` is not found, make sure Git is installed and reopen your terminal.
