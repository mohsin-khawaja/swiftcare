export interface Product {
  id: string;
  name: string;
  brand: string;
  category: 'headache' | 'cough-cold' | 'allergies';
  activeIngredients: string[];
  uses: string[];
  warnings: string[];
  contraindications: string[];
  ageRestrictions: {
    minimumAge: number;
    maximumAge?: number;
  };
  price: number;
  inStock: boolean;
  stockLevel: number;
  imageUrl?: string;
}
