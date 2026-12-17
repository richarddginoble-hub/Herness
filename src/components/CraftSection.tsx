import { useEffect, useState } from 'react';
import { CheckSquare, Square, RotateCcw } from 'lucide-react';
import {
  CRAFT_TESTING_IMAGE,
  HARDWARE_MACRO_IMAGE,
  PRE_CLIMB_CHECKLIST_ITEMS,
} from '../data/catalog';
import { ResilientImage } from './ResilientImage';

const CHECKLIST_KEY = 'herness_preclimb_checklist_v1';

export function CraftSection() {
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(CHECKLIST_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage errors
    }
  }, [checkedIds]);

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allPassed = checkedIds.length === PRE_CLIMB_CHECKLIST_ITEMS.length;

  return (
    <section id="craft" className="py-20 border-t border-[#141517]/10 bg-white">
      <div className="max-w-[1240px] mx-auto px-6 lg:px-10 space-y-16">
        {/* Workshop Proof & Tensile Testing */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#D94E28] mb-2">
                Bergen Tensile Laboratory
              </p>
              <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#141517] text-balance">
                Every stitched bar-tack pull-tested before dispatch.
              </h2>
              <p className="mt-4 text-sm md:text-base leading-relaxed text-[#141517]/75">
                Harnesses are sewn in small batches along the western Norwegian coast. Each
                production lot undergoes destructive hydraulic tensile verification to 15 kN arrest
                peaks and 4,200-hour North Sea salt-fog corrosion cycling on all 7075-T6 buckles.
              </p>
            </div>

            {/* Adjacent Quantitative Proof */}
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-[#141517]/10">
              <div>
                <div className="text-2xl font-semibold font-mono tabular-nums text-[#141517]">
                  24 kN
                </div>
                <div className="text-xs text-[#141517]/60 mt-1">Belay Loop Break Load</div>
              </div>
              <div>
                <div className="text-2xl font-semibold font-mono tabular-nums text-[#141517]">
                  4,200 h
                </div>
                <div className="text-xs text-[#141517]/60 mt-1">ISO 9227 Salt-Fog Test</div>
              </div>
              <div>
                <div className="text-2xl font-semibold font-mono tabular-nums text-[#141517]">
                  100%
                </div>
                <div className="text-xs text-[#141517]/60 mt-1">Batch Serial Traceable</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="aspect-[4/3] sm:aspect-auto sm:h-full bg-[#ECECE8] overflow-hidden border border-[#141517]/10">
              <ResilientImage
                src={CRAFT_TESTING_IMAGE}
                alt="Bergen workshop tensile pull-test machine testing Dyneema webbing"
                fallbackTitle="Bergen Tensile Lab"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="aspect-[4/3] sm:aspect-auto sm:h-full bg-[#ECECE8] overflow-hidden border border-[#141517]/10">
              <ResilientImage
                src={HARDWARE_MACRO_IMAGE}
                alt="Macro detail of 7075-T6 anodized aluminum buckle and orange bar-tack stitching"
                fallbackTitle="7075-T6 Hardware"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Interactive Pre-Climb Safety Inspection Log */}
        <div
          id="inspection"
          className="pt-12 border-t border-[#141517]/10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          <div className="lg:col-span-4 space-y-3">
            <h3 className="text-xl font-semibold text-[#141517]">
              Pre-Climb Field Inspection Protocol
            </h3>
            <p className="text-sm text-[#141517]/70 leading-relaxed">
              Run this four-point visual and tactile inspection before tying in or after any Factor 1
              or greater leader fall.
            </p>
            <div className="pt-2 flex items-center justify-between text-xs">
              <span className="font-mono tabular-nums text-[#141517]">
                {checkedIds.length} / {PRE_CLIMB_CHECKLIST_ITEMS.length} Verified
                {allPassed ? ' — Ready to Tie In' : ''}
              </span>
              {checkedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCheckedIds([])}
                  className="flex items-center gap-1 text-[#141517]/60 hover:text-[#141517]"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#141517]/10 border-y border-[#141517]/10">
            {PRE_CLIMB_CHECKLIST_ITEMS.map((item) => {
              const checked = checkedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleCheck(item.id)}
                  className="w-full py-4 px-2 flex items-start gap-4 text-left hover:bg-[#F7F7F5] transition-colors"
                >
                  {checked ? (
                    <CheckSquare className="w-5 h-5 text-[#D94E28] shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-5 h-5 text-[#141517]/35 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <div
                      className={`text-sm font-medium ${
                        checked ? 'text-[#141517]' : 'text-[#141517]/85'
                      }`}
                    >
                      {item.label}
                    </div>
                    <div className="text-xs font-mono tabular-nums text-[#141517]/55 mt-1">
                      {item.spec}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
