export interface Product {
  id: string;
  name: string;
  brand: string;
  category: 'headache' | 'cough-cold' | 'allergies';
  activeIngredients: string[];
  uses: string[];
  warnings: string[];
  contraindications: string[];
  /** Store aisle/shelf location to help patients find the product. */
  aisle: string;
  /** Short, non-prescriptive note on how to use the product. */
  usageNote: string;
  ageRestrictions: {
    minimumAge: number;
    maximumAge?: number;
  };
  price: number;
  inStock: boolean;
  stockLevel: number;
  imageUrl?: string;
}
