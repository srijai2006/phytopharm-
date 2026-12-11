export type ConverterEntry = {
  herb: string;
  scientific: string;
  action: string;
  constituents: string;
};

export type HerbEntry = {
  id: number;
  name: string;
  scientific: string;
  compounds: string[];
  properties: string[];
  structureName: string;
  structureFormula: string;
  description: string;
  recommend: string[];
  avoid: string[];
  timing: string;
};

export type InteractionMatch = {
  bioactive: string;
  herbAction: string;
  herbTarget: string;
  herbSide: string;
  verdict: string;
  severity: 'safe' | 'caution' | 'danger';
};

export type DrugComparisonEntry = {
  compound: string;
  action: string;
  target: string;
  sideEffect: string;
  herbMatch: Record<string, InteractionMatch>;
};

export type DiseaseProtocol = {
  key: string;
  label: string;
  herbs: { name: string; scientific: string; action: string }[];
  recommend: { category: string; item: string; timing: string }[];
  restrict: { category: string; item: string; reason: string }[];
  schedule: { time: string; meal: string; item: string; benefit: string }[];
};

export const MEDICINE_DATABASE: Record<string, ConverterEntry> = {
  metformin: {
    herb: 'Sirukurinjan (Gymnema)',
    scientific: 'Gymnema sylvestre',
    action:
      'Blocks sugar absorption in the gut and stimulates insulin secretion, matching the glycemic control of Metformin.',
    constituents: 'Gymnemic acids, Tartaric acid',
  },
  paracetamol: {
    herb: 'Nilavembu (King of Bitters)',
    scientific: 'Andrographis paniculata',
    action:
      'Potent antipyretic properties that lower body temperature and reduce viral load, similar to acetaminophen.',
    constituents: 'Andrographolide, Flavonoids',
  },
  aspirin: {
    herb: 'Vellai Karisalanganni',
    scientific: 'Eclipta prostrata',
    action:
      'Natural anti-inflammatory and vascular tonic that supports blood thinning and pain relief.',
    constituents: 'Wedelolactone, Thiophenes',
  },
  amlodipine: {
    herb: 'Marudham Pattai (Arjuna)',
    scientific: 'Terminalia arjuna',
    action:
      'Cardio-protective bark that naturally dilates blood vessels and strengthens cardiac muscles.',
    constituents: 'Arjunic acid, Tannins',
  },
  omeprazole: {
    herb: 'Shatavari (Thanniravi)',
    scientific: 'Asparagus racemosus',
    action:
      "Soothes the gastric mucosa and regulates acid secretion without disrupting the stomach's natural pH.",
    constituents: 'Shatavarin I-IV, Sarsasapogenin',
  },
  salbutamol: {
    herb: 'Adathodai (Vasaka)',
    scientific: 'Justicia adhatoda',
    action:
      'Natural bronchodilator and expectorant that relaxes airway smooth muscle and clears mucus.',
    constituents: 'Vasicine, Vasicinone',
  },
};

