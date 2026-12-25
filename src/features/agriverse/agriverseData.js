export const PLANT_PARTS = [
  {
    id: "flower",
    label: "Flower & Panicle",
    te: "పుష్పం / కంకి",
    biology: "Reproductive organs (anthers, stigma, ovary) where pollination and fertilization initiate grain or fruit set.",
    fieldCheck: "Extreme heat (>35°C), heavy rain, or boron deficiency during flowering causes flower drop and poor seed set.",
    careTip: "Avoid foliar pesticide sprays during peak morning bee/pollinator activity; keep root moisture steady.",
  },
  {
    id: "fruit",
    label: "Fruit, Pod & Grain",
    te: "కాయ / ధాన్యం",
    biology: "Ripened ovary storing starch, protein, or oil reserves transported from leaves (source-to-sink translocation).",
    fieldCheck: "Uneven irrigation during pod or fruit fill leads to cracking, shrivelled grain, or blossom-end rot.",
    careTip: "Withhold excess nitrogen near maturity and dry harvested grain to safe storage moisture (10–14%).",
  },
  {
    id: "leaves",
    label: "Leaves & Canopy",
    te: "ఆకులు",
    biology: "Photosynthesis engines capturing sunlight through chlorophyll while regulating water loss via stomata.",
    fieldCheck: "Yellowing in older leaves often signals mobile nutrient shortage (N/K); upper leaf chlorosis points to Fe/Zn/S.",
    careTip: "Maintain recommended row spacing so air circulates freely and fungal humidity does not build up.",
  },
  {
    id: "stem",
    label: "Stem & Vascular System",
    te: "కాండం",
    biology: "Xylem vessels lift water and dissolved minerals upward; phloem distributes sugars from leaves to roots and grain.",
    fieldCheck: "Stem borer tunnelling or wilt fungi block vascular flow, causing sudden flagging even in moist soil.",
    careTip: "Inspect stem bases early and avoid mechanical injury during inter-cultivation.",
  },
  {
    id: "roots",
    label: "Root System & Rhizosphere",
    te: "వేరు వ్యవస్థ",
    biology: "Anchors the crop, absorbs water and nutrients through root hairs, and hosts beneficial mycorrhizae and Rhizobium.",
    fieldCheck: "Waterlogged or compacted soil starves roots of oxygen, halting nutrient uptake within 24–48 hours.",
    careTip: "Incorporate compost/FYM and open drainage channels before heavy monsoon showers.",
  },
  {
    id: "soil_horizon",
    label: "Soil Cross-Section (0–60 cm)",
    te: "నేల పొరలు",
    biology: "Topsoil (0–15 cm) holds humus and microbes; subsoil (15–45 cm) buffers moisture; deeper parent layer shapes drainage.",
    fieldCheck: "Hardpans below 20 cm restrict taproots in cotton, red gram, and orchards.",
    careTip: "Sample zig-zag across 0–15 cm before sowing for an accurate Soil Health Card report.",
  },
];

export const AGRO_INSTITUTIONS = {
  "Andhra Pradesh": [
    { name: "ANGRAU (Lam, Guntur)", focus: "Chilli, Cotton, Pulses, and Vyavasaya Panchangam calendars" },
    { name: "ICAR-IIOPR / Regional stations", focus: "Horticulture, Paddy, and Coastal delta water management" },
  ],
  "Telangana": [
    { name: "PJTSAU (Rajendranagar, Hyderabad)", focus: "Vanakalam & Yasangi crop advisories, Rice & Turmeric" },
    { name: "ICAR-IIRR & ICAR-CRIDA", focus: "Rice research and rainfed dryland contingency planning" },
  ],
  "Karnataka": [
    { name: "UAS Bengaluru & Raichur", focus: "Ragi, pulses, dryland farming, and drip fertigation" },
    { name: "ICAR-IIHR (Hessaraghatta)", focus: "Vegetable hybrids (Arka series) and fruit crops" },
  ],
  "Maharashtra": [
    { name: "ICAR-CICR (Nagpur)", focus: "Cotton IPM, Pink Bollworm monitoring, HDPS cultivation" },
    { name: "MPKV (Rahuri)", focus: "Onion, pomegranate, grape, and Western Ghats horticulture" },
  ],
  "Tamil Nadu": [
    { name: "TNAU (Coimbatore) & TRRI Aduthurai", focus: "Cauvery Delta paddy, millets, and coconut systems" },
  ],
  "Punjab": [
    { name: "PAU (Ludhiana)", focus: "Direct-seeded rice, wheat rotation, and residue management" },
  ],
  "Madhya Pradesh": [
    { name: "ICAR-IISR (Indore)", focus: "Soybean, pulses, and Malwa plateau black-soil systems" },
  ],
};

