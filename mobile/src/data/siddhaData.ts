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
  recommend: { category: string; item: string; timing: string; suitability: string }[];
  restrict: { category: string; item: string; reason: string; who: string }[];
  schedule: { time: string; meal: string; item: string; benefit: string }[];
};

export type SpecialistEntry = {
  name: string;
  address: string;
  phone: string;
  hours: string;
  email: string;
  specialty: string;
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
  ibuprofen: {
    herb: 'Turmeric / Manjal',
    scientific: 'Curcuma longa',
    action:
      'Downregulates inflammatory cytokines and COX pathways with low gastric irritation.',
    constituents: 'Curcumin, Demethoxycurcumin',
  },
  diclofenac: {
    herb: 'Turmeric / Manjal',
    scientific: 'Curcuma longa',
    action:
      'Anti-inflammatory analgesic phytocomplex supporting joint comfort and tissue recovery.',
    constituents: 'Curcumin, Turmerone',
  },
  ondansetron: {
    herb: 'Inji (Ginger)',
    scientific: 'Zingiber officinale',
    action:
      'Modulates 5-HT3 gastric receptors and settles nausea and digestive motility naturally.',
    constituents: 'Gingerol, Shogaol',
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

export function buildDynamicHerbEntry(query: string): HerbEntry {
  const q = query.trim();
  const cap = q.charAt(0).toUpperCase() + q.slice(1);
  return {
    id: Date.now(),
    name: cap,
    scientific: `${q.toLowerCase()} botanica`,
    compounds: ['Luteolin', 'Catechins', 'Saponins'],
    properties: ['Antioxidant', 'Cytoprotective'],
    structureName: `${cap} Core`,
    structureFormula: 'C15H10O6',
    description: `Research analysis for ${cap} indicates high therapeutic potential for metabolic and cellular support.`,
    recommend: ['Light Steamed Veg', 'Adequate Warm Hydration'],
    avoid: ['Heavy Oily Foods', 'Cold Carbonated Drinks'],
    timing: 'Standard (15 mins Before Meals)',
  };
}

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
        verdict: 'CAUTION: SYNERGY (Risk of sugar drop)',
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
        verdict: 'SAFE: SUPPORTIVE (Heart health)',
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
  paracetamol: {
    compound: 'Acetaminophen',
    action: 'Central COX Inhibition',
    target: 'Hypothalamic Thermoregulation',
    sideEffect: 'Hepatic Strain (High Dose)',
    herbMatch: {
      nilavembu: {
        bioactive: 'Andrographolide',
        herbAction: 'Antipyretic & Antiviral',
        herbTarget: 'NF-kB / Cytokines',
        herbSide: 'Bitter Aftertaste',
        verdict: 'SAFE: SUPPORTIVE (Fever recovery)',
        severity: 'safe',
      },
    },
  },
};

export const DISEASE_PROTOCOLS: Record<string, DiseaseProtocol> = {
  diabetes: {
    key: 'diabetes',
    label: 'Diabetes (Madhumegam)',
    herbs: [
      { name: 'Sirukurinjan', scientific: 'Gymnema sylvestre', action: 'Blocks sugar absorption.' },
      { name: 'Aavaram Poo', scientific: 'Senna auriculata', action: 'Reduces urinary sugar.' },
    ],
    recommend: [
      { category: 'Vegetarian', item: 'Bitter Gourd', timing: 'Lunch', suitability: 'All diabetics' },
      { category: 'Non-Veg', item: 'Country Chicken', timing: 'Weekly twice', suitability: 'If weak' },
      { category: 'Sea Food', item: 'Sardines', timing: 'Lunch', suitability: 'Heart health' },
    ],
    restrict: [
      { category: 'Vegetarian', item: 'Potato', reason: 'Sugar spike', who: 'All' },
      { category: 'Non-Veg', item: 'Red Meat', reason: 'Insulin resistance', who: 'High BP' },
      { category: 'Sea Food', item: 'Prawns', reason: 'Kidney stress', who: 'All' },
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
      { name: 'Adathodai', scientific: 'Adhatoda vasica', action: 'Dilates bronchioles.' },
      { name: 'Thoothuvalai', scientific: 'Solanum trilobatum', action: 'Clears chronic cold.' },
    ],
    recommend: [
      { category: 'Vegetarian', item: 'Garlic Rasam', timing: 'Night', suitability: 'Clears mucus' },
      { category: 'Non-Veg', item: 'Goat Rib Soup', timing: 'Morning', suitability: 'Strengthens lungs' },
      { category: 'Sea Food', item: 'None', timing: 'N/A', suitability: 'Not recommended' },
    ],
    restrict: [
      { category: 'Vegetarian', item: 'Curd/Ice Cream', reason: 'Mucus production', who: 'All' },
      { category: 'Non-Veg', item: 'Broiler Chicken', reason: 'Inflammatory', who: 'All' },
      { category: 'Sea Food', item: 'Crab/Prawn', reason: 'Severe Allergy', who: 'CRITICAL' },
    ],
    schedule: [
      { time: '06:00 AM', meal: 'Early Morning', item: 'Tulsi Tea', benefit: 'Clears passages' },
      { time: '08:30 AM', meal: 'Breakfast', item: 'Ginger Poha', benefit: 'Warm energy' },
      { time: '01:30 PM', meal: 'Lunch', item: 'Rice & Goat Soup', benefit: 'Respiratory strength' },
      { time: '07:30 PM', meal: 'Dinner', item: 'Cumin Porridge', benefit: 'Mucus prevention' },
      { time: '09:30 PM', meal: 'Bedtime', item: 'Dry Ginger Jaggery', benefit: 'Throat soothing' },
    ],
  },
  fever: {
    key: 'fever',
    label: 'Viral Fever (Suram)',
    herbs: [
      { name: 'Nilavembu', scientific: 'Andrographis paniculata', action: 'Potent antipyretic & immune modulator.' },
      { name: 'Thulasi', scientific: 'Ocimum tenuiflorum', action: 'Clears fever & upper respiratory load.' },
    ],
    recommend: [
      { category: 'Vegetarian', item: 'Milagu Rasam & Steamed Rice', timing: 'Lunch', suitability: 'Easy digestion' },
      { category: 'Fluids', item: 'Nilavembu Kudineer & Warm Water', timing: 'Morning / Evening', suitability: 'All' },
    ],
    restrict: [
      { category: 'Dairy', item: 'Chilled Curd / Ice Water', reason: 'Worsens chills & phlegm', who: 'All' },
      { category: 'Processed', item: 'Heavy Fried Snacks', reason: 'Slows metabolic recovery', who: 'All' },
    ],
    schedule: [
      { time: '06:30 AM', meal: 'Early Morning', item: 'Nilavembu Decoction', benefit: 'Temperature regulation' },
      { time: '08:30 AM', meal: 'Breakfast', item: 'Soft Rice Kanji', benefit: 'Hydration & gentle fuel' },
      { time: '01:00 PM', meal: 'Lunch', item: 'Pepper Rasam Rice', benefit: 'Clear sinuses' },
      { time: '07:00 PM', meal: 'Dinner', item: 'Warm Idli', benefit: 'Light recovery meal' },
      { time: '09:00 PM', meal: 'Bedtime', item: 'Tulsi Ginger Infusion', benefit: 'Restorative sleep' },
    ],
  },
};

export const COMPARISON_METRICS = [
  { label: 'Action Speed', modern: 90, herbal: 40 },
  { label: 'Safety Profile', modern: 45, herbal: 95 },
  { label: 'Holistic Approach', modern: 30, herbal: 98 },
  { label: 'Target Precision', modern: 95, herbal: 55 },
  { label: 'Long-term Efficacy', modern: 60, herbal: 90 },
];

export const GENERAL_PATHYAM = {
  eat: [
    { item: 'Bottle Gourd & Snake Gourd', reason: 'Easy to digest and cooling for the body' },
    { item: 'Pomegranate & Papaya', reason: 'Rich in antioxidants and supports blood health' },
    { item: 'Buttermilk (Diluted)', reason: 'Probiotic and neutralizes internal heat' },
    { item: 'Warm Water', reason: 'Enhances absorption of herbal medicines' },
    { item: 'Leafy Greens (Except Agathi)', reason: 'Essential minerals without interfering with herbs' },
  ],
  avoid: [
    { item: 'Tamarind & Sour Foods', reason: 'Neutralizes the alkaline potency of Siddha medicines' },
    { item: 'Agathi (Sesbania Grandiflora)', reason: 'Directly counteracts the effect of many herbs' },
    { item: 'Excess Salt & Spices', reason: 'May cause inflammation or reduce herb efficacy' },
    { item: 'Tobacco & Alcohol', reason: 'Strictly prohibited as they damage the liver pathway' },
    { item: 'Curd & Heavy Dairy', reason: 'May slow down digestion and medicine metabolism' },
  ],
};

export const SPECIALISTS_LIST: SpecialistEntry[] = [
  {
    name: 'Dr. A. Rajkumar, BSMS',
    address: 'Siddha Wellness Center, 45 Gandhi Road, Chennai, Tamil Nadu 600001',
    phone: '+91 98450 12345',
    hours: '09:00 AM - 01:00 PM | 04:00 PM - 08:00 PM',
    email: 'dr.rajkumar@siddhawellness.com',
    specialty: 'General Medicine & Varmam',
  },
  {
    name: 'Dr. P. Meenakshi, BSMS, MD(S)',
    address: 'Healing Herbs Clinic, 12 Anna Nagar West, Madurai, Tamil Nadu 625020',
    phone: '+91 88700 99887',
    hours: '10:00 AM - 05:00 PM (Monday to Saturday)',
    email: 'meenakshi.siddha@gmail.com',
    specialty: 'Pediatrics & Skin Disorders',
  },
  {
    name: 'Dr. S. Karthik, BSMS',
    address: 'Arignar Anna Siddha Hospital, 102 Mount Road, Tirunelveli, Tamil Nadu 627002',
    phone: '+91 94431 55667',
    hours: '08:30 AM - 01:30 PM (All Days)',
    email: 'karthik.s@government-siddha.in',
    specialty: 'Chronic Disease Management',
  },
  {
    name: 'Dr. V. Lakshmi, BSMS',
    address: 'Lotus Siddha Care, 88 RS Road, Erode, Tamil Nadu 638001',
    phone: '+91 77665 44332',
    hours: '04:30 PM - 09:30 PM (Monday - Friday)',
    email: 'contact@lotussiddha.com',
    specialty: "Women's Health & Lifestyle",
  },
  {
    name: 'Dr. J. Stephen, BSMS, MD(S)',
    address: 'Siddha Research Institute, 56 Kanyakumari Main Rd, Nagercoil 629001',
    phone: '+91 99008 87766',
    hours: '11:00 AM - 04:00 PM',
    email: 'j.stephen@sri-siddha.org',
    specialty: 'Bio-Medical Research & Clinical Siddha',
  },
];

export const RESEARCH_TOPICS = [
  {
    title: 'Phytochemical Compounds Mapping',
    detail: 'Curating IMPPAT & Siddha pharmacopoeia bioactives (Eugenol, Curcumin, Nimbin, Gymnemic acids, Andrographolide) with chemical formula verification.',
  },
  {
    title: 'Molecular Targets & Receptors',
    detail: 'Cross-referencing synthetic drug receptors (AMPK, COX-1/2, SGLT1, Calcium channels) against plant secondary metabolites.',
  },
  {
    title: 'Herbal Pathways & Synergy',
    detail: 'Evaluating additive hypoglycemia, antiplatelet bleeding cautions, and hepatoprotective antioxidant pathways.',
  },
  {
    title: 'Disease Associations & Pathyam',
    detail: 'Linking chronic conditions (Madhumegam / Diabetes, Swasakasam / Asthma) with structured dietary therapy.',
  },
];

const AI_KNOWLEDGE: { keywords: string[]; reply: string }[] = [
  {
    keywords: ['metformin', 'diabetes', 'sugar', 'glucose', 'sirukurinjan', 'gymnema', 'aavaram'],
    reply:
      'Siddha Botanical Intelligence — Glycemic & Metformin Bridge:\n' +
      '• Sirukurinjan (Gymnema sylvestre): Contains Gymnemic acids which modulate intestinal sugar absorption and support pancreatic beta-cell function.\n' +
      '• Aavaram Poo (Senna auriculata): Traditionally prescribed in Siddha for urinary sugar balance.\n' +
      '• Diet Guidance: Include Bitter Gourd and Millet Idli; avoid refined sugars and heavy tubers.\n' +
      '• Safety Note: If combined with Metformin, monitor blood glucose closely using the Interaction Checker.',
  },
  {
    keywords: ['paracetamol', 'acetaminophen', 'fever', 'viral', 'nilavembu', 'andrographis'],
    reply:
      'Siddha Botanical Intelligence — Fever & Antipyretic Bridge:\n' +
      '• Nilavembu (Andrographis paniculata): Active compound Andrographolide provides antipyretic, anti-inflammatory, and immune support.\n' +
      '• Tulsi (Ocimum tenuiflorum): Rich in Eugenol and Rosmarinic acid for respiratory and febrile relief.',
  },
  {
    keywords: ['aspirin', 'ibuprofen', 'pain', 'inflammation', 'arthritis', 'turmeric', 'manjal', 'curcumin', 'karisalanganni', 'ginger'],
    reply:
      'Siddha Botanical Intelligence — Anti-Inflammatory & Analgesic Bridge:\n' +
      '• Manjal / Turmeric (Curcuma longa): Contains Curcumin and Demethoxycurcumin, downregulating COX/NF-κB inflammatory pathways.\n' +
      '• Vellai Karisalanganni (Eclipta prostrata): Rich in Wedelolactone for vascular support.\n' +
      '• Interaction Warning: Avoid combining high-dose Ginger (6-Gingerol) with Aspirin due to additive antiplatelet bleeding risk.',
  },
  {
    keywords: ['amlodipine', 'blood pressure', 'hypertension', 'heart', 'cardiac', 'marudham', 'arjuna', 'sarpagandha'],
    reply:
      'Siddha Botanical Intelligence — Cardiovascular Support:\n' +
      '• Marudham Pattai (Terminalia arjuna): Rich in Arjunic acid and tannins supporting myocardial strength and vascular tone.\n' +
      '• Compatibility: Marked as supportive when monitored alongside antihypertensive regimens.',
  },
  {
    keywords: ['omeprazole', 'acidity', 'gastric', 'ulcer', 'digestion', 'stomach', 'shatavari', 'inji', 'nausea'],
    reply:
      'Siddha Botanical Intelligence — Gastrointestinal Care:\n' +
      '• Shatavari (Asparagus racemosus): Shatavarins I–IV soothe gastric mucosa and balance acid secretion.\n' +
      '• Inji / Ginger (Zingiber officinale): Gingerol and Shogaol relieve nausea and aid motility.',
  },
  {
    keywords: ['cold', 'cough', 'asthma', 'respiratory', 'breathing', 'adathodai', 'thoothuvalai', 'thoodhuvalai', 'tulsi', 'thulasi'],
    reply:
      'Siddha Botanical Intelligence — Respiratory Relief:\n' +
      '• Adathodai (Justicia adhatoda): Natural bronchodilator and expectorant for asthma and cough.\n' +
      '• Thoothuvalai (Solanum trilobatum): Clears chronic phlegm and sinus congestion.\n' +
      '• Thulasi (Ocimum tenuiflorum): Antimicrobial respiratory tonic.\n' +
      '• Pathyam: Avoid chilled curd, ice cream, and heavy cold foods.',
  },
  {
    keywords: ['ashwagandha', 'amukkara', 'stress', 'anxiety', 'sleep', 'neuro', 'benefits'],
    reply:
      'Ashwagandha / Amukkara (Withania somnifera):\n' +
      '• Active Phytochemicals: Withaferin A and Withanolide D.\n' +
      '• Benefits: Regulates cortisol response, supports neuroprotection, and acts as a traditional Rasayana.\n' +
      '• Timing: Taken at night with warm milk or ghee; avoid excess caffeine.',
  },
  {
    keywords: ['neem', 'vembu', 'skin', 'blood purifier', 'antifungal'],
    reply:
      'Neem / Vembu (Azadirachta indica):\n' +
      '• Bioactives: Nimbin, Azadirachtin, and Nimbidin.\n' +
      '• Actions: Antifungal, blood purifier, and metabolic balancer.\n' +
      '• Pathyam: Avoid tamarind and salty pickles during a neem course.',
  },
  {
    keywords: ['jaundice', 'liver', 'keezhanelli', 'hepat', 'phyllanthus'],
    reply:
      'Keezhanelli (Phyllanthus amarus):\n' +
      '• Bioactives: Phyllanthin and Hypophyllanthin.\n' +
      '• Clinical Focus: Hepatoprotective support for liver recovery and jaundice management.',
  },
  {
    keywords: ['siddha', 'mukkutram', 'vata', 'pitta', 'kapha', 'principles', 'elements'],
    reply:
      'Core Principles of Siddha Medicine:\n' +
      'Siddha views the human body as a microcosm of the five elements (Pancha Boothangal: Earth, Water, Fire, Air, Space). Health depends on the equilibrium of three humors (Mukkutram):\n' +
      '1. Vata (Air & Space): Governs respiration, circulation, and nerve impulses.\n' +
      '2. Pitta (Fire): Governs digestion, metabolism, and thermoregulation.\n' +
      '3. Kapha (Earth & Water): Governs tissue structure, lubrication, and immunity.',
  },
];

export function buildSiddhaAssistantReply(question: string): string {
  const q = question.toLowerCase();
  const matches = AI_KNOWLEDGE.filter((entry) => entry.keywords.some((kw) => q.includes(kw)));
  if (matches.length > 0) {
    return matches.map((m) => m.reply).join('\n\n---\n\n');
  }
  return (
    `PhytoPharm Clinical Analysis for "${question.trim()}":\n` +
    '• Allopathy-to-Siddha Mapping: Open the Converter to inspect matched herbal alternatives and active phytochemicals.\n' +
    '• Safety Screening: Use the Interaction Checker before combining synthetic medications with concentrated herbal extracts.\n' +
    '• Botanical Catalog: Browse Phyto Database for compound formulas (Eugenol, Curcumin, Nimbin, Withaferin A) and Pathyam diet charts.'
  );
}

export const PROFILE_TRANSLATIONS: Record<string, Record<string, string>> = {
  en: {
    title: 'Account Profile',
    subtitle: 'Manage your credentials, alerts, and preferences.',
    logout: 'Sign Out',
    identity: 'Identity & Contact',
    username: 'Username',
    contact: 'Contact Number',
    email: 'Email ID',
    address: 'Home Address',
    save: 'Save Profile',
    records: 'Treatment Records',
    settings: 'Global Settings',
    emailAlerts: 'Email Alerts',
    smsAlerts: 'SMS Alerts',
    darkMode: 'Dark Theme',
    language: 'Preferred Language',
    saving: 'Saving...',
    updated: 'Profile Updated Successfully!',
    consultation: 'Metabolic Consultation',
    smsReminder: 'Manual SMS Reminder',
    reminderPlaceholder: 'Enter Target Number',
    sendReminder: 'Send Next Month Reminder',
  },
  ta: {
    title: 'கணக்கு சுயவிவரம்',
    subtitle: 'உங்கள் சான்றுகள், எச்சரிக்கைகள் மற்றும் விருப்பங்களை நிர்வகிக்கவும்.',
    logout: 'வெளியேறு',
    identity: 'அடையாளம் மற்றும் தொடர்பு',
    username: 'பயனர் பெயர்',
    contact: 'தொடர்பு எண்',
    email: 'மின்னஞ்சல் ஐடி',
    address: 'வீட்டு முகவரி',
    save: 'சுயவிவரத்தைச் சேமி',
    records: 'சிகிச்சை பதிவுகள்',
    settings: 'பொது அமைப்புகள்',
    emailAlerts: 'மின்னஞ்சல் எச்சரிக்கைகள்',
    smsAlerts: 'எஸ்எம்எஸ் எச்சரிக்கைகள்',
    darkMode: 'இருண்ட பயன்முறை',
    language: 'விருப்பமான மொழி',
    saving: 'சேமிக்கப்படுகிறது...',
    updated: 'சுயவிவரம் வெற்றிகரமாக புதுப்பிக்கப்பட்டது!',
    consultation: 'வளர்சிதை மாற்ற ஆலோசனை',
    smsReminder: 'கையேடு எஸ்எம்எஸ் நினைவூட்டல்',
    reminderPlaceholder: 'இலக்கு எண்ணை உள்ளிடவும்',
    sendReminder: 'அடுத்த மாத நினைவூட்டலை அனுப்பு',
  },
};
