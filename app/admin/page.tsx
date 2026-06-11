'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CalendarDays,
  ClipboardList,
  Package,
  Pencil,
  Pill,
  Plus,
  RotateCcw,
  ScrollText,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import Button from '@/components/shared/Button';
import Card from '@/components/shared/Card';
import Modal from '@/components/shared/Modal';
import ProductForm from '@/components/admin/ProductForm';
import AdminShell, { AdminNavItem } from '@/components/admin/AdminShell';
import { Product } from '@/lib/types/product';
import {
  ProductInput,
  addProduct,
  deleteProduct,
  loadInventory,
  resetInventory,
  setStock,
  updateProduct,
} from '@/lib/inventory';
import {
  AnalyticsSummary,
  clearSessions,
  getSessions,
  summarize,
} from '@/lib/analytics';
import { getQuestionsByCategory } from '@/lib/data/questions';
import {
  CONTRAINDICATION_MAP,
  MINIMUM_SELF_SERVE_AGE,
  SENIOR_CAUTION_AGE,
} from '@/lib/data/rules';

/** Stock at or below this level is flagged as "low" for the dashboard. */
const LOW_STOCK_THRESHOLD = 25;

type CategoryFilter = 'all' | Product['category'];

const CATEGORY_LABELS: Record<Product['category'], string> = {
  headache: 'Headache',
  'cough-cold': 'Cough / Cold',
  allergies: 'Allergies',
};

const CATEGORY_KEYS = Object.keys(CATEGORY_LABELS) as Product['category'][];

const EMPTY_SUMMARY = summarize([]);

