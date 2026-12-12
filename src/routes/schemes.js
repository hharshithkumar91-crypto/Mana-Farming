const express = require('express');
const router = express.Router();

const SCHEMES = [
  { id: 'pmkisan', name: 'PM-KISAN', desc: 'Direct income support ₹6,000/year to farmer families.', link: 'https://pmkisan.gov.in', criteria: ['Owns agricultural land', 'Annual family income < ₹2 lakh'] },
  { id: 'pmfby',   name: 'PM Fasal Bima Yojana', desc: 'Crop insurance against natural calamities, pests, disease.', link: 'https://pmfby.gov.in', criteria: ['Grows notified crops', 'Crop loan from bank'] },
  { id: 'kcc',     name: 'Kisan Credit Card', desc: 'Short-term credit up to ₹3 lakh at subsidised interest.', link: 'https://nabard.org/kcc.aspx', criteria: ['Land records in name', 'Active bank account'] },
  { id: 'enam',    name: 'eNAM', desc: 'Online platform to sell produce at transparent market prices.', link: 'https://enam.gov.in', criteria: ['Smartphone or internet access', 'Nearest mandi linked to eNAM'] },
];

router.get('/', (_, res) => res.json({ schemes: SCHEMES, disclaimer: 'Eligibility suggestions only. Verify at official portals.' }));

module.exports = router;
