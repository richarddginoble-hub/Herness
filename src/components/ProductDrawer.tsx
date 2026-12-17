import { useState } from 'react';
import { X, Check, ShieldCheck } from 'lucide-react';
import {
  BELAY_KIT_ADDON,
  type BagItem,
  type HarnessProduct,
  type SizeOption,
} from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface ProductDrawerProps {
  product: HarnessProduct | null;
  onClose: () => void;
  onAddToBag: (item: BagItem) => void;
}

export function ProductDrawer({ product, onClose, onAddToBag }: ProductDrawerProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<SizeOption['code']>('M');
  const [includeBelayKit, setIncludeBelayKit] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  if (!product) {
    return null;
  }

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const activeSizeObj =
    product.sizes.find((s) => s.code === selectedSize) ?? product.sizes[0];
  const combinedPrice = product.priceEur + (includeBelayKit ? BELAY_KIT_ADDON.priceEur : 0);

  const handleAdd = () => {
    onAddToBag({
      key: `${product.id}-${activeVariant.id}-${activeSizeObj.code}`,
      name: product.name,
      subtitle: `${activeVariant.name} · Size ${activeSizeObj.code} (${activeSizeObj.waistCm})`,
      unitPriceEur: product.priceEur,
      massGrams: product.massGrams,
      quantity: 1,
      image: product.image,
      isCustom: false,
    });
    if (includeBelayKit) {
      onAddToBag({
        key: BELAY_KIT_ADDON.id,
        name: BELAY_KIT_ADDON.name,
        subtitle: BELAY_KIT_ADDON.subtitle,
        unitPriceEur: BELAY_KIT_ADDON.priceEur,
        massGrams: BELAY_KIT_ADDON.massGrams,
        quantity: 1,
        image: BELAY_KIT_ADDON.image,
        isCustom: false,
      });
    }
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141517]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-drawer-title"
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 w-full max-w-xl bg-[#F7F7F5] h-full overflow-y-auto border-l border-[#141517]/12 flex flex-col">
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-[#F7F7F5]/95 backdrop-blur-sm border-b border-[#141517]/10">
          <div className="flex items-center gap-2 text-xs text-[#141517]/60">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{product.certification}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="p-2 text-[#141517]/70 hover:text-[#141517] transition-colors rounded-md focus-visible:outline-2 focus-visible:outline-[#D94E28]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1">
          <div className="aspect-[4/3] w-full bg-[#ECECE8] overflow-hidden border border-[#141517]/10">
            <ResilientImage
              src={product.image}
              alt={product.name}
              fallbackTitle={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex items-start justify-between gap-4">
            <div>
              <h2
                id="pdp-drawer-title"
                className="text-2xl font-semibold tracking-tight text-[#141517]"
              >
                {product.name}
              </h2>
              <p className="mt-1 text-sm text-[#141517]/70">{product.tagline}</p>
            </div>
            <p className="text-xl font-semibold font-mono tabular-nums text-[#141517] shrink-0">
              €{product.priceEur}
            </p>
          </div>

          <p className="text-sm leading-relaxed text-[#141517]/80">{product.description}</p>

          <div className="pt-4 border-t border-[#141517]/10 space-y-5">
            <div>
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="font-medium text-[#141517]">Colorway</span>
                <span className="text-[#141517]/65">{activeVariant.name}</span>
              </div>
              <div className="flex items-center gap-3">
                {product.variants.map((variant) => {
                  const isActive = variant.id === activeVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`flex items-center gap-2.5 px-3 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D94E28] ${
                        isActive
                          ? 'border-[#141517] bg-white text-[#141517]'
                          : 'border-[#141517]/15 bg-transparent text-[#141517]/70 hover:border-[#141517]/40'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 border border-[#141517]/20 shrink-0"
                        style={{ backgroundColor: variant.swatchHex }}
                      />
                      <span>{variant.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="font-medium text-[#141517]">Size</span>
                <span className="font-mono tabular-nums text-[#141517]/65">
                  Waist {activeSizeObj.waistCm} · Leg {activeSizeObj.legCm}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {product.sizes.map((size) => {
                  const isActive = size.code === activeSizeObj.code;
                  return (
                    <button
                      key={size.code}
                      type="button"
                      disabled={!size.inStock}
                      onClick={() => setSelectedSize(size.code)}
                      className={`py-2.5 text-xs font-mono font-medium border transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#D94E28] ${
                        !size.inStock
                          ? 'border-[#141517]/10 text-[#141517]/30 bg-[#ECECE8]/50 cursor-not-allowed line-through'
                          : isActive
                          ? 'border-[#141517] bg-[#141517] text-white'
                          : 'border-[#141517]/15 bg-white text-[#141517] hover:border-[#141517]/50'
                      }`}
                    >
                      {size.code}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Optional Belay & HMS Pairing */}
          <button
            type="button"
            onClick={() => setIncludeBelayKit((prev) => !prev)}
            className={`w-full p-3.5 border text-left flex items-center gap-4 transition-colors ${
              includeBelayKit
                ? 'border-[#D94E28] bg-white'
                : 'border-[#141517]/12 bg-[#ECECE8]/50 hover:border-[#141517]/30'
            }`}
          >
            <div className="w-16 h-12 bg-[#ECECE8] shrink-0 overflow-hidden">
              <ResilientImage
                src={BELAY_KIT_ADDON.image}
                alt={BELAY_KIT_ADDON.name}
                fallbackTitle="Belay Kit"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-[#141517]">
                Pair with {BELAY_KIT_ADDON.name}
              </div>
              <div className="text-[11px] text-[#141517]/60 truncate">
                {BELAY_KIT_ADDON.subtitle}
              </div>
            </div>
            <span className="text-xs font-mono tabular-nums font-semibold text-[#141517] shrink-0">
              {includeBelayKit ? 'Added' : `+€${BELAY_KIT_ADDON.priceEur}`}
            </span>
          </button>

          <div className="pt-4 border-t border-[#141517]/10">
            <h3 className="text-xs font-medium text-[#141517]/60 mb-3">
              Technical Specifications
            </h3>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <div className="flex justify-between py-1.5 border-b border-[#141517]/8">
                <dt className="text-[#141517]/60">Mass</dt>
                <dd className="font-mono tabular-nums font-medium">{product.massGrams} g</dd>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#141517]/8">
                <dt className="text-[#141517]/60">Tie-In Strength</dt>
                <dd className="font-mono tabular-nums font-medium">{product.tieInKn} kN</dd>
              </div>
              {product.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex justify-between gap-2 py-1.5 border-b border-[#141517]/8"
                >
                  <dt className="text-[#141517]/60">{spec.label}</dt>
                  <dd className="font-mono tabular-nums text-right text-[#141517]">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="sticky bottom-0 p-6 bg-[#F7F7F5] border-t border-[#141517]/10 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#141517]/65">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#D94E28]" />
              {product.availabilityNote}
            </span>
            <span>Free courier over €250</span>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            className="w-full py-3.5 px-6 bg-[#D94E28] hover:bg-[#C0421F] text-white text-sm font-medium transition-colors flex items-center justify-center gap-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#141517]"
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4" />
                <span>Added to Kit Bag</span>
              </>
            ) : (
              <span>Add to Kit Bag — €{combinedPrice}</span>
            )}
          </button>
        </div>
      </aside>
    </div>
  );
}
