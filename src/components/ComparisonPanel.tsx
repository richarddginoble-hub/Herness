import { X } from 'lucide-react';
import type { HarnessProduct } from '../data/catalog';

interface ComparisonPanelProps {
  products: HarnessProduct[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onInspect: (product: HarnessProduct) => void;
}

export function ComparisonPanel({
  products,
  onRemove,
  onClear,
  onInspect,
}: ComparisonPanelProps) {
  if (products.length < 2) {
    return null;
  }

  const lightestMass = Math.min(...products.map((p) => p.massGrams));
  const highestKn = Math.max(...products.map((p) => p.tieInKn));

  return (
    <div className="mt-10 bg-[#F7F7F5] border border-[#141517]/15 p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#141517]/10">
        <div>
          <h3 className="text-lg font-semibold text-[#141517]">
            Side-by-Side Specification Matrix
          </h3>
          <p className="text-xs text-[#141517]/60 mt-0.5">
            Comparing {products.length} certified systems across tensile rating, packed mass, and hardware
          </p>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="text-xs font-medium text-[#141517]/70 hover:text-[#D94E28] underline underline-offset-4"
        >
          Clear Comparison
        </button>
      </div>

      <div className="overflow-x-auto mt-4">
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="border-b border-[#141517]/12">
              <th className="py-3 pr-4 text-xs font-medium text-[#141517]/55 w-44">
                Parameter
              </th>
              {products.map((product) => (
                <th key={product.id} className="py-3 px-4 align-top">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onInspect(product)}
                      className="text-sm font-semibold text-[#141517] hover:text-[#D94E28] text-left"
                    >
                      {product.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(product.id)}
                      aria-label={`Remove ${product.name} from comparison`}
                      className="p-1 text-[#141517]/40 hover:text-[#D94E28]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-xs font-normal text-[#141517]/55 mt-0.5">
                    {product.category}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#141517]/8 text-sm">
            <tr>
              <td className="py-3 pr-4 text-xs text-[#141517]/60">Mass</td>
              {products.map((p) => (
                <td key={p.id} className="py-3 px-4 font-mono tabular-nums">
                  <span className={p.massGrams === lightestMass ? 'font-semibold text-[#D94E28]' : ''}>
                    {p.massGrams} g
                  </span>
                  {p.massGrams === lightestMass && (
                    <span className="ml-2 text-[11px] font-sans text-[#141517]/55">Lightest</span>
                  )}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-3 pr-4 text-xs text-[#141517]/60">Static Tie-In Rating</td>
              {products.map((p) => (
                <td key={p.id} className="py-3 px-4 font-mono tabular-nums">
                  <span className={p.tieInKn === highestKn ? 'font-semibold text-[#D94E28]' : ''}>
                    {p.tieInKn} kN
                  </span>
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-3 pr-4 text-xs text-[#141517]/60">Packed Volume</td>
              {products.map((p) => (
                <td key={p.id} className="py-3 px-4 font-mono tabular-nums">
                  {p.packedLiters.toFixed(2)} L
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-3 pr-4 text-xs text-[#141517]/60">Buckle Hardware</td>
              {products.map((p) => (
                <td key={p.id} className="py-3 px-4 text-xs text-[#141517]">
                  {p.buckleType}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-3 pr-4 text-xs text-[#141517]/60">Gear Loops</td>
              {products.map((p) => (
                <td key={p.id} className="py-3 px-4 font-mono tabular-nums">
                  {p.gearLoops} molded
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-3 pr-4 text-xs text-[#141517]/60">Certification</td>
              {products.map((p) => (
                <td key={p.id} className="py-3 px-4 font-mono text-xs text-[#141517]/80">
                  {p.certification}
                </td>
              ))}
            </tr>
            <tr>
              <td className="py-3 pr-4 text-xs text-[#141517]/60">Atelier Price</td>
              {products.map((p) => (
                <td key={p.id} className="py-3 px-4 font-mono tabular-nums font-semibold">
                  €{p.priceEur}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
