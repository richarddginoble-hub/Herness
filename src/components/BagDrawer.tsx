import { useState, type FormEvent } from 'react';
import { CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import type { BagItem } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface BagDrawerProps {
  isOpen: boolean;
  items: BagItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
}

interface ConfirmedOrder {
  orderNumber: string;
  customerName: string;
  totalEur: number;
  itemCount: number;
  city: string;
}

export function BagDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
}: BagDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);

  if (!isOpen) {
    return null;
  }

  const subtotal = items.reduce((sum, item) => sum + item.unitPriceEur * item.quantity, 0);
  const totalGrams = items.reduce((sum, item) => sum + item.massGrams * item.quantity, 0);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const freeShippingThreshold = 250;
  const shippingCost = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : 18;
  const grandTotal = subtotal + shippingCost;

  const handleCheckout = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !address.trim() || items.length === 0) return;

    const orderNum = `HRN-${Math.floor(1040 + Math.random() * 8900)}`;
    setConfirmedOrder({
      orderNumber: orderNum,
      customerName: customerName.trim(),
      totalEur: grandTotal,
      itemCount: totalCount,
      city: postalCode.trim() || 'Bergen Dispatch',
    });
    onClearBag();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141517]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bag-drawer-title"
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 w-full max-w-lg bg-[#F7F7F5] h-full flex flex-col border-l border-[#141517]/12">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#141517]/10">
          <div className="flex items-center gap-3">
            <h2 id="bag-drawer-title" className="text-lg font-semibold text-[#141517]">
              Kit Bag
            </h2>
            <span className="text-xs font-mono tabular-nums text-[#141517]/60">
              {totalCount} items · {totalGrams} g total
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close kit bag"
            className="p-2 text-[#141517]/70 hover:text-[#141517] transition-colors rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {confirmedOrder ? (
            <div className="bg-white border border-[#141517]/15 p-6 space-y-4">
              <div className="flex items-center gap-2.5 text-[#141517]">
                <CheckCircle2 className="w-5 h-5 text-[#D94E28] shrink-0" />
                <h3 className="text-base font-semibold">
                  Order #{confirmedOrder.orderNumber} Confirmed — Preparing Shipment
                </h3>
              </div>
              <p className="text-sm text-[#141517]/75 leading-relaxed">
                Thank you, {confirmedOrder.customerName}. Your rigging dispatch ({confirmedOrder.itemCount}{' '}
                {confirmedOrder.itemCount === 1 ? 'unit' : 'units'}) has been queued at our Bergen
                inspection bench for {confirmedOrder.city}.
              </p>
              <div className="pt-3 border-t border-[#141517]/10 flex items-center justify-between text-sm">
                <span className="text-[#141517]/65">Total Authorized (COD / Invoice)</span>
                <span className="font-mono tabular-nums font-semibold">
                  €{confirmedOrder.totalEur}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  onClose();
                }}
                className="w-full py-2.5 px-4 bg-[#141517] text-white text-xs font-medium hover:bg-[#2A2C30] transition-colors"
              >
                Return to Storefront
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="text-sm font-medium text-[#141517]">Your kit bag is currently empty.</p>
              <p className="text-xs text-[#141517]/60 max-w-xs mx-auto">
                Select a certified harness from the collection or assemble a custom fit in the
                Bergen Rigging Studio.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.key}
                    className="flex gap-4 bg-white border border-[#141517]/10 p-4"
                  >
                    {item.image ? (
                      <div className="w-20 h-16 bg-[#ECECE8] shrink-0 overflow-hidden">
                        <ResilientImage
                          src={item.image}
                          alt={item.name}
                          fallbackTitle={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-20 h-16 bg-[#ECECE8] shrink-0 flex items-center justify-center border border-[#141517]/10 text-[11px] font-mono text-[#141517]/70">
                        CUSTOM
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#141517] truncate">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[#141517]/40 hover:text-[#D94E28] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#141517]/65 mt-0.5 line-clamp-2">
                        {item.subtitle}
                      </p>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center border border-[#141517]/15">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, -1)}
                            aria-label="Decrease quantity"
                            className="p-1.5 text-[#141517]/70 hover:text-[#141517]"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-mono tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.key, 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 text-[#141517]/70 hover:text-[#141517]"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="text-sm font-mono tabular-nums font-medium text-[#141517]">
                          €{item.unitPriceEur * item.quantity}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Dispatch Verification Form */}
              <form onSubmit={handleCheckout} className="bg-white border border-[#141517]/10 p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#141517]/10">
                  <h3 className="text-sm font-semibold text-[#141517]">
                    Alpine Dispatch &amp; Verification
                  </h3>
                  <span className="text-xs text-[#141517]/60">COD or Workshop Invoice</span>
                </div>

                <div className="space-y-3">
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full px-3 py-2.5 text-sm bg-[#F7F7F5] border border-[#141517]/15 focus:border-[#141517] outline-none"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Phone Number"
                      className="w-full px-3 py-2.5 text-sm bg-[#F7F7F5] border border-[#141517]/15 focus:border-[#141517] outline-none"
                    />
                    <input
                      type="text"
                      required
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="City / Postal Code"
                      className="w-full px-3 py-2.5 text-sm bg-[#F7F7F5] border border-[#141517]/15 focus:border-[#141517] outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street Delivery Address"
                    className="w-full px-3 py-2.5 text-sm bg-[#F7F7F5] border border-[#141517]/15 focus:border-[#141517] outline-none"
                  />
                </div>

                <div className="pt-3 border-t border-[#141517]/10 space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#141517]/70">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">€{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-[#141517]/70">
                    <span>Express Alpine Courier (Free over €250)</span>
                    <span className="font-mono tabular-nums">
                      {shippingCost === 0 ? 'Free' : `€${shippingCost}`}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 text-sm font-semibold text-[#141517]">
                    <span>Total Due</span>
                    <span className="font-mono tabular-nums">€{grandTotal}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-6 bg-[#D94E28] hover:bg-[#C0421F] text-white text-sm font-medium transition-colors"
                >
                  Confirm Dispatch Order — €{grandTotal}
                </button>
              </form>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
