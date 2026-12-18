import AgriInfoItem from '../models/AgriInfoItem.js';

export const AGRI_INFO_SEED_ITEMS = [
  // 1. CROPS & CROP RECOMMENDATIONS
  {
    section: 'crops',
    title: 'Paddy (Sona Masoori / MTU-1010)',
    category: 'Kharif',
    summary:
      'Staple cereal crop well-suited for deltaic and irrigated lowland fields with good water retention.',
    isSampleData: true,
    dataLabel: 'Reference Crop Guide',
    tags: ['paddy', 'rice', 'kharif', 'rabi', 'alluvial', 'clay'],
    details: {
      seasons: ['Kharif', 'Rabi'],
      soilTypes: ['Alluvial', 'Clay', 'Loamy'],
      waterRequirement: 'High',
      durationDays: '120–135 days',
      idealTempC: '22°C – 34°C',
      expectedYield: '22–28 quintals / acre (illustrative)',
      sowingTips:
        'Use healthy certified seeds; maintain 2–3 cm standing water after transplanting and adopt alternate wetting and drying to save water.',
      harvestTips:
        'Harvest when 80–85% of panicles turn golden yellow and dry grains to 14% moisture before storage.',
    },
  },
  {
    section: 'crops',
    title: 'Desi & Hybrid Tomato',
    category: 'Vegetables',
    summary:
      'High-demand vegetable crop suited to well-drained loamy or red soils with drip irrigation.',
    isSampleData: true,
    dataLabel: 'Reference Crop Guide',
    tags: ['tomato', 'vegetable', 'drip', 'red', 'loamy'],
    details: {
      seasons: ['Kharif', 'Rabi', 'Zaid'],
      soilTypes: ['Loamy', 'Red', 'Alluvial'],
      waterRequirement: 'Medium',
      durationDays: '70–90 days',
      idealTempC: '18°C – 30°C',
      expectedYield: '100–150 quintals / acre (illustrative)',
      sowingTips:
        'Raise seedlings in pro-trays for 25 days; transplant on raised beds with mulching to reduce weed pressure and moisture loss.',
      harvestTips:
        'Pick at breaker to pink stage for distant transport, or fully red for local direct-to-consumer sale.',
    },
  },
  {
    section: 'crops',
    title: 'Guntur Chilli (Mirchi)',
    category: 'Spices',
    summary:
      'Major commercial spice crop thriving in warm climates and fertile black or loamy soils.',
    isSampleData: true,
    dataLabel: 'Reference Crop Guide',
    tags: ['chilli', 'spice', 'black', 'loamy', 'kharif'],
    details: {
      seasons: ['Kharif', 'Rabi'],
      soilTypes: ['Black', 'Loamy', 'Red'],
      waterRequirement: 'Medium',
      durationDays: '150–180 days',
      idealTempC: '20°C – 32°C',
      expectedYield: '18–25 quintals dry chilli / acre (illustrative)',
      sowingTips:
        'Avoid waterlogging; install yellow/blue sticky traps early to monitor thrips and mites.',
      harvestTips:
        'Harvest bright red ripe pods in 3–4 pickings and sun-dry cleanly on tarpaulins or raised trays.',
    },
  },
  {
    section: 'crops',
    title: 'Groundnut (Peanut)',
    category: 'Oilseeds',
    summary:
      'Nitrogen-fixing oilseed legume ideal for light red, sandy, and well-aerated loamy soils.',
    isSampleData: true,
    dataLabel: 'Reference Crop Guide',
    tags: ['groundnut', 'oilseed', 'red', 'sandy', 'rainfed'],
    details: {
      seasons: ['Kharif', 'Rabi', 'Zaid'],
      soilTypes: ['Red', 'Sandy', 'Loamy'],
      waterRequirement: 'Low',
      durationDays: '100–120 days',
      idealTempC: '24°C – 33°C',
      expectedYield: '8–12 quintals / acre (illustrative)',
      sowingTips:
        'Treat seeds with Rhizobium culture; apply gypsum at flowering stage (40–45 DAS) to improve pod filling.',
      harvestTips:
        'Harvest when inner shell surface shows dark veins and dry pods promptly to prevent aflatoxin buildup.',
    },
  },
  {
    section: 'crops',
    title: 'Cotton (Medium-Long Staple)',
    category: 'Cash Crops',
    summary:
      'Deep-rooted fiber crop suited to moisture-retentive black cotton soils under rainfed or supplemental irrigation.',
    isSampleData: true,
    dataLabel: 'Reference Crop Guide',
    tags: ['cotton', 'black', 'kharif', 'rainfed'],
    details: {
      seasons: ['Kharif'],
      soilTypes: ['Black', 'Alluvial', 'Clay'],
      waterRequirement: 'Medium',
      durationDays: '150–175 days',
      idealTempC: '21°C – 35°C',
      expectedYield: '10–14 quintals / acre (illustrative)',
      sowingTips:
        'Sow with the onset of steady monsoon rains; maintain border crops and pheromone traps for bollworm monitoring.',
      harvestTips:
        'Pick dry, fully opened bolls during mid-morning after dew evaporates to maintain clean lint quality.',
    },
  },
  {
    section: 'crops',
    title: 'Green Gram (Moong)',
    category: 'Pulses',
    summary:
      'Short-duration pulse crop that enriches soil nitrogen and fits well between main Kharif and Rabi seasons.',
    isSampleData: true,
    dataLabel: 'Reference Crop Guide',
    tags: ['moong', 'pulses', 'zaid', 'rabi', 'drought-tolerant'],
    details: {
      seasons: ['Kharif', 'Rabi', 'Zaid'],
      soilTypes: ['Loamy', 'Red', 'Black', 'Sandy'],
      waterRequirement: 'Low',
      durationDays: '60–70 days',
      idealTempC: '25°C – 35°C',
      expectedYield: '4–6 quintals / acre (illustrative)',
      sowingTips:
        'Needs minimal irrigation; ensure good drainage as standing water damages roots.',
      harvestTips:
        'Harvest when 80% of pods turn black/brown to minimize shattering losses.',
    },
  },
  {
    section: 'crops',
    title: 'Maize (Corn)',
    category: 'Grains',
    summary:
      'Versatile grain and fodder crop adaptable across Kharif and Rabi seasons in well-drained soils.',
    isSampleData: true,
    dataLabel: 'Reference Crop Guide',
    tags: ['maize', 'corn', 'grains', 'fodder', 'loamy'],
    details: {
      seasons: ['Kharif', 'Rabi'],
      soilTypes: ['Loamy', 'Alluvial', 'Red', 'Black'],
      waterRequirement: 'Medium',
      durationDays: '95–115 days',
      idealTempC: '20°C – 32°C',
      expectedYield: '20–26 quintals / acre (illustrative)',
      sowingTips:
        'Critical irrigation stages are knee-high, tasseling, and grain-filling; monitor early for Fall Armyworm.',
      harvestTips:
        'Harvest when husks dry and kernels develop a black layer at the base.',
    },
  },
  {
    section: 'crops',
    title: 'Turmeric (Curcuma longa)',
    category: 'Spices',
    summary:
      'Long-duration rhizome spice crop well-suited to well-drained red loamy and alluvial soils with partial organic mulch.',
    isSampleData: true,
    dataLabel: 'Reference Crop Guide',
    tags: ['turmeric', 'spice', 'rhizome', 'loamy', 'laterite'],
    details: {
      seasons: ['Kharif'],
      soilTypes: ['Loamy', 'Red', 'Laterite', 'Alluvial'],
      waterRequirement: 'High',
      durationDays: '210–240 days',
      idealTempC: '20°C – 32°C',
      expectedYield: '20–25 quintals cured / acre (illustrative)',
      sowingTips:
        'Plant disease-free seed rhizomes on raised beds and mulch immediately with green leaves or straw.',
      harvestTips:
        'Harvest when leaves turn yellow and dry down; cure and dry rhizomes evenly.',
    },
  },

  // 2. WEATHER INFORMATION (EXPLICITLY LABELED SAMPLE / DEMO DATA)
  {
    section: 'weather',
    title: 'Coastal Delta Zone (Sample Snapshot)',
    category: 'Humid Coastal',
    summary:
      'Sample seasonal reference showing warm daytime conditions, moderate-to-high humidity, and evening breeze patterns.',
    isSampleData: true,
    dataLabel: 'Sample / Demo Weather Data (Not Live)',
    tags: ['coastal', 'delta', 'paddy', 'humidity', 'sample'],
    details: {
      region: 'Coastal Andhra & Delta Districts (Sample)',
      conditionLabel: 'Partly Cloudy & Humid (Sample)',
      tempRange: '24°C – 32°C (Sample)',
      humidity: '68% – 82% (Sample)',
      rainfallOutlook: 'Light isolated showers possible (Sample)',
      wind: '12–18 km/h SE (Sample)',
      advisory:
        'Avoid foliar spraying during breezy afternoon hours. Check field drainage channels before any forecasted rain.',
    },
  },
  {
    section: 'weather',
    title: 'Rayalaseema & Semi-Arid Belt (Sample Snapshot)',
    category: 'Semi-Arid',
    summary:
      'Sample dry-zone advisory emphasizing morning drip scheduling and moisture conservation mulching.',
    isSampleData: true,
    dataLabel: 'Sample / Demo Weather Data (Not Live)',
    tags: ['semi-arid', 'dry', 'drip', 'groundnut', 'sample'],
    details: {
      region: 'Rayalaseema / Interior Dry Zone (Sample)',
      conditionLabel: 'Clear Sky & Warm (Sample)',
      tempRange: '22°C – 35°C (Sample)',
      humidity: '38% – 54% (Sample)',
      rainfallOutlook: 'Dry conditions expected (Sample)',
      wind: '10–15 km/h W (Sample)',
      advisory:
        'Run drip irrigation early morning or late evening to reduce evaporation losses; maintain organic mulch around vegetable rows.',
    },
  },
  {
    section: 'weather',
    title: 'Deccan Black Soil Plateau (Sample Snapshot)',
    category: 'Plateau / Moderate',
    summary:
      'Sample mild plateau weather snapshot suitable for vegetable picking, intercultural weeding, and grain drying.',
    isSampleData: true,
    dataLabel: 'Sample / Demo Weather Data (Not Live)',
    tags: ['plateau', 'black soil', 'cotton', 'chilli', 'sample'],
    details: {
      region: 'Deccan & Telangana Plateau (Sample)',
      conditionLabel: 'Mild & Sunny (Sample)',
      tempRange: '19°C – 30°C (Sample)',
      humidity: '45% – 62% (Sample)',
      rainfallOutlook: 'Low rainfall probability (Sample)',
      wind: '8–14 km/h NE (Sample)',
      advisory:
        'Favorable window for harvesting mature produce and sun-drying grains/pods; watch night temperatures for sensitive nursery seedlings.',
    },
  },
  {
    section: 'weather',
    title: 'Northern Alluvial Plains (Sample Snapshot)',
    category: 'Sub-Tropical Plains',
    summary:
      'Sample cool morning and mild afternoon weather profile suitable for Rabi vegetables and winter cereals.',
    isSampleData: true,
    dataLabel: 'Sample / Demo Weather Data (Not Live)',
    tags: ['plains', 'rabi', 'wheat', 'vegetables', 'sample'],
    details: {
      region: 'Alluvial River Plains (Sample)',
      conditionLabel: 'Cool Morning / Clear Day (Sample)',
      tempRange: '14°C – 26°C (Sample)',
      humidity: '52% – 70% (Sample)',
      rainfallOutlook: 'Dry with light morning mist (Sample)',
      wind: '6–12 km/h NW (Sample)',
      advisory:
        'Apply light irrigation during late morning if frost risk is anticipated; monitor leafy crops for early morning dew-borne blight.',
    },
  },

  // 3. MARKET PRICE INFORMATION (EXPLICITLY LABELED SAMPLE / DEMO REFERENCE)
  {
    section: 'market_prices',
    title: 'Desi & Hybrid Tomato (Sample Reference)',
    category: 'Vegetables',
    summary:
      'Illustrative sample mandi price range for fresh Grade-A tomatoes. Verify live rates on e-NAM/Agmarknet before sale.',
    isSampleData: true,
    dataLabel: 'Sample / Demo Price Data (Not Live)',
    tags: ['tomato', 'vegetables', 'mandi', 'sample'],
    details: {
      commodity: 'Tomato (Grade A)',
      sampleMarket: 'Tirupati / Madanapalle (Sample Reference)',
      unit: '₹ / kg',
      minPrice: 28,
      maxPrice: 46,
      modalPrice: 38,
      trend: 'Steady (Sample)',
      note: 'Sample reference only — actual mandi rates vary daily by grade and arrivals.',
    },
  },
  {
    section: 'market_prices',
    title: 'Sona Masoori Paddy (Sample Reference)',
    category: 'Grains',
    summary:
      'Illustrative sample wholesale reference for dry Sona Masoori paddy per quintal.',
    isSampleData: true,
    dataLabel: 'Sample / Demo Price Data (Not Live)',
    tags: ['paddy', 'rice', 'grains', 'quintal', 'sample'],
    details: {
      commodity: 'Paddy (Sona Masoori)',
      sampleMarket: 'Tenali / Vijayawada (Sample Reference)',
      unit: '₹ / Quintal',
      minPrice: 2150,
      maxPrice: 2480,
      modalPrice: 2320,
      trend: 'Seasonal Firmness (Sample)',
      note: 'Sample reference only — moisture content (<=14%) strongly affects procurement grade.',
    },
  },
  {
    section: 'market_prices',
    title: 'Dry Red Chilli — Teja Variety (Sample Reference)',
    category: 'Spices',
    summary:
      'Illustrative sample spice market benchmark for clean, stemless or stemmed dry chillies.',
    isSampleData: true,
    dataLabel: 'Sample / Demo Price Data (Not Live)',
    tags: ['chilli', 'spices', 'guntur', 'sample'],
    details: {
      commodity: 'Dry Red Chilli (Teja)',
      sampleMarket: 'Guntur Yard (Sample Reference)',
      unit: '₹ / Quintal',
      minPrice: 14500,
      maxPrice: 18200,
      modalPrice: 16400,
      trend: 'Moderate Demand (Sample)',
      note: 'Sample reference only — color value and low moisture command higher bids.',
    },
  },
  {
    section: 'market_prices',
    title: 'Banganapalli Mango (Sample Reference)',
    category: 'Fruits',
    summary:
      'Illustrative sample orchard fruit rate for sorted, bruise-free seasonal mangoes.',
    isSampleData: true,
    dataLabel: 'Sample / Demo Price Data (Not Live)',
    tags: ['mango', 'fruits', 'orchard', 'sample'],
    details: {
      commodity: 'Mango (Banganapalli)',
      sampleMarket: 'Nuzvid / Vijayawada (Sample Reference)',
      unit: '₹ / kg',
      minPrice: 65,
      maxPrice: 115,
      modalPrice: 90,
      trend: 'Seasonal Rise (Sample)',
      note: 'Sample reference only — direct retail crates often yield higher realizations than bulk lots.',
    },
  },
  {
    section: 'market_prices',
    title: 'Turmeric Finger — Polished (Sample Reference)',
    category: 'Spices',
    summary:
      'Illustrative sample reference for cured and polished turmeric fingers.',
    isSampleData: true,
    dataLabel: 'Sample / Demo Price Data (Not Live)',
    tags: ['turmeric', 'spices', 'sample'],
    details: {
      commodity: 'Turmeric (Finger)',
      sampleMarket: 'Duggirala / Nizamabad (Sample Reference)',
      unit: '₹ / Quintal',
      minPrice: 11200,
      maxPrice: 14400,
      modalPrice: 12800,
      trend: 'Steady (Sample)',
      note: 'Sample reference only — check local APMC bulletins for official daily rates.',
    },
  },
  {
    section: 'market_prices',
    title: 'Groundnut Pods (Sample Reference)',
    category: 'Oilseeds',
    summary:
      'Illustrative sample oilseed benchmark for well-dried groundnut pods.',
    isSampleData: true,
    dataLabel: 'Sample / Demo Price Data (Not Live)',
    tags: ['groundnut', 'oilseeds', 'sample'],
    details: {
      commodity: 'Groundnut Pods',
      sampleMarket: 'Kurnool / Anantapur (Sample Reference)',
      unit: '₹ / Quintal',
      minPrice: 5600,
      maxPrice: 6650,
      modalPrice: 6150,
      trend: 'Steady (Sample)',
      note: 'Sample reference only — shelling percentage determines final buyer pricing.',
    },
  },

  // 4. FARMING TIPS & RESOURCES
  {
    section: 'tips',
    title: 'Soil Testing Before Every Crop Cycle',
    category: 'Soil Health',
    summary:
      'Testing soil pH, organic carbon, and NPK prevents over-fertilization and lowers input costs by 15–20%.',
    isSampleData: true,
    dataLabel: 'Reference Farming Guide',
    tags: ['soil', 'testing', 'npk', 'organic carbon'],
    details: {
      bestTiming: '3–4 weeks prior to sowing',
      steps: [
        'Collect 8–10 V-shaped sub-samples from 15 cm depth across each uniform field plot.',
        'Mix thoroughly in a clean bucket, quarter down to ~500 g, and dry in shade.',
        'Submit to the nearest Krishi Vigyan Kendra (KVG/KVK) or State Soil Testing Lab.',
        'Apply lime or gypsum only if Soil Health Card results show acidic or sodic pH.',
      ],
    },
  },
  {
    section: 'tips',
    title: 'Drip Irrigation & Mulching Water-Saving Practices',
    category: 'Irrigation & Water',
    summary:
      'Combining drip laterals with straw or biodegradable mulch cuts water usage and keeps root zones cooler.',
    isSampleData: true,
    dataLabel: 'Reference Farming Guide',
    tags: ['drip', 'mulch', 'water', 'irrigation'],
    details: {
      bestTiming: 'Throughout crop vegetative & flowering stages',
      steps: [
        'Flush drip mainlines and sub-mains every 10–15 days to prevent emitter clogging.',
        'Irrigate during early morning or evening hours to minimize evaporation.',
        'Cover soil around vegetable beds with 5–7 cm paddy straw or dried leaves.',
        'Avoid continuous flooding around stem collars to reduce root rot.',
      ],
    },
  },
  {
    section: 'tips',
    title: 'Integrated Pest Management (IPM) First Steps',
    category: 'Pest & Disease Prevention',
    summary:
      'Scout fields weekly using traps and beneficial insects before turning to chemical sprays.',
    isSampleData: true,
    dataLabel: 'Reference Farming Guide',
    tags: ['ipm', 'pests', 'traps', 'scouting'],
    details: {
      bestTiming: 'Weekly from 15 days after sowing/transplanting',
      steps: [
        'Install 4–5 pheromone traps per acre for borers and 8–10 yellow/blue sticky traps for sucking pests.',
        'Plant marigold or maize border rows to attract beneficial predators.',
        'Remove and destroy virus-infected plants early before whiteflies or aphids spread.',
        'Spray only when pest population crosses Economic Threshold Level (ETL).',
      ],
    },
  },
  {
    section: 'tips',
    title: 'Post-Harvest Grading & Clean Storage',
    category: 'Post-Harvest & Storage',
    summary:
      'Simple sorting, shade pre-cooling, and moisture control improve shelf life and direct buyer trust.',
    isSampleData: true,
    dataLabel: 'Reference Farming Guide',
    tags: ['harvest', 'grading', 'storage', 'shelf life'],
    details: {
      bestTiming: 'Immediately after harvest',
      steps: [
        'Harvest vegetables during cooler early morning hours and keep crates in shade.',
        'Separate bruised, overripe, or pest-damaged produce from Grade-A lots.',
        'Use ventilated plastic crates instead of tightly packed sacks for soft fruits and tomatoes.',
        'Store dried grains on wooden pallets away from damp walls.',
      ],
    },
  },

  // 5. FERTILIZER & PESTICIDE INFORMATION
  {
    section: 'inputs',
    title: 'Vermicompost & Enriched FYM',
    category: 'Organic Fertilizers',
    summary:
      'Slow-release organic nutrient source that boosts beneficial soil microbes and water-holding capacity.',
    isSampleData: true,
    dataLabel: 'Reference Input Guide',
    tags: ['vermicompost', 'organic', 'fym', 'soil'],
    details: {
      targetCrops: 'All vegetables, fruits, spices, and field crops',
      usageGuideline:
        'Apply 1.5–2 tons well-decomposed compost or 500–800 kg vermicompost per acre during final land preparation.',
      precautions:
        'Ensure farmyard manure is fully composted (not fresh) to avoid weed seeds, root heat, and white grubs.',
    },
  },
  {
    section: 'inputs',
    title: 'Balanced NPK (19:19:19 / Basal DAP & MOP)',
    category: 'NPK & Micronutrients',
    summary:
      'Primary macronutrients supporting root establishment (P), vegetative growth (N), and fruit quality/disease resilience (K).',
    isSampleData: true,
    dataLabel: 'Reference Input Guide',
    tags: ['npk', 'urea', 'dap', 'potash', 'fertilizer'],
    details: {
      targetCrops: 'Paddy, maize, cotton, tomato, chilli',
      usageGuideline:
        'Split nitrogen applications into 2–3 doses matching basal, vegetative, and flowering stages based on soil test recommendations.',
      precautions:
        'Avoid excessive urea top-dressing, which causes soft succulent foliage and attracts aphids, BPH, and fungal blights.',
    },
  },
  {
    section: 'inputs',
    title: 'Neem Oil (Azadirachtin 1500 ppm)',
    category: 'Bio-Pesticides',
    summary:
      'Botanical antifeedant and repellent effective against early-stage aphids, whiteflies, thrips, and leaf miners.',
    isSampleData: true,
    dataLabel: 'Reference Input Guide',
    tags: ['neem', 'bio-pesticide', 'organic', 'whitefly', 'aphids'],
    details: {
      targetCrops: 'Tomato, okra, brinjal, chilli, cotton, pulses',
      usageGuideline:
        'Dilute 3–5 ml per liter of water and spray thoroughly on the underside of leaves during late afternoon.',
      precautions:
        'Do not spray under harsh midday sun to prevent leaf scorching; shake mixture periodically during spraying.',
    },
  },
  {
    section: 'inputs',
    title: 'Trichoderma viride / Pseudomonas Bio-Agent',
    category: 'Bio-Pesticides',
    summary:
      'Beneficial fungal/bacterial biocontrol agents that protect seeds and roots against soil-borne wilt and damping-off.',
    isSampleData: true,
    dataLabel: 'Reference Input Guide',
    tags: ['trichoderma', 'biocontrol', 'seed treatment', 'wilt'],
    details: {
      targetCrops: 'Pulses, tomato, chilli, groundnut, turmeric',
      usageGuideline:
        'Use 5–10 g per kg seed for seed treatment, or mix 2 kg with 100 kg moist compost and incubate in shade for 7 days before field application.',
      precautions:
        'Never mix bio-agents directly with chemical fungicides in the same tank or seed batch.',
    },
  },
  {
    section: 'inputs',
    title: 'Crop Protection Chemical Spray Safety',
    category: 'Crop Protection',
    summary:
      'Essential handling, label-reading, and pre-harvest interval (PHI) guidelines whenever synthetic pesticides are used.',
    isSampleData: true,
    dataLabel: 'Reference Input Guide',
    tags: ['pesticide', 'safety', 'phi', 'ppe'],
    details: {
      targetCrops: 'All horticultural and field crops',
      usageGuideline:
        'Use only CIBRC-approved formulations at label-recommended dosage; rotate modes of action to prevent pest resistance.',
      precautions:
        'Always wear gloves, mask, and eye protection; respect the Pre-Harvest Interval (PHI) before harvesting produce for the market, and avoid spraying during active bee foraging hours.',
    },
  },

  // 6. GOVERNMENT AGRICULTURAL SCHEMES
  {
    section: 'schemes',
    title: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    category: 'Income Support',
    summary:
      'Central income support scheme providing ₹6,000 per year in three equal installments to eligible landholding farmer families.',
    isSampleData: false,
    dataLabel: 'Public Scheme Overview',
    tags: ['pm-kisan', 'income', 'dbt', 'subsidy'],
    details: {
      benefits: '₹6,000 annual direct benefit transfer (₹2,000 every 4 months).',
      eligibility:
        'Small, marginal, and eligible cultivable landholding farmer families (subject to e-KYC & land seeding verification).',
      documents: 'Aadhaar card, land ownership record (RoR), active bank account.',
      officialPortal: 'pmkisan.gov.in',
    },
  },
  {
    section: 'schemes',
    title: 'PMFBY (Pradhan Mantri Fasal Bima Yojana)',
    category: 'Crop Insurance',
    summary:
      'Subsidized crop insurance protecting farmers against yield loss from drought, flood, hailstorm, and post-harvest calamities.',
    isSampleData: false,
    dataLabel: 'Public Scheme Overview',
    tags: ['pmfby', 'insurance', 'crop loss', 'weather'],
    details: {
      benefits:
        'Uniform low farmer premium (2% Kharif, 1.5% Rabi, 5% commercial/horticultural) with remaining premium subsidized.',
      eligibility:
        'All farmers including sharecroppers and tenant farmers growing notified crops in notified areas.',
      documents: 'Aadhaar, bank passbook, land record / lease agreement, sowing certificate.',
      officialPortal: 'pmfby.gov.in',
    },
  },
  {
    section: 'schemes',
    title: 'Soil Health Card Scheme',
    category: 'Soil & Irrigation',
    summary:
      'Provides farmers with field-specific nutrient status reports and balanced fertilizer dosage recommendations.',
    isSampleData: false,
    dataLabel: 'Public Scheme Overview',
    tags: ['soil health card', 'npk', 'testing'],
    details: {
      benefits:
        'Free or subsidized soil analysis covering 12 parameters (N, P, K, S, pH, EC, OC, Zn, Fe, Cu, Mn, B) with crop-wise fertilizer guidance.',
      eligibility: 'All agricultural landholders and cultivating farmers.',
      documents: 'Aadhaar and basic land survey / plot details.',
      officialPortal: 'soilhealth.dac.gov.in',
    },
  },
  {
    section: 'schemes',
    title: 'PMKSY — Per Drop More Crop (Micro-Irrigation)',
    category: 'Soil & Irrigation',
    summary:
      'Financial subsidy support for installing drip and sprinkler micro-irrigation systems to boost water efficiency.',
    isSampleData: false,
    dataLabel: 'Public Scheme Overview',
    tags: ['pmksy', 'drip', 'sprinkler', 'micro-irrigation', 'subsidy'],
    details: {
      benefits:
        'Substantial capital subsidy (typically 45%–55%+ depending on state & farmer category) on drip/sprinkler kits.',
      eligibility:
        'Farmers with a verified irrigation source and cultivable land; implemented through State Horticulture/Agriculture departments.',
      documents: 'Aadhaar, land record, water source proof, bank passbook, vendor quotation.',
      officialPortal: 'pmksy.gov.in',
    },
  },
  {
    section: 'schemes',
    title: 'Kisan Credit Card (KCC)',
    category: 'Credit & Subsidy',
    summary:
      'Timely, low-interest short-term institutional credit for seeds, fertilizers, labor, and allied farm activities.',
    isSampleData: false,
    dataLabel: 'Public Scheme Overview',
    tags: ['kcc', 'loan', 'credit', 'interest subvention'],
    details: {
      benefits:
        'Revolving crop loan facility with interest subvention for prompt repayment.',
      eligibility:
        'Owner cultivators, tenant farmers, oral lessees, and SHG/JLG farmers.',
      documents: 'Application form, Aadhaar/PAN, land/tenancy proof, passport photos.',
      officialPortal: 'agricoop.nic.in / Participating Banks & CSCs',
    },
  },
  {
    section: 'schemes',
    title: 'e-NAM (National Agriculture Market)',
    category: 'Market Access',
    summary:
      'Pan-India electronic trading portal linking APMCs to enable transparent price discovery for agricultural produce.',
    isSampleData: false,
    dataLabel: 'Public Scheme Overview',
    tags: ['enam', 'mandi', 'market', 'online trading'],
    details: {
      benefits:
        'Transparent online bidding, assaying facilities, and direct bank settlement from integrated mandis.',
      eligibility:
        'Farmers and FPOs registering via local APMC mandi or online portal.',
      documents: 'Aadhaar, bank account details, mobile number.',
      officialPortal: 'enam.gov.in',
    },
  },
];

/**
 * Seeds the Agricultural Information Hub dataset once if the collection is empty.
 */
export async function seedAgriInfoIfEmpty() {
  const existingCount = await AgriInfoItem.countDocuments();
  if (existingCount > 0) {
    return { seeded: false, count: existingCount };
  }

  await AgriInfoItem.insertMany(AGRI_INFO_SEED_ITEMS);
  return { seeded: true, count: AGRI_INFO_SEED_ITEMS.length };
}
