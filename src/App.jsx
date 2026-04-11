import { useEffect, useState } from "react";

const tubingSizeOptions = [
  "1.000",
  "1.250",
  "1.500",
  "1.750",
  "2.000",
  "2.375",
  "2.625",
  "2.875",
  "3.500",
];

const wallOptions = [
  "0.087",
  "0.095",
  "0.109",
  "0.125",
  "0.134",
  "0.145",
  "0.156",
  "0.175",
  "0.190",
];

const gradeOptions = [
  "QT-800",
  "QT-900",
  "QT-1000",
  "ATP-110",
  "ATP-120",
  "ATP-130",
  "ATP-140",
];

const casingOptions = [
  { label: `3.5\" - 13.7 kg/m`, od: 3.5, weight: 13.7 },
  { label: `4.5\" - 17.3 kg/m`, od: 4.5, weight: 17.3 },
  { label: `4.5\" - 20.1 kg/m`, od: 4.5, weight: 20.1 },
  { label: `5.5\" - 25.3 kg/m`, od: 5.5, weight: 25.3 },
  { label: `5.5\" - 29.8 kg/m`, od: 5.5, weight: 29.8 },
  { label: `7\" - 34.2 kg/m`, od: 7.0, weight: 34.2 },
  { label: `7\" - 38.7 kg/m`, od: 7.0, weight: 38.7 },
  { label: `9 5/8\" - 53.6 kg/m`, od: 9.625, weight: 53.6 },
  { label: `9 5/8\" - 59.5 kg/m`, od: 9.625, weight: 59.5 },
  { label: `11 1/16\" - 85 kg/m`, od: 11.0625, weight: 85 },
  { label: `13\" - 81.1 kg/m`, od: 13.0, weight: 81.1 },
  { label: `13\" - 90.8 kg/m`, od: 13.0, weight: 90.8 },
];

const steelDensity = 7850;

const gradeYieldStrength = {
  "QT-800": 80,
  "QT-900": 90,
  "QT-1000": 100,
  "ATP-110": 110,
  "ATP-120": 120,
  "ATP-130": 130,
  "ATP-140": 140,
};

