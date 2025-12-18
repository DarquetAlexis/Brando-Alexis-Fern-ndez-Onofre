
export type Category = 'Crepas Especiales' | 'Crepas Personalizadas' | 'Frappes' | 'Empalaga' | 'Chamoyadas' | 'Sodas Italianas' | 'Productos Calientes';
export type FrappeType = 'Básicos' | 'Premium' | 'Especial';
export type CrepeType = 'Dulces Especiales' | 'Saladas';
export type SellerRole = 'Ayudante' | 'Jefe' | 'Invitado' | 'Cocinero';

export interface Ingredient {
  name: string;
  isPremium?: boolean;
}

export interface Product {
  id: string;
  name: string;
  price?: number; 
  prices?: { mediano: number; grande: number }; 
  category: Category;
  frappeType?: FrappeType;
  crepeType?: CrepeType;
  description?: string;
  image: string;
  outOfStock?: boolean;
  outOfStockSizes?: string[];
  outOfStockMilks?: string[];
}

export interface OrderItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  customizations?: {
    ingredients?: string[];
    size?: string;
    milk?: string;
    base?: string;
  };
}

export interface Order {
  id: string;
  customerName: string;
  sellerRole: string;
  items: OrderItem[];
  total: number;
  timestamp: Date;
}
