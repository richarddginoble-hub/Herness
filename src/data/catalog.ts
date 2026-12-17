export type HarnessCategory = 'Alpine & Ice' | 'Sport & Crag' | 'Rope Access';

export interface ColorVariant {
  id: string;
  name: string;
  swatchHex: string;
  accentHex: string;
}

export interface SizeOption {
  code: 'XS' | 'S' | 'M' | 'L' | 'XL';
  waistCm: string;
  legCm: string;
  inStock: boolean;
}

export interface HarnessProduct {
  id: string;
  name: string;
  category: HarnessCategory;
  tagline: string;
  description: string;
  priceEur: number;
  massGrams: number;
  tieInKn: number;
  packedLiters: number;
  certification: string;
  buckleType: string;
  gearLoops: number;
  image: string;
  availabilityNote: string;
  variants: ColorVariant[];
  sizes: SizeOption[];
  specs: Array<{ label: string; value: string }>;
}

export interface BagItem {
  key: string;
  name: string;
  subtitle: string;
  unitPriceEur: number;
  massGrams: number;
  quantity: number;
  image?: string;
  isCustom?: boolean;
}

export interface CustomBuildSpec {
  id: string;
  title: string;
  chassisId: 'kvitfjell-lite' | 'sognefjord-frame' | 'nordkapp-rig';
  webbingColorId: 'basalt' | 'glacier' | 'rust' | 'fjord';
  buckleId: 'speed-7075' | 'double-back' | 'dyneema-loop';
  gearLoopCount: 2 | 4 | 6;
  iceClipperSlots: boolean;
  waistCm: number;
  thighCm: number;
  layeringMode: 'summer' | 'alpine-shell';
  massGrams: number;
  tieInKn: number;
  priceEur: number;
  savedAt: string;
}

export const HERO_IMAGE = '/src/assets/images/hero_herness_fjord_1797539491664.jpg';
export const CRAFT_TESTING_IMAGE = '/src/assets/images/craft_tensile_rig_1797539492621.jpg';
export const HARDWARE_MACRO_IMAGE = '/src/assets/images/detail_forged_hardware_1797510022281.jpg';
export const BELAY_KIT_ADDON = {
  id: 'hardanger-hms',
  name: 'Hardanger Belay & HMS Kit',
  subtitle: 'CNC 7075-T6 Assisted Tube · Forged Screwgate (24 kN)',
  priceEur: 88,
  massGrams: 142,
  image: '/src/assets/images/product_hardanger_hms_1797539490839.jpg',
};