export const HERB_DATABASE: HerbEntry[] = [
  {
    id: 1,
    name: 'Tulsi (Holy Basil)',
    scientific: 'Ocimum tenuiflorum',
    compounds: ['Eugenol', 'Ursolic acid', 'Rosmarinic acid'],
    properties: ['Adaptogenic', 'Antimicrobial', 'Immune Booster'],
    structureName: 'Eugenol',
    structureFormula: 'C10H12O2',
    description:
      'Primary bioactive component in Tulsi, known for its potent antioxidant and respiratory relief properties.',
    recommend: ['Take with Honey for cold', 'Warm Water after consumption'],
    avoid: ['Chilled Curd & Dairy', 'Direct exposure to cold wind'],
    timing: 'Morning (Empty Stomach)',
  },
  {
    id: 2,
    name: 'Turmeric (Manjal)',
    scientific: 'Curcuma longa',
    compounds: ['Curcumin', 'Demethoxycurcumin'],
    properties: ['Anti-inflammatory', 'Antioxidant', 'Hepatoprotective'],
    structureName: 'Curcumin',
    structureFormula: 'C21H20O6',
    description: 'Global anti-inflammatory herb; curcumin is its primary medicinal marker.',
    recommend: ['Mix with Warm Milk & Black Pepper', 'Include in regular Veg diets'],
    avoid: ['Excessive White Sugar', 'Processed vegetable oils'],
    timing: 'Night (Before Sleep)',
  },
  {
    id: 3,
    name: 'Neem (Vembu)',
    scientific: 'Azadirachta indica',
    compounds: ['Nimbin', 'Azadirachtin', 'Nimbidin'],
    properties: ['Antifungal', 'Blood Purifier', 'Anti-diabetic'],
    structureName: 'Nimbin',
    structureFormula: 'C30H36O9',
    description: "The 'Village Pharmacy'; a potent blood purifier and skin-healing agent.",
    recommend: ['Consume with small amount of Jaggery', 'Take after mild breakfast'],
    avoid: ['Tamarind & Sour Foods (Strictly)', 'Salty Pickles'],
    timing: 'Morning (Post Breakfast)',
  },
  {
    id: 4,
    name: 'Ashwagandha (Amukkara)',
    scientific: 'Withania somnifera',
    compounds: ['Withaferin A', 'Withanolide D'],
    properties: ['Anxiolytic', 'Neuroprotective', 'Rejuvenative'],
    structureName: 'Withaferin A',
    structureFormula: 'C28H38O6',
    description: 'A powerful adaptogen that helps the body manage stress and anxiety.',
    recommend: ["Ghee or Warm Cow's Milk", 'Fiber-rich balanced meals'],
    avoid: ['Highly Spicy Foods', 'Caffeine & Stimulants'],
    timing: 'Night (Before Sleep)',
  },
  {
    id: 5,
    name: 'Nilavembu (Kalmegh)',
    scientific: 'Andrographis paniculata',
    compounds: ['Andrographolide', 'Neoandrographolide'],
    properties: ['Antipyretic', 'Antiviral', 'Immunomodulator'],
    structureName: 'Andrographolide',
    structureFormula: 'C20H30O5',
    description: 'Cornerstone Siddha febrile herb used in Nilavembu Kudineer for viral recovery.',
    recommend: ['Warm herbal decoction', 'Light steamed rice gruel (Kanji)'],
    avoid: ['Heavy fried food', 'Cold beverages'],
    timing: 'Morning & Evening (Before Food)',
  },
  {
    id: 6,
    name: 'Keezhanelli',
    scientific: 'Phyllanthus amarus',
    compounds: ['Phyllanthin', 'Hypophyllanthin'],
    properties: ['Hepatoprotective', 'Antiviral', 'Detoxifying'],
    structureName: 'Phyllanthin',
    structureFormula: 'C24H34O6',
    description: 'Classic Siddha liver tonic supporting hepatic regeneration and bile flow.',
    recommend: ['Buttermilk (diluted)', 'Steamed green vegetables'],
    avoid: ['Alcohol & oily foods', 'Excess salt and spice'],
    timing: 'Morning (Empty Stomach)',
  },
];

