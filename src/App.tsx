import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Scale, Search } from 'lucide-react';
import {
  HARNESS_PRODUCTS,
  HERO_IMAGE,
  type BagItem,
  type HarnessCategory,
  type HarnessProduct,
} from './data/catalog';
import { ResilientImage } from './components/ResilientImage';
import { ProductDrawer } from './components/ProductDrawer';
import { HarnessStudio } from './components/HarnessStudio';
import { Hardware3DInspector } from './components/Hardware3DInspector';
import { CraftSection } from './components/CraftSection';
import { BagDrawer } from './components/BagDrawer';
import { ComparisonPanel } from './components/ComparisonPanel';

const BAG_STORAGE_KEY = 'herness_kit_bag_v1';
type FilterCategory = 'All Systems' | HarnessCategory;
const CATEGORIES: FilterCategory[] = ['All Systems', 'Alpine & Ice', 'Sport & Crag', 'Rope Access'];

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('All Systems');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProduct, setActiveProduct] = useState<HarnessProduct | null>(null);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [quickAddedId, setQuickAddedId] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>(['fonn-95', 'sognefjord-crag']);

  const [bagItems, setBagItems] = useState<BagItem[]>(() => {
    try {
      const raw = localStorage.getItem(BAG_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as BagItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagItems));
    } catch {
      // Ignore storage errors
    }
  }, [bagItems]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return HARNESS_PRODUCTS.filter((product) => {
      const matchesCat =
        selectedCategory === 'All Systems' || product.category === selectedCategory;
      const matchesQuery =
        query === '' ||
        product.name.toLowerCase().includes(query) ||
        product.tagline.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  const comparedProducts = useMemo(
    () => HARNESS_PRODUCTS.filter((p) => compareIds.includes(p.id)),
    [compareIds]
  );

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const totalBagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToBag = (newItem: BagItem) => {
    setBagItems((prev) => {
      const existing = prev.find((item) => item.key === newItem.key);
      if (existing) {
        return prev.map((item) =>
          item.key === newItem.key
            ? { ...item, quantity: item.quantity + newItem.quantity }
            : item
        );
      }
      return [...prev, newItem];
    });
  };

  const handleQuickAdd = (product: HarnessProduct) => {
    const defaultVariant = product.variants[0];
    const defaultSize = product.sizes.find((s) => s.code === 'M') ?? product.sizes[0];
    handleAddToBag({
      key: `${product.id}-${defaultVariant.id}-${defaultSize.code}`,
      name: product.name,
      subtitle: `${defaultVariant.name} · Size ${defaultSize.code} (${defaultSize.waistCm})`,
      unitPriceEur: product.priceEur,
      massGrams: product.massGrams,
      quantity: 1,
      image: product.image,
      isCustom: false,
    });
    setQuickAddedId(product.id);
    window.setTimeout(() => setQuickAddedId(null), 1200);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setBagItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleClearBag = () => {
    setBagItems([]);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#141517]">
      {/* Top Navigation Bar — Strict 3-Zone Contract */}
      <header className="sticky top-0 z-40 bg-[#101215]/95 backdrop-blur-sm border-b border-white/10 text-[#F4F3EE]">
        <div className="max-w-[1240px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-display font-bold tracking-tight text-[#F4F3EE] whitespace-nowrap shrink-0"
          >
            HERNESS
          </a>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#F4F3EE]/70"
          >
            <a
              href="#collection"
              className="hover:text-[#F4F3EE] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Collection
            </a>
            <a
              href="#studio"
              className="hover:text-[#F4F3EE] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Studio
            </a>
            <a
              href="#hardware"
              className="hover:text-[#F4F3EE] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Hardware 3D
            </a>
            <a
              href="#craft"
              className="hover:text-[#F4F3EE] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Lab
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              className="px-4 py-2 bg-[#E2522B] hover:bg-[#C94320] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 font-mono tabular-nums focus-visible:outline-2 focus-visible:outline-white"
            >
              Bag ({totalBagCount})
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Matte Basalt Architectural Hero */}
        <section className="bg-[#101215] text-[#F4F3EE] pt-10 pb-14 lg:pt-14 lg:pb-16">
          <div className="max-w-[1240px] mx-auto px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-between py-2 space-y-8">
                <div className="space-y-5">
                  <p className="text-xs font-medium tracking-wide text-[#F4F3EE]/60">
                    Bergen Atelier · Dyneema &amp; Forged 7075-T6
                  </p>
                  <h1
                    className="font-display font-bold tracking-tight text-[#F4F3EE] leading-[1.05] text-balance"
                    style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.6rem)' }}
                  >
                    Engineered load distribution for vertical terrain.
                  </h1>
                  <p className="text-base leading-relaxed text-[#F4F3EE]/75 max-w-md">
                    Precision climbing, ski-mountaineering, and rope-access harnesses laminated and
                    individually pull-tested on the western coast of Norway.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-2">
                  <a
                    href="#studio"
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#E2522B] hover:bg-[#C94320] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Configure Custom Rig</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="#hardware"
                    className="text-sm font-medium text-[#F4F3EE] hover:text-[#E2522B] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                  >
                    Inspect 3D Hardware
                  </a>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="relative aspect-[16/9] lg:aspect-auto lg:h-full min-h-[320px] lg:min-h-[460px] bg-[#171A1E] overflow-hidden border border-white/12">
                  <ResilientImage
                    src={HERO_IMAGE}
                    alt="HERNESS matte charcoal Dyneema alpine climbing harness with burnt-orange forged aluminum buckles overlooking a Norwegian fjord"
                    fallbackTitle="HERNESS Alpine Rig"
                    className="w-full h-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#101215]/70 via-transparent to-transparent pointer-events-none"
                  />
                  <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs font-mono text-[#F4F3EE]/85">
                    <span>Sognefjord North Ridge Field Test</span>
                    <span>24 kN Static · EN 12277</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 4-Column Benchmark Strip below Hero Split */}
            <div className="mt-12 pt-8 border-t border-white/12 grid grid-cols-2 lg:grid-cols-4 gap-8">
              <div>
                <div className="text-2xl font-semibold font-mono tabular-nums text-[#F4F3EE]">
                  28 kN
                </div>
                <div className="text-xs text-[#F4F3EE]/60 mt-1">
                  Peak Ventral &amp; Tie-In Rating
                </div>
              </div>
              <div>
                <div className="text-2xl font-semibold font-mono tabular-nums text-[#F4F3EE]">
                  95 g
                </div>
                <div className="text-xs text-[#F4F3EE]/60 mt-1">
                  Fonn Skimo Ultralight Laminate
                </div>
              </div>
              <div>
                <div className="text-2xl font-semibold font-mono tabular-nums text-[#F4F3EE]">
                  EN 12277
                </div>
                <div className="text-xs text-[#F4F3EE]/60 mt-1">
                  CE Type C &amp; UIAA 105 Certified
                </div>
              </div>
              <div>
                <div className="text-2xl font-semibold font-mono tabular-nums text-[#F4F3EE]">
                  4,200 h
                </div>
                <div className="text-xs text-[#F4F3EE]/60 mt-1">
                  North Sea Salt-Fog Buckle Rating
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Collection Grid (Limestone Gallery) */}
        <section id="collection" className="py-20 bg-white border-t border-[#141517]/10">
          <div className="max-w-[1240px] mx-auto px-6 lg:px-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div>
                <p className="text-xs font-medium tracking-wide text-[#D94E28] mb-2">
                  2026 Hardware Line
                </p>
                <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#141517]">
                  Certified Harness Systems
                </h2>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div
                  className="flex items-center gap-1 p-1 bg-[#ECECE8] overflow-x-auto"
                  role="tablist"
                  aria-label="Harness category filter"
                >
                  {CATEGORIES.map((category) => {
                    const active = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedCategory(category)}
                        className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-white text-[#141517]'
                            : 'text-[#141517]/65 hover:text-[#141517]'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>

                <div className="relative">
                  <Search
                    className="w-3.5 h-3.5 text-[#141517]/45 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter models..."
                    aria-label="Filter harness models"
                    className="w-full sm:w-44 pl-8 pr-3 py-2 text-xs bg-[#F7F7F5] border border-[#141517]/15 focus:border-[#141517] outline-none"
                  />
                </div>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="py-16 text-center border border-[#141517]/10 bg-[#F7F7F5] space-y-3">
                <p className="text-sm font-medium text-[#141517]">
                  No harness systems matched &ldquo;{searchQuery}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All Systems');
                    setSearchQuery('');
                  }}
                  className="text-xs font-medium text-[#D94E28] hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredProducts.map((product) => {
                  const isAdded = quickAddedId === product.id;
                  const isCompared = compareIds.includes(product.id);
                  return (
                    <article
                      key={product.id}
                      className="group flex flex-col bg-[#F7F7F5] border border-[#141517]/10 transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      <button
                        type="button"
                        onClick={() => setActiveProduct(product)}
                        className="text-left focus-visible:outline-2 focus-visible:outline-[#D94E28]"
                      >
                        <div className="aspect-[4/3] w-full bg-[#ECECE8] overflow-hidden border-b border-[#141517]/10">
                          <ResilientImage
                            src={product.image}
                            alt={product.name}
                            fallbackTitle={product.name}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </div>
                      </button>

                      <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs text-[#141517]/55">
                            <div className="flex items-center gap-2">
                              <span>{product.category}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{product.massGrams} g</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{product.tieInKn} kN</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleCompare(product.id)}
                              className={`flex items-center gap-1 text-[11px] font-medium transition-colors ${
                                isCompared
                                  ? 'text-[#D94E28]'
                                  : 'text-[#141517]/50 hover:text-[#141517]'
                              }`}
                            >
                              <Scale className="w-3 h-3" />
                              <span>{isCompared ? 'Comparing' : 'Compare'}</span>
                            </button>
                          </div>

                          <div className="mt-2 flex items-baseline justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => setActiveProduct(product)}
                              className="text-base font-semibold text-[#141517] hover:text-[#D94E28] transition-colors text-left"
                            >
                              {product.name}
                            </button>
                            <span className="text-[15px] font-mono tabular-nums font-medium text-[#141517] shrink-0">
                              €{product.priceEur}
                            </span>
                          </div>
                          <p className="mt-2 text-sm text-[#141517]/70 leading-relaxed">
                            {product.tagline}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-[#141517]/10 flex items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => setActiveProduct(product)}
                            className="text-xs font-medium text-[#141517] hover:text-[#D94E28] underline underline-offset-4 transition-colors whitespace-nowrap"
                          >
                            Inspect Specs
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(product)}
                            className="px-3.5 py-2 bg-[#141517] hover:bg-[#D94E28] text-white text-xs font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                          >
                            {isAdded ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Added</span>
                              </>
                            ) : (
                              <span>Quick Add (M)</span>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Side-by-Side Comparison Matrix */}
            <ComparisonPanel
              products={comparedProducts}
              onRemove={(id) => toggleCompare(id)}
              onClear={() => setCompareIds([])}
              onInspect={(product) => setActiveProduct(product)}
            />
          </div>
        </section>

        {/* Custom Harness CAD Studio & Rack Weight Balancer */}
        <HarnessStudio onAddToBag={handleAddToBag} />

        {/* Interactive 3D CNC Hardware & Exploded Assembly Inspector */}
        <Hardware3DInspector />

        {/* Bergen Tensile Lab & Field Inspection Protocol */}
        <CraftSection />
      </main>

      {/* Quiet Basalt Footer */}
      <footer className="border-t border-white/10 bg-[#101215] text-[#F4F3EE] py-12">
        <div className="max-w-[1240px] mx-auto px-6 lg:px-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="text-sm font-display font-bold tracking-tight text-[#F4F3EE]">
              HERNESS
            </div>
            <p className="text-xs text-[#F4F3EE]/55">
              Strandkaien 18, 5013 Bergen, Norway · EN 12277 / UIAA 105 Certified Equipment
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-[#F4F3EE]/65">
            <a href="#collection" className="hover:text-[#F4F3EE] transition-colors">
              Collection
            </a>
            <a href="#studio" className="hover:text-[#F4F3EE] transition-colors">
              CAD Studio
            </a>
            <a href="#hardware" className="hover:text-[#F4F3EE] transition-colors">
              Hardware 3D
            </a>
            <a href="#craft" className="hover:text-[#F4F3EE] transition-colors">
              Tensile Lab
            </a>
            <span className="text-[#F4F3EE]/40">© 2026 HERNESS AS</span>
          </div>
        </div>
      </footer>

      {/* Product Detail Drawer */}
      <ProductDrawer
        key={activeProduct?.id ?? 'closed'}
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToBag={handleAddToBag}
      />

      {/* Kit Bag & Dispatch Checkout Drawer */}
      <BagDrawer
        isOpen={isBagOpen}
        items={bagItems}
        onClose={() => setIsBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearBag={handleClearBag}
      />
    </div>
  );
}
