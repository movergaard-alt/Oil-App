const mudWeightInput = document.getElementById('mudWeight');
const depthInput = document.getElementById('depth');
const calculateButton = document.getElementById('calculateButton');
const resultElement = document.getElementById('result');
const porePressureInput = document.getElementById('porePressure');
const fractureGradientInput = document.getElementById('fractureGradient');
const balanceButton = document.getElementById('balanceButton');
const balanceResult = document.getElementById('balanceResult');

function calculateHydrostaticPressure(mudWeight, depth) {
  return mudWeight * depth * 0.052;
}

function evaluateMudBalance(pressure, porePressure, fractureGradient) {
  if (pressure < porePressure) {
    return {
      status: 'Underbalanced',
      message: 'Hydrostatic pressure is lower than pore pressure. This may allow formation fluids into the wellbore.'
    };
  }
  if (pressure > fractureGradient) {
    return {
      status: 'Overbalanced',
      message: 'Hydrostatic pressure exceeds the fracture gradient. There is risk of lost circulation and formation damage.'
    };
  }
  return {
    status: 'Balanced',
    message: 'Hydrostatic pressure is between pore pressure and fracture gradient. This is a stable target for drilling.'
  };
}

calculateButton.addEventListener('click', () => {
  const mudWeight = parseFloat(mudWeightInput.value) || 0;
  const depth = parseFloat(depthInput.value) || 0;
  const pressure = calculateHydrostaticPressure(mudWeight, depth);

  resultElement.innerHTML = `Hydrostatic pressure: <strong>${pressure.toFixed(1)} psi</strong> at ${depth} ft with ${mudWeight.toFixed(2)} ppg mud.`;
});

balanceButton.addEventListener('click', () => {
  const mudWeight = parseFloat(mudWeightInput.value) || 0;
  const depth = parseFloat(depthInput.value) || 0;
  const pressure = calculateHydrostaticPressure(mudWeight, depth);
  const porePressure = parseFloat(porePressureInput.value) || 0;
  const fractureGradient = parseFloat(fractureGradientInput.value) || 0;

  const evaluation = evaluateMudBalance(pressure, porePressure, fractureGradient);
  balanceResult.innerHTML = `<strong>${evaluation.status}</strong>: ${evaluation.message}`;
});