export const INTERACTION_DATABASE: Record<string, DrugComparisonEntry> = {
  metformin: {
    compound: 'Biguanide (Synthetic)',
    action: 'Inhibits Hepatic Glucose',
    target: 'AMPK Receptor',
    sideEffect: 'Lactic Acidosis',
    herbMatch: {
      sirukurinjan: {
        bioactive: 'Gymnemic Acid (Natural)',
        herbAction: 'Blocks Gut Absorption',
        herbTarget: 'SGLT1 Transporters',
        herbSide: 'Hypoglycemia',
        verdict: 'CAUTION: SYNERGY (Monitor blood glucose closely)',
        severity: 'caution',
      },
    },
  },
  amlodipine: {
    compound: 'Calcium Channel Blocker',
    action: 'Vasodilation',
    target: 'Smooth Muscle',
    sideEffect: 'Edema / Swelling',
    herbMatch: {
      'marudham pattai': {
        bioactive: 'Arjunolic Glycoside',
        herbAction: 'Myocardial Strength',
        herbTarget: 'Cardiac Cells',
        herbSide: 'Safe',
        verdict: 'SAFE: SUPPORTIVE (Cardiac health synergy)',
        severity: 'safe',
      },
    },
  },
  aspirin: {
    compound: 'Acetylsalicylic Acid',
    action: 'Inhibits COX Enzymes',
    target: 'Platelets',
    sideEffect: 'Gastric Bleeding',
    herbMatch: {
      ginger: {
        bioactive: '6-Gingerol',
        herbAction: 'Inhibits Thromboxane',
        herbTarget: 'Platelet Aggregation',
        herbSide: 'Nausea',
        verdict: 'DANGER: CLASHING (Severe bleeding risk)',
        severity: 'danger',
      },
    },
  },
};

export const DISEASE_PROTOCOLS: Record<string, DiseaseProtocol> = {
  diabetes: {
    key: 'diabetes',
    label: 'Diabetes (Madhumegam)',
    herbs: [
      { name: 'Sirukurinjan', scientific: 'Gymnema sylvestre', action: 'Blocks intestinal sugar absorption.' },
      { name: 'Aavaram Poo', scientific: 'Senna auriculata', action: 'Supports healthy urinary sugar balance.' },
    ],
    recommend: [
      { category: 'Vegetarian', item: 'Bitter Gourd', timing: 'Lunch' },
      { category: 'Non-Veg', item: 'Country Chicken', timing: 'Twice weekly' },
      { category: 'Sea Food', item: 'Sardines', timing: 'Lunch' },
    ],
    restrict: [
      { category: 'Vegetarian', item: 'Potato', reason: 'Rapid glucose spike' },
      { category: 'Non-Veg', item: 'Red Meat', reason: 'Insulin resistance' },
      { category: 'Sea Food', item: 'Prawns', reason: 'Renal stress' },
    ],
    schedule: [
      { time: '06:00 AM', meal: 'Early Morning', item: 'Fenugreek Water', benefit: 'Glucose priming' },
      { time: '08:30 AM', meal: 'Breakfast', item: 'Millet Idli', benefit: 'Slow carb release' },
      { time: '01:30 PM', meal: 'Lunch', item: 'Hand-pounded Rice & Bitter Gourd', benefit: 'Fiber optimization' },
      { time: '07:30 PM', meal: 'Dinner', item: 'Wheat Chapati & Veggies', benefit: 'Light digestion' },
      { time: '09:30 PM', meal: 'Bedtime', item: 'Turmeric Milk', benefit: 'Anti-inflammatory' },
    ],
  },
  asthma: {
    key: 'asthma',
    label: 'Asthma (Swasakasam)',
    herbs: [
      { name: 'Adathodai', scientific: 'Justicia adhatoda', action: 'Dilates bronchioles naturally.' },
      { name: 'Thoothuvalai', scientific: 'Solanum trilobatum', action: 'Clears chronic phlegm and congestion.' },
    ],
    recommend: [
      { category: 'Vegetarian', item: 'Garlic Rasam', timing: 'Night' },
      { category: 'Non-Veg', item: 'Goat Rib Soup', timing: 'Morning' },
    ],
    restrict: [
      { category: 'Vegetarian', item: 'Curd / Ice Cream', reason: 'Excess mucus production' },
      { category: 'Non-Veg', item: 'Broiler Chicken', reason: 'Inflammatory trigger' },
      { category: 'Sea Food', item: 'Crab / Prawn', reason: 'Allergic airway trigger' },
    ],
    schedule: [
      { time: '06:00 AM', meal: 'Early Morning', item: 'Tulsi Tea', benefit: 'Clears airway passages' },
      { time: '08:30 AM', meal: 'Breakfast', item: 'Ginger Poha', benefit: 'Warm digestive energy' },
      { time: '01:30 PM', meal: 'Lunch', item: 'Rice & Goat Soup', benefit: 'Respiratory nourishment' },
      { time: '07:30 PM', meal: 'Dinner', item: 'Cumin Porridge', benefit: 'Mucus prevention' },
      { time: '09:30 PM', meal: 'Bedtime', item: 'Dry Ginger & Jaggery', benefit: 'Throat soothing' },
    ],
  },
};

