'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import Button from '@/components/shared/Button';
import { Product } from '@/lib/types/product';
import { ProductInput } from '@/lib/inventory';

interface ProductFormProps {
  /** Existing product to edit, or undefined to add a new one. */
  product?: Product;
  onSubmit: (input: ProductInput) => void;
  onCancel: () => void;
  onDelete?: (id: string) => void;
}

const CATEGORIES: Array<{ value: Product['category']; label: string }> = [
  { value: 'headache', label: 'Headache' },
  { value: 'cough-cold', label: 'Cough / Cold' },
  { value: 'allergies', label: 'Allergies' },
];

const inputClass =
  'w-full rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-2.5 text-[15px] text-gray-800 transition-all focus:border-[#0a7ea4] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0a7ea4]/15';

const toList = (value: string): string[] =>
  value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export default function ProductForm({ product, onSubmit, onCancel, onDelete }: ProductFormProps) {
  const [name, setName] = useState(product?.name ?? '');
  const [brand, setBrand] = useState(product?.brand ?? '');
  const [category, setCategory] = useState<Product['category']>(product?.category ?? 'headache');
  const [activeIngredients, setActiveIngredients] = useState(
    product?.activeIngredients.join(', ') ?? ''
  );
  const [uses, setUses] = useState(product?.uses.join(', ') ?? '');
  const [warnings, setWarnings] = useState(product?.warnings.join(', ') ?? '');
  const [contraindications, setContraindications] = useState(
    product?.contraindications.join(', ') ?? ''
  );
  const [aisle, setAisle] = useState(product?.aisle ?? '');
  const [usageNote, setUsageNote] = useState(product?.usageNote ?? '');
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [stockLevel, setStockLevel] = useState(product ? String(product.stockLevel) : '');
  const [minimumAge, setMinimumAge] = useState(
    product ? String(product.ageRestrictions.minimumAge) : ''
  );
  const [inStock, setInStock] = useState(product?.inStock ?? true);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !brand.trim() || !aisle.trim()) {
      setError('Product name, brand, and aisle are required.');
      return;
    }

    const input: ProductInput = {
      name: name.trim(),
      brand: brand.trim(),
      category,
      activeIngredients: toList(activeIngredients),
      uses: toList(uses),
      warnings: toList(warnings),
      contraindications: toList(contraindications),
      aisle: aisle.trim(),
      usageNote: usageNote.trim(),
      ageRestrictions: {
        minimumAge: Number(minimumAge) || 0,
        ...(product?.ageRestrictions.maximumAge !== undefined
          ? { maximumAge: product.ageRestrictions.maximumAge }
          : {}),
      },
      price: Number(price) || 0,
      inStock,
      stockLevel: Number(stockLevel) || 0,
    };
    onSubmit(input);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Product name" required>
          <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Brand" required>
          <input className={inputClass} value={brand} onChange={(e) => setBrand(e.target.value)} />
        </Field>
        <Field label="Category">
          <select
            className={inputClass}
            value={category}
            onChange={(e) => setCategory(e.target.value as Product['category'])}
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Aisle / location" required>
          <input className={inputClass} value={aisle} onChange={(e) => setAisle(e.target.value)} />
        </Field>
      </div>

      <Field label="Active ingredients" hint="Comma-separated, e.g. Loratadine 10mg">
        <input
          className={inputClass}
          value={activeIngredients}
          onChange={(e) => setActiveIngredients(e.target.value)}
        />
      </Field>

      <Field label="Uses / symptoms treated" hint="Comma-separated">
        <input className={inputClass} value={uses} onChange={(e) => setUses(e.target.value)} />
      </Field>

      <Field label="Warnings" hint="Comma-separated">
        <input
          className={inputClass}
          value={warnings}
          onChange={(e) => setWarnings(e.target.value)}
        />
      </Field>

      <Field label="Contraindications" hint="Comma-separated, used for safety filtering">
        <input
          className={inputClass}
          value={contraindications}
          onChange={(e) => setContraindications(e.target.value)}
        />
      </Field>

      <Field label="Usage note" hint="Shown to patients on the results screen">
        <textarea
          className={`${inputClass} min-h-[72px] resize-y`}
          value={usageNote}
          onChange={(e) => setUsageNote(e.target.value)}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Price ($)">
          <input
            type="number"
            step="0.01"
            min="0"
            className={inputClass}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </Field>
        <Field label="Stock level">
          <input
            type="number"
            min="0"
            className={inputClass}
            value={stockLevel}
            onChange={(e) => setStockLevel(e.target.value)}
          />
        </Field>
        <Field label="Minimum age">
          <input
            type="number"
            min="0"
            className={inputClass}
            value={minimumAge}
            onChange={(e) => setMinimumAge(e.target.value)}
          />
        </Field>
      </div>

      <label className="flex items-center gap-3 rounded-xl border border-gray-200 bg-[#f9fbfd] px-4 py-3">
        <input
          type="checkbox"
          checked={inStock}
          onChange={(e) => setInStock(e.target.checked)}
          className="h-5 w-5 rounded accent-[#0a7ea4]"
        />
        <span className="text-[15px] font-medium text-gray-800">In stock</span>
      </label>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-[#dc2626]">
          {error}
        </p>
      )}

      <div className="flex items-center justify-between gap-3 pt-2">
        {product && onDelete ? (
          <button
            type="button"
            onClick={() => onDelete(product.id)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-[#e5484d] transition-colors hover:border-[#e5484d] hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" strokeWidth={2} />
            Delete
          </button>
        ) : (
          <span />
        )}
        <div className="flex gap-3">
          <Button variant="outline" size="medium" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="primary" size="medium" type="submit">
            {product ? 'Save changes' : 'Add product'}
          </Button>
        </div>
      </div>
    </form>
  );
}

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-gray-700">
        {label}
        {required && <span className="ml-1 text-[#e5484d]">*</span>}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-[#7a899c]">{hint}</span>}
    </label>
  );
}