export const SIMULATOR_CROPS = [
  { id: "paddy", name: "Paddy (Rice)", baseWaterMm: 1200, durationDays: 130, droughtTolerance: "Low" },
  { id: "maize", name: "Maize (Corn)", baseWaterMm: 560, durationDays: 105, droughtTolerance: "Medium" },
  { id: "groundnut", name: "Groundnut", baseWaterMm: 460, durationDays: 110, droughtTolerance: "Medium-High" },
  { id: "redgram", name: "Red Gram (Toor)", baseWaterMm: 400, durationDays: 165, droughtTolerance: "High" },
  { id: "chilli", name: "Chilli", baseWaterMm: 620, durationDays: 165, droughtTolerance: "Medium" },
  { id: "ragi", name: "Finger Millet (Ragi)", baseWaterMm: 360, durationDays: 105, droughtTolerance: "High" },
];

const IRRIGATION_FACTORS = {
  drip: { label: "Drip Irrigation", waterMultiplier: 0.62, efficiencyLabel: "High (saves ~35–40% applied water)" },
  sprinkler: { label: "Sprinkler", waterMultiplier: 0.78, efficiencyLabel: "Moderate-High" },
  flood: { label: "Surface / Furrow Flood", waterMultiplier: 1.0, efficiencyLabel: "Standard baseline" },
  rainfed: { label: "Rainfed Only", waterMultiplier: 0.0, efficiencyLabel: "Depends fully on rainfall distribution" },
};

const RAINFALL_FACTORS = {
  normal: { label: "Normal Monsoon", supplyMm: 650, stressNote: "Balanced moisture expected if drainage is maintained." },
  deficit: { label: "Deficit (-25% Rain)", supplyMm: 440, stressNote: "Higher moisture stress risk during flowering; mulch & protective irrigation advised." },
  excess: { label: "Heavy Spells (+25% Rain)", supplyMm: 860, stressNote: "Waterlogging & fungal leaf/root risk rises; clear field drainage channels." },
};

/**
 * Computes transparent educational scenario metrics to compare two farming choices.
 * Never claims guaranteed yields or market profits.
 */