export const HARNESS_PRODUCTS: HarnessProduct[] = [
  {
    id: 'fonn-95',
    name: 'Fonn 95 Skimo',
    category: 'Alpine & Ice',
    tagline: 'Translucent Dyneema laminate glacier & ski-mountaineering tape',
    description:
      'Built for rapid couloir ascents and glacier travel where every gram counts. Non-absorbent UHMWPE composite webbing stays flexible at -30 °C and packs smaller than a wind shell.',
    priceEur: 155,
    massGrams: 95,
    tieInKn: 20,
    packedLiters: 0.25,
    certification: 'CE EN 12277 Type C · UIAA 105',
    buckleType: 'Split-Pin Micro Alloy',
    gearLoops: 2,
    image: '/src/assets/images/product_fonn_skimo_1797539492548.jpg',
    availabilityNote: 'In Stock · Ships from Bergen',
    variants: [
      { id: 'ice-dyneema', name: 'Glacier Composite', swatchHex: '#E8E9E4', accentHex: '#D94E28' },
      { id: 'basalt-tape', name: 'Charcoal Tape', swatchHex: '#25282C', accentHex: '#D94E28' },
    ],
    sizes: [
      { code: 'XS', waistCm: '60–70 cm', legCm: '44–52 cm', inStock: true },
      { code: 'S', waistCm: '68–78 cm', legCm: '49–57 cm', inStock: true },
      { code: 'M', waistCm: '76–86 cm', legCm: '53–61 cm', inStock: true },
      { code: 'L', waistCm: '84–96 cm', legCm: '57–65 cm', inStock: true },
    ],
    specs: [
      { label: 'Core Material', value: 'Translucent UHMWPE Laminate' },
      { label: 'Belay Loop Rating', value: '20 kN Static' },
      { label: 'Packed Volume', value: '0.25 L Pouch' },
      { label: 'Ice Screw Keepers', value: '2 Hypalon Loops' },
    ],
  },
  {
    id: 'kvitfjell-185',
    name: 'Kvitfjell 185 Alpine',
    category: 'Alpine & Ice',
    tagline: 'Step-in mixed climbing and technical ridge harness',
    description:
      'Openable 7075-T6 leg buckles allow step-in rigging without removing crampons or skis, while edge-bound Dyneema webbing resists ice-tool abrasion across long mixed pitches.',
    priceEur: 195,
    massGrams: 185,
    tieInKn: 22,
    packedLiters: 0.45,
    certification: 'CE EN 12277 Type C · UIAA 105',
    buckleType: 'Forged 7075-T6 Quick-Release',
    gearLoops: 4,
    image: '/src/assets/images/product_kvitfjell_alpine_1797510021580.jpg',
    availabilityNote: 'In Stock · Ships from Bergen',
    variants: [
      { id: 'glacier', name: 'Glacier Chalk', swatchHex: '#E5E5DF', accentHex: '#2C3137' },
      { id: 'basalt', name: 'Basalt Slate', swatchHex: '#26292E', accentHex: '#D94E28' },
    ],
    sizes: [
      { code: 'XS', waistCm: '62–72 cm', legCm: '45–53 cm', inStock: true },
      { code: 'S', waistCm: '70–80 cm', legCm: '50–58 cm', inStock: true },
      { code: 'M', waistCm: '78–88 cm', legCm: '54–62 cm', inStock: true },
      { code: 'L', waistCm: '86–98 cm', legCm: '58–66 cm', inStock: true },
    ],
    specs: [
      { label: 'Core Material', value: 'HMPE Dyneema Laminate' },
      { label: 'Belay Loop Rating', value: '22 kN Static' },
      { label: 'Packed Volume', value: '0.45 L Roll' },
      { label: 'Ice Clipper Slots', value: '2 Integrated' },
    ],
  },
  {
    id: 'sognefjord-crag',
    name: 'Sognefjord Crag Pro',
    category: 'Sport & Crag',
    tagline: 'Structured redpoint and multi-pitch load-sharing frame',
    description:
      'Dual-core edge-load webbing disperses hanging belay pressure evenly across the iliac crest. Four angled molded gear loops keep draws cleanly separated on steep granite projects.',
    priceEur: 165,
    massGrams: 310,
    tieInKn: 24,
    packedLiters: 0.72,
    certification: 'CE EN 12277 Type C · UIAA 105',
    buckleType: 'Anodized Speed-Lock Waist',
    gearLoops: 4,
    image: '/src/assets/images/product_sognefjord_crag_1797510021814.jpg',
    availabilityNote: 'In Stock · Ships from Bergen',
    variants: [
      { id: 'basalt-rust', name: 'Basalt / Signal Rust', swatchHex: '#181A1D', accentHex: '#D94E28' },
      { id: 'stone-slate', name: 'Nordic Stone', swatchHex: '#6E737A', accentHex: '#141517' },
    ],
    sizes: [
      { code: 'XS', waistCm: '64–74 cm', legCm: '46–54 cm', inStock: true },
      { code: 'S', waistCm: '71–81 cm', legCm: '51–59 cm', inStock: true },
      { code: 'M', waistCm: '79–90 cm', legCm: '55–63 cm', inStock: true },
      { code: 'L', waistCm: '88–102 cm', legCm: '60–68 cm', inStock: true },
      { code: 'XL', waistCm: '96–112 cm', legCm: '64–72 cm', inStock: false },
    ],
    specs: [
      { label: 'Chassis', value: 'Split-Core Breathable Mesh' },
      { label: 'Belay Loop Rating', value: '24 kN Static' },
      { label: 'Haul Loop Rating', value: '12 kN Rear Rated' },
      { label: 'Wear Indicator', value: 'Internal Red Core Thread' },
    ],
  },
  {
    id: 'jotunheimen-bigwall',
    name: 'Jotunheimen Big-Wall',
    category: 'Sport & Crag',
    tagline: 'Dual belay-loop expedition frame with sculpted lumbar support',
    description:
      'Engineered for multi-day aid and free walls where hanging belays last hours. Two independent 24 kN belay loops separate lead-line tying from haul and daisy-chain rigging.',
    priceEur: 225,
    massGrams: 465,
    tieInKn: 26,
    packedLiters: 1.1,
    certification: 'CE EN 12277 Type C · UIAA 105',
    buckleType: 'Dual 7075-T6 Speed-Lock',
    gearLoops: 6,
    image: '/src/assets/images/product_jotun_bigwall_1797539494118.jpg',
    availabilityNote: 'In Stock · Ships from Bergen',
    variants: [
      { id: 'basalt-charcoal', name: 'Basalt / Rust', swatchHex: '#25272B', accentHex: '#D94E28' },
      { id: 'granite', name: 'Granite Slate', swatchHex: '#565B63', accentHex: '#141517' },
    ],
    sizes: [
      { code: 'S', waistCm: '70–82 cm', legCm: '50–60 cm', inStock: true },
      { code: 'M', waistCm: '80–94 cm', legCm: '55–65 cm', inStock: true },
      { code: 'L', waistCm: '90–106 cm', legCm: '60–70 cm', inStock: true },
      { code: 'XL', waistCm: '98–116 cm', legCm: '64–74 cm', inStock: true },
    ],
    specs: [
      { label: 'Belay Architecture', value: 'Twin Independent 26 kN Loops' },
      { label: 'Lumbar Padding', value: '14 mm Dual-Density EVA' },
      { label: 'Haul Loop Rating', value: '15 kN Full-Strength Rear' },
      { label: 'Gear Capacity', value: '6 Rigid Loops + 4 Clipper Slots' },
    ],
  },
  {
    id: 'nordkapp-access',
    name: 'Nordkapp Access Rig',
    category: 'Rope Access',
    tagline: 'Full-suspension industrial and vertical rescue positioning system',
    description:
      'Designed for offshore wind maintenance, vertical rescue teams, and long-duration suspension work. Features sternal and ventral forged alloy D-rings with self-locking cam buckles.',
    priceEur: 340,
    massGrams: 1180,
    tieInKn: 28,
    packedLiters: 2.2,
    certification: 'EN 361 · EN 358 · EN 813',
    buckleType: 'Dual Forged Steel Cam-Lock',
    gearLoops: 6,
    image: '/src/assets/images/product_nordkapp_access_1797510021937.jpg',
    availabilityNote: 'Built to Order · 3 Days',
    variants: [
      { id: 'storm', name: 'Storm Grey', swatchHex: '#4E545C', accentHex: '#D94E28' },
      { id: 'obsidian', name: 'Obsidian Matte', swatchHex: '#1B1D20', accentHex: '#8E959E' },
    ],
    sizes: [
      { code: 'S', waistCm: '70–88 cm', legCm: '48–60 cm', inStock: true },
      { code: 'M', waistCm: '80–102 cm', legCm: '54–66 cm', inStock: true },
      { code: 'L', waistCm: '92–118 cm', legCm: '60–74 cm', inStock: true },
    ],
    specs: [
      { label: 'Webbing', value: '45 mm High-Tenacity Polyamide' },
      { label: 'Ventral Attachment', value: '28 kN Forged D-Ring' },
      { label: 'Salt-Fog Rating', value: '4,200 Hours ISO 9227' },
      { label: 'Tool Loops', value: '6 Heavy-Load Molded' },
    ],
  },
  {
    id: 'lysefjord-chest',
    name: 'Lysefjord Chest & Anchor',
    category: 'Rope Access',
    tagline: 'Modular upper-torso stabilization rig with Dyneema anchor sling',
    description:
      'Pairs with any sit harness to keep the climber upright during heavy-pack alpine approaches, crevasse rescue hauls, or rope-access ascender work.',
    priceEur: 135,
    massGrams: 245,
    tieInKn: 22,
    packedLiters: 0.4,
    certification: 'CE EN 12277 Type D · EN 566',
    buckleType: 'Anodized Friction Cam',
    gearLoops: 2,
    image: '/src/assets/images/product_lysefjord_chest_1797539494348.jpg',
    availabilityNote: 'In Stock · Ships from Bergen',
    variants: [
      { id: 'storm-rust', name: 'Storm Slate / Rust', swatchHex: '#4E565E', accentHex: '#D94E28' },
      { id: 'chalk-slate', name: 'Glacier Chalk', swatchHex: '#DADAD3', accentHex: '#25292E' },
    ],
    sizes: [
      { code: 'S', waistCm: '78–96 cm chest', legCm: 'Universal', inStock: true },
      { code: 'M', waistCm: '92–112 cm chest', legCm: 'Universal', inStock: true },
      { code: 'L', waistCm: '106–128 cm chest', legCm: 'Universal', inStock: true },
    ],
    specs: [
      { label: 'Included Sling', value: '120 cm Stitched Dyneema (22 kN)' },
      { label: 'Webbing Width', value: '26 mm Hydrophobic Nylon' },
      { label: 'Ascender Dock', value: 'Central Reinforced Keeper' },
      { label: 'Adjustment', value: '4-Point Bilateral Buckles' },
    ],
  },
];

