/**
 * Exact Adhiamudham theme color tokens (copied from https://www.adhiamudham.com/)
 * and structured domain content.
 */
export const ADHIAMUDHAM_THEME = {
  background: '#faf7ef',
  heroBackground: '#1e4a2e',
  surface: '#ffffff',
  surfaceTranslucent: 'rgba(255, 255, 255, 0.95)',
  primary: '#1e4a2e',
  secondary: '#5a9b58',
  accent: '#c99a3b',
  textPrimary: '#26301f',
  textSecondary: 'rgba(38, 48, 31, 0.7)',
  textMuted: 'rgba(38, 48, 31, 0.5)',
  textOnDark: '#faf7ef',
  textOnDarkBright: '#ffffff',
  border: 'rgba(90, 155, 88, 0.25)',
  borderLight: 'rgba(255, 255, 255, 0.2)',
};

export const TRUST_STRIP_ITEMS = [
  {
    icon: 'sprout',
    label: '100% Farm Direct',
    desc: 'Sourced from Tamil Nadu grower collectives',
  },
  {
    icon: 'droplet',
    label: 'Wood-Pressed Cold Oil',
    desc: 'Slow vaagai-marachekku extraction under 42°C',
  },
  {
    icon: 'shield',
    label: 'ISO 9001:2015 & FSSAI',
    desc: 'Batch-verified purity with zero chemicals',
  },
  {
    icon: 'sun',
    label: 'Sun-Cured Botanicals',
    desc: 'Retaining natural aroma, lipids & micronutrients',
  },
];

export const COLLECTIONS = [
  {
    id: 'oils',
    tag: 'WOOD-PRESSED',
    title: 'Cold-Pressed Oils',
    desc: 'Unrefined sesame, coconut, and groundnut oils pressed gently in wooden ghani mills to lock in flavor.',
    icon: 'droplet',
    highlights: ['Kachi Ghani Sesame', 'Virgin Wood-Pressed Coconut', 'Single-Origin Groundnut'],
    origin: 'Kangeyam & Pollachi',
  },
  {
    id: 'honey',
    tag: 'WILD HARVEST',
    title: 'Raw Forest Honey',
    desc: 'Unheated, micro-filtered wildflower and mountain honey rich in natural enzymes and golden pollen.',
    icon: 'hexagon',
    highlights: ['Nilgiri Multiflora Honey', 'Western Ghats Jamun Honey', 'Raw Comb-Dripped'],
    origin: 'Nilgiri Foothills',
  },
  {
    id: 'millets',
    tag: 'HEIRLOOM GRAINS',
    title: 'Millets & Grains',
    desc: 'Traditional rain-fed foxtail, little, kodo, and barnyard millets stone-cleaned for everyday nourishment.',
    icon: 'grain',
    highlights: ['Thinai (Foxtail Millet)', 'Samai (Little Millet)', 'Karuppu Kavuni Rice'],
    origin: 'Dharmapuri Drylands',
  },
  {
    id: 'herbals',
    tag: 'BOTANICAL WELLNESS',
    title: 'Herbal Powders',
    desc: 'Shade-dried moringa leaf, high-curcumin Erode turmeric, and vallarai stone-ground in small batches.',
    icon: 'leaf',
    highlights: ['5%+ Curcumin Turmeric', 'Shade-Dried Moringa', 'Vallarai & Ashwagandha'],
    origin: 'Erode & Madurai',
  },
];

export const STORY_ORIGINS = [
  {
    id: 'oil-craft',
    tab: 'Wooden Ghani Craft',
    title: 'Zero-Heat Extraction Preserves Living Nutrients',
    body: 'Every liter of Adhiamudham oil is pressed slowly in traditional vaagai wood chekkus. Avoiding high-speed metal expellers prevents oxidation and keeps vitamin E, sesamol, and natural aroma intact.',
  },
  {
    id: 'farmer-partner',
    tab: 'Direct Farmer Partnerships',
    title: 'Traceable Harvests Across 40+ Family Farms',
    body: 'We partner directly with smallholder farms across Kangeyam, Erode, Pollachi, and the Nilgiris—eliminating middlemen so farmers earn fair harvest premiums while kitchens receive fresher staples.',
  },
  {
    id: 'lab-purity',
    tab: 'Batch Purity Testing',
    title: 'ISO 9001:2015 Certified & FSSAI Compliant',
    body: 'Before any jar or bottle is sealed, each batch undergoes moisture, adulteration, and sensory checks so every pantry staple meets strict natural food standards.',
  },
];

export const WHY_PILLARS = [
  {
    num: '01',
    title: 'Single-Origin Traceability',
    desc: 'Every bottle and pouch traces back to specific harvest regions and harvest cycles in Tamil Nadu.',
  },
  {
    num: '02',
    title: 'Zero Solvent Refining',
    desc: 'No hexane, no bleaching earths, and no synthetic deodorizers—just pure physical pressing and sieving.',
  },
  {
    num: '03',
    title: 'Small-Batch Freshness',
    desc: 'Milled and bottled weekly in controlled lots so natural oils and herbal powders arrive aromatic.',
  },
  {
    num: '04',
    title: 'Farmer-First Economics',
    desc: 'Transparent farm-gate procurement supports regenerative crop rotation with heirloom millets.',
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'The cold-pressed sesame oil has the exact roasted-earth aroma my grandmother used to get from the village chekku. Nothing refined comes close.',
    author: 'Meenakshi Sundaram',
    location: 'Chennai, Tamil Nadu',
    product: 'Wood-Pressed Sesame Oil',
  },
  {
    quote:
      'Our family switched to Adhiamudham raw forest honey and Erode turmeric six months ago. The color, thickness, and purity are unmistakable.',
    author: 'Karthik Narayanan',
    location: 'Bengaluru, Karnataka',
    product: 'Raw Forest Honey & Turmeric',
  },
  {
    quote:
      'Cleanly packed millets with zero grit and consistent cooking texture. Love knowing the exact Tamil Nadu region each harvest comes from.',
    author: 'Priya Balasubramanian',
    location: 'Coimbatore, Tamil Nadu',
    product: 'Heirloom Millet Combo',
  },
];

export const SECTIONS_META = [
  { id: 'hero', label: 'Hero' },
  { id: 'collections', label: 'Collections' },
  { id: 'story', label: 'Our Story' },
  { id: 'why-pure', label: 'Why Pure' },
  { id: 'voices', label: 'Voices' },
  { id: 'connect', label: 'Footer' },
];