const AI_KNOWLEDGE: { keywords: string[]; reply: string }[] = [
  {
    keywords: ['metformin', 'diabetes', 'sugar', 'glucose', 'sirukurinjan', 'gymnema'],
    reply:
      'Siddha Glycemic Bridge:\n• Sirukurinjan (Gymnema sylvestre) contains Gymnemic acids that modulate intestinal sugar absorption.\n• Aavaram Poo (Senna auriculata) supports metabolic urinary sugar balance.\n• Safety Note: Monitor blood sugar when paired with Metformin to avoid additive hypoglycemia.',
  },
  {
    keywords: ['paracetamol', 'fever', 'viral', 'nilavembu', 'andrographis'],
    reply:
      'Siddha Febrile Bridge:\n• Nilavembu (Andrographis paniculata) provides Andrographolide for antipyretic & immune support.\n• Tulsi (Ocimum tenuiflorum) adds Eugenol and Rosmarinic acid for respiratory comfort.',
  },
  {
    keywords: ['aspirin', 'pain', 'inflammation', 'turmeric', 'manjal', 'curcumin', 'ginger'],
    reply:
      'Siddha Anti-Inflammatory Bridge:\n• Turmeric / Manjal (Curcuma longa) delivers Curcumin for COX/NF-kB modulation.\n• Warning: Avoid high-dose Ginger with Aspirin due to additive antiplatelet bleeding risk.',
  },
  {
    keywords: ['amlodipine', 'blood pressure', 'hypertension', 'heart', 'marudham', 'arjuna'],
    reply:
      'Siddha Cardiovascular Bridge:\n• Marudham Pattai (Terminalia arjuna) provides Arjunic acid and tannins that support myocardial strength and healthy vascular tone.',
  },
  {
    keywords: ['cold', 'cough', 'asthma', 'respiratory', 'adathodai', 'thoothuvalai', 'tulsi'],
    reply:
      'Siddha Respiratory Care:\n• Adathodai (Justicia adhatoda) acts as a bronchodilator & expectorant.\n• Thoothuvalai (Solanum trilobatum) clears persistent phlegm.\n• Pathyam: Avoid chilled dairy and iced drinks.',
  },
  {
    keywords: ['ashwagandha', 'stress', 'sleep', 'anxiety', 'amukkara'],
    reply:
      'Ashwagandha / Amukkara (Withania somnifera):\n• Active bioactives: Withaferin A & Withanolide D.\n• Supports stress adaptation, restorative sleep, and neuroprotection when taken at night.',
  },
];

export function buildSiddhaAssistantReply(question: string): string {
  const q = question.toLowerCase();
  const matches = AI_KNOWLEDGE.filter((entry) => entry.keywords.some((kw) => q.includes(kw)));
  if (matches.length > 0) {
    return matches.map((m) => m.reply).join('\n\n');
  }
  return (
    'PhytoPharm Siddha Botanical Engine:\n' +
    'Ask about an Allopathy drug (Metformin, Paracetamol, Aspirin, Amlodipine, Omeprazole, Salbutamol) ' +
    'or a Siddha herb/condition (Tulsi, Turmeric, Neem, Ashwagandha, Nilavembu, Keezhanelli, Diabetes, Asthma) ' +
    'to view bioactive compounds, pathyam diet rules, and interaction cautions.'
  );
}
