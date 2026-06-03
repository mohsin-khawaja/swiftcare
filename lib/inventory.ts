import { Product } from './types/product';
import { MOCK_PRODUCTS } from './data/products';

/**
 * Admin-managed product catalog, persisted on the kiosk device (localStorage).
 *
 * The catalog is seeded from the static MOCK_PRODUCTS the first time, then
 * becomes the source of truth once a pharmacist adds, edits, or restocks a
 * product. `loadInventory()` returns this live catalog, which the recommendation
 * engine consumes — so admin changes immediately affect what the kiosk
 * recommends. A multi-kiosk deployment would back this with a shared database.
 */

const STORAGE_KEY = 'swiftcare_catalog';

/** A product without its generated id — the shape the add form produces. */
export type ProductInput = Omit<Product, 'id'>;

function clone(products: Product[]): Product[] {
  return products.map((p) => ({ ...p }));
}

function readStored(): Product[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Product[]) : null;
  } catch {
    return null;
  }
}

function persist(products: Product[]): Product[] {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    } catch {
      // Best-effort; a failed write just means changes won't survive reload.
    }
  }
  return products;
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `prod_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `prod_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** The live catalog: persisted admin edits, or the seed catalog if none yet. */
export function loadInventory(): Product[] {
  const stored = readStored();
  return stored && stored.length > 0 ? stored : clone(MOCK_PRODUCTS);
}

/** Set a product's in-stock status and return the updated catalog. */
export function setStock(id: string, inStock: boolean): Product[] {
  return persist(
    loadInventory().map((p) => (p.id === id ? { ...p, inStock } : p))
  );
}

/** Add a new product and return the updated catalog. */
export function addProduct(input: ProductInput): Product[] {
  const product: Product = { ...input, id: generateId() };
  return persist([...loadInventory(), product]);
}

/** Patch an existing product and return the updated catalog. */
export function updateProduct(id: string, patch: Partial<ProductInput>): Product[] {
  return persist(
    loadInventory().map((p) => (p.id === id ? { ...p, ...patch, id } : p))
  );
}

/** Remove a product and return the updated catalog. */
export function deleteProduct(id: string): Product[] {
  return persist(loadInventory().filter((p) => p.id !== id));
}

/** Clear all admin changes and revert to the seed catalog. */
export function resetInventory(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}