export function simulateScenario({
  cropId = "groundnut",
  irrigationMethod = "drip",
  rainfallAssumption = "normal",
  sowingTiming = "timely",
}) {
  const crop = SIMULATOR_CROPS.find((c) => c.id === cropId) || SIMULATOR_CROPS[0];
  const irr = IRRIGATION_FACTORS[irrigationMethod] || IRRIGATION_FACTORS.drip;
  const rain = RAINFALL_FACTORS[rainfallAssumption] || RAINFALL_FACTORS.normal;

  const totalWaterDemandMm = Math.round(crop.baseWaterMm * (irr.waterMultiplier || 1));
  const netIrrigationGapMm = Math.max(0, totalWaterDemandMm - Math.round(rain.supplyMm * 0.65));

  let moistureRisk = "Low";
  if (irrigationMethod === "rainfed" && rainfallAssumption === "deficit" && crop.droughtTolerance === "Low") {
    moistureRisk = "Very High";
  } else if (netIrrigationGapMm > 350 || (rainfallAssumption === "deficit" && crop.droughtTolerance !== "High")) {
    moistureRisk = "Moderate-High";
  } else if (rainfallAssumption === "excess" && crop.id !== "paddy") {
    moistureRisk = "Drainage / Waterlogging Risk";
  }

  const timingNote =
    sowingTiming === "delayed"
      ? "Delayed sowing (>2 weeks past local KVK window) often exposes flowering to heat or pest peaks."
      : "Timely sowing within the district KVK window improves establishment and lowers pest pressure.";

  return {
    cropName: crop.name,
    durationDays: crop.durationDays,
    droughtTolerance: crop.droughtTolerance,
    irrigationLabel: irr.label,
    irrigationEfficiency: irr.efficiencyLabel,
    rainfallLabel: rain.label,
    estimatedWaterRequirementMm: totalWaterDemandMm,
    estimatedSupplementalNeedMm: irrigationMethod === "rainfed" ? 0 : netIrrigationGapMm,
    moistureRisk,
    riskExplanation: `${rain.stressNote} ${timingNote}`,
  };
}

const ROTATION_PLANS = {
  paddy: [
    { season: "Season 1 (Kharif)", crop: "Paddy (Oryza sativa)", benefit: "Main cereal food crop during monsoon moisture" },
    { season: "Season 2 (Rice Fallow / Rabi)", crop: "Black Gram or Green Gram (Vigna spp.)", benefit: "Fixes atmospheric nitrogen and uses residual soil moisture" },
    { season: "Season 3 (Summer / Rotation)", crop: "Groundnut or Sesame", benefit: "Breaks paddy stem borer and sheath blight cycles" },
  ],
  cotton: [
    { season: "Season 1 (Kharif)", crop: "Cotton (Gossypium hirsutum)", benefit: "Deep-rooted fibre cash crop; terminate by Dec for Pink Bollworm control" },
    { season: "Season 2 (Rabi / Intercrop)", crop: "Red Gram or Chickpea", benefit: "Legume root nodules replenish soil nitrogen" },
    { season: "Season 3 (Next Kharif)", crop: "Maize or Sorghum (Jowar)", benefit: "Rotates away from Malvaceae pests and adds organic residue" },
  ],
  chilli: [
    { season: "Season 1 (Kharif-Rabi)", crop: "Chilli (Capsicum annuum)", benefit: "High-value spice crop; avoid continuous Solanaceae planting" },
    { season: "Season 2 (Follow-up)", crop: "Maize or Finger Millet (Ragi)", benefit: "Reduces soil-borne wilt and thrips carryover" },
    { season: "Season 3 (Soil Restorer)", crop: "Green Gram / Sunnhemp Green Manure", benefit: "Rebuilds organic humus before the next vegetable/spice cycle" },
  ],
  default: [
    { season: "Season 1 (Main)", crop: "Cereal / Millet (Maize, Sorghum, or Ragi)", benefit: "Primary grain/fodder harvest with fibrous topsoil roots" },
    { season: "Season 2 (Legume)", crop: "Red Gram, Black Gram, or Green Gram", benefit: "Biological nitrogen fixation via Rhizobium bacteria" },
    { season: "Season 3 (Oilseed)", crop: "Groundnut (Arachis hypogaea)", benefit: "Diversifies market income and breaks cereal pest buildup" },
  ],
};

/**
 * Returns an evidence-based 3-season crop rotation sequence pairing cereals/cash crops
 * with nitrogen-fixing pulses and pest-breaking rotations.
 */
export function buildRotationSequence(primaryCropId = "paddy") {
  const steps = ROTATION_PLANS[primaryCropId] || ROTATION_PLANS.default;
  return {
    primaryCropId,
    steps,
    principle: "Alternating botanical families (Poaceae / Solanaceae / Malvaceae -> Fabaceae legumes) lowers soil-borne disease pressure and cuts nitrogen fertilizer waste.",
  };
}
