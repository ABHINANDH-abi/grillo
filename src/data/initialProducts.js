export const CATEGORIES = [
  { id: 'all', name: 'All Items', icon: 'Utensils' },
  { id: 'wraps', name: 'Shawarma Wraps', icon: 'Wrap' },
  { id: 'plates', name: 'Platters & Plates', icon: 'Disc' },
  { id: 'sides', name: 'Sides & Dips', icon: 'FryingPan' },
  { id: 'beverages', name: 'Beverages', icon: 'Coffee' },
];

export const INITIAL_PRODUCTS = [
  {
    id: 'sh-01',
    name: 'Classic Chicken Shawarma Wrap',
    category: 'wraps',
    price: 180,
    calories: '450 kcal',
    description: 'Slow-roasted marinated chicken thighs, garlic toum, pickles, and crisp fries wrapped in toasted pita.',
    badge: 'Bestseller',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1561651823-34feb02250e4?auto=format&fit=crop&w=500&q=80',
    customizations: ['Extra Toum', 'No Pickles', 'Extra Spicy', 'Whole Wheat Pita']
  },
  {
    id: 'sh-02',
    name: 'Spicy Lamb Shawarma Roll',
    category: 'wraps',
    price: 240,
    calories: '520 kcal',
    description: 'Tender spiced lamb strip roasted on spit, tahini sauce, sumac onions, tomatoes & hot harissa.',
    badge: 'Chef Special',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=500&q=80',
    customizations: ['Extra Tahini', 'Extra Harissa', 'No Onions']
  },
  {
    id: 'sh-03',
    name: 'Crispy Falafel Wrap (Veg)',
    category: 'wraps',
    price: 150,
    calories: '380 kcal',
    description: 'Crispy golden falafel balls, tahini, cucumber, parsley, mint, and pickled turnip.',
    badge: 'Vegan',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1593001874407-4031507773d8?auto=format&fit=crop&w=500&q=80',
    customizations: ['Extra Tahini', 'Hummus Spread', 'No Pickles']
  },
  {
    id: 'sh-04',
    name: 'Cheese & Garlic Chicken Melt Wrap',
    category: 'wraps',
    price: 220,
    calories: '580 kcal',
    description: 'Chicken shawarma with melted mozzarella, melted cheddar, extra toum, and hot grill press.',
    badge: 'Hot Item',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=500&q=80',
    customizations: ['Double Cheese', 'Extra Toum']
  },
  {
    id: 'sh-05',
    name: 'Jumbo Beef Shawarma Wrap',
    category: 'wraps',
    price: 260,
    calories: '610 kcal',
    description: 'Double portion marinated prime beef steak strips, garlic mayo, parsley, and charred tomatoes.',
    badge: 'Popular',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=500&q=80',
    customizations: ['Extra Beef (+₹60)', 'No Tomatoes']
  },

  // Platters
  {
    id: 'pl-01',
    name: 'Royal Chicken Shawarma Platter',
    category: 'plates',
    price: 320,
    calories: '750 kcal',
    description: 'Sliced chicken shawarma served over aromatic saffron rice, grilled pita, salad, and garlic dip bowl.',
    badge: 'Full Meal',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=500&q=80',
    customizations: ['Double Rice', 'Extra Garlic Dip', 'Sub Saffron Rice with Fries']
  },
  {
    id: 'pl-02',
    name: 'Mixed Grill Platter (Chicken + Lamb)',
    category: 'plates',
    price: 450,
    calories: '920 kcal',
    description: 'Combination of lamb & chicken shawarma, falafel pieces, hummus, pita breads, tabbouleh & dips.',
    badge: 'Feast',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=500&q=80',
    customizations: ['Extra Pita (+₹20)', 'Double Toum']
  },
  {
    id: 'pl-03',
    name: 'Open Falafel Bowl Platter',
    category: 'plates',
    price: 270,
    calories: '510 kcal',
    description: '6 pcs golden falafels, creamy chickpea hummus, babaganoush, tabbouleh salad, and warm pitas.',
    badge: 'Healthy',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=500&q=80',
    customizations: ['Extra Tahini', 'Extra Falafel (+₹50)']
  },

  // Sides & Dips
  {
    id: 'sd-01',
    name: 'Authentic Garlic Toum Dip (100g)',
    category: 'sides',
    price: 50,
    calories: '180 kcal',
    description: 'Fluffy whipped garlic, oil, lemon juice, and salt. The signature Shawarma accompaniment.',
    badge: 'Must Have',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1577906096429-f73c2c312435?auto=format&fit=crop&w=500&q=80',
    customizations: []
  },
  {
    id: 'sd-02',
    name: 'Creamy Chickpea Hummus & Pita',
    category: 'sides',
    price: 120,
    calories: '310 kcal',
    description: 'Smooth blended chickpeas, tahini, olive oil drizzle, paprika, served with fresh warm pita bread.',
    badge: 'Classic',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1637806930600-37fa8893f69d?auto=format&fit=crop&w=500&q=80',
    customizations: ['Extra Olive Oil', 'Spicy Paprika']
  },
  {
    id: 'sd-03',
    name: 'Peri-Peri Spicy Seasoned Fries',
    category: 'sides',
    price: 110,
    calories: '340 kcal',
    description: 'Crispy skin-on potato fries tossed in special aromatic Peri-Peri spice rub.',
    badge: 'Crispy',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=500&q=80',
    customizations: ['Add Melted Cheese (+₹40)', 'Add Toum (+₹30)']
  },
  {
    id: 'sd-04',
    name: 'Fried Halloumi Cheese Sticks (4pcs)',
    category: 'sides',
    price: 190,
    calories: '410 kcal',
    description: 'Golden fried Cypriot halloumi cheese fingers served with spicy pomegranate molasses dip.',
    badge: 'Premium',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1531749668029-2db88e4276c7?auto=format&fit=crop&w=500&q=80',
    customizations: []
  },

  // Beverages
  {
    id: 'bv-01',
    name: 'Fresh Mint & Lemon Crush',
    category: 'beverages',
    price: 90,
    calories: '110 kcal',
    description: 'Chilled freshly squeezed lemon, crushed garden mint, black salt, and sparkling ice.',
    badge: 'Refreshing',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=500&q=80',
    customizations: ['Less Sugar', 'Extra Mint']
  },
  {
    id: 'bv-02',
    name: 'Turkish Ayran Salted Yogurt Drink',
    category: 'beverages',
    price: 80,
    calories: '95 kcal',
    description: 'Traditional frothy chilled salted yogurt drink infused with dried mint.',
    badge: 'Authentic',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=500&q=80',
    customizations: []
  },
  {
    id: 'bv-03',
    name: 'Cold Press Orange Juice',
    category: 'beverages',
    price: 110,
    calories: '130 kcal',
    description: '100% pure cold pressed valencia orange juice with no added sugar or water.',
    badge: '100% Natural',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=500&q=80',
    customizations: ['No Ice']
  },
  {
    id: 'bv-04',
    name: 'Chilled Soda (Can 330ml)',
    category: 'beverages',
    price: 60,
    calories: '140 kcal',
    description: 'Choice of Coca-Cola, Thums Up, Sprite, or Diet Coke.',
    badge: 'Chilled',
    inStock: true,
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=500&q=80',
    customizations: ['Diet Coke', 'Thums Up', 'Sprite']
  }
];
