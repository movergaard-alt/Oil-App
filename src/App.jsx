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
    wall: "",
    grade: "",
    pipeId: "",
    totalLength: "",
    coilDepth: "",
    // Well/Geometry
    fluidLevel: "",
    productionCasingId: "",
    linerTop: "",
    linerId: "",
    td: "",
    tvd: "",
    // Fluid/Operations
    pumpingRate: "",
    treatmentFluidWeight: "",
    wellboreFluidWeight: "",
    trippingSpeed: "",
    bottomHolePressure: "",
    // Calculated outputs
    yieldStrength80Percent: "",
    annularVelocity: "",
    tubingVelocity: "",
    bottomHolePressurePsi: "",
    hydrostaticWell: "",
    hydrostaticWellPsi: "",
    tubingVolume: "",
    totalWellVolume: "",
    wellVolumeFluidLevel: "",
    tubingTravelTime: "",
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
    treatment2TopDepth: "",
    treatment2BottomDepth: "",
    treatment2PillVolume: "",
    treatment2CasingVolPerM: "",
    treatment2PullSpeed: "",
    treatment2Calculated: {
      metersToTreat: "",
      casingVolume: "",
      minsToPumpPill: "",
      pullSpeed: "",
    },
  });

  const [pipeIdManualOverride, setPipeIdManualOverride] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handlePipeIdChange(e) {
    setPipeIdManualOverride(true);
    setForm((prev) => ({
      ...prev,
      pipeId: e.target.value,
    }));
  }

  useEffect(() => {
    const tubingSize = Number(form.tubingSize);
    const wall = Number(form.wall);

    if (
      !pipeIdManualOverride &&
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

    if (!pipeIdManualOverride && (form.tubingSize === "" || form.wall === "")) {
      setForm((prev) => ({
        ...prev,
        pipeId: "",
      }));
    }
  }, [form.tubingSize, form.wall, pipeIdManualOverride]);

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

  function renderCalculatedField(label, value, unit) {
    return (
      <div style={fieldStyle}>
        <label>
          {label} {unit ? `(${unit})` : ""}
        </label>
        <input
          style={{...inputStyle, backgroundColor: "#e8e8e8", cursor: "not-allowed"}}
          type="number"
          step="any"
          value={value}
          readOnly
          placeholder="Auto-calculated"
        />
      </div>
    );
  }

  // Annular Velocity calculation
  useEffect(() => {
    const pumpingRate = Number(form.pumpingRate);
    const productionCasingId = Number(form.productionCasingId);
    const tubingSize = Number(form.tubingSize);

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
      const annularArea = casingArea - tubingArea;
      const annularVel = (pumpingRate / 1000) / annularArea;

      setForm((prev) => ({
        ...prev,
        annularVelocity: annularVel > 0 ? annularVel.toFixed(2) : "",
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        annularVelocity: "",
      }));
    }
  }, [form.pumpingRate, form.productionCasingId, form.tubingSize]);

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

  // Bottom hole pressure PSI conversion
  useEffect(() => {
    const bhp = Number(form.bottomHolePressure);

    if (form.bottomHolePressure !== "" && !Number.isNaN(bhp)) {
      const bhpPsi = bhp / 6.895;
      setForm((prev) => ({
        ...prev,
        bottomHolePressurePsi: bhpPsi.toFixed(2),
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        bottomHolePressurePsi: "",
      }));
    }
  }, [form.bottomHolePressure]);

  // Hydrostatic pressure in well
  useEffect(() => {
    const tvd = Number(form.tvd);
    const fluidLevel = Number(form.fluidLevel);
    const wellboreFluidWeight = Number(form.wellboreFluidWeight);
    const treatmentFluidWeight = Number(form.treatmentFluidWeight);

    if (
      form.tvd !== "" &&
      form.fluidLevel !== "" &&
      form.wellboreFluidWeight !== "" &&
      form.treatmentFluidWeight !== "" &&
      !Number.isNaN(tvd) &&
      !Number.isNaN(fluidLevel) &&
      !Number.isNaN(wellboreFluidWeight) &&
      !Number.isNaN(treatmentFluidWeight)
    ) {
      const hydroWell = ((tvd - fluidLevel) * wellboreFluidWeight * 0.00981);
      const hydroWellPsi = ((tvd - fluidLevel) * treatmentFluidWeight * 0.00981) / 6.895;

      setForm((prev) => ({
        ...prev,
        hydrostaticWell: hydroWell.toFixed(2),
        hydrostaticWellPsi: hydroWellPsi.toFixed(2),
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        hydrostaticWell: "",
        hydrostaticWellPsi: "",
      }));
    }
  }, [form.tvd, form.fluidLevel, form.wellboreFluidWeight, form.treatmentFluidWeight]);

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

    if (
      form.productionCasingId !== "" &&
      form.linerTop !== "" &&
      form.linerId !== "" &&
      form.td !== "" &&
      !Number.isNaN(productionCasingId) &&
      !Number.isNaN(linerTop) &&
      !Number.isNaN(linerId) &&
      !Number.isNaN(td)
    ) {
      const casingAreaVolume = ((productionCasingId * productionCasingId * Math.PI) / 4 / 1550) * linerTop;
      const linerAreaVolume = ((linerId * linerId * Math.PI) / 4 / 1550) * (td - linerTop);
      const totalVolume = casingAreaVolume + linerAreaVolume;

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
  }, [form.productionCasingId, form.linerTop, form.linerId, form.td]);

  // Well volume at fluid level
  useEffect(() => {
    const productionCasingId = Number(form.productionCasingId);
    const fluidLevel = Number(form.fluidLevel);
    const linerTop = Number(form.linerTop);
    const linerId = Number(form.linerId);
    const td = Number(form.td);

    if (
      form.productionCasingId !== "" &&
      form.fluidLevel !== "" &&
      form.linerTop !== "" &&
      form.linerId !== "" &&
      form.td !== "" &&
      !Number.isNaN(productionCasingId) &&
      !Number.isNaN(fluidLevel) &&
      !Number.isNaN(linerTop) &&
      !Number.isNaN(linerId) &&
      !Number.isNaN(td)
    ) {
      const casingAreaVolume = ((productionCasingId * productionCasingId * Math.PI) / 4 / 1550) * (linerTop - fluidLevel);
      const linerAreaVolume = ((linerId * linerId * Math.PI) / 4 / 1550) * (td - linerTop);
      const totalVolume = casingAreaVolume + linerAreaVolume;

      setForm((prev) => ({
        ...prev,
        wellVolumeFluidLevel: totalVolume.toFixed(2),
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        wellVolumeFluidLevel: "",
      }));
    }
  }, [form.productionCasingId, form.fluidLevel, form.linerTop, form.linerId, form.td]);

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
      !Number.isNaN(casingVolPerM)
    ) {
      const metersToTreat = bottomDepth - topDepth;
      const casingVolume = metersToTreat * casingVolPerM;
      const minsToPump = form.treatment1PumpRate !== "" && !Number.isNaN(pumpRate) && pumpRate > 0
        ? (casingVolume * 1000) / pumpRate
        : "";
      const pullSpeed = form.treatment1PumpRate !== "" && !Number.isNaN(pumpRate) && pumpRate > 0
        ? (metersToTreat * casingVolPerM) / pumpRate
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

  // Treatment Section 2 calculations
  useEffect(() => {
    const topDepth = Number(form.treatment2TopDepth);
    const bottomDepth = Number(form.treatment2BottomDepth);
    const casingVolPerM = Number(form.treatment2CasingVolPerM);
    const pumpRate = Number(form.treatment2PullSpeed);

    if (
      form.treatment2TopDepth !== "" &&
      form.treatment2BottomDepth !== "" &&
      form.treatment2CasingVolPerM !== "" &&
      !Number.isNaN(topDepth) &&
      !Number.isNaN(bottomDepth) &&
      !Number.isNaN(casingVolPerM)
    ) {
      const metersToTreat = bottomDepth - topDepth;
      const casingVolume = metersToTreat * casingVolPerM;
      const minsToPump = form.treatment2PullSpeed !== "" && !Number.isNaN(pumpRate) && pumpRate > 0
        ? (casingVolume * 1000) / pumpRate
        : "";

      setForm((prev) => ({
        ...prev,
        treatment2Calculated: {
          metersToTreat: metersToTreat.toFixed(2),
          casingVolume: casingVolume.toFixed(4),
          minsToPumpPill: minsToPump ? minsToPump.toFixed(2) : "",
          pullSpeed: metersToTreat.toFixed(2),
        },
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        treatment2Calculated: {
          metersToTreat: "",
          casingVolume: "",
          minsToPumpPill: "",
          pullSpeed: "",
        },
      }));
    }
  }, [form.treatment2TopDepth, form.treatment2BottomDepth, form.treatment2CasingVolPerM, form.treatment2PullSpeed]);

  function resetPipeIdToAuto() {
    setPipeIdManualOverride(false);
  }

  // Color Palette - Professional Dark Theme with Titanium Branding
  const colors = {
    darkBg: "#0f1419",      // Dark background
    darkCard: "#1a1f2e",    // Card/section background
    darkCardAlt: "#242b3d", // Alternate card background
    primary: "#ff8c42",     // Titanium orange - primary accent
    secondary: "#00d4ff",   // Cyan - secondary accent
    textPrimary: "#e8eaed", // Light text
    textSecondary: "#9ca3af", // Dimmed text
    border: "#2d3748",      // Border color
    borderHover: "#ff8c42", // Border on hover
    accentGold: "#fbbf24",  // Gold accent
  };

  const pageStyle = {
    padding: "40px 20px",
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
    fontSize: "36px",
    fontWeight: "700",
    background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})`,
    backgroundClip: "text",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    margin: "0 0 8px 0",
    letterSpacing: "-0.5px",
  };

  const subtitleStyle = {
    fontSize: "16px",
    color: colors.textSecondary,
    margin: 0,
    fontWeight: "400",
  };

  const sectionStyle = {
    marginBottom: "32px",
    padding: "28px",
    border: `1px solid ${colors.border}`,
    borderRadius: "16px",
    background: colors.darkCard,
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
    transition: "all 0.3s ease",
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
    padding: "12px 14px",
    fontSize: "16px",
    border: `1.5px solid ${colors.border}`,
    borderRadius: "10px",
    fontFamily: "inherit",
    backgroundColor: "rgba(255, 140, 66, 0.05)",
    color: colors.primary,
    cursor: "not-allowed",
    outline: "none",
    boxSizing: "border-box",
    borderLeft: `4px solid ${colors.primary}`,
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

  function renderInput(label, name, unit) {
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
    );
  }

  function renderDatalistInput(label, name, unit, listId, options) {
    return (
      <div style={fieldStyle}>
        <label style={labelStyle}>
          {label}
          {unit && <span style={unitStyle}>{unit}</span>}
        </label>
        <input
          style={inputStyle}
          list={listId}
          name={name}
          value={form[name]}
          onChange={handleChange}
          placeholder="Select or type"
          onFocus={(e) => {
            e.target.style.borderColor = colors.primary;
            e.target.style.boxShadow = `0 0 0 3px rgba(255, 140, 66, 0.15)`;
          }}
          onBlur={(e) => {
            e.target.style.borderColor = colors.border;
            e.target.style.boxShadow = "none";
          }}
        />
        <datalist id={listId}>
          {options.map((option) => (
            <option key={option} value={option} />
          ))}
        </datalist>
      </div>
    );
  }

  function renderCalculatedField(label, value, unit) {
    return (
      <div style={fieldStyle}>
        <label style={labelStyle}>
          {label}
          {unit && <span style={unitStyle}>{unit}</span>}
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

  return (
    <div style={pageStyle}>
      <div style={headerStyle}>
        <h1 style={titleStyle}>DH Calculator</h1>
        <p style={subtitleStyle}>Deep Hole Treatment Analysis Platform</p>
      </div>

      {/* STEP 1: Tubing Properties */}
      <div style={sectionStyle}>
        <div style={{display: "flex", alignItems: "center", marginBottom: "20px"}}>
          <h2 style={{...sectionTitleStyle, margin: 0}}>Tubing Properties</h2>
        </div>
        <p style={sectionSubtitleStyle}>Define your tubing characteristics</p>
        <div style={gridStyle}>
          {renderDatalistInput(
            "Tubing size",
            "tubingSize",
            "in",
            "tubing-size-options",
            tubingSizeOptions
          )}
          {renderDatalistInput(
            "Wall thickness",
            "wall",
            "in",
            "wall-options",
            wallOptions
          )}
          {renderDatalistInput(
            "Grade",
            "grade",
            "",
            "grade-options",
            gradeOptions
          )}
          {renderInput("Total length of tubing", "totalLength", "m")}
        </div>

        <div style={dividerStyle} />

        <h3 style={sectionSubtitleStyle}>Calculated Tubing Values</h3>
        <div style={gridStyle}>
          <div style={fieldStyle}>
            <label style={labelStyle}>
              Pipe ID
              <span style={unitStyle}>in</span>
            </label>
            <input
              style={calculatedFieldStyle}
              type="number"
              step="any"
              name="pipeId"
              value={form.pipeId}
              onChange={handlePipeIdChange}
              placeholder="Auto-calculated"
            />
          </div>
          {renderCalculatedField("80% Yield Strength", form.yieldStrength80Percent, "daN")}
        </div>
      </div>

      {/* STEP 2: Well Geometry */}
      <div style={sectionStyle}>
        <div style={{display: "flex", alignItems: "center", marginBottom: "20px"}}>
          <h2 style={{...sectionTitleStyle, margin: 0}}>Well Geometry</h2>
        </div>
        <p style={sectionSubtitleStyle}>Specify your well dimensions</p>
        <div style={gridStyle}>
          {renderInput("Fluid level", "fluidLevel", "m")}
          {renderInput("Production casing ID", "productionCasingId", "in")}
          {renderInput("Liner top", "linerTop", "m")}
          {renderInput("Liner ID", "linerId", "in")}
          {renderInput("TD", "td", "m")}
          {renderInput("TVD", "tvd", "m")}
          {renderInput("Coil depth", "coilDepth", "m")}
        </div>
      </div>

      {/* STEP 3: Fluid & Operations */}
      <div style={sectionStyle}>
        <div style={{display: "flex", alignItems: "center", marginBottom: "20px"}}>
          <h2 style={{...sectionTitleStyle, margin: 0}}>Fluid & Operations</h2>
        </div>
        <p style={sectionSubtitleStyle}>Define pumping and treatment fluids</p>
        <div style={gridStyle}>
          {renderInput("Pumping rate", "pumpingRate", "Lpm")}
          {renderInput("Treatment Fluid Weight", "treatmentFluidWeight", "kg/m³")}
          {renderInput("Wellbore Fluid Weight", "wellboreFluidWeight", "kg/m³")}
          {renderInput("Bottom hole pressure", "bottomHolePressure", "kPa")}
          {renderInput("Tripping Speed", "trippingSpeed", "m/min")}
        </div>
      </div>

      {/* KEY METRICS SUMMARY */}
      {form.tubingVolume && (
        <div style={summaryContainerStyle}>
          <h2 style={{...sectionTitleStyle, margin: 0, color: colors.secondary}}>Key Metrics Summary</h2>
          <p style={sectionSubtitleStyle}>Essential values for coil tubing operations</p>
          <div style={gridStyle}>
            {renderCalculatedField("Tubing Volume", form.tubingVolume, "m³")}
            {renderCalculatedField("Annular Velocity", form.annularVelocity, "m/min")}
            {renderCalculatedField("Total Well Volume", form.totalWellVolume, "m³")}
            {renderCalculatedField("Tubing Velocity", form.tubingVelocity, "m/min")}
            {renderCalculatedField("Hydrostatic - Well PSI", form.hydrostaticWellPsi, "PSI")}
          </div>
        </div>
      )}

      {/* RESULTS 1: Analysis Results */}
      <div style={sectionStyle}>
        <div style={{display: "flex", alignItems: "center", marginBottom: "20px"}}>
          <h2 style={{...sectionTitleStyle, margin: 0}}>Analysis Results</h2>
        </div>
        <p style={sectionSubtitleStyle}>Real-time calculations based on your inputs</p>

        <div style={resultContainerStyle}>
          <h3 style={{fontSize: "14px", margin: "0 0 12px 0", color: colors.primary, fontWeight: "700"}}>Velocities</h3>
          <div style={gridStyle}>
            {renderCalculatedField("Annular Velocity", form.annularVelocity, "m/min")}
            {renderCalculatedField("Tubing Velocity", form.tubingVelocity, "m/min")}
          </div>
        </div>

        <div style={{marginTop: "16px", ...resultContainerStyle}}>
          <h3 style={{fontSize: "14px", margin: "0 0 12px 0", color: colors.primary, fontWeight: "700"}}>Pressures</h3>
          <div style={gridStyle}>
            {renderCalculatedField("Bottom hole pressure", form.bottomHolePressurePsi, "PSI")}
            {renderCalculatedField("Hydrostatic - Well", form.hydrostaticWell, "kPa")}
            {renderCalculatedField("Hydrostatic - Well PSI", form.hydrostaticWellPsi, "PSI")}
          </div>
        </div>

        <div style={{marginTop: "16px", ...resultContainerStyle}}>
          <h3 style={{fontSize: "14px", margin: "0 0 12px 0", color: colors.primary, fontWeight: "700"}}>Volumes & Times</h3>
          <div style={gridStyle}>
            {renderCalculatedField("Tubing Volume", form.tubingVolume, "m³")}
            {renderCalculatedField("Total Well Volume", form.totalWellVolume, "m³")}
            {renderCalculatedField("Well Volume @ Fluid Level", form.wellVolumeFluidLevel, "m³")}
            {renderCalculatedField("Tubing Travel Time", form.tubingTravelTime, "mins")}
          </div>
        </div>
      </div>

      {/* STEP 4: Treatment Section 1 */}
      <div style={sectionStyle}>
        <div style={{display: "flex", alignItems: "center", marginBottom: "20px"}}>
          <h2 style={{...sectionTitleStyle, margin: 0}}>Treatment Section 1</h2>
        </div>
        <p style={sectionSubtitleStyle}>Primary treatment zone</p>
        <div style={gridStyle}>
          {renderInput("Top depth", "treatment1TopDepth", "m")}
          {renderInput("Bottom depth", "treatment1BottomDepth", "m")}
          {renderInput("Pump rate", "treatment1PumpRate", "Lpm")}
          {renderInput("Casing volume per meter", "treatment1CasingVolPerM", "m³/m")}
        </div>

        <div style={dividerStyle} />

        <h3 style={sectionSubtitleStyle}>Calculated Treatment 1</h3>
        <div style={gridStyle}>
          {renderCalculatedField("Meters to treat", form.treatment1Calculated.metersToTreat, "m")}
          {renderCalculatedField("Casing volume", form.treatment1Calculated.casingVolume, "m³")}
          {renderCalculatedField("Mins to pump pill", form.treatment1Calculated.minsToPumpPill, "mins")}
          {renderCalculatedField("Pull speed", form.treatment1Calculated.pullSpeed, "m/min")}
        </div>
      </div>

      {/* STEP 5: Treatment Section 2 */}
      <div style={sectionStyle}>
        <div style={{display: "flex", alignItems: "center", marginBottom: "20px"}}>
          <h2 style={{...sectionTitleStyle, margin: 0}}>Treatment Section 2</h2>
        </div>
        <p style={sectionSubtitleStyle}>Secondary treatment zone</p>
        <div style={gridStyle}>
          {renderInput("Top depth", "treatment2TopDepth", "m")}
          {renderInput("Bottom depth", "treatment2BottomDepth", "m")}
          {renderInput("Pill volume", "treatment2PillVolume", "m³")}
          {renderInput("Casing volume per meter", "treatment2CasingVolPerM", "m³/m")}
          {renderInput("Pull speed", "treatment2PullSpeed", "m/min")}
        </div>

        <div style={dividerStyle} />

        <h3 style={sectionSubtitleStyle}>Calculated Treatment 2</h3>
        <div style={gridStyle}>
          {renderCalculatedField("Meters to treat", form.treatment2Calculated.metersToTreat, "m")}
          {renderCalculatedField("Casing volume", form.treatment2Calculated.casingVolume, "m³")}
          {renderCalculatedField("Mins to pump pill", form.treatment2Calculated.minsToPumpPill, "mins")}
        </div>
      </div>

      <div style={{height: "40px"}} />
    </div>
  );
}