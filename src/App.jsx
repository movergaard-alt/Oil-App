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
  { label: '3.5" - 13.7 kg/m', od: 3.5, weight: 13.7 },
  { label: '4.5" - 17.3 kg/m', od: 4.5, weight: 17.3 },
  { label: '4.5" - 20.1 kg/m', od: 4.5, weight: 20.1 },
  { label: '5.5" - 25.3 kg/m', od: 5.5, weight: 25.3 },
  { label: '5.5" - 29.8 kg/m', od: 5.5, weight: 29.8 },
  { label: '7" - 34.2 kg/m', od: 7.0, weight: 34.2 },
  { label: '7" - 38.7 kg/m', od: 7.0, weight: 38.7 },
  { label: '9 5/8" - 53.6 kg/m', od: 9.625, weight: 53.6 },
  { label: '9 5/8" - 59.5 kg/m', od: 9.625, weight: 59.5 },
  { label: '11 1/16" - 85 kg/m', od: 11.0625, weight: 85 },
  { label: '13" - 81.1 kg/m', od: 13.0, weight: 81.1 },
  { label: '13" - 90.8 kg/m', od: 13.0, weight: 90.8 },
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

const INITIAL_FORM = {
  wellName: "", operator: "", jobDate: "",
  tubingSize: "", tubingSize2: "", wall: "", grade: "", pipeId: "",
  totalLength: "", coilDepth: "",
  fluidLevel: "", productionCasingOd: "", productionCasingId: "",
  productionCasingIdManualOverride: false,
  linerTop: "", linerId: "", td: "", tvd: "",
  pumpingRate: "", wellboreFluidWeight: "",
  yieldStrength80Percent: "", annularVelocity: "", tubingVelocity: "",
  hydrostaticWell: "", coilDisplacementPerM: "", coilDisplacementPerM2: "",
  coilTotalDisplacement: "", buoyedCoilWeight: "", tubingVolume: "",
  tubingCapacity: "", totalWellVolume: "", tubingTravelTime: "", bottomsUpTime: "",
  treatment1TopDepth: "", treatment1BottomDepth: "", treatment1PumpRate: "",
  treatment1PillCushionVolume: "", treatment1CasingVolPerM: "",
  treatment1Calculated: { metersToTreat: "", casingVolume: "", minsToPumpPill: "", pullSpeed: "" },
  treatment2PumpRate: "", treatment2PillVolume: "", treatment2PillCushionVolume: "",
  treatment2PillPlacementStartDepth: "", treatment2PillPlacementEndDepth: "",
  treatment2CasingVolPerM: "",
  treatment2Calculated: {
    metersToTreat: "", casingVolume: "", pillToCoilTipTime: "",
    minsToPumpPill: "", prePoohTime: "", movingPumpTime: "", requiredSpeed: "",
  },
};

