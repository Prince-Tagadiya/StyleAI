
export enum Category {
  TOP = 'Top',
  BOTTOM = 'Bottom',
  OUTERWEAR = 'Outerwear',
  FOOTWEAR = 'Footwear',
  ACCESSORY = 'Accessory'
}

export enum StyleGender {
  MALE = 'Male',
  FEMALE = 'Female',
  NON_BINARY = 'Non-Binary'
}

export interface ClothingItem {
  id: string;
  imageUrl: string;
  category: Category;
  subCategory: string;
  color: string;
  fabric: string;
  seasons: string[];
  styles: string[];
  isFavorite: boolean;
  createdAt: number;
}

export interface WeatherData {
  temp: number;
  condition: string;
  isRaining: boolean;
  location: string;
  icon: string;
}

export interface OutfitSuggestion {
  name: string;
  items: string[]; // IDs of items
  reasoning: string;
  occasion: string;
  tips: string[];
}

export interface UserProfile {
  name: string;
  styleGender: StyleGender;
  onboarded: boolean;
}

declare global {
  interface Window {
    puter: any;
  }
}
