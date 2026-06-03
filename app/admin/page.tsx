'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/shared/Button';
import Card from '@/components/shared/Card';
import { MOCK_PRODUCTS } from '@/lib/data/products';
import { Product } from '@/lib/types/product';

/** Stock at or below this level is flagged as "low" for the dashboard. */
const LOW_STOCK_THRESHOLD = 25;

type CategoryFilter = 'all' | Product['category'];

const CATEGORY_LABELS: Record<Product['category'], string> = {
  headache: 'Headache',
  'cough-cold': 'Cough / Cold',
  allergies: 'Allergies',
};

export default function AdminDashboard() {
  const router = useRouter();

  // Local working copy of inventory — edits live in state only (no backend yet).
  const [products, setProducts] = useState<Product[]>(() =>
    MOCK_PRODUCTS.map((p) => ({ ...p }))
  );
  const [filter, setFilter] = useState<CategoryFilter>('all');

  const toggleStock = (id: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, inStock: !p.inStock } : p))
    );
  };

  const stats = useMemo(() => {
    const inStock = products.filter((p) => p.inStock).length;
    const lowStock = products.filter(
      (p) => p.inStock && p.stockLevel <= LOW_STOCK_THRESHOLD
    ).length;
    return {
      total: products.length,
      inStock,
      outOfStock: products.length - inStock,
      lowStock,
    };
  }, [products]);

  const visibleProducts = useMemo(
    () => (filter === 'all' ? products : products.filter((p) => p.category === filter)),
    [products, filter]
  );

  return (
    <div className="app-bg screen-min p-5 sm:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0b5cad] to-[#0a7ea4] shadow-lg shadow-[#0a7ea4]/25">
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d="M4 7h16M4 12h16M4 17h10" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">Inventory</h1>
              <p className="text-[#5b6b80]">Product &amp; stock management</p>
            </div>
          </div>
          <Button variant="outline" size="small" onClick={() => router.push('/')}>
            ← Back to Home
          </Button>
        </div>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard label="Total Products" value={stats.total} tone="neutral" />
          <StatCard label="In Stock" value={stats.inStock} tone="green" />
          <StatCard label="Out of Stock" value={stats.outOfStock} tone="red" />
          <StatCard label="Low Stock" value={stats.lowStock} tone="orange" />
        </div>

        {/* Category filter */}
        <div className="mb-4 flex flex-wrap gap-2">
          {(['all', 'headache', 'cough-cold', 'allergies'] as CategoryFilter[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all ${
                filter === cat
                  ? 'border-transparent bg-gradient-to-br from-[#0b5cad] to-[#0a7ea4] text-white shadow-sm'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-[#0a7ea4] hover:text-[#0a7ea4]'
              }`}
            >
              {cat === 'all' ? 'All' : CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        {/* Inventory table */}
        <Card padding="small" className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-500">
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Active Ingredient</th>
                <th className="px-4 py-3.5">Aisle</th>
                <th className="px-4 py-3.5 text-center">Stock</th>
                <th className="px-4 py-3.5 text-center">Status</th>
                <th className="px-4 py-3.5 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {visibleProducts.map((product) => {
                const isLow =
                  product.inStock && product.stockLevel <= LOW_STOCK_THRESHOLD;
                return (
                  <tr
                    key={product.id}
                    className="border-b border-gray-100 hover:bg-gray-50 align-top"
                  >
                    <td className="px-4 py-4">
                      <div className="font-semibold text-gray-800">{product.name}</div>
                      <div className="text-sm text-gray-500">{product.brand}</div>
                    </td>
                    <td className="px-4 py-4 text-gray-700">
                      {CATEGORY_LABELS[product.category]}
                    </td>
                    <td className="px-4 py-4 text-gray-700">
                      {product.activeIngredients.join(', ')}
                    </td>
                    <td className="px-4 py-4 text-gray-700">{product.aisle}</td>
                    <td className="px-4 py-4 text-center">
                      <span className="font-medium text-gray-800">{product.stockLevel}</span>
                      {isLow && (
                        <span className="ml-2 inline-block rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-[#ff6b35]">
                          Low
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${
                          product.inStock
                            ? 'bg-green-100 text-[#00805a]'
                            : 'bg-red-100 text-[#dc2626]'
                        }`}
                      >
                        {product.inStock ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <Button
                        variant={product.inStock ? 'danger' : 'secondary'}
                        size="small"
                        onClick={() => toggleStock(product.id)}
                      >
                        {product.inStock ? 'Mark Out' : 'Mark In'}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>

        {/* Note about local-only changes */}
        <p className="mt-4 text-sm text-gray-500">
          Note: inventory changes are stored in your browser session only and reset on reload
          (no backend in this MVP).
        </p>

        {/* Disclaimer */}
        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-lg p-4">
          <p className="text-sm text-amber-900">
            ⚠️ This tool provides general information only and does not diagnose, treat, or
            prescribe. Always consult a pharmacist or healthcare provider for medical advice.
          </p>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: 'neutral' | 'green' | 'red' | 'orange';
}) {
  const toneStyles = {
    neutral: { value: 'text-gray-900', dot: 'bg-gray-300' },
    green: { value: 'text-[#0e9f82]', dot: 'bg-[#0e9f82]' },
    red: { value: 'text-[#e5484d]', dot: 'bg-[#e5484d]' },
    orange: { value: 'text-[#d97706]', dot: 'bg-[#d97706]' },
  }[tone];

  return (
    <div className="surface-card p-6">
      <div className="mb-2 flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${toneStyles.dot}`} />
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">{label}</p>
      </div>
      <p className={`text-4xl font-bold tracking-tight ${toneStyles.value}`}>{value}</p>
    </div>
  );
}
