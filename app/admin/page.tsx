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
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
            <p className="text-lg text-gray-600">Product inventory management</p>
          </div>
          <Button variant="outline" size="small" onClick={() => router.push('/')}>
            ← Back to Home
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total Products" value={stats.total} color="text-gray-800" />
          <StatCard label="In Stock" value={stats.inStock} color="text-[#00a676]" />
          <StatCard label="Out of Stock" value={stats.outOfStock} color="text-[#dc2626]" />
          <StatCard label="Low Stock" value={stats.lowStock} color="text-[#ff6b35]" />
        </div>

        {/* Category filter */}
        <div className="flex flex-wrap gap-2 mb-4">
          {(['all', 'headache', 'cough-cold', 'allergies'] as CategoryFilter[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border-2 transition-all ${
                filter === cat
                  ? 'bg-[#0066cc] text-white border-[#0066cc]'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-[#0066cc]'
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
              <tr className="border-b-2 border-gray-200 text-sm uppercase tracking-wide text-gray-500">
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Active Ingredient</th>
                <th className="px-4 py-3">Aisle</th>
                <th className="px-4 py-3 text-center">Stock</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-center">Action</th>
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
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <Card padding="medium">
      <p className="text-sm font-medium uppercase tracking-wide text-gray-500">{label}</p>
      <p className={`text-3xl font-bold mt-1 ${color}`}>{value}</p>
    </Card>
  );
}