export default function App() {
  const [hiddenPills, setHiddenPills] = useState(() => {
    try {
      const stored = localStorage.getItem("hiddenPills");
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch {
      return new Set();
    }
  });
  useEffect(() => {
    localStorage.setItem("hiddenPills", JSON.stringify([...hiddenPills]));
  }, [hiddenPills]);

  const [collapsedSections, setCollapsedSections] = useState(() => {
    try {
      const stored = localStorage.getItem("collapsedSections");
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch {
      return new Set();
    }
  });
  useEffect(() => {
    localStorage.setItem("collapsedSections", JSON.stringify([...collapsedSections]));
  }, [collapsedSections]);
  const toggleSection = (id) => {
    setCollapsedSections((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const [form, setForm] = useState(INITIAL_FORM);
  const [copiedField, setCopiedField] = useState(null);
  const [savedJobs, setSavedJobs] = useState(() => {
    try { return JSON.parse(localStorage.getItem("savedJobs") || "[]"); }
    catch { return []; }
  });
  useEffect(() => {
    localStorage.setItem("savedJobs", JSON.stringify(savedJobs));
  }, [savedJobs]);

  function handleReset() {
    if (window.confirm("Clear all inputs and start a new job?")) setForm(INITIAL_FORM);
  }

  function handleSaveJob() {
    const name = window.prompt("Save job as:", form.wellName || "Untitled Job");
    if (!name) return;
    setSavedJobs((prev) => [
      ...prev.filter((j) => j.name !== name),
      { name, savedAt: new Date().toISOString(), form },
    ]);
  }

  function handleLoadJob(name) {
    const job = savedJobs.find((j) => j.name === name);
    if (job) setForm({ ...INITIAL_FORM, ...job.form });
  }

  function handleDeleteJob(name) {
    setSavedJobs((prev) => prev.filter((j) => j.name !== name));
  }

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
        coilDisplacementPerM: displacementPerM.toFixed(2),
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
        coilDisplacementPerM2: displacementPerM.toFixed(2),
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
        yieldStrength80Percent: Math.round(load80Percent / 2.248).toLocaleString("en-US"),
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

  // Total coil displacement at depth
  useEffect(() => {
    const dispPerM = Number(form.coilDisplacementPerM);
    const depth = Number(form.coilDepth);
    if (
      form.coilDisplacementPerM !== "" &&
      form.coilDepth !== "" &&
      !Number.isNaN(dispPerM) &&
      !Number.isNaN(depth) &&
      dispPerM > 0 &&
      depth > 0
    ) {
      setForm((prev) => ({
        ...prev,
        coilTotalDisplacement: ((dispPerM * depth) / 1000).toFixed(2),
      }));
    } else {
      setForm((prev) => ({ ...prev, coilTotalDisplacement: "" }));
    }
  }, [form.coilDisplacementPerM, form.coilDepth]);

  // Buoyed coil weight at depth
  useEffect(() => {
    const od = Number(form.tubingSize);
    const id = Number(form.pipeId);
    const depth = Number(form.coilDepth);
    const fluidDensity = Number(form.wellboreFluidWeight);
    if (od > 0 && id > 0 && depth > 0 && fluidDensity > 0 &&
        form.tubingSize !== "" && form.pipeId !== "" &&
        form.coilDepth !== "" && form.wellboreFluidWeight !== "") {
      const odM = od * 0.0254;
      const idM = id * 0.0254;
      const steelArea = (Math.PI / 4) * (odM * odM - idM * idM);
      const massPerM = steelArea * steelDensity;
      const weightInAirN = massPerM * depth * 9.81;
      const buoyancyFactor = 1 - fluidDensity / steelDensity;
      const buoyedDaN = (weightInAirN * buoyancyFactor) / 10;
      setForm((prev) => ({ ...prev, buoyedCoilWeight: Math.round(buoyedDaN).toLocaleString() }));
    } else {
      setForm((prev) => ({ ...prev, buoyedCoilWeight: "" }));
    }
  }, [form.tubingSize, form.pipeId, form.coilDepth, form.wellboreFluidWeight]);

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
      // Volume in m³: π/4 * (ID_inches * 0.0254)² * length_m
      const radiusMeters = (pipeId * 0.0254) / 2;
      const volumeM3 = Math.PI * radiusMeters * radiusMeters * totalLength;

      setForm((prev) => ({
        ...prev,
        tubingVolume: volumeM3.toFixed(2),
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
    const coilDisplacementPerM = Number(form.coilDisplacementPerM);
    const coilDisplacementPerM2 = Number(form.coilDisplacementPerM2);
    const hasLinerInputs =
      form.linerTop !== "" &&
      form.linerId !== "" &&
      !Number.isNaN(linerTop) &&
      !Number.isNaN(linerId) &&
      linerTop >= 0 &&
      linerId > 0;

    if (
      form.pumpingRate !== "" &&
      form.productionCasingId !== "" &&
      form.td !== "" &&
      form.coilDepth !== "" &&
      !Number.isNaN(pumpingRate) &&
      !Number.isNaN(productionCasingId) &&
      !Number.isNaN(td) &&
      !Number.isNaN(coilDepth) &&
      productionCasingId > 0 &&
      td > 0 &&
      pumpingRate > 0 &&
      coilDepth > 0
    ) {
      const startDepth = 0;
      const endDepth = Math.min(coilDepth, td);

      if (endDepth > startDepth) {
        let annularVolume = 0;

        if (hasLinerInputs) {
          const cappedLinerTop = Math.min(linerTop, endDepth);
          const casingLength = Math.max(0, cappedLinerTop - startDepth);
          const linerSectionStart = Math.max(startDepth, cappedLinerTop);
          const linerLength = Math.max(0, endDepth - linerSectionStart);

          const casingVolume = ((productionCasingId * productionCasingId * Math.PI) / 4 / 1550) * casingLength;
          const linerVolume = ((linerId * linerId * Math.PI) / 4 / 1550) * linerLength;
          annularVolume = casingVolume + linerVolume;
        } else {
          annularVolume = ((productionCasingId * productionCasingId * Math.PI) / 4 / 1550) * endDepth;
        }

        if (form.coilDisplacementPerM !== "" && !Number.isNaN(coilDisplacementPerM)) {
          annularVolume -= (coilDisplacementPerM * endDepth) / 1000;
        }

        if (form.coilDisplacementPerM2 !== "" && !Number.isNaN(coilDisplacementPerM2)) {
          annularVolume -= (coilDisplacementPerM2 * endDepth) / 1000;
        }

        const displacementVolume = Math.max(annularVolume, 0);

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
  }, [form.pumpingRate, form.productionCasingId, form.linerTop, form.linerId, form.td, form.coilDepth, form.coilDisplacementPerM, form.coilDisplacementPerM2]);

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
    const cushionVolumeM3 = Number(form.treatment1PillCushionVolume);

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
      const effectiveCushionVolumeM3 = form.treatment1PillCushionVolume !== "" && !Number.isNaN(cushionVolumeM3) && cushionVolumeM3 > 0
        ? Math.min(cushionVolumeM3, casingVolume)
        : 0;
      const movingVolumeM3 = Math.max(0, casingVolume - effectiveCushionVolumeM3);
      const minsToPump = form.treatment1PumpRate !== "" && !Number.isNaN(pumpRate) && pumpRate > 0
        ? (casingVolume * 1000) / pumpRate
        : "";
      // Pull speed in m/min based on moving-phase volume after optional cushion.
      const movingPumpTime = form.treatment1PumpRate !== "" && !Number.isNaN(pumpRate) && pumpRate > 0 && movingVolumeM3 > 0
        ? (movingVolumeM3 * 1000) / pumpRate
        : "";
      const pullSpeed = movingPumpTime && movingPumpTime > 0
        ? metersToTreat / movingPumpTime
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
  }, [form.treatment1TopDepth, form.treatment1BottomDepth, form.treatment1CasingVolPerM, form.treatment1PumpRate, form.treatment1PillCushionVolume]);

  // Treatment Section 2 calculations - Pill Placement
  useEffect(() => {
    const casingVolPerM = Number(form.treatment2CasingVolPerM);
    const pumpRate = Number(form.treatment2PumpRate);
    const tubingVolume = Number(form.tubingVolume);
    const pillVolumeM3 = Number(form.treatment2PillVolume);
    const pillCushionVolumeM3 = Number(form.treatment2PillCushionVolume);
    const placementStartDepth = Number(form.treatment2PillPlacementStartDepth);
    const placementEndDepth = Number(form.treatment2PillPlacementEndDepth);

    if (
      form.treatment2CasingVolPerM !== "" &&
      !Number.isNaN(casingVolPerM) &&
      casingVolPerM > 0
    ) {
      // Time values (mins): time to coil tip and tip passage duration.
      let pillToCoilTipTime = "";
      let minsToPump = "";
      let prePoohTime = "";
      let movingPumpTime = "";
      let movingPillVolumeM3 = "";

      if (
        form.treatment2PumpRate !== "" &&
        form.tubingVolume !== "" &&
        !Number.isNaN(pumpRate) &&
        !Number.isNaN(tubingVolume) &&
        pumpRate > 0 &&
        tubingVolume > 0
      ) {
        pillToCoilTipTime = (tubingVolume * 1000) / pumpRate;
      }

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

        // Time for pill front to tail to pass the coil tip (first pill at tip to fully exited tip).
        minsToPump = (pillVolumeM3 * 1000) / pumpRate;
        prePoohTime = (effectivePillCushionVolumeM3 * 1000) / pumpRate;
        movingPumpTime = (movingPillVolumeM3 * 1000) / pumpRate;
      }

      // Required trip speed from placement interval and moving pump time.
      // No cushion: moving volume equals full pill volume.
      // With cushion: moving volume equals pill volume minus cushion volume.
      let requiredSpeed = "";
      if (
        form.treatment2PillPlacementStartDepth !== "" &&
        form.treatment2PillPlacementEndDepth !== "" &&
        movingPumpTime !== "" &&
        !Number.isNaN(placementStartDepth) &&
        !Number.isNaN(placementEndDepth)
      ) {
        const placementDistance = Math.abs(placementStartDepth - placementEndDepth);
        if (placementDistance > 0 && movingPillVolumeM3 > 0) {
          requiredSpeed = placementDistance / movingPumpTime;
        }
      }

      setForm((prev) => ({
        ...prev,
        treatment2Calculated: {
          metersToTreat: "",
          casingVolume: "",
          pillToCoilTipTime: pillToCoilTipTime ? Number(pillToCoilTipTime).toFixed(2) : "",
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
          pillToCoilTipTime: "",
          minsToPumpPill: "",
          prePoohTime: "",
          movingPumpTime: "",
          requiredSpeed: "",
        },
      }));
    }
  }, [form.treatment2CasingVolPerM, form.treatment2PumpRate, form.tubingVolume, form.treatment2PillVolume, form.treatment2PillCushionVolume, form.treatment2PillPlacementStartDepth, form.treatment2PillPlacementEndDepth]);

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

  const dividerStyle = {
    height: "1px",
    background: colors.border,
    margin: "24px 0",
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

  function renderCalculatedField(label, value, unit, helperText = "", inputType = "number") {
    const copied = copiedField === label;
    function handleCopy() {
      if (!value) return;
      navigator.clipboard.writeText(value).then(() => {
        setCopiedField(label);
        setTimeout(() => setCopiedField(null), 1500);
      });
    }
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
        <div style={{position: "relative"}}>
          <input
            style={{...calculatedFieldStyle, cursor: value ? "copy" : "default", paddingRight: copied ? "36px" : undefined}}
            type={inputType}
            step="any"
            value={value}
            readOnly
            placeholder="—"
            onClick={handleCopy}
            title={value ? "Click to copy" : undefined}
          />
          {copied && (
            <span style={{position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)", fontSize: "11px", color: colors.secondary, fontWeight: "700", pointerEvents: "none"}}>
              ✓ Copied
            </span>
          )}
        </div>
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

  const treatment1CasingVolumeM3 = Number(form.treatment1Calculated.casingVolume);
  const treatment1CushionVolumeM3 = Number(form.treatment1PillCushionVolume);
  const treatment1CushionExceedsWarning =
    form.treatment1PillCushionVolume !== "" &&
    form.treatment1Calculated.casingVolume !== "" &&
    !Number.isNaN(treatment1CushionVolumeM3) &&
    treatment1CushionVolumeM3 > treatment1CasingVolumeM3;
  const treatment1NoMovingVolumeWarning =
    form.treatment1PillCushionVolume !== "" &&
    form.treatment1Calculated.casingVolume !== "" &&
    !Number.isNaN(treatment1CushionVolumeM3) &&
    treatment1CushionVolumeM3 >= treatment1CasingVolumeM3;

  return (
    <div style={pageStyle}>
      {/* STICKY METRICS BAR */}
      <div className="sticky-bar">
        <span className="sticky-bar-title">DH·CAL</span>
        {[
          { label: "Annular Vel", value: form.annularVelocity, unit: "m/min" },
          { label: "Bottoms-Up", value: form.bottomsUpTime, unit: "min" },
          { label: "Well Volume", value: form.totalWellVolume, unit: "m³" },
          { label: "Casing Volume", value: form.treatment2CasingVolPerM, unit: "m³/m" },
          { label: "Hydrostatic", value: form.hydrostaticWell, unit: "kPa" },
          { label: "Coil Capacity", value: form.tubingVolume, unit: "m³" },
          { label: "CT Displacement", value: form.coilTotalDisplacement, unit: "m³" },
          { label: "CT Velocity", value: form.tubingVelocity, unit: "m/min" },
          { label: "Coil Fill Time", value: form.tubingTravelTime, unit: "min" },
        ].filter(({ label }) => !hiddenPills.has(label)).map(({ label, value, unit }) => (
          <div key={label} className={`metric-pill${value ? " has-value" : ""}`}>
            <div className="metric-pill-header">
              <span className="metric-pill-label">{label}</span>
              <button
                className="metric-pill-remove"
                onClick={() => setHiddenPills((prev) => new Set([...prev, label]))}
                title={`Remove ${label}`}
              >✕</button>
            </div>
            <span className="metric-pill-value">{value || "—"}</span>
            <span className="metric-pill-unit">{unit}</span>
          </div>
        ))}
        {hiddenPills.size > 0 && (
          <button
            className="sticky-bar-restore"
            onClick={() => setHiddenPills(new Set())}
            title="Restore all removed pills"
          >↺ Restore</button>
        )}
      </div>
      <div style={headerStyle}>
        <div style={titleWrapStyle}>
          <h1 style={titleStyle}>DH Calculator</h1>
        </div>
        <p style={subtitleStyle}>Coil Calc for Dummies</p>
      </div>

      {/* Job Header */}
      <div style={{...sectionStyle, marginBottom: "16px"}}>
        <div style={{display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "16px"}}>
          {[
            {label: "Well Name", name: "wellName", placeholder: "e.g. Pembina 10-23"},
            {label: "Operator", name: "operator", placeholder: "e.g. Cenovus"},
            {label: "Job Date", name: "jobDate", placeholder: "", type: "date"},
          ].map(({label, name, placeholder, type}) => (
            <div key={name} style={{flex: "1", minWidth: "160px"}}>
              <label style={{...labelStyle, marginBottom: "6px", display: "block"}}>{label}</label>
              <input
                style={inputStyle}
                type={type || "text"}
                name={name}
                value={form[name]}
                placeholder={placeholder}
                onChange={handleChange}
                onFocus={(e) => { e.target.style.borderColor = colors.primary; e.target.style.boxShadow = `0 0 0 3px rgba(255,140,66,0.15)`; }}
                onBlur={(e) => { e.target.style.borderColor = colors.border; e.target.style.boxShadow = "none"; }}
              />
            </div>
          ))}
        </div>
        <div style={{display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center"}}>
          <button className="job-btn" onClick={handleReset}>↺ New Job</button>
          <button className="job-btn job-btn-primary" onClick={handleSaveJob}>Save Job</button>
          <button className="job-btn no-print" onClick={() => window.print()}>Print / PDF</button>
          {savedJobs.length > 0 && (
            <div style={{display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap"}}>
              <select
                className="job-load-select"
                defaultValue=""
                onChange={(e) => { if (e.target.value) handleLoadJob(e.target.value); e.target.value = ""; }}
              >
                <option value="">Load saved job…</option>
                {savedJobs.map((j) => (
                  <option key={j.name} value={j.name}>{j.name}</option>
                ))}
              </select>
              {savedJobs.map((j) => (
                <span key={j.name} style={{fontSize: "11px", color: colors.textSecondary, display: "flex", alignItems: "center", gap: "4px"}}>
                  {j.name}
                  <button
                    style={{background: "none", border: "none", color: colors.textSecondary, cursor: "pointer", fontSize: "10px", padding: "0 2px"}}
                    onClick={() => handleDeleteJob(j.name)}
                    title={`Delete ${j.name}`}
                  >✕</button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* STEP 1: Coil Tubing Properties */}
      <div style={sectionStyle}>
        <div style={{display: "flex", alignItems: "center", gap: "14px", marginBottom: collapsedSections.has("01") ? "0" : "20px", cursor: "pointer"}} onClick={() => toggleSection("01")}>
          <div style={stepBadgeStyle}>01</div>
          <h2 style={{...sectionTitleStyle, margin: 0}}>Coil Tubing Properties</h2>
          <span style={{marginLeft: "auto", color: colors.secondary, fontSize: "13px"}}>{collapsedSections.has("01") ? "▶" : "▼"}</span>
        </div>
        {!collapsedSections.has("01") && <>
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
        {form.coilDepth !== "" && form.td !== "" &&
          Number(form.coilDepth) > Number(form.td) && (
          <div style={warningStyle}>Coil Depth exceeds TD ({form.td} m). Check your inputs.</div>
        )}

        <div style={dividerStyle} />

        <h3 style={sectionSubtitleStyle}>Calculated Tubing Values</h3>
        <div style={gridStyle}>
          {renderCalculatedField("Coil Displacement", form.coilDisplacementPerM, "L/m")}
          {renderCalculatedField("Coil #2 Displacement", form.coilDisplacementPerM2, "L/m")}
          {renderCalculatedField("Coil Tubing Volume", form.tubingVolume, "m³")}
          {renderCalculatedField("80% Yield Strength", form.yieldStrength80Percent, "daN", "", "text")}
          {renderCalculatedField("Buoyed Coil Weight", form.buoyedCoilWeight, "daN", "Weight of coil string in wellbore fluid at depth", "text")}
        </div>
        </>}
      </div>

      {/* STEP 2: Well Geometry */}
      <div style={sectionStyle}>
        <div style={{display: "flex", alignItems: "center", gap: "14px", marginBottom: collapsedSections.has("02") ? "0" : "20px", cursor: "pointer"}} onClick={() => toggleSection("02")}>
          <div style={stepBadgeStyle}>02</div>
          <h2 style={{...sectionTitleStyle, margin: 0}}>Well Geometry</h2>
          <span style={{marginLeft: "auto", color: colors.secondary, fontSize: "13px"}}>{collapsedSections.has("02") ? "▶" : "▼"}</span>
        </div>
        {!collapsedSections.has("02") && <>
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
        </>}
      </div>

      {/* STEP 3: Fluid & Operations */}
      <div style={sectionStyle}>
        <div style={{display: "flex", alignItems: "center", gap: "14px", marginBottom: collapsedSections.has("03") ? "0" : "20px", cursor: "pointer"}} onClick={() => toggleSection("03")}>
          <div style={stepBadgeStyle}>03</div>
          <h2 style={{...sectionTitleStyle, margin: 0}}>Fluid & Operations</h2>
          <span style={{marginLeft: "auto", color: colors.secondary, fontSize: "13px"}}>{collapsedSections.has("03") ? "▶" : "▼"}</span>
        </div>
        {!collapsedSections.has("03") && <>
        <p style={sectionSubtitleStyle}>Define pumping and treatment fluids</p>
        <div style={gridStyle}>
          {renderInput("Pumping Rate", "pumpingRate", "Lpm")}
          {renderInput("Wellbore Fluid Weight", "wellboreFluidWeight", "kg/m³")}
        </div>
        </>}
      </div>

      {/* STEP 4: Treatment 1 */}
      <div style={sectionStyle}>
        <div style={{display: "flex", alignItems: "center", gap: "14px", marginBottom: collapsedSections.has("04") ? "0" : "20px", cursor: "pointer"}} onClick={() => toggleSection("04")}>
          <div style={stepBadgeStyle}>04</div>
          <h2 style={{...sectionTitleStyle, margin: 0}}>Treatment 1 - Displacement</h2>
          <span style={{marginLeft: "auto", color: colors.secondary, fontSize: "13px"}}>{collapsedSections.has("04") ? "▶" : "▼"}</span>
        </div>
        {!collapsedSections.has("04") && <>
        <p style={sectionSubtitleStyle}>Continuous displacement treatment</p>
        <div style={gridStyle}>
          {renderInput("Bottom Depth", "treatment1BottomDepth", "m")}
          {renderInput("Top Depth", "treatment1TopDepth", "m")}
          {renderInput("Pill Cushion Volume", "treatment1PillCushionVolume", "m³")}
          {renderInput("Pump Rate", "treatment1PumpRate", "Lpm")}
        </div>
        {showTreatment1DepthWarning && (
          <div style={warningStyle}>Bottom Depth must be greater than Top Depth for Treatment 1 calculations.</div>
        )}
        {treatment1CushionExceedsWarning && (
          <div style={warningStyle}>Pill Cushion Volume exceeds Treatment 1 casing volume. The moving volume is capped at zero.</div>
        )}
        {treatment1NoMovingVolumeWarning && (
          <div style={warningStyle}>No moving volume remains after the cushion volume. No pull speed is required.</div>
        )}
        <div style={dividerStyle} />
        <h3 style={sectionSubtitleStyle}>Calculated Treatment 1</h3>
        <div style={gridStyle}>
          {renderCalculatedField("Meters To Treat", form.treatment1Calculated.metersToTreat, "m")}
          {renderCalculatedField("Casing Volume", form.treatment1Calculated.casingVolume, "m³")}
          {renderCalculatedField("Pump Time", form.treatment1Calculated.minsToPumpPill, "min")}
          {renderCalculatedField("Pull Speed", form.treatment1Calculated.pullSpeed, "m/min")}
        </div>
        </>}
      </div>

      {/* STEP 5: Treatment 2 */}
      <div style={sectionStyle}>
        <div style={{display: "flex", alignItems: "center", gap: "14px", marginBottom: collapsedSections.has("05") ? "0" : "20px", cursor: "pointer"}} onClick={() => toggleSection("05")}>
          <div style={stepBadgeStyle}>05</div>
          <h2 style={{...sectionTitleStyle, margin: 0}}>Treatment 2 - Pill Placement</h2>
          <span style={{marginLeft: "auto", color: colors.secondary, fontSize: "13px"}}>{collapsedSections.has("05") ? "▶" : "▼"}</span>
        </div>
        {!collapsedSections.has("05") && <>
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
          {renderCalculatedField("Pill to Coil Tip Time", form.treatment2Calculated.pillToCoilTipTime, "min", "Time for pill to travel from surface to the coil tip")}
          {renderCalculatedField("Pill Pump Time", form.treatment2Calculated.minsToPumpPill, "min", "Time for the full pill to exit through the coil tip")}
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
        </>}
      </div>

      <div style={{height: "40px"}} />

      <div style={{display: "flex", flexDirection: "column", alignItems: "center", paddingBottom: "48px", gap: "10px"}}>
        <div style={{position: "relative", width: "34px", height: "34px"}}>
          <span className="mo-smoke smoke-1" aria-hidden="true" />
          <span className="mo-smoke smoke-2" aria-hidden="true" />
          <span className="mo-smoke smoke-3" aria-hidden="true" />
          <div className="mo-brand" style={monogramStyle}>MO</div>
        </div>
      </div>
    </div>
  );
}