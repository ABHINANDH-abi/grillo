export const CATEGORIES = [
  { id: 'all', name: 'All Menu Items', icon: 'Utensils' },
  { id: 'wraps', name: 'Shawarma Rolls', icon: 'Wrap' },
  { id: 'plates', name: 'Shawarma Plates', icon: 'Disc' },
  { id: 'alfaham_rice', name: 'Al Faham With Rice', icon: 'Flame' },
  { id: 'alfaham', name: 'Al Faham Grill', icon: 'Flame' },
  { id: 'pollichath', name: 'Chicken Pollichath', icon: 'FryingPan' },
  { id: 'breads', name: 'Breads & Extras', icon: 'Utensils' },
];

export const INITIAL_PRODUCTS = [
  // --- SHAWARMA ROLLS ---
  {
    id: 'sr-01',
    name: 'Kuboos Roll',
    category: 'wraps',
    price: 130,
    calories: '420 kcal',
    description: 'Classic pit-roasted shawarma chicken rolled in warm Kuboos bread with garlic toum.',
    badge: 'Popular',
    inStock: true
  },
  {
    id: 'sr-02',
    name: 'Kuboos Cheese Roll',
    category: 'wraps',
    price: 150,
    calories: '490 kcal',
    description: 'Kuboos shawarma roll loaded with extra melted cheese and garlic mayo.',
    badge: 'Hot Item',
    inStock: true
  },
  {
    id: 'sr-03',
    name: 'Kuboos Full Meat Roll',
    category: 'wraps',
    price: 180,
    calories: '550 kcal',
    description: 'Double portion 100% pure shawarma meat rolled in Kuboos bread (No fries filler).',
    badge: 'Bestseller',
    inStock: true
  },
  {
    id: 'sr-04',
    name: 'Kuboos Full Meat Cheese Roll',
    category: 'wraps',
    price: 200,
    calories: '610 kcal',
    description: 'Full meat shawarma in Kuboos bread melted with rich cheddar & mozzarella cheese.',
    badge: 'Chef Special',
    inStock: true
  },
  {
    id: 'sr-05',
    name: 'Rumali Roll',
    category: 'wraps',
    price: 140,
    calories: '440 kcal',
    description: 'Marinated roasted shawarma chicken wrapped in thin soft Rumali roti.',
    badge: 'Classic',
    inStock: true
  },
  {
    id: 'sr-06',
    name: 'Rumali Cheese Roll',
    category: 'wraps',
    price: 160,
    calories: '510 kcal',
    description: 'Rumali roti shawarma roll with melted cheese layer and toum.',
    badge: 'Popular',
    inStock: true
  },
  {
    id: 'sr-07',
    name: 'Rumali Full Meat Roll',
    category: 'wraps',
    price: 190,
    calories: '570 kcal',
    description: 'Extra juicy full meat chicken shawarma wrapped in Rumali roti.',
    badge: 'Full Meat',
    inStock: true
  },
  {
    id: 'sr-08',
    name: 'Rumali Full Meat Cheese Roll',
    category: 'wraps',
    price: 210,
    calories: '630 kcal',
    description: 'Loaded full meat Rumali roll overflowing with molten cheese.',
    badge: 'Special',
    inStock: true
  },
  {
    id: 'sr-09',
    name: 'Rumali Spicy Roll',
    category: 'wraps',
    price: 150,
    calories: '460 kcal',
    description: 'Spicy chilli garlic marinated shawarma chicken wrapped in Rumali roti.',
    badge: 'Spicy',
    inStock: true
  },
  {
    id: 'sr-10',
    name: 'Rumali Spicy Cheese Roll',
    category: 'wraps',
    price: 170,
    calories: '520 kcal',
    description: 'Fiery spicy Rumali shawarma roll with melted cheese.',
    badge: 'Spicy Cheese',
    inStock: true
  },

  // --- SHAWARMA PLATES ---
  {
    id: 'sp-01',
    name: 'Kuboos Plate',
    category: 'plates',
    price: 180,
    calories: '620 kcal',
    description: 'Platter of roasted shawarma chicken, salad, garlic toum dip, and separate Kuboos bread.',
    badge: 'Platter',
    inStock: true
  },
  {
    id: 'sp-02',
    name: 'Kuboos Cheese Plate',
    category: 'plates',
    price: 200,
    calories: '690 kcal',
    description: 'Shawarma chicken plate topped with melted cheese, toum, and Kuboos.',
    badge: 'Cheesy',
    inStock: true
  },
  {
    id: 'sp-03',
    name: 'Kuboos Full Meat Plate',
    category: 'plates',
    price: 230,
    calories: '740 kcal',
    description: 'Heaping platter of 100% full meat shawarma chicken with Kuboos bread and dips.',
    badge: 'Bestseller',
    inStock: true
  },
  {
    id: 'sp-04',
    name: 'Kuboos Full Meat Cheese Plate',
    category: 'plates',
    price: 220,
    calories: '780 kcal',
    description: 'Full meat shawarma chicken platter covered in melted cheese with Kuboos.',
    badge: 'Feast',
    inStock: true
  },
  {
    id: 'sp-05',
    name: 'Rumali Plate',
    category: 'plates',
    price: 200,
    calories: '640 kcal',
    description: 'Shawarma chicken platter served with fresh Rumali rotis, garlic toum, and salad.',
    badge: 'Platter',
    inStock: true
  },
  {
    id: 'sp-06',
    name: 'Rumali Cheese Plate',
    category: 'plates',
    price: 220,
    calories: '710 kcal',
    description: 'Shawarma chicken plate with melted cheese, garlic toum, and Rumali rotis.',
    badge: 'Cheesy',
    inStock: true
  },
  {
    id: 'sp-07',
    name: 'Rumali Full Meat Plate',
    category: 'plates',
    price: 250,
    calories: '790 kcal',
    description: 'Generous full meat chicken shawarma platter served with Rumali rotis and dips.',
    badge: 'Full Meat',
    inStock: true
  },
  {
    id: 'sp-08',
    name: 'Rumali Full Meat Cheese Plate',
    category: 'plates',
    price: 270,
    calories: '850 kcal',
    description: 'Ultimate full meat shawarma plate with molten cheese and Rumali rotis.',
    badge: 'Royal Feast',
    inStock: true
  },
  {
    id: 'sp-09',
    name: 'Rumali Spicy Plate',
    category: 'plates',
    price: 210,
    calories: '660 kcal',
    description: 'Spicy marinated shawarma chicken platter served with Rumali rotis.',
    badge: 'Spicy',
    inStock: true
  },
  {
    id: 'sp-10',
    name: 'Rumali Spicy Cheese Plate',
    category: 'plates',
    price: 230,
    calories: '730 kcal',
    description: 'Spicy chicken shawarma plate topped with melted cheese & Rumali rotis.',
    badge: 'Spicy Cheesy',
    inStock: true
  },

  // --- AL FAHAM WITH RICE ---
  {
    id: 'ar-01',
    name: 'Al Faham Normal With Rice (Qtr)',
    category: 'alfaham_rice',
    price: 280,
    calories: '680 kcal',
    description: 'Quarter charcoal grilled Al Faham chicken served over seasoned aromatic rice with dips.',
    badge: 'Qtr Portion',
    inStock: true
  },
  {
    id: 'ar-02',
    name: 'Al Faham Normal With Rice (Half)',
    category: 'alfaham_rice',
    price: 540,
    calories: '1250 kcal',
    description: 'Half charcoal grilled Al Faham chicken served with large portion aromatic rice & toum.',
    badge: 'Half Portion',
    inStock: true
  },
  {
    id: 'ar-03',
    name: 'Al Faham Normal With Rice (Full)',
    category: 'alfaham_rice',
    price: 1020,
    calories: '2400 kcal',
    description: 'Full charcoal grilled Al Faham chicken feast served over family size aromatic rice.',
    badge: 'Full Family Feast',
    inStock: true
  },
  {
    id: 'ar-04',
    name: 'Al Faham Peri Peri With Rice (Qtr)',
    category: 'alfaham_rice',
    price: 290,
    calories: '700 kcal',
    description: 'Quarter spicy Peri-Peri marinated Al Faham chicken with aromatic rice.',
    badge: 'Spicy Qtr',
    inStock: true
  },
  {
    id: 'ar-05',
    name: 'Al Faham Peri Peri With Rice (Half)',
    category: 'alfaham_rice',
    price: 570,
    calories: '1300 kcal',
    description: 'Half Peri-Peri Al Faham chicken grilled over charcoal with rice.',
    badge: 'Spicy Half',
    inStock: true
  },
  {
    id: 'ar-06',
    name: 'Al Faham Peri Peri With Rice (Full)',
    category: 'alfaham_rice',
    price: 1050,
    calories: '2500 kcal',
    description: 'Full Peri-Peri spicy Al Faham chicken grilled over coals with rice.',
    badge: 'Spicy Full',
    inStock: true
  },
  {
    id: 'ar-07',
    name: 'Al Faham Honey With Rice (Qtr)',
    category: 'alfaham_rice',
    price: 290,
    calories: '720 kcal',
    description: 'Quarter sweet & spicy Honey glazed Al Faham chicken served with rice.',
    badge: 'Honey Qtr',
    inStock: true
  },
  {
    id: 'ar-08',
    name: 'Al Faham Honey With Rice (Half)',
    category: 'alfaham_rice',
    price: 570,
    calories: '1350 kcal',
    description: 'Half Honey glazed charcoal Al Faham chicken with aromatic rice.',
    badge: 'Honey Half',
    inStock: true
  },
  {
    id: 'ar-09',
    name: 'Al Faham Honey With Rice (Full)',
    category: 'alfaham_rice',
    price: 1050,
    calories: '2550 kcal',
    description: 'Full Honey glazed Al Faham chicken served over family rice.',
    badge: 'Honey Full',
    inStock: true
  },
  {
    id: 'ar-10',
    name: 'Al Faham Grillo SP With Rice (Qtr)',
    category: 'alfaham_rice',
    price: 300,
    calories: '750 kcal',
    description: 'Quarter signature Grillo Special secret spice marinated Al Faham chicken with rice.',
    badge: 'Grillo SP Qtr',
    inStock: true
  },
  {
    id: 'ar-11',
    name: 'Al Faham Grillo SP With Rice (Half)',
    category: 'alfaham_rice',
    price: 590,
    calories: '1400 kcal',
    description: 'Half signature Grillo Special Al Faham chicken with aromatic rice.',
    badge: 'Grillo SP Half',
    inStock: true
  },
  {
    id: 'ar-12',
    name: 'Al Faham Grillo SP With Rice (Full)',
    category: 'alfaham_rice',
    price: 1100,
    calories: '2700 kcal',
    description: 'Full signature Grillo Special Al Faham chicken feast served with rice.',
    badge: 'Grillo SP Full',
    inStock: true
  },

  // --- AL FAHAM (GRILL ONLY) ---
  {
    id: 'af-01',
    name: 'Al Faham Normal (Qtr)',
    category: 'alfaham',
    price: 180,
    calories: '450 kcal',
    description: 'Quarter classic Arabian charcoal grilled Al Faham chicken with garlic toum.',
    badge: 'Qtr',
    inStock: true
  },
  {
    id: 'af-02',
    name: 'Al Faham Normal (Half)',
    category: 'alfaham',
    price: 360,
    calories: '900 kcal',
    description: 'Half classic Arabian charcoal grilled Al Faham chicken with garlic toum.',
    badge: 'Half',
    inStock: true
  },
  {
    id: 'af-03',
    name: 'Al Faham Normal (Full)',
    category: 'alfaham',
    price: 690,
    calories: '1800 kcal',
    description: 'Full classic Arabian charcoal grilled Al Faham chicken with garlic toum & Kuboos.',
    badge: 'Full',
    inStock: true
  },
  {
    id: 'af-04',
    name: 'Al Faham Normal (Chest)',
    category: 'alfaham',
    price: 200,
    calories: '480 kcal',
    description: 'Juicy breast chest piece charcoal grilled Al Faham chicken.',
    badge: 'Chest Cut',
    inStock: true
  },
  {
    id: 'af-05',
    name: 'Al Faham Peri Peri (Qtr)',
    category: 'alfaham',
    price: 190,
    calories: '470 kcal',
    description: 'Quarter spicy Peri-Peri marinated charcoal grilled Al Faham chicken.',
    badge: 'Peri Peri Qtr',
    inStock: true
  },
  {
    id: 'af-06',
    name: 'Al Faham Peri Peri (Half)',
    category: 'alfaham',
    price: 380,
    calories: '930 kcal',
    description: 'Half spicy Peri-Peri marinated charcoal grilled Al Faham chicken.',
    badge: 'Peri Peri Half',
    inStock: true
  },
  {
    id: 'af-07',
    name: 'Al Faham Peri Peri (Full)',
    category: 'alfaham',
    price: 700,
    calories: '1850 kcal',
    description: 'Full spicy Peri-Peri marinated charcoal grilled Al Faham chicken.',
    badge: 'Peri Peri Full',
    inStock: true
  },
  {
    id: 'af-08',
    name: 'Al Faham Peri Peri (Chest)',
    category: 'alfaham',
    price: 210,
    calories: '500 kcal',
    description: 'Chest piece spicy Peri-Peri charcoal grilled Al Faham chicken.',
    badge: 'Peri Peri Chest',
    inStock: true
  },
  {
    id: 'af-09',
    name: 'Al Faham Honey (Qtr)',
    category: 'alfaham',
    price: 190,
    calories: '490 kcal',
    description: 'Quarter sweet & spicy Honey glazed charcoal Al Faham chicken.',
    badge: 'Honey Qtr',
    inStock: true
  },
  {
    id: 'af-10',
    name: 'Al Faham Honey (Half)',
    category: 'alfaham',
    price: 380,
    calories: '950 kcal',
    description: 'Half sweet & spicy Honey glazed charcoal Al Faham chicken.',
    badge: 'Honey Half',
    inStock: true
  },
  {
    id: 'af-11',
    name: 'Al Faham Honey (Full)',
    category: 'alfaham',
    price: 700,
    calories: '1880 kcal',
    description: 'Full sweet & spicy Honey glazed charcoal Al Faham chicken.',
    badge: 'Honey Full',
    inStock: true
  },
  {
    id: 'af-12',
    name: 'Al Faham Honey (Chest)',
    category: 'alfaham',
    price: 210,
    calories: '510 kcal',
    description: 'Chest piece Honey glazed charcoal Al Faham chicken.',
    badge: 'Honey Chest',
    inStock: true
  },
  {
    id: 'af-13',
    name: 'Al Faham Grillo SP (Qtr)',
    category: 'alfaham',
    price: 200,
    calories: '520 kcal',
    description: 'Quarter Grillo Special house secret spice charcoal Al Faham chicken.',
    badge: 'Grillo SP Qtr',
    inStock: true
  },
  {
    id: 'af-14',
    name: 'Al Faham Grillo SP (Half)',
    category: 'alfaham',
    price: 380,
    calories: '980 kcal',
    description: 'Half Grillo Special house secret spice charcoal Al Faham chicken.',
    badge: 'Grillo SP Half',
    inStock: true
  },
  {
    id: 'af-15',
    name: 'Al Faham Grillo SP (Full)',
    category: 'alfaham',
    price: 730,
    calories: '1920 kcal',
    description: 'Full Grillo Special house secret spice charcoal Al Faham chicken.',
    badge: 'Grillo SP Full',
    inStock: true
  },
  {
    id: 'af-16',
    name: 'Al Faham Grillo SP (Chest)',
    category: 'alfaham',
    price: 220,
    calories: '540 kcal',
    description: 'Chest piece Grillo Special house secret spice Al Faham chicken.',
    badge: 'Grillo SP Chest',
    inStock: true
  },

  // --- CHICKEN POLLICHATH ---
  {
    id: 'cp-01',
    name: 'Chicken Pollichath (Qtr)',
    category: 'pollichath',
    price: 200,
    calories: '550 kcal',
    description: 'Quarter chicken pan-roasted in banana leaf with spicy Kerala masalas & caramelized shallots.',
    badge: 'Banana Leaf Qtr',
    inStock: true
  },
  {
    id: 'cp-02',
    name: 'Chicken Pollichath (Half)',
    category: 'pollichath',
    price: 390,
    calories: '1050 kcal',
    description: 'Half chicken roasted in banana leaf with rich roasted spices.',
    badge: 'Banana Leaf Half',
    inStock: true
  },
  {
    id: 'cp-03',
    name: 'Chicken Pollichath (Full)',
    category: 'pollichath',
    price: 710,
    calories: '2100 kcal',
    description: 'Full chicken roasted in banana leaf wrapped with aromatic Kerala Pollichath masala.',
    badge: 'Banana Leaf Full',
    inStock: true
  },
  {
    id: 'cp-04',
    name: 'Chicken Pollichath With Rice (Qtr)',
    category: 'pollichath',
    price: 300,
    calories: '780 kcal',
    description: 'Quarter banana leaf roasted Chicken Pollichath served over aromatic rice.',
    badge: 'Pollichath Rice Qtr',
    inStock: true
  },
  {
    id: 'cp-05',
    name: 'Chicken Pollichath With Rice (Half)',
    category: 'pollichath',
    price: 580,
    calories: '1450 kcal',
    description: 'Half banana leaf roasted Chicken Pollichath served over aromatic rice.',
    badge: 'Pollichath Rice Half',
    inStock: true
  },
  {
    id: 'cp-06',
    name: 'Chicken Pollichath With Rice (Full)',
    category: 'pollichath',
    price: 1060,
    calories: '2800 kcal',
    description: 'Full banana leaf roasted Chicken Pollichath served over family size aromatic rice.',
    badge: 'Pollichath Rice Full',
    inStock: true
  },

  // --- BREADS & EXTRAS ---
  {
    id: 'br-01',
    name: 'Kubboos',
    category: 'breads',
    price: 10,
    calories: '120 kcal',
    description: 'Fresh warm Arabian Kubboos pita bread.',
    badge: 'Bread',
    inStock: true
  },
  {
    id: 'br-02',
    name: 'Rumali',
    category: 'breads',
    price: 20,
    calories: '140 kcal',
    description: 'Fresh soft thin Rumali roti bread.',
    badge: 'Bread',
    inStock: true
  }
];