export default function AdminDashboard() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [analytics, setAnalytics] = useState<AnalyticsSummary>(EMPTY_SUMMARY);
  // null = closed, 'new' = add form, Product = edit form.
  const [editing, setEditing] = useState<Product | 'new' | null>(null);
  const [activeNav, setActiveNav] = useState<string>('overview');

  const goToSection = (id: string) => {
    setActiveNav(id);
    document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const nav: AdminNavItem[] = [
    { id: 'overview', label: 'Overview', icon: Activity, onClick: () => goToSection('overview') },
    { id: 'inventory', label: 'Inventory', icon: Package, onClick: () => goToSection('inventory') },
    { id: 'rules', label: 'Rules', icon: ScrollText, onClick: () => goToSection('rules') },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, onClick: () => router.push('/admin/analytics') },
  ];

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProducts(loadInventory());
    setAnalytics(summarize(getSessions()));
  }, []);

  const toggleStock = (id: string, current: boolean) => {
    setProducts(setStock(id, !current));
  };

  const handleSubmit = (input: ProductInput) => {
    setProducts(editing && editing !== 'new' ? updateProduct(editing.id, input) : addProduct(input));
    setEditing(null);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this product from the catalog?')) return;
    setProducts(deleteProduct(id));
    setEditing(null);
  };

  const handleResetInventory = () => {
    if (!confirm('Reset the catalog to defaults? This discards all added and edited products.'))
      return;
    resetInventory();
    setProducts(loadInventory());
  };

  const handleClearAnalytics = () => {
    if (!confirm('Permanently clear all recorded usage analytics on this device?')) return;
    clearSessions();
    setAnalytics(summarize(getSessions()));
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

  const productNames = useMemo(
    () => Object.fromEntries(products.map((p) => [p.id, p.name])),
    [products]
  );

  const escalationPct = Math.round(analytics.escalationRate * 100);
  const categoryEntries = Object.entries(analytics.byCategory).sort((a, b) => b[1] - a[1]);
  const maxDaily = Math.max(1, ...analytics.daily.map((d) => d.count));
  const pctOfTotal = (count: number) =>
    analytics.total === 0 ? 0 : Math.round((count / analytics.total) * 100);

  return (
    <AdminShell
      title="Admin Dashboard"
      subtitle="Products, inventory, rules & analytics"
      nav={nav}
      activeNav={activeNav}
    >
      <div className="mx-auto w-full max-w-7xl">
        {/* ---------- Usage Overview ---------- */}
        <div id="section-overview" className="scroll-mt-24" />
        <SectionHeading
          icon={<Activity className="h-5 w-5 text-[#0a7ea4]" strokeWidth={2} />}
          title="Usage Overview"
          subtitle="Recorded from completed kiosk consultations on this device"
          action={
            <div className="flex items-center gap-2">
              <ToolbarButton onClick={() => router.push('/admin/analytics')}>
                <BarChart3 className="h-4 w-4" strokeWidth={2} />
                Full analytics
              </ToolbarButton>
              {analytics.total > 0 && (
                <ToolbarButton onClick={handleClearAnalytics} danger>
                  <Trash2 className="h-4 w-4" strokeWidth={2} />
                  Clear data
                </ToolbarButton>
              )}
            </div>
          }
        />

        <div className="mb-5 grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
          <StatCard label="Sessions Today" value={analytics.today} tone="blue" />
          <StatCard label="Total Sessions" value={analytics.total} tone="neutral" />
          <StatCard label="Recommendations" value={analytics.recommendations} tone="green" />
          <StatCard label="Escalations" value={analytics.escalations} tone="red" />
          <StatCard
            label="Escalation Rate"
            value={escalationPct}
            display={`${escalationPct}%`}
            tone="orange"
          />
        </div>

        {analytics.total === 0 ? (
          <Card padding="medium" className="mb-10 text-center">
            <p className="text-[#5b6b80]">
              No sessions recorded yet. Completed kiosk consultations will appear here.
            </p>
          </Card>
        ) : (
          <div className="mb-10 space-y-4">
            {/* Daily usage trend */}
            <div className="surface-card p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-base font-semibold text-gray-900">
                  <CalendarDays className="h-5 w-5 text-[#0a7ea4]" strokeWidth={2} />
                  Daily Kiosk Usage
                </h3>
                <span className="text-sm text-[#5b6b80]">Last 7 days</span>
              </div>
              <div className="flex items-end justify-between gap-2 sm:gap-4" style={{ height: 140 }}>
                {analytics.daily.map((day, i) => (
                  <div key={i} className="flex flex-1 flex-col items-center justify-end gap-2">
                    <span className="text-xs font-semibold text-gray-700">{day.count}</span>
                    <div className="flex w-full items-end justify-center" style={{ height: 96 }}>
                      <div
                        className="w-full max-w-[44px] rounded-t-lg bg-gradient-to-t from-[#0b5cad] to-[#0a7ea4] transition-all"
                        style={{ height: `${(day.count / maxDaily) * 100}%`, minHeight: day.count > 0 ? 6 : 2 }}
                      />
                    </div>
                    <span className="text-xs font-medium text-[#7a899c]">{day.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Breakdown panels */}
            <div className="grid gap-4 lg:grid-cols-2">
              {/* Category breakdown — percentages */}
              <div className="surface-card p-6">
                <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-gray-900">
                  <ClipboardList className="h-5 w-5 text-[#0a7ea4]" strokeWidth={2} />
                  Symptom Categories
                </h3>
                <div className="space-y-3">
                  {categoryEntries.map(([cat, count]) => {
                    const pct = pctOfTotal(count);
                    return (
                      <div key={cat}>
                        <div className="mb-1 flex items-center justify-between text-sm">
                          <span className="font-medium text-gray-700">
                            {CATEGORY_LABELS[cat as Product['category']] ?? cat}
                          </span>
                          <span className="font-semibold text-gray-900">
                            {pct}%{' '}
                            <span className="font-normal text-[#7a899c]">({count})</span>
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                          <div
                            className="h-2 rounded-full bg-gradient-to-r from-[#0b5cad] to-[#0a7ea4]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                  <div className="mt-2 flex items-center justify-between border-t border-gray-100 pt-3 text-sm">
                    <span className="font-medium text-[#e5484d]">Escalations</span>
                    <span className="font-semibold text-[#e5484d]">
                      {escalationPct}%{' '}
                      <span className="font-normal text-[#7a899c]">({analytics.escalations})</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Most common symptoms */}
              <div className="surface-card p-6">
                <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-gray-900">
                  <Activity className="h-5 w-5 text-[#0a7ea4]" strokeWidth={2} />
                  Most Common Symptoms
                </h3>
                {analytics.topSymptoms.length === 0 ? (
                  <p className="text-sm text-[#5b6b80]">No symptoms recorded yet.</p>
                ) : (
                  <ul className="space-y-2.5">
                    {analytics.topSymptoms.map((sym) => (
                      <li key={sym.label} className="flex items-center justify-between gap-3 text-sm">
                        <span className="text-gray-700">{sym.label}</span>
                        <span className="font-semibold text-gray-900">{sym.count}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Top escalation reasons */}
              <div className="surface-card p-6">
                <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-gray-900">
                  <ShieldAlert className="h-5 w-5 text-[#e5484d]" strokeWidth={2} />
                  Top Escalation Reasons
                </h3>
                {analytics.topRedFlags.length === 0 ? (
                  <p className="text-sm text-[#5b6b80]">No escalations recorded yet.</p>
                ) : (
                  <ul className="space-y-2.5">
                    {analytics.topRedFlags.map((flag) => (
                      <li key={flag.label} className="flex items-start justify-between gap-3 text-sm">
                        <span className="flex items-start gap-2 text-gray-700">
                          <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-500" strokeWidth={2} />
                          {flag.label}
                        </span>
                        <span className="font-semibold text-gray-900">{flag.count}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Most recommended */}
              <div className="surface-card p-6">
                <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-gray-900">
                  <Pill className="h-5 w-5 text-[#0e9f82]" strokeWidth={2} />
                  Most Recommended
                </h3>
                {analytics.topProducts.length === 0 ? (
                  <p className="text-sm text-[#5b6b80]">No recommendations recorded yet.</p>
                ) : (
                  <ul className="space-y-2.5">
                    {analytics.topProducts.map((prod) => (
                      <li key={prod.id} className="flex items-center justify-between gap-3 text-sm">
                        <span className="text-gray-700">{productNames[prod.id] ?? prod.id}</span>
                        <span className="font-semibold text-gray-900">{prod.count}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ---------- Inventory ---------- */}
        <div id="section-inventory" className="scroll-mt-24" />
        <SectionHeading
          icon={<Package className="h-5 w-5 text-[#0a7ea4]" strokeWidth={2} />}
          title="Inventory Management"
          subtitle="Add, edit, and restock products — changes apply to recommendations instantly"
          action={
            <div className="flex items-center gap-2">
              <ToolbarButton onClick={handleResetInventory}>
                <RotateCcw className="h-4 w-4" strokeWidth={2} />
                Reset catalog
              </ToolbarButton>
              <Button variant="primary" size="small" onClick={() => setEditing('new')}>
                <Plus className="h-4 w-4" strokeWidth={2.25} />
                Add product
              </Button>
            </div>
          }
        />

        {/* Inventory stats */}
        <div className="mb-5 grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard label="Total Products" value={stats.total} tone="neutral" />
          <StatCard label="In Stock" value={stats.inStock} tone="green" />
          <StatCard label="Out of Stock" value={stats.outOfStock} tone="red" />
          <StatCard label="Low Stock" value={stats.lowStock} tone="orange" />
        </div>

        {/* Category filter */}
        <div className="mb-4 flex flex-wrap gap-2">
          {(['all', ...CATEGORY_KEYS] as CategoryFilter[]).map((cat) => (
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
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-500">
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Active Ingredient</th>
                <th className="px-4 py-3.5">Aisle</th>
                <th className="px-4 py-3.5 text-center">Stock</th>
                <th className="px-4 py-3.5 text-center">Status</th>
                <th className="px-4 py-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleProducts.map((product) => {
                const isLow = product.inStock && product.stockLevel <= LOW_STOCK_THRESHOLD;
                return (
                  <tr
                    key={product.id}
                    className="border-b border-gray-100 align-top hover:bg-gray-50"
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
                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditing(product)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:border-[#0a7ea4] hover:text-[#0a7ea4]"
                        >
                          <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
                          Edit
                        </button>
                        <Button
                          variant={product.inStock ? 'danger' : 'secondary'}
                          size="small"
                          onClick={() => toggleStock(product.id, product.inStock)}
                        >
                          {product.inStock ? 'Mark Out' : 'Mark In'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>

        {/* ---------- Recommendation Rules (read-only review) ---------- */}
        <div id="section-rules" className="mt-10 scroll-mt-24">
          <SectionHeading
            icon={<ScrollText className="h-5 w-5 text-[#0a7ea4]" strokeWidth={2} />}
            title="Recommendation Rules"
            subtitle="The pharmacist-approved logic that drives escalations and product filtering"
          />
          <RulesReview />
        </div>

        <p className="mt-6 text-sm text-gray-500">
          Note: catalog, analytics, and stock changes are stored locally on this kiosk device. A
          multi-kiosk deployment would sync these to a shared backend.
        </p>

        {/* Disclaimer */}
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm text-amber-900">
            ⚠️ This tool provides general information only and does not diagnose, treat, or
            prescribe. Always consult a pharmacist or healthcare provider for medical advice.
          </p>
        </div>
      </div>

      {/* Add / edit product modal */}
      {editing !== null && (
        <Modal
          open
          title={editing === 'new' ? 'Add product' : 'Edit product'}
          subtitle={
            editing === 'new'
              ? 'New products appear in kiosk recommendations immediately.'
              : 'Changes apply to recommendations immediately.'
          }
          onClose={() => setEditing(null)}
        >
          <ProductForm
            product={editing === 'new' ? undefined : editing}
            onSubmit={handleSubmit}
            onCancel={() => setEditing(null)}
            onDelete={editing === 'new' ? undefined : handleDelete}
          />
        </Modal>
      )}
    </AdminShell>
  );
}

/** Read-only summary of the clinical screening and filtering rules. */
function RulesReview() {
  const allQuestions = CATEGORY_KEYS.flatMap((c) => getQuestionsByCategory(c));
  const questionText = (id: string) => allQuestions.find((q) => q.id === id)?.text ?? id;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Universal rules */}
      <div className="surface-card p-6">
        <h3 className="mb-3 text-base font-semibold text-gray-900">Universal escalation</h3>
        <ul className="space-y-2 text-sm text-gray-700">
          <RuleItem>
            Patient under <strong>{MINIMUM_SELF_SERVE_AGE}</strong> years old → refer to pharmacist
          </RuleItem>
          <RuleItem>
            Patient <strong>{SENIOR_CAUTION_AGE}+</strong> → recommend, with a dosing caution note
          </RuleItem>
          <RuleItem>Pregnancy or breastfeeding → refer to pharmacist</RuleItem>
          <RuleItem>No suitable product in stock → refer to pharmacist</RuleItem>
        </ul>
      </div>

      {/* Contraindication filters */}
      <div className="surface-card p-6">
        <h3 className="mb-3 text-base font-semibold text-gray-900">Contraindication filters</h3>
        <ul className="space-y-2 text-sm text-gray-700">
          {Object.entries(CONTRAINDICATION_MAP).map(([qid, keywords]) => (
            <RuleItem key={qid}>
              “{questionText(qid)}” = Yes → exclude products for{' '}
              <strong>{keywords.join(', ')}</strong>
            </RuleItem>
          ))}
        </ul>
      </div>

      {/* Per-category red flags */}
      {CATEGORY_KEYS.map((cat) => {
        const redFlagQuestions = getQuestionsByCategory(cat).filter(
          (q) => q.isRedFlag && q.redFlagAnswers && q.redFlagAnswers.length > 0
        );
        return (
          <div key={cat} className="surface-card p-6">
            <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-gray-900">
              <span className="inline-block rounded-md bg-[#eaf3fc] px-2 py-0.5 text-xs font-semibold text-[#0b5cad]">
                {CATEGORY_LABELS[cat]}
              </span>
              Red-flag triggers
            </h3>
            <ul className="space-y-2.5 text-sm text-gray-700">
              {redFlagQuestions.map((q) => (
                <li key={q.id}>
                  <p className="font-medium text-gray-800">{q.text}</p>
                  <p className="mt-0.5 text-[#5b6b80]">
                    Escalates on: {q.redFlagAnswers!.join(', ')}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

function RuleItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#0a7ea4]" />
      <span>{children}</span>
    </li>
  );
}

function ToolbarButton({
  onClick,
  danger,
  children,
}: {
  onClick: () => void;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-[#5b6b80] transition-colors ${
        danger
          ? 'hover:border-[#e5484d] hover:text-[#e5484d]'
          : 'hover:border-[#0a7ea4] hover:text-[#0a7ea4]'
      }`}
    >
      {children}
    </button>
  );
}

function SectionHeading({
  icon,
  title,
  subtitle,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        {icon}
        <div>
          <h2 className="text-xl font-bold tracking-tight text-gray-900">{title}</h2>
          <p className="text-sm text-[#5b6b80]">{subtitle}</p>
        </div>
      </div>
      {action}
    </div>
  );
}

function StatCard({
  label,
  value,
  display,
  tone,
}: {
  label: string;
  value: number;
  display?: string;
  tone: 'neutral' | 'blue' | 'green' | 'red' | 'orange';
}) {
  const toneStyles = {
    neutral: { value: 'text-gray-900', dot: 'bg-gray-300' },
    blue: { value: 'text-[#0b5cad]', dot: 'bg-[#0b5cad]' },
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
      <p className={`text-4xl font-bold tracking-tight ${toneStyles.value}`}>
        {display ?? value}
      </p>
    </div>
  );
}