export const STUDIO_CHASSIS_OPTIONS = [
  {
    id: 'kvitfjell-lite' as const,
    name: 'Kvitfjell Ultralight',
    summary: 'Minimalist laminated Dyneema belt for fast alpine pushes',
    baseMass: 165,
    baseKn: 22,
    basePrice: 185,
    beltLoadSplitPct: 58,
  },
  {
    id: 'sognefjord-frame' as const,
    name: 'Sognefjord Load-Frame',
    summary: 'Dual-edge structured waist for multi-pitch comfort',
    baseMass: 265,
    baseKn: 24,
    basePrice: 175,
    beltLoadSplitPct: 64,
  },
  {
    id: 'nordkapp-rig' as const,
    name: 'Nordkapp Expedition Rig',
    summary: 'Reinforced polyamide chassis for big walls and rope work',
    baseMass: 420,
    baseKn: 28,
    basePrice: 240,
    beltLoadSplitPct: 70,
  },
];

export const STUDIO_WEBBING_COLORS = [
  { id: 'basalt' as const, name: 'Basalt Black', primaryHex: '#1E2125', weaveHex: '#31363D', stitchHex: '#D94E28' },
  { id: 'glacier' as const, name: 'Glacier Chalk', primaryHex: '#DFDFD8', weaveHex: '#C3C4BC', stitchHex: '#25292E' },
  { id: 'rust' as const, name: 'Signal Rust', primaryHex: '#C44522', weaveHex: '#9E3417', stitchHex: '#F3EFEA' },
  { id: 'fjord' as const, name: 'Fjord Slate', primaryHex: '#46505A', weaveHex: '#343C44', stitchHex: '#D94E28' },
];

