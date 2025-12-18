
import { Product, Ingredient } from './types';

export const COLORS = {
  brightPurple: '#D994F8',
  darkViolet: '#6C4A8D',
  lightBlue: '#B0D0F8',
  deepBlue: '#526DB7',
  pink: '#F6A9C5',
  lavender: '#DED4F5',
  cyan: '#A3E3F8',
  background: '#2e0671',
};

export const QUICK_NAMES = ['Mesa 1', 'Mesa 2', 'Mesa 3', 'Para Llevar', 'Mostrador', 'Domicilio'];

export const INGREDIENTS: Ingredient[] = [
  { name: 'Nutella' }, { name: 'Cajeta' }, { name: 'Queso Philadelphia' },
  { name: 'Mermelada Fresa' }, { name: 'Lechera' }, { name: 'Salsa Italiana' },
  { name: 'Mermelada Zarzamora' }, { name: 'Fresa' }, { name: 'Plátano' },
  { name: 'Piña' }, { name: 'Durazno' }, { name: 'Nuez' },
  { name: 'Almendra' }, { name: 'Jamón' }, { name: 'Manchego' },
  { name: 'Peperoni' }, { name: 'Crema Batida' }, { name: 'Chispas Chocolate' },
  { name: 'Chispas Colores' }, { name: 'Bombones' }
];

export const PRODUCTS: Product[] = [
  // CREPAS DULCES ESPECIALES
  { id: 'cd-ferrero', name: 'Crepa Ferrero', price: 90, category: 'Crepas Especiales', crepeType: 'Dulces Especiales', description: 'Nutella, Nuez, Almendra, Ferrero Rocher', image: 'input_file_3.png' },
  { id: 'cd-gansito', name: 'Crepa Gansito', price: 90, category: 'Crepas Especiales', crepeType: 'Dulces Especiales', description: 'Nutella, Philadelphia, Mermelada Fresa, Gansito', image: 'input_file_5.png' },
  { id: 'cd-kinder', name: 'Crepa Kinder Delice', price: 95, category: 'Crepas Especiales', crepeType: 'Dulces Especiales', description: 'Nutella, Philadelphia, Kinder Delice', image: 'input_file_4.png' },
  { id: 'cd-oreo', name: 'Crepa Oreo', price: 85, category: 'Crepas Especiales', crepeType: 'Dulces Especiales', description: 'Nutella, Lechera, Oreo', image: 'input_file_10.png' },
  
  // CREPAS SALADAS
  { id: 'cs-peperoni', name: 'Crepa Peperoni', price: 80, category: 'Crepas Especiales', crepeType: 'Saladas', description: 'Queso Manchego, Salsa Italiana, Peperoni', image: 'input_file_11.png' },
  { id: 'cs-hawaiana', name: 'Crepa Hawaiana', price: 80, category: 'Crepas Especiales', crepeType: 'Saladas', description: 'Queso Manchego, Jamón, Piña', image: 'input_file_1.png' },

  // Custom Crepe
  { id: 'crepe-custom', name: 'Crepa al Antojo', price: 50, category: 'Crepas Personalizadas', description: '¡Tú eliges los ingredientes!', image: 'input_file_1.png' },

  // FRAPPES BÁSICOS
  { id: 'fb-choco', name: 'Frappe Chocolate', prices: { mediano: 50, grande: 60 }, category: 'Frappes', frappeType: 'Básicos', image: 'input_file_0.png' },
  { id: 'fb-capu', name: 'Frappe Capuchino', prices: { mediano: 50, grande: 60 }, category: 'Frappes', frappeType: 'Básicos', image: 'input_file_2.png' },
  { id: 'fb-fresa', name: 'Frappe Fresa', prices: { mediano: 50, grande: 60 }, category: 'Frappes', frappeType: 'Básicos', image: 'input_file_1.png' },

  // FRAPPES PREMIUM
  { id: 'fp-ferrero', name: 'Ferrero Rocher', prices: { mediano: 70, grande: 75 }, category: 'Frappes', frappeType: 'Premium', image: 'input_file_3.png' },
  { id: 'fp-kinder', name: 'Kinder Delice', prices: { mediano: 70, grande: 75 }, category: 'Frappes', frappeType: 'Premium', image: 'input_file_4.png' },
  { id: 'fp-gansito', name: 'Gansito', prices: { mediano: 70, grande: 75 }, category: 'Frappes', frappeType: 'Premium', image: 'input_file_5.png' },
  { id: 'fp-bubulubu', name: 'Bubulubu', prices: { mediano: 70, grande: 75 }, category: 'Frappes', frappeType: 'Premium', image: 'input_file_6.png' },

  // FRAPPES ESPECIAL
  { id: 'fe-mms', name: 'M&M\'s', prices: { mediano: 65, grande: 70 }, category: 'Frappes', frappeType: 'Especial', image: 'input_file_9.png' },
  { id: 'fe-oreo', name: 'Oreo', prices: { mediano: 65, grande: 70 }, category: 'Frappes', frappeType: 'Especial', image: 'input_file_10.png' },
  { id: 'fe-taro', name: 'Taro', prices: { mediano: 65, grande: 70 }, category: 'Frappes', frappeType: 'Especial', image: 'input_file_11.png' },
  { id: 'fe-carlosv', name: 'Carlos V', prices: { mediano: 65, grande: 70 }, category: 'Frappes', frappeType: 'Especial', image: 'input_file_8.png' },

  // Chamoyadas
  { id: 'ch-mango', name: 'Chamoyada Mango', price: 50, category: 'Chamoyadas', image: 'input_file_12.png' },
  { id: 'ch-picafresa', name: 'Chamoyada PicaFresa', price: 50, category: 'Chamoyadas', image: 'input_file_13.png' },

  // Sodas Italianas
  { id: 'si-blue', name: 'Soda Italiana Blue', price: 50, category: 'Sodas Italianas', image: 'input_file_11.png' },

  // Productos Calientes
  { id: 'pc-te', name: 'Té', price: 20, category: 'Productos Calientes', description: '16 Oz', image: 'https://images.unsplash.com/photo-1544787210-22bb83063857?auto=format&fit=crop&q=80&w=400' },
  { id: 'pc-cafe', name: 'Café', price: 25, category: 'Productos Calientes', description: '500 ML', image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=80&w=400' },
  { id: 'pc-gourmet', name: 'Café Gourmet', price: 20, category: 'Productos Calientes', description: '450 ML', image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=400' },

  // Empalaga
  { id: 'em-waffle', name: 'Waffle Hello Kitty', price: 50, category: 'Empalaga', description: 'Fresa, Platano o Durazno', image: 'input_file_1.png' },
  { id: 'em-hotcakes', name: 'Hot Cakes', price: 50, category: 'Empalaga', description: 'Base y Topings a elegir', image: 'https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&q=80&w=400' },
  { id: 'em-trosos', name: 'Crepa en Trozos', price: 70, category: 'Empalaga', description: 'Plato domo con fruta y chocolates', image: 'input_file_1.png' },
];