export default function App() {
  const [form, setForm] = useState({
    // Tubing
    tubingSize: "",
    tubingSize2: "",
    wall: "",
    grade: "",
    pipeId: "",
    totalLength: "",
    coilDepth: "",
    // Well/Geometry
    fluidLevel: "",
    productionCasingOd: "",
    productionCasingId: "",
    productionCasingIdManualOverride: false,
    linerTop: "",
    linerId: "",
    td: "",
    tvd: "",
    // Fluid/Operations
    pumpingRate: "",
    treatmentFluidWeight: "",
    wellboreFluidWeight: "",
    bottomHolePressure: "",
    // Calculated outputs
    yieldStrength80Percent: "",
    annularVelocity: "",
    tubingVelocity: "",
    bottomHolePressureKpa: "",
    hydrostaticWell: "",
    coilDisplacementPerM: "",
    coilDisplacementPerM2: "",
    tubingVolume: "",
    totalWellVolume: "",
    tubingTravelTime: "",
    bottomsUpTime: "",
    // Treatment Section 1
    treatment1TopDepth: "",
    treatment1BottomDepth: "",
    treatment1PumpRate: "",
    treatment1CasingVolPerM: "",
    treatment1Calculated: {
      metersToTreat: "",
      casingVolume: "",
      minsToPumpPill: "",
      pullSpeed: "",
    },
    // Treatment Section 2
    treatment2PumpRate: "",
    treatment2PillVolume: "",
    treatment2PillCushionVolume: "",
    treatment2PillPlacementStartDepth: "",
    treatment2PillPlacementEndDepth: "",
    treatment2CasingVolPerM: "",
    treatment2Calculated: {
      metersToTreat: "",
      casingVolume: "",
      minsToPumpPill: "",
      prePoohTime: "",
      movingPumpTime: "",
      requiredSpeed: "",
    },
  });
  const [isAnalysisExpanded, setIsAnalysisExpanded] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function computeCasingId(od, weightKgM) {
    const odMeters = od * 0.0254;
    const outerArea = (Math.PI * odMeters * odMeters) / 4;
    const steelArea = weightKgM / steelDensity;
    const innerArea = outerArea - steelArea;

    if (innerArea <= 0) {
      return "";
    }

    const idMeters = Math.sqrt((4 * innerArea) / Math.PI);
    return (idMeters / 0.0254).toFixed(3);
  }

  function handleProductionCasingOdChange(e) {
    const value = e.target.value;
    const matching = casingOptions.find(
      (option) => option.label === value || option.od.toString() === value
    );

    setForm((prev) => ({
      ...prev,
      productionCasingOd: value,
      productionCasingId: matching
        ? computeCasingId(matching.od, matching.weight)
        : prev.productionCasingId,
      productionCasingIdManualOverride: matching ? false : prev.productionCasingIdManualOverride,
    }));
  }

  function handleProductionCasingIdChange(e) {
    setForm((prev) => ({
      ...prev,
      productionCasingId: e.target.value,
      productionCasingIdManualOverride: true,
    }));
  }

  useEffect(() => {
    const tubingSize = Number(form.tubingSize);
    const wall = Number(form.wall);

    if (
      form.tubingSize !== "" &&
      form.wall !== "" &&
      !Number.isNaN(tubingSize) &&
      !Number.isNaN(wall)
    ) {
      const calculatedPipeId = tubingSize - 2 * wall;

      setForm((prev) => ({
        ...prev,
        pipeId: calculatedPipeId > 0 ? calculatedPipeId.toFixed(3) : "",
      }));
    }

    if (form.tubingSize === "" || form.wall === "") {
      setForm((prev) => ({
        ...prev,
        pipeId: "",
      }));
    }
  }, [form.tubingSize, form.wall]);

  useEffect(() => {
    const pipeId = Number(form.pipeId);
    const totalLength = Number(form.totalLength);

    if (
      form.pipeId !== "" &&
      form.totalLength !== "" &&
      !Number.isNaN(pipeId) &&
      !Number.isNaN(totalLength)
    ) {
      // Calculate tubing capacity in liters
      // PipeID is in inches, convert to meters: inches * 0.0254
      // Volume = π × r² × L
      // r = (pipeId * 0.0254) / 2
      const radiusMeters = (pipeId * 0.0254) / 2;
      const volumeLiters = Math.PI * radiusMeters * radiusMeters * totalLength * 1000;

      setForm((prev) => ({
        ...prev,
        tubingCapacity: volumeLiters.toFixed(2),
      }));
    } else if (form.pipeId === "" || form.totalLength === "") {
      setForm((prev) => ({
        ...prev,
        tubingCapacity: "",
      }));
    }
  }, [form.pipeId, form.totalLength]);

  // Coil displacement per meter (outer displacement)
  useEffect(() => {
    const tubingSize = Number(form.tubingSize);

    if (
      form.tubingSize !== "" &&
      !Number.isNaN(tubingSize) &&
      tubingSize > 0
    ) {
      const odMeters = tubingSize * 0.0254;
      const displacementPerM = (Math.PI * odMeters * odMeters / 4) * 1000;

      setForm((prev) => ({
        ...prev,
        coilDisplacementPerM: displacementPerM.toFixed(3),
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        coilDisplacementPerM: "",
      }));
    }
  }, [form.tubingSize]);

  // Coil #2 displacement per meter (outer displacement)
  useEffect(() => {
    const tubingSize2 = Number(form.tubingSize2);

    if (
      form.tubingSize2 !== "" &&
      !Number.isNaN(tubingSize2) &&
      tubingSize2 > 0
    ) {
      const odMeters = tubingSize2 * 0.0254;
      const displacementPerM = (Math.PI * odMeters * odMeters / 4) * 1000;

      setForm((prev) => ({
        ...prev,
        coilDisplacementPerM2: displacementPerM.toFixed(3),
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        coilDisplacementPerM2: "",
      }));
    }
  }, [form.tubingSize2]);

  useEffect(() => {
    const tubingSize = Number(form.tubingSize);
    const wall = Number(form.wall);
    const yieldStrengthKsi = gradeYieldStrength[form.grade];

    if (
      form.tubingSize !== "" &&
      form.wall !== "" &&
      form.grade !== "" &&
      !Number.isNaN(tubingSize) &&
      !Number.isNaN(wall) &&
      yieldStrengthKsi
    ) {
      // Formula: (((OD²)*π/4)-((ID²)*π/4))*(YieldStrength*1000)*0.8
      // where ID = OD - 2*Wall
      const odArea = (tubingSize * tubingSize * Math.PI) / 4;
      const id = tubingSize - 2 * wall;
      const idArea = (id * id * Math.PI) / 4;
      const metalCrossSection = odArea - idArea;
      const yieldStrengthPsi = yieldStrengthKsi * 1000;
      const load80Percent = metalCrossSection * yieldStrengthPsi * 0.8;

      setForm((prev) => ({
        ...prev,
        yieldStrength80Percent: (load80Percent / 2.248).toFixed(0),
      }));
    } else if (
      form.tubingSize === "" ||
      form.wall === "" ||
      form.grade === ""
    ) {
      setForm((prev) => ({
        ...prev,
        yieldStrength80Percent: "",
      }));
    }
  }, [form.tubingSize, form.wall, form.grade]);

  // Annular Velocity calculation
  useEffect(() => {
    const pumpingRate = Number(form.pumpingRate);
    const productionCasingId = Number(form.productionCasingId);
    const tubingSize = Number(form.tubingSize);
    const tubingSize2 = Number(form.tubingSize2);

    if (
      form.pumpingRate !== "" &&
      form.productionCasingId !== "" &&
      form.tubingSize !== "" &&
      !Number.isNaN(pumpingRate) &&
      !Number.isNaN(productionCasingId) &&
      !Number.isNaN(tubingSize)
    ) {
      const casingArea = ((productionCasingId * productionCasingId) * Math.PI) / 4 / 1550;
      const tubingArea = ((tubingSize * tubingSize) * Math.PI) / 4 / 1550;
      const tubingArea2 =
        form.tubingSize2 !== "" && !Number.isNaN(tubingSize2)
          ? ((tubingSize2 * tubingSize2) * Math.PI) / 4 / 1550
          : 0;
      const annularArea = casingArea - tubingArea - tubingArea2;
      const annularVel = (pumpingRate / 1000) / annularArea;

      setForm((prev) => ({
        ...prev,
        annularVelocity: annularArea > 0 && annularVel > 0 ? annularVel.toFixed(2) : "",
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        annularVelocity: "",
      }));
    }
  }, [form.pumpingRate, form.productionCasingId, form.tubingSize, form.tubingSize2]);

  // Tubing Velocity calculation
  useEffect(() => {
    const pumpingRate = Number(form.pumpingRate);
    const tubingVolume = Number(form.tubingVolume);
    const totalLength = Number(form.totalLength);

    if (
      form.pumpingRate !== "" &&
      form.tubingVolume !== "" &&
      form.totalLength !== "" &&
      !Number.isNaN(pumpingRate) &&
      !Number.isNaN(tubingVolume) &&
      !Number.isNaN(totalLength) &&
      tubingVolume > 0
    ) {
      const tubingVel = pumpingRate / ((tubingVolume * 1000) / totalLength);

      setForm((prev) => ({
        ...prev,
        tubingVelocity: tubingVel.toFixed(2),
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        tubingVelocity: "",
      }));
    }
  }, [form.pumpingRate, form.tubingVolume, form.totalLength]);

  // Bottom hole pressure display in kPa
  useEffect(() => {
    const bhp = Number(form.bottomHolePressure);

    if (form.bottomHolePressure !== "" && !Number.isNaN(bhp)) {
      setForm((prev) => ({
        ...prev,
        bottomHolePressureKpa: bhp.toFixed(2),
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        bottomHolePressureKpa: "",
      }));
    }
  }, [form.bottomHolePressure]);

  // Hydrostatic pressure in well
  useEffect(() => {
    const tvd = Number(form.tvd);
    const fluidLevel = form.fluidLevel === "" ? 0 : Number(form.fluidLevel);
    const wellboreFluidWeight = Number(form.wellboreFluidWeight);

    if (
      form.tvd !== "" &&
      form.wellboreFluidWeight !== "" &&
      !Number.isNaN(tvd) &&
      !Number.isNaN(fluidLevel) &&
      !Number.isNaN(wellboreFluidWeight) &&
      tvd >= fluidLevel
    ) {
      const hydroWell = ((tvd - fluidLevel) * wellboreFluidWeight * 0.00981);

      setForm((prev) => ({
        ...prev,
        hydrostaticWell: hydroWell.toFixed(2),
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        hydrostaticWell: "",
      }));
    }
  }, [form.tvd, form.fluidLevel, form.wellboreFluidWeight]);

  // Tubing Volume calculation
  useEffect(() => {
    const pipeId = Number(form.pipeId);
    const totalLength = Number(form.totalLength);

    if (
      form.pipeId !== "" &&
      form.totalLength !== "" &&
      !Number.isNaN(pipeId) &&
      !Number.isNaN(totalLength)
    ) {
      // Volume in m³: (ID² * π / 4) * L * 39.37 / 63024
      const volumeM3 = ((pipeId * pipeId * Math.PI) / 4) * (totalLength * 39.37) / 63024;

      setForm((prev) => ({
        ...prev,
        tubingVolume: volumeM3.toFixed(4),
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        tubingVolume: "",
      }));
    }
  }, [form.pipeId, form.totalLength]);

  // Total Well Volume calculation
  useEffect(() => {
    const productionCasingId = Number(form.productionCasingId);
    const linerTop = Number(form.linerTop);
    const linerId = Number(form.linerId);
    const td = Number(form.td);
    const hasLinerInputs =
      form.linerTop !== "" &&
      form.linerId !== "" &&
      !Number.isNaN(linerTop) &&
      !Number.isNaN(linerId) &&
      linerTop >= 0 &&
      linerId > 0;

    if (
      form.productionCasingId !== "" &&
      form.td !== "" &&
      !Number.isNaN(productionCasingId) &&
      !Number.isNaN(td) &&
      productionCasingId > 0 &&
      td > 0
    ) {
      let totalVolume = 0;

      if (hasLinerInputs) {
        const cappedLinerTop = Math.min(linerTop, td);
        const casingAreaVolume = ((productionCasingId * productionCasingId * Math.PI) / 4 / 1550) * cappedLinerTop;
        const linerSpan = Math.max(0, td - cappedLinerTop);
        const linerAreaVolume = ((linerId * linerId * Math.PI) / 4 / 1550) * linerSpan;
        totalVolume = casingAreaVolume + linerAreaVolume;
      } else {
        // No liner entered: assume production casing extends to TD.
        totalVolume = ((productionCasingId * productionCasingId * Math.PI) / 4 / 1550) * td;
      }

      const coilDepth = Number(form.coilDepth);
      const coilDisplacementPerM = Number(form.coilDisplacementPerM);
      const coilDisplacementPerM2 = Number(form.coilDisplacementPerM2);
      if (form.coilDepth !== "" && !Number.isNaN(coilDepth) && coilDepth > 0 &&
          form.coilDisplacementPerM !== "" && !Number.isNaN(coilDisplacementPerM)) {
        totalVolume -= (coilDisplacementPerM * coilDepth) / 1000;
      }
      if (form.coilDepth !== "" && !Number.isNaN(coilDepth) && coilDepth > 0 &&
          form.coilDisplacementPerM2 !== "" && !Number.isNaN(coilDisplacementPerM2)) {
        totalVolume -= (coilDisplacementPerM2 * coilDepth) / 1000;
      }

      setForm((prev) => ({
        ...prev,
        totalWellVolume: totalVolume.toFixed(2),
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        totalWellVolume: "",
      }));
    }
  }, [form.productionCasingId, form.linerTop, form.linerId, form.td, form.coilDepth, form.coilDisplacementPerM, form.coilDisplacementPerM2]);

  // Tubing travel time
  useEffect(() => {
    const pumpingRate = Number(form.pumpingRate);
    const tubingVolume = Number(form.tubingVolume);

    if (
      form.pumpingRate !== "" &&
      form.tubingVolume !== "" &&
      !Number.isNaN(pumpingRate) &&
      !Number.isNaN(tubingVolume) &&
      pumpingRate > 0
    ) {
      const travelTime = (tubingVolume * 1000) / pumpingRate;

      setForm((prev) => ({
        ...prev,
        tubingTravelTime: travelTime.toFixed(2),
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        tubingTravelTime: "",
      }));
    }
  }, [form.pumpingRate, form.tubingVolume]);

  // Bottoms up time
  useEffect(() => {
    const pumpingRate = Number(form.pumpingRate);
    const productionCasingId = Number(form.productionCasingId);
    const linerTop = Number(form.linerTop);
    const linerId = Number(form.linerId);
    const td = Number(form.td);
    const coilDepth = Number(form.coilDepth);

    if (
      form.pumpingRate !== "" &&
      form.productionCasingId !== "" &&
      form.linerTop !== "" &&
      form.linerId !== "" &&
      form.td !== "" &&
      form.coilDepth !== "" &&
      !Number.isNaN(pumpingRate) &&
      !Number.isNaN(productionCasingId) &&
      !Number.isNaN(linerTop) &&
      !Number.isNaN(linerId) &&
      !Number.isNaN(td) &&
      !Number.isNaN(coilDepth) &&
      pumpingRate > 0 &&
      coilDepth > 0
    ) {
      const startDepth = 0;
      const endDepth = Math.min(coilDepth, td);

      if (endDepth > startDepth) {
        const casingSectionEnd = Math.min(endDepth, linerTop);
        const casingLength = Math.max(0, casingSectionEnd - startDepth);

        const linerSectionStart = Math.max(startDepth, linerTop);
        const linerLength = Math.max(0, endDepth - linerSectionStart);

        const casingVolume = ((productionCasingId * productionCasingId * Math.PI) / 4 / 1550) * casingLength;
        const linerVolume = ((linerId * linerId * Math.PI) / 4 / 1550) * linerLength;
        const displacementVolume = casingVolume + linerVolume;

        const bottomsUpTime = (displacementVolume * 1000) / pumpingRate;

        setForm((prev) => ({
          ...prev,
          bottomsUpTime: bottomsUpTime.toFixed(2),
        }));
      } else {
        setForm((prev) => ({
          ...prev,
          bottomsUpTime: "",
        }));
      }
    } else {
      setForm((prev) => ({
        ...prev,
        bottomsUpTime: "",
      }));
    }
  }, [form.pumpingRate, form.productionCasingId, form.linerTop, form.linerId, form.td, form.coilDepth]);

  // Auto-populate treatment casing volume per meter from known geometry
  useEffect(() => {
    const productionCasingId = Number(form.productionCasingId);
    const tubingSize = Number(form.tubingSize);
    const tubingSize2 = Number(form.tubingSize2);

    if (
      form.productionCasingId !== "" &&
      form.tubingSize !== "" &&
      !Number.isNaN(productionCasingId) &&
      !Number.isNaN(tubingSize)
    ) {
      const casingArea = ((productionCasingId * productionCasingId) * Math.PI) / 4 / 1550;
      const tubingArea = ((tubingSize * tubingSize) * Math.PI) / 4 / 1550;
      const tubingArea2 =
        form.tubingSize2 !== "" && !Number.isNaN(tubingSize2)
          ? ((tubingSize2 * tubingSize2) * Math.PI) / 4 / 1550
          : 0;
      const casingVolPerM = casingArea - tubingArea - tubingArea2;
      const formatted = casingVolPerM > 0 ? casingVolPerM.toFixed(4) : "";

      setForm((prev) => ({
        ...prev,
        treatment1CasingVolPerM: formatted,
        treatment2CasingVolPerM: formatted,
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        treatment1CasingVolPerM: "",
        treatment2CasingVolPerM: "",
      }));
    }
  }, [form.productionCasingId, form.tubingSize, form.tubingSize2]);

  // Treatment Section 1 calculations
  useEffect(() => {
    const topDepth = Number(form.treatment1TopDepth);
    const bottomDepth = Number(form.treatment1BottomDepth);
    const casingVolPerM = Number(form.treatment1CasingVolPerM);
    const pumpRate = Number(form.treatment1PumpRate);

    if (
      form.treatment1TopDepth !== "" &&
      form.treatment1BottomDepth !== "" &&
      form.treatment1CasingVolPerM !== "" &&
      !Number.isNaN(topDepth) &&
      !Number.isNaN(bottomDepth) &&
      !Number.isNaN(casingVolPerM) &&
      bottomDepth > topDepth &&
      casingVolPerM > 0
    ) {
      const metersToTreat = bottomDepth - topDepth;
      const casingVolume = metersToTreat * casingVolPerM;
      const minsToPump = form.treatment1PumpRate !== "" && !Number.isNaN(pumpRate) && pumpRate > 0
        ? (casingVolume * 1000) / pumpRate
        : "";
      // Pull speed in m/min from annular capacity (m3/m) and pump rate (L/min).
      const pullSpeed = form.treatment1PumpRate !== "" && !Number.isNaN(pumpRate) && pumpRate > 0
        ? pumpRate / (casingVolPerM * 1000)
        : "";

      setForm((prev) => ({
        ...prev,
        treatment1Calculated: {
          metersToTreat: metersToTreat.toFixed(2),
          casingVolume: casingVolume.toFixed(4),
          minsToPumpPill: minsToPump ? minsToPump.toFixed(2) : "",
          pullSpeed: pullSpeed ? pullSpeed.toFixed(2) : "",
        },
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        treatment1Calculated: {
          metersToTreat: "",
          casingVolume: "",
          minsToPumpPill: "",
          pullSpeed: "",
        },
      }));
    }
  }, [form.treatment1TopDepth, form.treatment1BottomDepth, form.treatment1CasingVolPerM, form.treatment1PumpRate]);

  // Treatment Section 2 calculations - Pill Placement
  useEffect(() => {
    const casingVolPerM = Number(form.treatment2CasingVolPerM);
    const pumpRate = Number(form.treatment2PumpRate);
    const pillVolumeM3 = Number(form.treatment2PillVolume);
    const pillCushionVolumeM3 = Number(form.treatment2PillCushionVolume);
    const placementStartDepth = Number(form.treatment2PillPlacementStartDepth);
    const placementEndDepth = Number(form.treatment2PillPlacementEndDepth);
    const coilDisplacementPerM = Number(form.coilDisplacementPerM); // L/m
    const hasCoilDisp = form.coilDisplacementPerM !== "" && !Number.isNaN(coilDisplacementPerM) && coilDisplacementPerM > 0;

    if (
      form.treatment2CasingVolPerM !== "" &&
      !Number.isNaN(casingVolPerM) &&
      casingVolPerM > 0
    ) {
      // Time values (mins): total pump time, pill cushion time, and moving pump time.
      let minsToPump = "";
      let prePoohTime = "";
      let movingPumpTime = "";
      let movingPillVolumeM3 = "";
      if (
        form.treatment2PumpRate !== "" &&
        form.treatment2PillVolume !== "" &&
        !Number.isNaN(pumpRate) &&
        !Number.isNaN(pillVolumeM3) &&
        pumpRate > 0 &&
        pillVolumeM3 > 0
      ) {
        const effectivePillCushionVolumeM3 = form.treatment2PillCushionVolume !== "" && !Number.isNaN(pillCushionVolumeM3) && pillCushionVolumeM3 > 0
          ? Math.min(pillCushionVolumeM3, pillVolumeM3)
          : 0;
        movingPillVolumeM3 = Math.max(0, pillVolumeM3 - effectivePillCushionVolumeM3);

        minsToPump = (pillVolumeM3 * 1000) / pumpRate;
        prePoohTime = (effectivePillCushionVolumeM3 * 1000) / pumpRate;
        movingPumpTime = (movingPillVolumeM3 * 1000) / pumpRate;
      }

      // Required coil speed accounting for coil displacement effect on effective fill rate:
      //   POOH (startDepth > endDepth): coil moving up frees annular space → effective fill rate = Q + D_coil × v
      //     Solving: v = Q × (placementDistance × casingVolPerM − movingPillVolume) / (D_coil × movingPillVolume)
      //   RIH  (startDepth < endDepth): coil moving down reduces annular space → effective fill rate = Q − D_coil × v
      //     Solving: v = Q × (movingPillVolume − placementDistance × casingVolPerM) / (D_coil × movingPillVolume)
      //   Fallback (no coil displacement data): v = placementDistance / pumpTime
      let requiredSpeed = "";
      if (
        form.treatment2PillPlacementStartDepth !== "" &&
        form.treatment2PillPlacementEndDepth !== "" &&
        movingPumpTime !== "" &&
        !Number.isNaN(placementStartDepth) &&
        !Number.isNaN(placementEndDepth)
      ) {
        const placementDistance = Math.abs(placementStartDepth - placementEndDepth);
        const isPOOH = placementStartDepth > placementEndDepth;
        if (placementDistance > 0 && movingPillVolumeM3 > 0) {
          if (hasCoilDisp) {
            // Coupled formula incorporating coil displacement
            // casingVolPerM is m³/m; movingPillVolumeM3 is m³; pumpRate is L/min; coilDisplacementPerM is L/m
            const numerator = isPOOH
              ? pumpRate * (placementDistance * casingVolPerM - movingPillVolumeM3)
              : pumpRate * (movingPillVolumeM3 - placementDistance * casingVolPerM);
            const denominator = coilDisplacementPerM * movingPillVolumeM3;
            const speed = numerator / denominator;
            if (speed > 0) requiredSpeed = speed;
          } else {
            // Fallback: simple traverse formula
            requiredSpeed = placementDistance / movingPumpTime;
          }
        }
      }

      setForm((prev) => ({
        ...prev,
        treatment2Calculated: {
          metersToTreat: "",
          casingVolume: "",
          minsToPumpPill: minsToPump ? Number(minsToPump).toFixed(2) : "",
          prePoohTime: prePoohTime ? Number(prePoohTime).toFixed(2) : "",
          movingPumpTime: movingPumpTime ? Number(movingPumpTime).toFixed(2) : "",
          requiredSpeed: requiredSpeed !== "" ? Number(requiredSpeed).toFixed(2) : "",
        },
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        treatment2Calculated: {
          metersToTreat: "",
          casingVolume: "",
          minsToPumpPill: "",
          prePoohTime: "",
          movingPumpTime: "",
          requiredSpeed: "",
        },
      }));
    }
  }, [form.treatment2CasingVolPerM, form.treatment2PumpRate, form.treatment2PillVolume, form.treatment2PillCushionVolume, form.treatment2PillPlacementStartDepth, form.treatment2PillPlacementEndDepth, form.coilDisplacementPerM]);

  // Color Palette - Professional Dark Theme with Titanium Branding
  const colors = {
    darkBg: "#080d14",
    darkCard: "#0e1520",
    darkCardAlt: "#141c2b",
    primary: "#ff8c42",
    secondary: "#00d4ff",
    textPrimary: "#e8eaed",
    textSecondary: "#6b7a97",
    border: "#1a2540",
    borderHover: "#ff8c42",
    accentGold: "#fbbf24",
  };

  const pageStyle = {
    padding: "88px 20px 40px",
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', sans-serif",
    maxWidth: "1200px",
    margin: "0 auto",
    background: colors.darkBg,
    minHeight: "100vh",
  };

  const headerStyle = {
    marginBottom: "40px",
    textAlign: "center",
  };

  const titleStyle = {
    fontSize: "44px",
    fontWeight: "800",
    background: `linear-gradient(135deg, ${colors.primary} 0%, #ffb347 45%, ${colors.secondary} 100%)`,
    backgroundClip: "text",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    margin: "0 0 10px 0",
    letterSpacing: "-1.5px",
    fontFamily: "'JetBrains Mono', 'Courier New', monospace",
  };

  const subtitleStyle = {
    fontSize: "11px",
    color: colors.textSecondary,
    margin: 0,
    fontWeight: "600",
    letterSpacing: "0.25em",
    textTransform: "uppercase",
  };

  const titleWrapStyle = {
    position: "relative",
    display: "inline-block",
    paddingRight: "52px",
  };

  const monogramStyle = {
    position: "relative",
    width: "34px",
    height: "34px",
    borderRadius: "999px",
    border: `1px solid rgba(255, 140, 66, 0.6)`,
    color: colors.primary,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "'Brush Script MT', 'Segoe Script', cursive",
    fontSize: "16px",
    fontWeight: "500",
    lineHeight: 1,
    background: "rgba(255, 140, 66, 0.05)",
    transform: "rotate(-8deg)",
    textShadow: "0 0 6px rgba(255, 140, 66, 0.35)",
  };

  const monogramWrapStyle = {
    position: "absolute",
    right: "0",
    bottom: "6px",
    width: "34px",
    height: "34px",
  };

  const sectionStyle = {
    marginBottom: "32px",
    padding: "28px",
    border: `1px solid ${colors.border}`,
    borderLeft: `3px solid ${colors.primary}`,
    borderRadius: "16px",
    background: colors.darkCard,
    boxShadow: "0 8px 40px rgba(0, 0, 0, 0.6)",
    transition: "box-shadow 0.3s ease",
  };

  const sectionTitleStyle = {
    fontSize: "18px",
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: "6px",
    marginTop: 0,
    letterSpacing: "-0.3px",
  };

  const sectionSubtitleStyle = {
    fontSize: "13px",
    color: colors.textSecondary,
    marginBottom: "16px",
    fontWeight: "500",
    lineHeight: 1.5,
  };

  const gridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "20px",
  };

  const fieldStyle = {
    display: "flex",
    flexDirection: "column",
  };

  const labelStyle = {
    fontSize: "13px",
    fontWeight: "600",
    color: colors.textPrimary,
    marginBottom: "8px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  };

  const unitStyle = {
    fontSize: "12px",
    color: colors.textSecondary,
    fontWeight: "400",
  };

  const inputStyle = {
    padding: "12px 14px",
    fontSize: "16px",
    border: `1.5px solid ${colors.border}`,
    borderRadius: "10px",
    fontFamily: "inherit",
    transition: "all 0.2s ease",
    backgroundColor: colors.darkCardAlt,
    color: colors.textPrimary,
    outline: "none",
    boxSizing: "border-box",
  };

  const calculatedFieldStyle = {
    padding: "14px 16px",
    fontSize: "22px",
    fontWeight: "700",
    border: "none",
    borderLeft: `3px solid ${colors.primary}`,
    borderRadius: "10px",
    fontFamily: "'JetBrains Mono', 'Courier New', monospace",
    background: `rgba(255, 140, 66, 0.06)`,
    color: colors.primary,
    cursor: "not-allowed",
    outline: "none",
    boxSizing: "border-box",
    width: "100%",
  };

  const warningStyle = {
    marginTop: "8px",
    padding: "9px 12px",
    borderRadius: "10px",
    border: `1px solid rgba(251, 191, 36, 0.35)`,
    background: "rgba(251, 191, 36, 0.08)",
    color: colors.accentGold,
    fontSize: "12px",
    fontWeight: "600",
    lineHeight: 1.5,
  };

  const standoutResultStyle = {
    padding: "18px 20px",
    maxWidth: "420px",
    borderRadius: "14px",
    border: `1px solid rgba(255, 140, 66, 0.35)`,
    background: "linear-gradient(135deg, rgba(255, 140, 66, 0.14), rgba(255, 140, 66, 0.05))",
    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.25)",
  };

  const standoutValueStyle = {
    marginTop: "10px",
    fontSize: "34px",
    lineHeight: 1,
    fontWeight: "800",
    color: colors.primary,
    fontFamily: "'JetBrains Mono', 'Courier New', monospace",
    letterSpacing: "-0.8px",
  };

  const smallButtonStyle = {
    marginTop: "8px",
    padding: "10px 14px",
    fontSize: "13px",
    fontWeight: "600",
    cursor: "pointer",
    border: `1.5px solid ${colors.primary}`,
    borderRadius: "8px",
    backgroundColor: `rgba(255, 140, 66, 0.1)`,
    color: colors.primary,
    transition: "all 0.2s ease",
    fontFamily: "inherit",
  };

  const dividerStyle = {
    height: "1px",
    background: colors.border,
    margin: "24px 0",
  };

  const resultContainerStyle = {
    background: `rgba(255, 140, 66, 0.08)`,
    padding: "20px",
    borderRadius: "12px",
    borderLeft: `4px solid ${colors.primary}`,
    border: `1px solid ${colors.border}`,
    borderLeftWidth: "4px",
  };

  const summaryContainerStyle = {
    background: `rgba(0, 212, 255, 0.08)`,
    padding: "20px",
    borderRadius: "12px",
    borderLeft: `4px solid ${colors.secondary}`,
    border: `1px solid ${colors.border}`,
    borderLeftWidth: "4px",
    marginBottom: "24px",
  };

  const stepBadgeStyle = {
    flexShrink: 0,
    width: "36px",
    height: "36px",
    borderRadius: "8px",
    background: `rgba(255, 140, 66, 0.1)`,
    border: `1.5px solid rgba(255, 140, 66, 0.4)`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "12px",
    fontWeight: "800",
    color: colors.primary,
    fontFamily: "'JetBrains Mono', 'Courier New', monospace",
    letterSpacing: "-0.5px",
  };

  function renderInput(label, name, unit, onChangeHandler = handleChange) {
    return (
      <div style={fieldStyle}>
        <label style={labelStyle}>
          {label}
          {unit && <span style={unitStyle}>{unit}</span>}
        </label>
        <input
          style={inputStyle}
          type="number"
          step="any"
          name={name}
          value={form[name]}
          onChange={onChangeHandler}
          onFocus={(e) => {
            e.target.style.borderColor = colors.primary;
            e.target.style.boxShadow = `0 0 0 3px rgba(255, 140, 66, 0.15)`;
          }}
          onBlur={(e) => {
            e.target.style.borderColor = colors.border;
            e.target.style.boxShadow = "none";
          }}
        />
      </div>
    );
  }

  function renderDatalistInput(label, name, unit, listId, options, onChangeHandler = handleChange) {
    return (
      <div style={fieldStyle}>
        <label style={labelStyle}>
          {label}
          {unit && <span style={unitStyle}>{unit}</span>}
        </label>
        <select
          style={inputStyle}
          name={name}
          value={form[name]}
          onChange={onChangeHandler}
          onFocus={(e) => {
            e.target.style.borderColor = colors.primary;
            e.target.style.boxShadow = `0 0 0 3px rgba(255, 140, 66, 0.15)`;
          }}
          onBlur={(e) => {
            e.target.style.borderColor = colors.border;
            e.target.style.boxShadow = "none";
          }}
        >
          <option value="">Select option</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
    );
  }

  function renderCalculatedField(label, value, unit, helperText = "") {
    return (
      <div style={fieldStyle}>
        <label style={labelStyle}>
          {label}
          <span style={{display: "flex", alignItems: "center", gap: "8px"}}>
            {helperText && (
              <span style={{fontSize: "11px", color: colors.secondary, fontWeight: "600"}}>
                {helperText}
              </span>
            )}
            {unit && <span style={unitStyle}>{unit}</span>}
          </span>
        </label>
        <input
          style={calculatedFieldStyle}
          type="number"
          step="any"
          value={value}
          readOnly
          placeholder="—"
        />
      </div>
    );
  }

  function renderStandoutCalculatedField(label, value, unit, helperText = "") {
    return (
      <div style={standoutResultStyle}>
        <label style={{...labelStyle, alignItems: "flex-start", gap: "16px", marginBottom: "10px"}}>
          <span style={{lineHeight: 1.35}}>{label}</span>
          <span style={{display: "flex", alignItems: "center", gap: "8px", flexShrink: 0, marginLeft: "auto"}}>
            {helperText && (
              <span style={{fontSize: "11px", color: colors.secondary, fontWeight: "600"}}>
                {helperText}
              </span>
            )}
            {unit && <span style={unitStyle}>{unit}</span>}
          </span>
        </label>
        <div style={standoutValueStyle}>{value || "—"}</div>
      </div>
    );
  }

  const treatment1TopDepth = Number(form.treatment1TopDepth);
  const treatment1BottomDepth = Number(form.treatment1BottomDepth);
  const showTreatment1DepthWarning =
    form.treatment1TopDepth !== "" &&
    form.treatment1BottomDepth !== "" &&
    !Number.isNaN(treatment1TopDepth) &&
    !Number.isNaN(treatment1BottomDepth) &&
    treatment1BottomDepth <= treatment1TopDepth;

  const treatment2StartDepth = Number(form.treatment2PillPlacementStartDepth);
  const treatment2EndDepth = Number(form.treatment2PillPlacementEndDepth);
  const treatment2PumpRate = Number(form.treatment2PumpRate);
  const treatment2PillVolumeM3 = Number(form.treatment2PillVolume);
  const treatment2CushionVolumeM3 = Number(form.treatment2PillCushionVolume);
  const treatment2HasDepths =
    form.treatment2PillPlacementStartDepth !== "" &&
    form.treatment2PillPlacementEndDepth !== "" &&
    !Number.isNaN(treatment2StartDepth) &&
    !Number.isNaN(treatment2EndDepth);
  const treatment2DirectionHint = treatment2HasDepths
    ? treatment2StartDepth > treatment2EndDepth
      ? "POOH"
      : treatment2StartDepth < treatment2EndDepth
        ? "RIH"
        : ""
    : "";
  const treatment2EqualDepthWarning = treatment2HasDepths && treatment2StartDepth === treatment2EndDepth;
  const treatment2TotalPillVolumeM3 =
    form.treatment2PillVolume !== "" && !Number.isNaN(treatment2PillVolumeM3) && treatment2PillVolumeM3 > 0
      ? treatment2PillVolumeM3
      : 0;
  const treatment2CushionExceedsWarning =
    form.treatment2PillCushionVolume !== "" &&
    form.treatment2PillVolume !== "" &&
    !Number.isNaN(treatment2CushionVolumeM3) &&
    treatment2CushionVolumeM3 > treatment2TotalPillVolumeM3;
  const treatment2MovingVolumeM3 = Math.max(
    0,
    treatment2TotalPillVolumeM3 - (
      form.treatment2PillCushionVolume !== "" && !Number.isNaN(treatment2CushionVolumeM3) && treatment2CushionVolumeM3 > 0
        ? Math.min(treatment2CushionVolumeM3, treatment2TotalPillVolumeM3)
        : 0
    )
  );
  const treatment2HasSpeedInputs =
    treatment2HasDepths &&
    form.treatment2PumpRate !== "" &&
    form.treatment2PillVolume !== "" &&
    form.treatment2CasingVolPerM !== "" &&
    !Number.isNaN(treatment2PumpRate) &&
    !Number.isNaN(treatment2PillVolumeM3) &&
    treatment2PumpRate > 0 &&
    treatment2PillVolumeM3 > 0;
  const treatment2NoMovingVolumeWarning = treatment2HasSpeedInputs && treatment2MovingVolumeM3 <= 0;
  const treatment2InvalidSpeedWarning =
    treatment2HasSpeedInputs &&
    !treatment2EqualDepthWarning &&
    !treatment2NoMovingVolumeWarning &&
    form.treatment2Calculated.requiredSpeed === "";

  return (
    <div style={pageStyle}>
      {/* STICKY METRICS BAR */}
      <div className="sticky-bar">
        <span className="sticky-bar-title">DH·CAL</span>
        {[
          { label: "Annular Vel", value: form.annularVelocity, unit: "m/min" },
          { label: "CT Velocity", value: form.tubingVelocity, unit: "m/min" },
          { label: "Well Volume", value: form.totalWellVolume, unit: "m³" },
          { label: "Hydrostatic", value: form.hydrostaticWell, unit: "kPa" },
          { label: "Coil Fill Time", value: form.tubingTravelTime, unit: "min" },
          { label: "Bottoms-Up", value: form.bottomsUpTime, unit: "min" },
        ].map(({ label, value, unit }) => (
          <div key={label} className={`metric-pill${value ? " has-value" : ""}`}>
            <span className="metric-pill-label">{label}</span>
            <span className="metric-pill-value">{value || "—"}</span>
            <span className="metric-pill-unit">{unit}</span>
          </div>
        ))}
      </div>
      <div style={headerStyle}>
        <div style={titleWrapStyle}>
          <h1 style={titleStyle}>DH Calculator</h1>
          <div style={monogramWrapStyle}>
            <span className="mo-smoke smoke-1" aria-hidden="true" />
            <span className="mo-smoke smoke-2" aria-hidden="true" />
            <span className="mo-smoke smoke-3" aria-hidden="true" />
            <div className="mo-brand" style={monogramStyle}>MO</div>
          </div>
        </div>
        <p style={subtitleStyle}>Coil Calc for Dummies</p>
      </div>

      {/* STEP 1: Coil Tubing Properties */}
      <div style={sectionStyle}>
        <div style={{display: "flex", alignItems: "center", gap: "14px", marginBottom: "20px"}}>
          <div style={stepBadgeStyle}>01</div>
          <h2 style={{...sectionTitleStyle, margin: 0}}>Coil Tubing Properties</h2>
        </div>
        <p style={sectionSubtitleStyle}>Define your tubing characteristics</p>
        <div style={gridStyle}>
          <div style={fieldStyle}>
            <label style={labelStyle}>
              Coil Tubing Size
              <span style={unitStyle}>in</span>
            </label>
            <select
              style={inputStyle}
              name="tubingSize"
              value={form.tubingSize}
              onChange={handleChange}
              onFocus={(e) => {
                e.target.style.borderColor = colors.primary;
                e.target.style.boxShadow = `0 0 0 3px rgba(255, 140, 66, 0.15)`;
              }}
              onBlur={(e) => {
                e.target.style.borderColor = colors.border;
                e.target.style.boxShadow = "none";
              }}
            >
              <option value="">Select option</option>
              {tubingSizeOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>

            <label style={{...labelStyle, marginTop: "10px"}}>
              Coil Tubing Size #2
              <span style={unitStyle}>in</span>
            </label>
            <select
              style={inputStyle}
              name="tubingSize2"
              value={form.tubingSize2}
              onChange={handleChange}
              onFocus={(e) => {
                e.target.style.borderColor = colors.primary;
                e.target.style.boxShadow = `0 0 0 3px rgba(255, 140, 66, 0.15)`;
              }}
              onBlur={(e) => {
                e.target.style.borderColor = colors.border;
                e.target.style.boxShadow = "none";
              }}
            >
              <option value="">Select option</option>
              {tubingSizeOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>
              Wall Thickness
              <span style={unitStyle}>in</span>
            </label>
            <select
              style={inputStyle}
              name="wall"
              value={form.wall}
              onChange={handleChange}
              onFocus={(e) => {
                e.target.style.borderColor = colors.primary;
                e.target.style.boxShadow = `0 0 0 3px rgba(255, 140, 66, 0.15)`;
              }}
              onBlur={(e) => {
                e.target.style.borderColor = colors.border;
                e.target.style.boxShadow = "none";
              }}
            >
              <option value="">Select option</option>
              {wallOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <div style={{
              minHeight: "18px",
              marginTop: "6px",
              fontSize: "11px",
              color: colors.secondary,
              fontWeight: "600",
            }}>
              {form.wall !== "" && form.pipeId !== "" ? `Pipe ID: ${form.pipeId} in` : ""}
            </div>
          </div>
          {renderDatalistInput(
            "Grade",
            "grade",
            "",
            "grade-options",
            gradeOptions
          )}
          {renderInput("Total Length of Coil String", "totalLength", "m")}
          {renderInput("Coil Depth", "coilDepth", "m")}
        </div>

        <div style={dividerStyle} />

        <h3 style={sectionSubtitleStyle}>Calculated Tubing Values</h3>
        <div style={gridStyle}>
          {renderCalculatedField("Coil Displacement", form.coilDisplacementPerM, "L/m")}
          {renderCalculatedField("Coil #2 Displacement", form.coilDisplacementPerM2, "L/m")}
          {renderCalculatedField("Coil Tubing Volume", form.tubingVolume, "m³")}
          {renderCalculatedField("80% Yield Strength", form.yieldStrength80Percent, "daN")}
        </div>
      </div>

      {/* STEP 2: Well Geometry */}
      <div style={sectionStyle}>
        <div style={{display: "flex", alignItems: "center", gap: "14px", marginBottom: "20px"}}>
          <div style={stepBadgeStyle}>02</div>
          <h2 style={{...sectionTitleStyle, margin: 0}}>Well Geometry</h2>
        </div>
        <p style={sectionSubtitleStyle}>Specify your well dimensions</p>
        <div style={gridStyle}>
          <div style={fieldStyle}>
            <label style={labelStyle}>
              Fluid Level
              <span style={unitStyle}>m</span>
            </label>
            <input
              style={inputStyle}
              type="number"
              step="any"
              name="fluidLevel"
              value={form.fluidLevel}
              onChange={handleChange}
              onFocus={(e) => {
                e.target.style.borderColor = colors.primary;
                e.target.style.boxShadow = `0 0 0 3px rgba(255, 140, 66, 0.15)`;
              }}
              onBlur={(e) => {
                e.target.style.borderColor = colors.border;
                e.target.style.boxShadow = "none";
              }}
            />
          </div>

          {/* Production Casing OD with mm helper */}
          <div style={fieldStyle}>
            <label style={labelStyle}>
              Production Casing OD (in)
              {form.productionCasingOd && (() => {
                const match = casingOptions.find((o) => o.label === form.productionCasingOd);
                return match ? (
                  <span style={{fontSize: "11px", color: colors.secondary, fontWeight: "600"}}>
                    {(match.od * 25.4).toFixed(1)} mm
                  </span>
                ) : null;
              })()}
            </label>
            <select
              style={inputStyle}
              name="productionCasingOd"
              value={form.productionCasingOd}
              onChange={handleProductionCasingOdChange}
              onFocus={(e) => { e.target.style.borderColor = colors.primary; e.target.style.boxShadow = `0 0 0 3px rgba(255, 140, 66, 0.15)`; }}
              onBlur={(e) => { e.target.style.borderColor = colors.border; e.target.style.boxShadow = "none"; }}
            >
              <option value="">Select option</option>
              {casingOptions.map((option) => (
                <option key={option.label} value={option.label}>{option.label}</option>
              ))}
            </select>
          </div>

          {/* Production Casing ID */}
          <div style={fieldStyle}>
            <label style={labelStyle}>
              Production Casing ID (in)
              {form.productionCasingId && !isNaN(Number(form.productionCasingId)) && (
                <span style={{fontSize: "11px", color: colors.secondary, fontWeight: "600"}}>
                  {(Number(form.productionCasingId) * 25.4).toFixed(1)} mm
                </span>
              )}
            </label>
            <input
              style={inputStyle}
              type="number"
              step="any"
              name="productionCasingId"
              value={form.productionCasingId}
              onChange={handleProductionCasingIdChange}
              onFocus={(e) => { e.target.style.borderColor = colors.primary; e.target.style.boxShadow = `0 0 0 3px rgba(255, 140, 66, 0.15)`; }}
              onBlur={(e) => { e.target.style.borderColor = colors.border; e.target.style.boxShadow = "none"; }}
            />
          </div>

          {renderInput("Liner Top", "linerTop", "m")}
          {renderInput("Liner ID", "linerId", "in")}
          {renderInput("TD", "td", "m")}
          {renderInput("TVD", "tvd", "m")}
        </div>
      </div>

      {/* STEP 3: Fluid & Operations */}
      <div style={sectionStyle}>
        <div style={{display: "flex", alignItems: "center", gap: "14px", marginBottom: "20px"}}>
          <div style={stepBadgeStyle}>03</div>
          <h2 style={{...sectionTitleStyle, margin: 0}}>Fluid & Operations</h2>
        </div>
        <p style={sectionSubtitleStyle}>Define pumping and treatment fluids (Bottoms-Up uses surface to coil depth)</p>
        <div style={gridStyle}>
          {renderInput("Pumping Rate", "pumpingRate", "Lpm")}
          {renderInput("Treatment Fluid Weight", "treatmentFluidWeight", "kg/m³")}
          {renderInput("Wellbore Fluid Weight", "wellboreFluidWeight", "kg/m³")}
          {renderInput("Bottom Hole Pressure", "bottomHolePressure", "kPa")}
          {renderCalculatedField("Bottoms-Up Time", form.bottomsUpTime, "min")}
        </div>
      </div>

      {/* RESULTS 1: Detailed Results */}
      <div style={sectionStyle}>
        <div style={{display: "flex", alignItems: "center", gap: "14px", marginBottom: "20px"}}>
          <div style={stepBadgeStyle}>04</div>
          <h2 style={{...sectionTitleStyle, margin: 0}}>Detailed Results</h2>
          <button
            onClick={() => setIsAnalysisExpanded((prev) => !prev)}
            style={{
              marginLeft: "auto",
              padding: "8px 12px",
              borderRadius: "8px",
              border: `1px solid ${colors.border}`,
              background: colors.darkCardAlt,
              color: colors.textSecondary,
              fontSize: "12px",
              fontWeight: "700",
              cursor: "pointer",
              fontFamily: "'JetBrains Mono', monospace",
            }}
          >
            {isAnalysisExpanded ? "Collapse" : "Expand"}
          </button>
        </div>
        <p style={sectionSubtitleStyle}>Reference calculations and diagnostics ({isAnalysisExpanded ? "expanded" : "collapsed"})</p>

        {isAnalysisExpanded && (
          <>
            <div style={resultContainerStyle}>
              <h3 style={{fontSize: "14px", margin: "0 0 12px 0", color: colors.primary, fontWeight: "700"}}>Velocities</h3>
              <div style={gridStyle}>
                {renderCalculatedField("Annular Velocity", form.annularVelocity, "m/min")}
                {renderCalculatedField("Coil Velocity", form.tubingVelocity, "m/min")}
              </div>
            </div>

            <div style={{marginTop: "16px", ...resultContainerStyle}}>
              <h3 style={{fontSize: "14px", margin: "0 0 12px 0", color: colors.primary, fontWeight: "700"}}>Pressures</h3>
              <div style={gridStyle}>
                {renderCalculatedField("Hydrostatic Pressure", form.hydrostaticWell, "kPa")}
                {renderCalculatedField("Bottom Hole Pressure", form.bottomHolePressureKpa, "kPa")}
              </div>
            </div>

            <div style={{marginTop: "16px", ...resultContainerStyle}}>
              <h3 style={{fontSize: "14px", margin: "0 0 12px 0", color: colors.primary, fontWeight: "700"}}>Volumes & Times</h3>
              <div style={gridStyle}>
                {renderCalculatedField("Total Well Volume", form.totalWellVolume, "m³")}
              </div>
            </div>
          </>
        )}
      </div>

      {/* STEP 4: Treatment 1 */}
      <div style={sectionStyle}>
        <div style={{display: "flex", alignItems: "center", gap: "14px", marginBottom: "20px"}}>
          <div style={stepBadgeStyle}>05</div>
          <h2 style={{...sectionTitleStyle, margin: 0}}>Treatment 1 - Displacement</h2>
        </div>
        <p style={sectionSubtitleStyle}>Continuous displacement treatment</p>
        <div style={gridStyle}>
          {renderInput("Bottom Depth", "treatment1BottomDepth", "m")}
          {renderInput("Top Depth", "treatment1TopDepth", "m")}
          {renderInput("Pump Rate", "treatment1PumpRate", "Lpm")}
          {renderCalculatedField("Casing Volume", form.treatment1CasingVolPerM, "m³/m")}
        </div>
        {showTreatment1DepthWarning && (
          <div style={warningStyle}>Bottom Depth must be greater than Top Depth for Treatment 1 calculations.</div>
        )}

        <div style={dividerStyle} />

        <h3 style={sectionSubtitleStyle}>Calculated Treatment 1</h3>
        <div style={gridStyle}>
          {renderCalculatedField("Meters To Treat", form.treatment1Calculated.metersToTreat, "m")}
          {renderCalculatedField("Casing Volume", form.treatment1Calculated.casingVolume, "m³")}
          {renderCalculatedField("Pump Time", form.treatment1Calculated.minsToPumpPill, "min")}
          {renderCalculatedField("Pull Speed", form.treatment1Calculated.pullSpeed, "m/min")}
        </div>
      </div>

      {/* STEP 5: Treatment 2 */}
      <div style={sectionStyle}>
        <div style={{display: "flex", alignItems: "center", gap: "14px", marginBottom: "20px"}}>
          <div style={stepBadgeStyle}>06</div>
          <h2 style={{...sectionTitleStyle, margin: 0}}>Treatment 2 - Pill Placement</h2>
        </div>
        <p style={sectionSubtitleStyle}>Pill placement while moving the coil</p>

        <h3 style={sectionSubtitleStyle}>Placement Inputs</h3>
        <div style={gridStyle}>
          {renderInput("Pill Placement Start Depth", "treatment2PillPlacementStartDepth", "m")}
          {renderInput("Pill Placement End Depth", "treatment2PillPlacementEndDepth", "m")}
        </div>
        {form.treatment2PillPlacementStartDepth !== "" && form.treatment2PillPlacementEndDepth !== "" &&
          Number(form.treatment2PillPlacementStartDepth) !== Number(form.treatment2PillPlacementEndDepth) && (
          <div style={{fontSize: "12px", color: colors.secondary, fontWeight: "600", marginTop: "8px", fontFamily: "'JetBrains Mono', monospace"}}>
            {Number(form.treatment2PillPlacementStartDepth) > Number(form.treatment2PillPlacementEndDepth)
              ? "↑ POOH — coil pulling up, displacement frees annular space"
              : "↓ RIH — coil running in, displacement reduces annular space"}
          </div>
        )}
        {treatment2EqualDepthWarning && (
          <div style={warningStyle}>Placement Start Depth and End Depth must differ to calculate movement speed.</div>
        )}

        <div style={dividerStyle} />

        <h3 style={sectionSubtitleStyle}>Pump Parameters</h3>
        <div style={gridStyle}>
          {renderInput("Pill Volume", "treatment2PillVolume", "m³")}
          {renderInput("Pill Cushion Volume", "treatment2PillCushionVolume", "m³")}
          {renderInput("Pump Rate", "treatment2PumpRate", "Lpm")}
          {renderCalculatedField("Casing Volume", form.treatment2CasingVolPerM, "m³/m")}
        </div>
        {treatment2CushionExceedsWarning && (
          <div style={warningStyle}>Pill Cushion Volume exceeds total Pill Volume. The moving pill volume is capped at zero.</div>
        )}
        {treatment2NoMovingVolumeWarning && (
          <div style={warningStyle}>No moving pill volume remains after the cushion volume. No movement speed is required.</div>
        )}

        <div style={dividerStyle} />

        <h3 style={sectionSubtitleStyle}>Timing Outputs</h3>
        <div style={gridStyle}>
          {renderCalculatedField("Total Pump Time", form.treatment2Calculated.minsToPumpPill, "min")}
          {renderCalculatedField("Pill Cushion Time", form.treatment2Calculated.prePoohTime, "min")}
          {renderCalculatedField("Moving Pump Time", form.treatment2Calculated.movingPumpTime, "min")}
        </div>

        <div style={dividerStyle} />

        <h3 style={sectionSubtitleStyle}>Required Speed</h3>
        <div style={{display: "flex", alignItems: "stretch"}}>
          {renderStandoutCalculatedField(
            Number(form.treatment2PillPlacementStartDepth) > Number(form.treatment2PillPlacementEndDepth)
              ? "Required Pull Speed"
              : Number(form.treatment2PillPlacementStartDepth) < Number(form.treatment2PillPlacementEndDepth)
                ? "Required Run Speed"
                : "Required Trip Speed",
            form.treatment2Calculated.requiredSpeed,
            "m/min"
          )}
        </div>
        {treatment2InvalidSpeedWarning && (
          <div style={warningStyle}>
            The entered placement, pump, and pill volumes do not produce a valid {treatment2DirectionHint || "movement"} speed. Check the placement interval, pill volume, and cushion volume.
          </div>
        )}
      </div>

      <div style={{height: "40px"}} />
    </div>
  );
}