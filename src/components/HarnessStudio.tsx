import { useEffect, useState } from 'react';
import { Bookmark, Check, Download, RotateCcw, Trash2 } from 'lucide-react';
import {
  RACK_LOAD_PRESETS,
  STUDIO_BUCKLE_OPTIONS,
  STUDIO_CHASSIS_OPTIONS,
  STUDIO_WEBBING_COLORS,
  type BagItem,
  type CustomBuildSpec,
} from '../data/catalog';

interface HarnessStudioProps {
  onAddToBag: (item: BagItem) => void;
}

const STORAGE_KEY = 'herness_saved_builds_v1';

export function HarnessStudio({ onAddToBag }: HarnessStudioProps) {
  const [chassisId, setChassisId] = useState<CustomBuildSpec['chassisId']>('sognefjord-frame');
  const [webbingColorId, setWebbingColorId] = useState<CustomBuildSpec['webbingColorId']>('basalt');
  const [buckleId, setBuckleId] = useState<CustomBuildSpec['buckleId']>('speed-7075');
  const [gearLoopCount, setGearLoopCount] = useState<2 | 4 | 6>(4);
  const [iceClipperSlots, setIceClipperSlots] = useState<boolean>(true);
  const [waistCm, setWaistCm] = useState<number>(80);
  const [thighCm, setThighCm] = useState<number>(56);
  const [layeringMode, setLayeringMode] = useState<'summer' | 'alpine-shell'>('summer');
  const [rackPresetId, setRackPresetId] = useState<(typeof RACK_LOAD_PRESETS)[number]['id']>('alpine-ridge');
  const [blueprintMode, setBlueprintMode] = useState<'elevation' | 'load-path'>('elevation');

  const [savedBuilds, setSavedBuilds] = useState<CustomBuildSpec[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CustomBuildSpec[]) : [];
    } catch {
      return [];
    }
  });
  const [justAdded, setJustAdded] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedBuilds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedBuilds]);

  const chassis = STUDIO_CHASSIS_OPTIONS.find((c) => c.id === chassisId) ?? STUDIO_CHASSIS_OPTIONS[1];
  const webbing = STUDIO_WEBBING_COLORS.find((w) => w.id === webbingColorId) ?? STUDIO_WEBBING_COLORS[0];
  const buckle = STUDIO_BUCKLE_OPTIONS.find((b) => b.id === buckleId) ?? STUDIO_BUCKLE_OPTIONS[0];
  const rackPreset = RACK_LOAD_PRESETS.find((r) => r.id === rackPresetId) ?? RACK_LOAD_PRESETS[0];

  const effectiveWaist = waistCm + (layeringMode === 'alpine-shell' ? 4 : 0);
  const effectiveThigh = thighCm + (layeringMode === 'alpine-shell' ? 3 : 0);

  const recommendedSize =
    effectiveWaist < 73 ? 'XS' : effectiveWaist < 82 ? 'S' : effectiveWaist < 92 ? 'M' : effectiveWaist < 103 ? 'L' : 'XL';

  const sizeCeilingMap: Record<string, number> = { XS: 78, S: 87, M: 97, L: 108, XL: 120 };
  const tailOverlapCm = Math.max(8, sizeCeilingMap[recommendedSize] - effectiveWaist + 9);

  const totalMassGrams =
    chassis.baseMass +
    buckle.massDelta +
    gearLoopCount * 9 +
    (iceClipperSlots ? 14 : 0) +
    Math.round((waistCm - 75) * 0.6);

  const totalTieInKn = chassis.baseKn + buckle.knDelta;
  const totalPriceEur =
    chassis.basePrice +
    buckle.priceDelta +
    (gearLoopCount === 6 ? 18 : gearLoopCount === 4 ? 8 : 0) +
    (iceClipperSlots ? 12 : 0);

  const totalCarriedGrams = totalMassGrams + Math.round(rackPreset.massKg * 1000);
  const perLoopLoadKg = (rackPreset.massKg / gearLoopCount).toFixed(2);

  const beltHeight = chassisId === 'kvitfjell-lite' ? 34 : chassisId === 'sognefjord-frame' ? 46 : 58;
  const waistScale = 0.88 + ((effectiveWaist - 60) / 60) * 0.22;
  const legScale = 0.88 + ((effectiveThigh - 42) / 34) * 0.22;

  const handleReset = () => {
    setChassisId('sognefjord-frame');
    setWebbingColorId('basalt');
    setBuckleId('speed-7075');
    setGearLoopCount(4);
    setIceClipperSlots(true);
    setWaistCm(80);
    setThighCm(56);
    setLayeringMode('summer');
    setRackPresetId('alpine-ridge');
  };

  const handleAddCustom = () => {
    onAddToBag({
      key: `custom-${chassisId}-${webbingColorId}-${buckleId}-${gearLoopCount}-${iceClipperSlots ? 1 : 0}-${recommendedSize}`,
      name: `Custom ${chassis.name}`,
      subtitle: `${webbing.name} · ${buckle.name} · Size ${recommendedSize} (${effectiveWaist} cm) · ${gearLoopCount} Loops`,
      unitPriceEur: totalPriceEur,
      massGrams: totalMassGrams,
      quantity: 1,
      isCustom: true,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  const handleSaveSpec = () => {
    const newSpec: CustomBuildSpec = {
      id: `${Date.now()}`,
      title: `${chassis.name} (${webbing.name})`,
      chassisId,
      webbingColorId,
      buckleId,
      gearLoopCount,
      iceClipperSlots,
      waistCm,
      thighCm,
      layeringMode,
      massGrams: totalMassGrams,
      tieInKn: totalTieInKn,
      priceEur: totalPriceEur,
      savedAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
    };
    setSavedBuilds((prev) => [newSpec, ...prev].slice(0, 5));
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1400);
  };

  const handleExportSpecSheet = () => {
    const lines = [
      'HERNESS BERGEN ATELIER — CUSTOM RIG SPECIFICATION SHEET',
      '-------------------------------------------------------',
      `Chassis Architecture : ${chassis.name}`,
      `Webbing Weave        : ${webbing.name}`,
      `Buckle Hardware      : ${buckle.name}`,
      `Gear Loop Layout     : ${gearLoopCount} Rigid Molded Loops`,
      `Ice Clipper Docks    : ${iceClipperSlots ? '2 Integrated Slots' : 'Omitted'}`,
      `Anatomical Calibration: Waist ${effectiveWaist} cm / Thigh ${effectiveThigh} cm (${layeringMode})`,
      `Matched Frame Size   : ${recommendedSize} (${tailOverlapCm} cm tail margin)`,
      `Harness Mass         : ${totalMassGrams} g`,
      `Rack Calibration     : ${rackPreset.name} -> Total ${totalCarriedGrams} g`,
      `Static Tie-In Rating : ${totalTieInKn} kN (EN 12277 Type C / UIAA 105)`,
      `Lumbar / Leg Split   : ${chassis.beltLoadSplitPct}% / ${100 - chassis.beltLoadSplitPct}%`,
      `Atelier Build Price  : EUR ${totalPriceEur}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `HERNESS_${chassisId}_${recommendedSize}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleLoadSpec = (spec: CustomBuildSpec) => {
    setChassisId(spec.chassisId);
    setWebbingColorId(spec.webbingColorId);
    setBuckleId(spec.buckleId);
    setGearLoopCount(spec.gearLoopCount);
    setIceClipperSlots(spec.iceClipperSlots);
    setWaistCm(spec.waistCm);
    setThighCm(spec.thighCm);
    setLayeringMode(spec.layeringMode);
  };

  const handleDeleteSpec = (id: string) => {
    setSavedBuilds((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <section id="studio" className="py-20 bg-[#101215] text-[#F4F3EE] border-t border-white/10">
      <div className="max-w-[1240px] mx-auto px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#E2522B] mb-2">
              Bergen Custom Rigging Lab
            </p>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-[#F4F3EE] text-balance">
              Custom Harness CAD Studio &amp; Rack Balancer
            </h2>
          </div>
          <p className="text-sm text-[#F4F3EE]/70 max-w-md leading-relaxed">
            Calibrate chassis stiffness, 7075-T6 hardware, and anatomical fit against real rack
            loads before assembly in Bergen.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Dark Architectural CAD Viewport & Live Telemetry */}
          <div className="lg:col-span-7 bg-[#15181C] border border-white/12 p-6 md:p-8 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div className="flex items-center gap-1 p-1 bg-[#0C0E11] border border-white/10">
                <button
                  type="button"
                  onClick={() => setBlueprintMode('elevation')}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    blueprintMode === 'elevation'
                      ? 'bg-[#252A31] text-[#F4F3EE]'
                      : 'text-[#F4F3EE]/60 hover:text-[#F4F3EE]'
                  }`}
                >
                  Elevation CAD
                </button>
                <button
                  type="button"
                  onClick={() => setBlueprintMode('load-path')}
                  className={`px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    blueprintMode === 'load-path'
                      ? 'bg-[#252A31] text-[#F4F3EE]'
                      : 'text-[#F4F3EE]/60 hover:text-[#F4F3EE]'
                  }`}
                >
                  Force-Vector Overlay
                </button>
              </div>

              <button
                type="button"
                onClick={handleExportSpecSheet}
                className="flex items-center gap-1.5 text-xs font-medium text-[#F4F3EE]/75 hover:text-[#E2522B] transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Spec (.txt)</span>
              </button>
            </div>

            <div className="my-6 flex items-center justify-center bg-[#0C0E11] border border-white/8 p-4">
              <svg
                viewBox="0 0 580 410"
                className="w-full max-w-[560px] h-auto select-none"
                role="img"
                aria-label={`CAD drawing of custom ${chassis.name} harness in ${webbing.name}`}
              >
                <defs>
                  <pattern id="cad-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                    <path
                      d="M 24 0 L 0 0 0 24"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeOpacity="0.05"
                      strokeWidth="1"
                    />
                  </pattern>
                  <marker
                    id="force-arrow"
                    viewBox="0 0 10 10"
                    refX="6"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#E2522B" />
                  </marker>
                </defs>
                <rect width="580" height="410" fill="url(#cad-grid)" />

                {/* CAD Axis Ticks */}
                <g fill="#F4F3EE" fillOpacity="0.35" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                  <text x="12" y="22">00</text>
                  <text x="12" y="120">10</text>
                  <text x="12" y="220">20</text>
                  <text x="12" y="320">30</text>
                  <text x="12" y="396">Y:mm</text>
                  <text x="536" y="396">X:1:4</text>
                </g>

                {/* Dimension Leader Lines */}
                <g stroke="#F4F3EE" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="3 3">
                  <line x1={290 - 155 * waistScale} y1="48" x2={290 + 155 * waistScale} y2="48" />
                  <line x1={290 - 155 * waistScale} y1="40" x2={290 - 155 * waistScale} y2="78" />
                  <line x1={290 + 155 * waistScale} y1="40" x2={290 + 155 * waistScale} y2="78" />
                </g>
                <text
                  x="290"
                  y="38"
                  textAnchor="middle"
                  fill="#F4F3EE"
                  fillOpacity="0.85"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  Waist {effectiveWaist} cm ({recommendedSize}) · Tail Margin {tailOverlapCm} cm
                </text>

                {/* Rear Haul Loop */}
                <path
                  d="M 272 86 C 272 68, 308 68, 308 86"
                  fill="none"
                  stroke={webbing.weaveHex}
                  strokeWidth="6"
                />

                {/* Waistbelt Structural Chassis */}
                <g transform={`translate(290, 114) scale(${waistScale}, 1) translate(-290, -114)`}>
                  <rect
                    x="135"
                    y={114 - beltHeight / 2}
                    width="310"
                    height={beltHeight}
                    rx="10"
                    fill={webbing.primaryHex}
                    stroke="#F4F3EE"
                    strokeOpacity="0.28"
                    strokeWidth="1.5"
                  />
                  <rect
                    x="130"
                    y={114 - 10}
                    width="320"
                    height="20"
                    rx="3"
                    fill={webbing.weaveHex}
                    stroke="#F4F3EE"
                    strokeOpacity="0.2"
                    strokeWidth="1"
                  />
                  {[172, 184, 396, 408].map((xPos) => (
                    <line
                      key={xPos}
                      x1={xPos}
                      y1="106"
                      x2={xPos}
                      y2="122"
                      stroke={webbing.stitchHex}
                      strokeWidth="2.5"
                      strokeDasharray="3 2"
                    />
                  ))}

                  {/* Rigid Molded Gear Loops */}
                  {gearLoopCount >= 2 && (
                    <>
                      <path
                        d="M 158 132 C 152 160, 208 162, 206 132"
                        fill="none"
                        stroke="#8B929B"
                        strokeWidth="5.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 422 132 C 428 160, 372 162, 374 132"
                        fill="none"
                        stroke="#8B929B"
                        strokeWidth="5.5"
                        strokeLinecap="round"
                      />
                    </>
                  )}
                  {gearLoopCount >= 4 && (
                    <>
                      <path
                        d="M 214 132 C 212 158, 256 158, 256 132"
                        fill="none"
                        stroke="#8B929B"
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 366 132 C 368 158, 324 158, 324 132"
                        fill="none"
                        stroke="#8B929B"
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                    </>
                  )}
                  {gearLoopCount === 6 && (
                    <>
                      <path
                        d="M 132 128 C 112 150, 144 166, 154 138"
                        fill="none"
                        stroke="#8B929B"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 448 128 C 468 150, 436 166, 426 138"
                        fill="none"
                        stroke="#8B929B"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                      />
                    </>
                  )}

                  {iceClipperSlots && (
                    <g fill="#E2522B">
                      <rect x="190" y={114 - beltHeight / 2 - 3} width="16" height="6" rx="1" />
                      <rect x="374" y={114 - beltHeight / 2 - 3} width="16" height="6" rx="1" />
                    </g>
                  )}

                  {/* Center Buckle Geometry */}
                  {buckleId === 'speed-7075' && (
                    <g>
                      <rect
                        x="242"
                        y="98"
                        width="32"
                        height="32"
                        rx="4"
                        fill="#373C44"
                        stroke="#F4F3EE"
                        strokeOpacity="0.6"
                        strokeWidth="1.5"
                      />
                      <rect x="250" y="106" width="12" height="16" rx="1.5" fill="#0C0E11" />
                      <circle cx="256" cy="114" r="2.5" fill="#E2522B" />
                    </g>
                  )}
                  {buckleId === 'double-back' && (
                    <g>
                      <rect
                        x="240"
                        y="100"
                        width="34"
                        height="28"
                        rx="3"
                        fill="#545A61"
                        stroke="#F4F3EE"
                        strokeOpacity="0.6"
                        strokeWidth="1.5"
                      />
                      <line x1="257" y1="100" x2="257" y2="128" stroke="#0C0E11" strokeWidth="2.5" />
                    </g>
                  )}
                  {buckleId === 'dyneema-loop' && (
                    <rect
                      x="248"
                      y="102"
                      width="22"
                      height="24"
                      rx="10"
                      fill="none"
                      stroke="#E2522B"
                      strokeWidth="4"
                    />
                  )}
                </g>

                {/* Rear Leg-Drop Risers */}
                <g stroke={webbing.weaveHex} strokeWidth="6" strokeLinecap="round">
                  <line x1="220" y1="132" x2="185" y2="258" />
                  <line x1="360" y1="132" x2="395" y2="258" />
                </g>

                {/* Leg Loops */}
                <g transform={`translate(290, 278) scale(${legScale}, 1) translate(-290, -278)`}>
                  <ellipse
                    cx="198"
                    cy="278"
                    rx="76"
                    ry="34"
                    fill={webbing.primaryHex}
                    stroke="#F4F3EE"
                    strokeOpacity="0.3"
                    strokeWidth="1.8"
                  />
                  <ellipse
                    cx="198"
                    cy="278"
                    rx="54"
                    ry="17"
                    fill="#0C0E11"
                    stroke="#F4F3EE"
                    strokeOpacity="0.18"
                    strokeWidth="1.2"
                  />
                  <ellipse
                    cx="382"
                    cy="278"
                    rx="76"
                    ry="34"
                    fill={webbing.primaryHex}
                    stroke="#F4F3EE"
                    strokeOpacity="0.3"
                    strokeWidth="1.8"
                  />
                  <ellipse
                    cx="382"
                    cy="278"
                    rx="54"
                    ry="17"
                    fill="#0C0E11"
                    stroke="#F4F3EE"
                    strokeOpacity="0.18"
                    strokeWidth="1.2"
                  />
                  <rect
                    x="142"
                    y="267"
                    width="18"
                    height="22"
                    rx="3"
                    fill={buckleId === 'dyneema-loop' ? '#E2522B' : '#373C44'}
                    stroke="#F4F3EE"
                    strokeOpacity="0.5"
                    strokeWidth="1.2"
                  />
                  <rect
                    x="420"
                    y="267"
                    width="18"
                    height="22"
                    rx="3"
                    fill={buckleId === 'dyneema-loop' ? '#E2522B' : '#373C44'}
                    stroke="#F4F3EE"
                    strokeOpacity="0.5"
                    strokeWidth="1.2"
                  />
                </g>

                {/* Lower Tie-In Bridge & Vertical Belay Loop */}
                <path
                  d="M 254 254 Q 290 220 326 254"
                  fill="none"
                  stroke={webbing.weaveHex}
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                <rect
                  x="280"
                  y="114"
                  width="20"
                  height="124"
                  rx="8"
                  fill={webbing.stitchHex}
                  stroke="#F4F3EE"
                  strokeOpacity="0.7"
                  strokeWidth="1.6"
                />
                <line x1="284" y1="140" x2="296" y2="140" stroke="#141517" strokeWidth="2" />
                <line x1="284" y1="212" x2="296" y2="212" stroke="#141517" strokeWidth="2" />

                {/* CAD Annotations vs Force Vectors */}
                {blueprintMode === 'elevation' ? (
                  <g fill="#F4F3EE" fillOpacity="0.6" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                    <line x1="300" y1="172" x2="465" y2="172" stroke="#F4F3EE" strokeOpacity="0.28" />
                    <text x="470" y="175">{totalTieInKn} kN Loop</text>
                    <line x1="168" y1="152" x2="88" y2="188" stroke="#F4F3EE" strokeOpacity="0.28" />
                    <text x="26" y="200">{perLoopLoadKg} kg/loop</text>
                  </g>
                ) : (
                  <g>
                    {/* Force Distribution Vector Paths */}
                    <line
                      x1="290"
                      y1="176"
                      x2="290"
                      y2="78"
                      stroke="#E2522B"
                      strokeWidth="2.5"
                      markerEnd="url(#force-arrow)"
                    />
                    <path
                      d="M 282 114 L 188 114"
                      stroke="#E2522B"
                      strokeWidth="2"
                      markerEnd="url(#force-arrow)"
                    />
                    <path
                      d="M 298 114 L 392 114"
                      stroke="#E2522B"
                      strokeWidth="2"
                      markerEnd="url(#force-arrow)"
                    />
                    <path
                      d="M 278 232 L 222 266"
                      stroke="#E2522B"
                      strokeWidth="2"
                      markerEnd="url(#force-arrow)"
                    />
                    <path
                      d="M 302 232 L 358 266"
                      stroke="#E2522B"
                      strokeWidth="2"
                      markerEnd="url(#force-arrow)"
                    />
                    <text
                      x="290"
                      y="70"
                      textAnchor="middle"
                      fill="#E2522B"
                      fontSize="11"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      100% Arrest Pull ({totalTieInKn} kN Limit)
                    </text>
                    <text
                      x="114"
                      y="104"
                      fill="#F4F3EE"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      Lumbar {chassis.beltLoadSplitPct}%
                    </text>
                    <text
                      x="412"
                      y="296"
                      fill="#F4F3EE"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      Sub-Pelvic {100 - chassis.beltLoadSplitPct}%
                    </text>
                  </g>
                )}

                <text
                  x="290"
                  y="366"
                  textAnchor="middle"
                  fill="#F4F3EE"
                  fillOpacity="0.8"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  Thigh {effectiveThigh} cm · Total Carried Mass {totalCarriedGrams} g ({rackPreset.name})
                </text>
              </svg>
            </div>

            {/* Live Spec Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-white/10">
              <div>
                <div className="text-xs text-[#F4F3EE]/55">Harness Mass</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-[#F4F3EE]">
                  {totalMassGrams} g
                </div>
              </div>
              <div>
                <div className="text-xs text-[#F4F3EE]/55">Tie-In Rating</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-[#F4F3EE]">
                  {totalTieInKn} kN
                </div>
              </div>
              <div>
                <div className="text-xs text-[#F4F3EE]/55">Matched Size</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-[#F4F3EE]">
                  {recommendedSize} · {tailOverlapCm} cm
                </div>
              </div>
              <div>
                <div className="text-xs text-[#F4F3EE]/55">Workshop Build</div>
                <div className="text-lg font-semibold font-mono tabular-nums text-[#E2522B]">
                  €{totalPriceEur}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Configuration Controls */}
          <div className="lg:col-span-5 bg-[#15181C] border border-white/12 p-6 md:p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h3 className="text-base font-semibold text-[#F4F3EE]">Specification Matrix</h3>
              <button
                type="button"
                onClick={handleReset}
                className="flex items-center gap-1.5 text-xs font-medium text-[#F4F3EE]/60 hover:text-[#F4F3EE] transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            {/* Chassis */}
            <div>
              <label className="block text-xs font-medium text-[#F4F3EE]/65 mb-2">
                01. Chassis Architecture
              </label>
              <div className="space-y-2">
                {STUDIO_CHASSIS_OPTIONS.map((opt) => {
                  const active = opt.id === chassisId;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setChassisId(opt.id)}
                      className={`w-full text-left p-3 border transition-colors flex items-center justify-between gap-4 ${
                        active
                          ? 'border-[#E2522B] bg-[#1E2228]'
                          : 'border-white/12 bg-[#101215] hover:border-white/30'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-medium text-[#F4F3EE]">{opt.name}</div>
                        <div className="text-xs text-[#F4F3EE]/55 mt-0.5">{opt.summary}</div>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-[#F4F3EE]/70 shrink-0">
                        {opt.baseMass} g
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Webbing Color */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-[#F4F3EE]/65">02. Webbing Weave</span>
                <span className="text-[#F4F3EE] font-medium">{webbing.name}</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {STUDIO_WEBBING_COLORS.map((color) => {
                  const active = color.id === webbingColorId;
                  return (
                    <button
                      key={color.id}
                      type="button"
                      onClick={() => setWebbingColorId(color.id)}
                      className={`py-2 px-2.5 border text-xs font-medium flex items-center gap-2 transition-colors whitespace-nowrap truncate ${
                        active
                          ? 'border-[#E2522B] bg-[#1E2228] text-[#F4F3EE]'
                          : 'border-white/12 text-[#F4F3EE]/70 hover:border-white/30'
                      }`}
                    >
                      <span
                        className="w-3 h-3 shrink-0 border border-white/25"
                        style={{ backgroundColor: color.primaryHex }}
                      />
                      <span className="truncate">{color.name.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Buckle Hardware */}
            <div>
              <label className="block text-xs font-medium text-[#F4F3EE]/65 mb-2">
                03. Buckle Hardware
              </label>
              <div className="grid grid-cols-3 gap-2">
                {STUDIO_BUCKLE_OPTIONS.map((b) => {
                  const active = b.id === buckleId;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBuckleId(b.id)}
                      className={`py-2.5 px-2 border text-xs font-medium text-center transition-colors whitespace-nowrap truncate ${
                        active
                          ? 'border-[#E2522B] bg-[#F4F3EE] text-[#141517]'
                          : 'border-white/15 bg-[#101215] text-[#F4F3EE]/80 hover:border-white/35'
                      }`}
                    >
                      {b.name.replace('7075-T6 ', '').replace('Forged ', '')}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Gear Loops & Ice Clipper */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#F4F3EE]/65 mb-2">
                  04. Gear Loops
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {([2, 4, 6] as const).map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setGearLoopCount(count)}
                      className={`py-2 text-xs font-mono font-medium border transition-colors ${
                        gearLoopCount === count
                          ? 'border-[#E2522B] bg-[#F4F3EE] text-[#141517]'
                          : 'border-white/15 text-[#F4F3EE] hover:border-white/35'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#F4F3EE]/65 mb-2">
                  Ice Clipper Docks
                </label>
                <button
                  type="button"
                  onClick={() => setIceClipperSlots((prev) => !prev)}
                  className={`w-full py-2 px-3 text-xs font-medium border transition-colors whitespace-nowrap ${
                    iceClipperSlots
                      ? 'border-[#E2522B] bg-[#1E2228] text-[#F4F3EE]'
                      : 'border-white/15 text-[#F4F3EE]/55'
                  }`}
                >
                  {iceClipperSlots ? '2 Docks Included' : 'Omitted'}
                </button>
              </div>
            </div>

            {/* Rack Weight Calibration Preset */}
            <div>
              <label className="block text-xs font-medium text-[#F4F3EE]/65 mb-2">
                05. Rack Loadout Calibration
              </label>
              <div className="grid grid-cols-3 gap-2">
                {RACK_LOAD_PRESETS.map((preset) => {
                  const active = preset.id === rackPresetId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setRackPresetId(preset.id)}
                      className={`py-2 px-2 border text-xs font-medium transition-colors truncate ${
                        active
                          ? 'border-[#E2522B] bg-[#1E2228] text-[#F4F3EE]'
                          : 'border-white/12 text-[#F4F3EE]/65 hover:border-white/30'
                      }`}
                    >
                      {preset.name.split(' (')[0]}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] font-mono text-[#F4F3EE]/50 mt-1.5">
                {rackPreset.items} · {perLoopLoadKg} kg per loop
              </p>
            </div>

            {/* Fit Lab Measurements */}
            <div className="pt-4 border-t border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#F4F3EE]/65">
                  06. Anatomical Fit Calibration
                </span>
                <div className="flex items-center gap-1 p-0.5 bg-[#0C0E11] border border-white/10">
                  <button
                    type="button"
                    onClick={() => setLayeringMode('summer')}
                    className={`px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      layeringMode === 'summer'
                        ? 'bg-[#252A31] text-[#F4F3EE]'
                        : 'text-[#F4F3EE]/55 hover:text-[#F4F3EE]'
                    }`}
                  >
                    Summer
                  </button>
                  <button
                    type="button"
                    onClick={() => setLayeringMode('alpine-shell')}
                    className={`px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      layeringMode === 'alpine-shell'
                        ? 'bg-[#252A31] text-[#F4F3EE]'
                        : 'text-[#F4F3EE]/55 hover:text-[#F4F3EE]'
                    }`}
                  >
                    Alpine Shell
                  </button>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-[#F4F3EE]/65">Waist Circumference</span>
                  <span className="font-mono tabular-nums font-medium">{waistCm} cm</span>
                </div>
                <input
                  type="range"
                  min={60}
                  max={114}
                  value={waistCm}
                  onChange={(e) => setWaistCm(Number(e.target.value))}
                  aria-label="Waist circumference in centimeters"
                  className="w-full accent-[#E2522B] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-[#F4F3EE]/65">Thigh Circumference</span>
                  <span className="font-mono tabular-nums font-medium">{thighCm} cm</span>
                </div>
                <input
                  type="range"
                  min={42}
                  max={72}
                  value={thighCm}
                  onChange={(e) => setThighCm(Number(e.target.value))}
                  aria-label="Thigh circumference in centimeters"
                  className="w-full accent-[#E2522B] cursor-pointer"
                />
              </div>
            </div>

            {/* Primary Studio CTAs */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleAddCustom}
                className="flex-1 py-3 px-5 bg-[#E2522B] hover:bg-[#C94320] text-white text-sm font-medium transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <span>Add Custom Build — €{totalPriceEur}</span>
                )}
              </button>
              <button
                type="button"
                onClick={handleSaveSpec}
                className="py-3 px-4 border border-white/20 hover:border-white bg-[#101215] text-[#F4F3EE] text-sm font-medium transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                <Bookmark className="w-4 h-4" />
                <span>{justSaved ? 'Saved' : 'Save Spec'}</span>
              </button>
            </div>

            {savedBuilds.length > 0 && (
              <div className="pt-4 border-t border-white/10">
                <div className="text-xs font-medium text-[#F4F3EE]/60 mb-2.5">
                  Saved Workshop Specifications
                </div>
                <div className="space-y-2">
                  {savedBuilds.map((spec) => (
                    <div
                      key={spec.id}
                      className="flex items-center justify-between gap-3 py-2 px-3 bg-[#101215] border border-white/10 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => handleLoadSpec(spec)}
                        className="text-left flex-1 truncate hover:text-[#E2522B] transition-colors font-medium"
                      >
                        {spec.title} · {spec.waistCm} cm · {spec.massGrams} g
                      </button>
                      <span className="font-mono tabular-nums text-[#F4F3EE]/50 shrink-0">
                        {spec.savedAt}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteSpec(spec.id)}
                        aria-label={`Delete saved build ${spec.title}`}
                        className="p-1 text-[#F4F3EE]/45 hover:text-[#E2522B] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
