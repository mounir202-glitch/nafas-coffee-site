export const menuCategories = ["coffee", "milk", "cold", "pastry"];

export const menuItems = [
  {
    id: "espresso",
    category: "coffee",
    name: { en: "Espresso [EXEMPLE]", ar: "إسبريسو [EXEMPLE]" },
    description: {
      en: "[EXEMPLE] A short, balanced coffee.",
      ar: "[EXEMPLE] قهوة قصيرة ومتوازنة.",
    },
    price: 18,
    priceLabel: "[À REMPLACER]",
    image: "boisson-1",
    options: [{ id: "extra-shot", type: "addon", label: { en: "Extra shot", ar: "شوت إضافي" }, price: 6 }],
  },
  {
    id: "filter-v60",
    category: "coffee",
    name: { en: "Filter coffee (V60) [EXEMPLE]", ar: "قهوة مقطرة (V60) [EXEMPLE]" },
    description: {
      en: "[EXEMPLE] A clean, slow-brewed cup.",
      ar: "[EXEMPLE] كوب صافٍ ومقطر ببطء.",
    },
    price: 24,
    priceLabel: "[À REMPLACER]",
    image: "boisson-2",
    options: [],
  },
  {
    id: "flat-white",
    category: "coffee",
    name: { en: "Flat white [EXEMPLE]", ar: "فلات وايت [EXEMPLE]" },
    description: {
      en: "[EXEMPLE] Espresso with smooth milk.",
      ar: "[EXEMPLE] إسبريسو مع حليب ناعم.",
    },
    price: 22,
    priceLabel: "[À REMPLACER]",
    image: "boisson-3",
    options: [
      {
        id: "milk",
        type: "choice",
        label: { en: "Milk", ar: "الحليب" },
        choices: [
          { id: "whole", label: { en: "Whole milk", ar: "حليب كامل" }, price: 0 },
          { id: "oat", label: { en: "Oat milk", ar: "حليب الشوفان" }, price: 4 },
          { id: "almond", label: { en: "Almond milk", ar: "حليب اللوز" }, price: 4 },
        ],
      },
    ],
  },
  {
    id: "latte",
    category: "milk",
    name: { en: "Latte [EXEMPLE]", ar: "لاتيه [EXEMPLE]" },
    description: {
      en: "[EXEMPLE] Espresso with steamed milk.",
      ar: "[EXEMPLE] إسبريسو مع حليب مبخر.",
    },
    price: 24,
    priceLabel: "[À REMPLACER]",
    image: "boisson-4",
    options: [
      {
        id: "size",
        type: "choice",
        label: { en: "Size", ar: "الحجم" },
        choices: [
          { id: "s", label: { en: "S", ar: "صغير" }, price: 0 },
          { id: "m", label: { en: "M", ar: "وسط" }, price: 3 },
          { id: "l", label: { en: "L", ar: "كبير" }, price: 6 },
        ],
      },
      {
        id: "milk",
        type: "choice",
        label: { en: "Milk", ar: "الحليب" },
        choices: [
          { id: "whole", label: { en: "Whole milk", ar: "حليب كامل" }, price: 0 },
          { id: "oat", label: { en: "Oat milk", ar: "حليب الشوفان" }, price: 4 },
          { id: "almond", label: { en: "Almond milk", ar: "حليب اللوز" }, price: 4 },
        ],
      },
    ],
  },
  {
    id: "cardamom-latte",
    category: "milk",
    name: { en: "Cardamom latte [EXEMPLE]", ar: "لاتيه هيل [EXEMPLE]" },
    description: {
      en: "[EXEMPLE] Latte with a local cardamom note.",
      ar: "[EXEMPLE] لاتيه بنكهة هيل محلية.",
    },
    price: 26,
    priceLabel: "[À REMPLACER]",
    image: "boisson-5",
    options: [
      {
        id: "size",
        type: "choice",
        label: { en: "Size", ar: "الحجم" },
        choices: [
          { id: "s", label: { en: "S", ar: "صغير" }, price: 0 },
          { id: "m", label: { en: "M", ar: "وسط" }, price: 3 },
          { id: "l", label: { en: "L", ar: "كبير" }, price: 6 },
        ],
      },
    ],
  },
  {
    id: "iced-latte",
    category: "cold",
    name: { en: "Iced latte [EXEMPLE]", ar: "لاتيه مثلج [EXEMPLE]" },
    description: {
      en: "[EXEMPLE] Espresso, milk, and ice.",
      ar: "[EXEMPLE] إسبريسو وحليب وثلج.",
    },
    price: 25,
    priceLabel: "[À REMPLACER]",
    image: "boisson-6",
    options: [
      {
        id: "milk",
        type: "choice",
        label: { en: "Milk", ar: "الحليب" },
        choices: [
          { id: "whole", label: { en: "Whole milk", ar: "حليب كامل" }, price: 0 },
          { id: "oat", label: { en: "Oat milk", ar: "حليب الشوفان" }, price: 4 },
          { id: "almond", label: { en: "Almond milk", ar: "حليب اللوز" }, price: 4 },
        ],
      },
    ],
  },
  {
    id: "cold-brew",
    category: "cold",
    name: { en: "Cold brew [EXEMPLE]", ar: "كولد برو [EXEMPLE]" },
    description: {
      en: "[EXEMPLE] Slow-steeped, served cold.",
      ar: "[EXEMPLE] منقوع ببطء ويقدم بارداً.",
    },
    price: 26,
    priceLabel: "[À REMPLACER]",
    image: "boisson-7",
    options: [],
  },
  {
    id: "iced-spanish-latte",
    category: "cold",
    name: { en: "Iced spanish latte [EXEMPLE]", ar: "سبانيش لاتيه مثلج [EXEMPLE]" },
    description: {
      en: "[EXEMPLE] A sweet, milky iced coffee.",
      ar: "[EXEMPLE] قهوة مثلجة حلوة بالحليب.",
    },
    price: 28,
    priceLabel: "[À REMPLACER]",
    image: "boisson-8",
    options: [
      {
        id: "milk",
        type: "choice",
        label: { en: "Milk", ar: "الحليب" },
        choices: [
          { id: "whole", label: { en: "Whole milk", ar: "حليب كامل" }, price: 0 },
          { id: "oat", label: { en: "Oat milk", ar: "حليب الشوفان" }, price: 4 },
          { id: "almond", label: { en: "Almond milk", ar: "حليب اللوز" }, price: 4 },
        ],
      },
    ],
  },
  {
    id: "butter-croissant",
    category: "pastry",
    name: { en: "Butter croissant [EXEMPLE]", ar: "كرواسان زبدة [EXEMPLE]" },
    description: {
      en: "[EXEMPLE] Flaky and buttery.",
      ar: "[EXEMPLE] مقرمش وغني بالزبدة.",
    },
    price: 16,
    priceLabel: "[À REMPLACER]",
    image: "patisserie-1",
    options: [],
  },
  {
    id: "cinnamon-roll",
    category: "pastry",
    name: { en: "Cinnamon roll [EXEMPLE]", ar: "لفافة قرفة [EXEMPLE]" },
    description: {
      en: "[EXEMPLE] Soft, warm, and spiced.",
      ar: "[EXEMPLE] طرية ودافئة بنكهة القرفة.",
    },
    price: 18,
    priceLabel: "[À REMPLACER]",
    image: "patisserie-2",
    options: [],
  },
  {
    id: "date-cake",
    category: "pastry",
    name: { en: "Date cake [EXEMPLE]", ar: "كيكة تمر [EXEMPLE]" },
    description: {
      en: "[EXEMPLE] A local touch, lightly sweet.",
      ar: "[EXEMPLE] لمسة محلية بحلاوة خفيفة.",
    },
    price: 20,
    priceLabel: "[À REMPLACER]",
    image: "patisserie-3",
    options: [],
  },
  {
    id: "banana-bread",
    category: "pastry",
    name: { en: "Banana bread [EXEMPLE]", ar: "خبز موز [EXEMPLE]" },
    description: {
      en: "[EXEMPLE] Simple and comforting.",
      ar: "[EXEMPLE] بسيط ومريح.",
    },
    price: 17,
    priceLabel: "[À REMPLACER]",
    image: "patisserie-4",
    options: [],
  },
];
