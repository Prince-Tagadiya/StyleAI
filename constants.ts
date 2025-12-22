
import { Category } from './types';

export const CATEGORIES = [
  Category.TOP,
  Category.BOTTOM,
  Category.OUTERWEAR,
  Category.FOOTWEAR,
  Category.ACCESSORY
];

export const MOCK_ITEMS = [
  {
    id: '1',
    imageUrl: 'https://picsum.photos/seed/shirt/400/500',
    category: Category.TOP,
    subCategory: 'Oxford Shirt',
    color: 'White',
    fabric: 'Cotton',
    seasons: ['Spring', 'Autumn'],
    styles: ['Classic', 'Office'],
    isFavorite: true,
    createdAt: Date.now()
  },
  {
    id: '2',
    imageUrl: 'https://picsum.photos/seed/jeans/400/500',
    category: Category.BOTTOM,
    subCategory: 'Straight Jeans',
    color: 'Dark Blue',
    fabric: 'Denim',
    seasons: ['All'],
    styles: ['Casual'],
    isFavorite: false,
    createdAt: Date.now()
  }
];