export const STUDIO_BUCKLE_OPTIONS = [
  { id: 'speed-7075' as const, name: '7075-T6 Speed-Lock', massDelta: 24, knDelta: 1, priceDelta: 20 },
  { id: 'double-back' as const, name: 'Forged Double-Back', massDelta: 38, knDelta: 2, priceDelta: 10 },
  { id: 'dyneema-loop' as const, name: 'Dyneema Soft-Link', massDelta: 6, knDelta: 0, priceDelta: 30 },
];

export const RACK_LOAD_PRESETS = [
  { id: 'empty', name: 'Clean Harness', massKg: 0, items: 'Harness only' },
  { id: 'alpine-ridge', name: 'Alpine Ridge (+1.4 kg)', massKg: 1.4, items: '6 alpine draws · 4 screws · belay' },
  { id: 'trad-rack', name: 'Double Trad Rack (+3.1 kg)', massKg: 3.1, items: '12 cams · nuts · 8 draws · tag line' },
] as const;

export const PRE_CLIMB_CHECKLIST_ITEMS = [
  {
    id: 'tie-in-points',
    label: 'Upper and lower tie-in loops intact without core thread exposure',
    spec: 'EN 12277 Sec. 4.2 · 0 mm abrasion tolerance on red wear core',
  },
  {
    id: 'belay-bar-tack',
    label: 'Belay loop bar-tack stitching tight with zero frayed filaments',
    spec: '42-stitch Dyneema pattern · Min. 22 kN static hold',
  },
  {
    id: 'buckle-lock',
    label: 'Waist and leg buckles pass double-back or cam-lock pull test',
    spec: 'Minimum 8 cm webbing tail remaining past buckle housing',
  },
  {
    id: 'rear-elastic',
    label: 'Rear leg-drop elastics secure and gear loop keepers undamaged',
    spec: 'Auxiliary loops rated 5 kg equipment limit only',
  },
];
