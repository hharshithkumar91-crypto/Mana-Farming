// All-India hierarchical location options with coordinates for weather & district-aware crop advisories
export const INDIA_LOCATIONS = {
  "Andhra Pradesh": {
    "Guntur": { lat: 16.3067, lon: 80.4365, zone: "Krishna-Godavari", mandals: ["Tenali", "Mangalagiri", "Ponnur", "Prathipadu", "Tadikonda"], pinPrefix: "522" },
    "Y.S.R. Kadapa": { lat: 14.4673, lon: 78.8242, zone: "Scarce Rainfall", mandals: ["Pulivendula", "Proddatur", "Rajampet", "Jammalamadugu", "Badvel"], pinPrefix: "516" },
    "Kurnool": { lat: 15.8281, lon: 78.0373, zone: "Scarce Rainfall", mandals: ["Adoni", "Nandyal", "Yemmiganur", "Dhone", "Alur"], pinPrefix: "518" },
    "Krishna": { lat: 16.6100, lon: 80.7214, zone: "Krishna-Godavari", mandals: ["Machilipatnam", "Gudivada", "Nuzvid", "Vuyyuru", "Gannavaram"], pinPrefix: "521" },
    "Anantapur": { lat: 14.6819, lon: 77.6006, zone: "Scarce Rainfall", mandals: ["Dharmavaram", "Hindupur", "Tadipatri", "Kadiri", "Guntakal"], pinPrefix: "515" },
    "Nellore": { lat: 14.4426, lon: 79.9865, zone: "Southern Zone", mandals: ["Kavali", "Gudur", "Atmakur", "Kovur", "Sullurpeta"], pinPrefix: "524" },
  },
  "Telangana": {
    "Warangal": { lat: 17.9689, lon: 79.5941, zone: "Central Telangana", mandals: ["Hanamkonda", "Narsampet", "Parkal", "Wardhannapet", "Geesugonda"], pinPrefix: "506" },
    "Nalgonda": { lat: 17.0575, lon: 79.2684, zone: "Southern Telangana", mandals: ["Miryalaguda", "Suryapet", "Devarakonda", "Nakrekal", "Choutuppal"], pinPrefix: "508" },
    "Karimnagar": { lat: 18.4386, lon: 79.1288, zone: "Northern Telangana", mandals: ["Jagtial", "Peddapalli", "Huzurabad", "Manthani", "Sircilla"], pinPrefix: "505" },
    "Nizamabad": { lat: 18.6725, lon: 78.0941, zone: "Northern Telangana", mandals: ["Bodhan", "Armoor", "Kamareddy", "Balkonda", "Banswada"], pinPrefix: "503" },
    "Khammam": { lat: 17.2473, lon: 80.1514, zone: "Central Telangana", mandals: ["Madhira", "Sathupalli", "Wyra", "Kalluru", "Kothagudem"], pinPrefix: "507" },
    "Hyderabad": { lat: 17.3850, lon: 78.4867, zone: "Southern Telangana", mandals: ["Rajendranagar", "Shamshabad", "Medchal", "Ibrahimpatnam"], pinPrefix: "500" },
  },
  "Karnataka": {
    "Bengaluru Rural": { lat: 13.2846, lon: 77.6078, zone: "Eastern Dry Zone", mandals: ["Devanahalli", "Doddaballapura", "Hoskote", "Nelamangala"], pinPrefix: "562" },
    "Belagavi": { lat: 15.8497, lon: 74.4977, zone: "Northern Transition", mandals: ["Gokak", "Athani", "Chikkodi", "Bailhongal"], pinPrefix: "590" },
    "Raichur": { lat: 16.2076, lon: 77.3463, zone: "North Eastern Dry", mandals: ["Sindhanur", "Manvi", "Devadurga", "Lingasugur"], pinPrefix: "584" },
  },
  "Maharashtra": {
    "Nashik": { lat: 19.9975, lon: 73.7898, zone: "Western Maharashtra", mandals: ["Niphad", "Sinnar", "Malegaon", "Dindori"], pinPrefix: "422" },
    "Nagpur": { lat: 21.1458, lon: 79.0882, zone: "Vidarbha", mandals: ["Kamptee", "Katol", "Umred", "Ramtek"], pinPrefix: "440" },
    "Pune": { lat: 18.5204, lon: 73.8567, zone: "Western Maharashtra", mandals: ["Baramati", "Junnar", "Indapur", "Shirur"], pinPrefix: "411" },
  },
  "Tamil Nadu": {
    "Thanjavur": { lat: 10.7870, lon: 79.1378, zone: "Cauvery Delta", mandals: ["Kumbakonam", "Pattukkottai", "Orathanadu", "Papanasam"], pinPrefix: "613" },
    "Coimbatore": { lat: 11.0168, lon: 76.9558, zone: "Western Zone", mandals: ["Pollachi", "Mettupalayam", "Sulur", "Annur"], pinPrefix: "641" },
  },
  "Punjab": {
    "Ludhiana": { lat: 30.9010, lon: 75.8573, zone: "Central Plain", mandals: ["Jagraon", "Khanna", "Samrala", "Payal"], pinPrefix: "141" },
  },
  "Madhya Pradesh": {
    "Indore": { lat: 22.7196, lon: 75.8577, zone: "Malwa Plateau", mandals: ["Mhow", "Sanwer", "Depalpur", "Hatod"], pinPrefix: "452" },
  },
};

export const SOIL_TYPES = [
  "Clay loam",
  "Black cotton (Vertisol)",
  "Red sandy loam",
  "Alluvial loam",
  "Sandy loam",
  "Silty clay",
];

export const IRRIGATION_SOURCES = [
  "Canal / Tank",
  "Borewell + Drip",
  "Borewell (Flood)",
  "Rainfed only",
  "Sprinkler",
];

export function getSavedLocation() {
  try {
    const raw = JSON.parse(localStorage.getItem("mf_active_location"));
    if (raw && raw.state && raw.district) return raw;
  } catch (err) {
    console.warn("Unable to read saved farm location:", err?.message);
  }
  return {
    country: "India",
    state: "Andhra Pradesh",
    district: "Guntur",
    mandal: "Tenali",
    village: "Angalakuduru",
    pincode: "522211",
    soil: "Clay loam",
    irrigation: "Canal / Tank",
    lat: 16.3067,
    lon: 80.4365,
  };
}
