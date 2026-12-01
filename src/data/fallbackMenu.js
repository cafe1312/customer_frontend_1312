import menuSnapshot from './menuSnapshot.json';

export const FALLBACK_CATEGORIES = menuSnapshot.categories;
export const FALLBACK_PRODUCTS = menuSnapshot.products;

export const CRAFT_STRIPS = [
  {
    id: 'momos',
    label: 'Momos',
    title: 'Steam, Fried & Kurkure',
    caption: 'Hand-folded 10-piece momos—steamed, peri-peri tossed, or ultra-crunchy kurkure.',
    image: '/menu/items/441-chicken-kurkure-momos-10-pcs.jpg',
  },
  {
    id: 'sandwiches',
    label: 'Sandwiches',
    title: 'Grilled & Loaded Clubs',
    caption: 'Bombay masala, chipotle chicken, and melting cheese sandwiches toasted to order.',
    image: '/menu/items/451-chicken-club-sandwich.jpg',
  },
  {
    id: 'meals',
    label: 'Meals',
    title: 'Signature Burger Combos',
    caption: 'Herb Chilli or Classic Chicken burgers paired with salted fries and Minty Mojito.',
    image: '/menu/items/427-chicken-meal.jpg',
  },
  {
    id: 'shakes',
    label: 'Shakes',
    title: 'Thick Shakes & Cold Coffee',
    caption: 'Indulgent Oreo, KitKat, Strawberry shakes, and classic café-style cold coffee.',
    image: '/menu/items/424-oreo-shake.jpg',
  },
  {
    id: 'mocktails',
    label: 'Mocktails',
    title: 'Chilled Craft Coolers',
    caption: 'Minty Mojito, Green Apple, Ocean Breeze, Spicy Guava, and Thirsty Watermelon.',
    image: '/menu/items/417-minty-mojito.jpg',
  },
];

export function isCafeOpenNow(businessHours) {
  if (!businessHours?.open || !businessHours?.close) {
    return { isOpen: true, label: 'Open daily' };
  }
  const [openH, openM] = businessHours.open.split(':').map(Number);
  const [closeH, closeM] = businessHours.close.split(':').map(Number);
  if ([openH, openM, closeH, closeM].some(Number.isNaN)) {
    return { isOpen: true, label: `Open · ${businessHours.open}–${businessHours.close}` };
  }

  const now = new Date();
  const currentMins = now.getHours() * 60 + now.getMinutes();
  const openMins = openH * 60 + openM;
  const closeMins = closeH * 60 + closeM;

  const isOpen = closeMins >= openMins
    ? currentMins >= openMins && currentMins <= closeMins
    : currentMins >= openMins || currentMins <= closeMins;

  return {
    isOpen,
    label: isOpen
      ? `Open now · until ${businessHours.close}`
      : `Closed · opens ${businessHours.open}`,
  };
}
