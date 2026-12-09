import { useState, useRef, useEffect, type ReactNode } from 'react';
import { useChemStore } from '@/store/useChemStore';
import { t } from '@/data/i18n';

/** 统一的"标签 + 值"信息项 */
function InfoItem({
  label,
  children,
  valueClass = '',
  title,
}: {
  label: string;
  children: ReactNode;
  valueClass?: string;
  title?: string;
}) {
  return (
    <div className="flex items-baseline gap-1.5 min-w-0 shrink-0" title={title}>
      <span className="text-[10px] text-gray-500 tracking-wide whitespace-nowrap leading-none">{label}</span>
      <span className={`text-[13px] leading-tight min-w-0 ${valueClass}`}>{children}</span>
    </div>
  );
}

/** 分组分隔线 */
function GroupDivider() {
  return <div className="hidden sm:block w-px self-stretch my-0.5 bg-chem-muted/70" />;
}

/** 分析类弹出按钮（IR / NMR / pKa / 共振） */
function AnalyzeButton({
  label,
  color,
  disabled,
  onClick,
  children,
}: {
  label: string;
  color: string;
  disabled: boolean;
  onClick: () => void;
  children?: ReactNode;
}) {
  return (
    <div className="relative">
      <button
        onClick={onClick}
        disabled={disabled}
        className={`text-[10px] px-2 py-0.5 rounded font-medium tracking-wide border transition-all duration-200 ${
          disabled
            ? 'text-gray-600 border-gray-600/30 cursor-not-allowed opacity-40'
            : 'hover:brightness-125 cursor-pointer'
        }`}
        style={disabled ? undefined : { color, borderColor: `${color}40` }}
      >
        {label}
      </button>
      {children}
    </div>
  );
}

/** 向上展开的弹出面板 */
function Popover({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`absolute bottom-full left-0 mb-2 z-50 bg-chem-panel/95 backdrop-blur-xl border border-chem-accent/20 rounded-lg shadow-xl shadow-black/40 py-2 px-3 ${className}`}
    >
      {children}
    </div>
  );
}

/** 弹出面板小标题 */
function PopoverTitle({ children }: { children: ReactNode }) {
  return <div className="text-[10px] text-gray-400 mb-1.5 tracking-wider">{children}</div>;
}

/** 弹出面板数据表 */
function PopoverTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: { key: string; cells: ReactNode[] }[];
}) {
  return (
    <table className="w-full text-[11px]">
      <thead>
        <tr className="text-gray-400 border-b border-chem-muted">
          {headers.map(h => (
            <th key={h} className="text-left py-1 pr-2 font-medium">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(row => (
          <tr key={row.key} className="text-white/80 border-b border-chem-muted/30 last:border-0">
            {row.cells.map((cell, i) => (
              <td key={i} className="py-1 pr-2 last:pr-0">{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function InfoBar() {
  const atoms = useChemStore(s => s.atoms);
  const bonds = useChemStore(s => s.bonds);
  const language = useChemStore(s => s.language);
  const getMolecularFormula = useChemStore(s => s.getMolecularFormula);
  const getStructuralFormula = useChemStore(s => s.getStructuralFormula);
  const getChineseName = useChemStore(s => s.getChineseName);
  const getMolecularWeight = useChemStore(s => s.getMolecularWeight);
  const getIUPACName = useChemStore(s => s.getIUPACName);
  const getChiralCenters = useChemStore(s => s.getChiralCenters);
  const getIsomerHints = useChemStore(s => s.getIsomerHints);
  const getSMILES = useChemStore(s => s.getSMILES);
  const getFormalCharge = useChemStore(s => s.getFormalCharge);
  const getRings = useChemStore(s => s.getRings);
  const getIRPeaks = useChemStore(s => s.getIRPeaks);
  const getNMRSifts = useChemStore(s => s.getNMRSifts);
  const getPKa = useChemStore(s => s.getPKa);
  const getResonanceStructures = useChemStore(s => s.getResonanceStructures);

  const formula = getMolecularFormula();
  const structural = getStructuralFormula();
  const chineseName = getChineseName();
  const molecularWeight = getMolecularWeight();
  const iupacName = getIUPACName();
  const chiralCenters = getChiralCenters();
  const isomerHints = getIsomerHints();
  const smiles = getSMILES();
  const rings = getRings();
  const irPeaks = getIRPeaks();
  const nmrShifts = getNMRSifts();
  const pkaValues = getPKa();
  const resonanceStructures = getResonanceStructures();

  // 计算总电荷
  const totalCharge = atoms.reduce((sum, atom) => sum + getFormalCharge(atom.id), 0);

  // 弹出框状态
  const [isomerOpen, setIsomerOpen] = useState(false);
  const isomerRef = useRef<HTMLDivElement>(null);
  const [irOpen, setIrOpen] = useState(false);
  const irRef = useRef<HTMLDivElement>(null);
  const [nmrOpen, setNmrOpen] = useState(false);
  const nmrRef = useRef<HTMLDivElement>(null);
  const [pkaOpen, setPkaOpen] = useState(false);
  const pkaRef = useRef<HTMLDivElement>(null);

  // 共振结构索引
  const [resonanceIndex, setResonanceIndex] = useState(0);

  // 点击外部关闭弹出框
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (isomerOpen && isomerRef.current && !isomerRef.current.contains(e.target as Node)) {
        setIsomerOpen(false);
      }
      if (irOpen && irRef.current && !irRef.current.contains(e.target as Node)) {
        setIrOpen(false);
      }
      if (nmrOpen && nmrRef.current && !nmrRef.current.contains(e.target as Node)) {
        setNmrOpen(false);
      }
      if (pkaOpen && pkaRef.current && !pkaRef.current.contains(e.target as Node)) {
        setPkaOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isomerOpen, irOpen, nmrOpen, pkaOpen]);

  // 格式化分子式（下标数字）
  const formatFormula = (f: string) => {
    if (!f) return null;
    const parts: (string | JSX.Element)[] = [];
    let i = 0;
    while (i < f.length) {
      if (f[i] >= '0' && f[i] <= '9') {
        let num = '';
        while (i < f.length && f[i] >= '0' && f[i] <= '9') {
          num += f[i];
          i++;
        }
        parts.push(<sub key={`sub-${i}`} className="text-[10px]">{num}</sub>);
      } else {
        parts.push(f[i]);
        i++;
      }
    }
    return parts;
  };

  // 统计信息
  const atomCount = atoms.length;
  const bondCount = bonds.length;
  const uniqueElements = new Set(atoms.map(a => a.symbol)).size;
  const hasChiral = chiralCenters.length > 0;
  const isEmpty = atoms.length === 0;

  // 共振结构切换
  const handleResonanceClick = () => {
    if (resonanceStructures.length <= 1) return;
    const nextIndex = (resonanceIndex + 1) % resonanceStructures.length;
    setResonanceIndex(nextIndex);
    const structure = resonanceStructures[nextIndex];
    if (structure) {
      // 替换当前键为共振结构的键
      useChemStore.setState({
        bonds: JSON.parse(JSON.stringify(structure.bonds)),
      });
    }
  };

  const placeholder = <span className="text-gray-600">--</span>;

  return (
    <div className="bg-chem-panel/90 backdrop-blur-xl border-t border-chem-accent/10 px-4 py-2">
      <div className="flex flex-wrap items-stretch gap-x-4 gap-y-1.5">
        {/* ── 核心：分子式 / 分子量 ── */}
        <div className="flex items-center gap-4 shrink-0 max-w-full">
          <InfoItem label={t('info.molecularFormula', language)}>
            <span className="font-bold text-chem-accent font-mono text-sm">
              {formula ? formatFormula(formula) : placeholder}
            </span>
          </InfoItem>
          <InfoItem label={t('info.molecularWeight', language)}>
            <span className="font-bold text-chem-accent font-mono text-sm">
              {molecularWeight > 0 ? (
                <>{molecularWeight.toFixed(3)}<span className="text-[10px] text-gray-400 ml-1 font-normal">{t('info.unit.gmol', language)}</span></>
              ) : placeholder}
            </span>
          </InfoItem>
        </div>

        <GroupDivider />

        {/* ── 命名：中文名 / IUPAC / 结构简式 / SMILES ── */}
        <div className="flex items-center gap-4 shrink-0 max-w-full">
          <InfoItem label={t('info.chineseName', language)} valueClass="text-white/90">
            {chineseName ? <span className="truncate inline-block max-w-[120px]">{chineseName}</span> : placeholder}
          </InfoItem>
          <InfoItem label={t('info.iupac', language)} valueClass="text-white/80">
            {iupacName ? <span className="truncate inline-block max-w-[150px]">{iupacName}</span> : placeholder}
          </InfoItem>
          <InfoItem label={t('info.structuralFormula', language)} valueClass="text-white/80 font-mono">
            {structural ? <span className="truncate inline-block max-w-[180px]">{structural}</span> : placeholder}
          </InfoItem>
          <InfoItem label={t('info.smiles', language)} valueClass="text-white/80 font-mono">
            {smiles ? <span className="truncate inline-block max-w-[160px]" title={smiles}>{smiles}</span> : placeholder}
          </InfoItem>
        </div>

        <GroupDivider />

        {/* ── 性质：总电荷 / 环数 / 手性 / 同分异构体 ── */}
        <div className="flex items-center gap-4 shrink-0 max-w-full">
          <InfoItem label={t('info.totalCharge', language)}>
            <span className={`font-mono font-bold text-sm ${isEmpty ? 'text-gray-600' : totalCharge !== 0 ? 'text-amber-400' : 'text-gray-300'}`}>
              {isEmpty ? '--' : totalCharge}
            </span>
          </InfoItem>
          <InfoItem label={t('info.rings', language)}>
            <span className={`font-mono font-bold text-sm ${isEmpty ? 'text-gray-600' : rings.length > 0 ? 'text-cyan-400' : 'text-gray-300'}`}>
              {isEmpty ? '--' : rings.length}
            </span>
          </InfoItem>
          <InfoItem label={t('info.chiralCenters', language)}>
            <span className={`font-mono font-bold text-sm ${hasChiral ? 'text-amber-400' : 'text-gray-600'}`}>
              {hasChiral ? chiralCenters.length : t('info.none', language)}
            </span>
          </InfoItem>

          {/* 同分异构体 */}
          <div className="flex items-baseline gap-1.5 min-w-0" ref={isomerRef}>
            <span className="text-[10px] text-gray-500 tracking-wide whitespace-nowrap leading-none">{t('info.isomers', language)}</span>
            {isomerHints.length > 0 ? (
              <button
                onClick={() => setIsomerOpen(prev => !prev)}
                className="text-[13px] leading-tight text-cyan-400 hover:text-cyan-300 cursor-pointer transition-colors flex items-center gap-1"
              >
                <span className="font-mono font-bold">{isomerHints.length}</span>
                <svg
                  className={`w-3 h-3 transition-transform ${isomerOpen ? 'rotate-180' : ''}`}
                  fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            ) : (
              <span className="text-[13px] leading-tight text-gray-600">{t('info.none', language)}</span>
            )}

            {isomerOpen && isomerHints.length > 0 && (
              <Popover className="min-w-[160px]">
                <PopoverTitle>{t('info.possibleIsomers', language)}</PopoverTitle>
                <ul className="space-y-1">
                  {isomerHints.map((hint, idx) => (
                    <li key={idx} className="text-sm text-white/90 flex items-center gap-2">
                      <span className="w-1 h-1 rounded-full bg-cyan-400/60 shrink-0" />
                      {hint}
                    </li>
                  ))}
                </ul>
              </Popover>
            )}
          </div>
        </div>

        <GroupDivider />

        {/* ── 分析：IR / NMR / pKa / 共振 ── */}
        <div className="flex items-center gap-1.5 shrink-0 max-w-full">
          <div ref={irRef}>
            <AnalyzeButton
              label={t('info.irPeaks', language)}
              color="#34d399"
              disabled={irPeaks.length === 0}
              onClick={() => setIrOpen(prev => !prev)}
            >
              {irOpen && irPeaks.length > 0 && (
                <Popover className="min-w-[280px]">
                  <PopoverTitle>{t('feature.irSpectrum', language)}</PopoverTitle>
                  <PopoverTable
                    headers={[t('spectrum.wavenumber', language), t('spectrum.intensity', language), t('spectrum.assignment', language)]}
                    rows={irPeaks.map((peak, idx) => ({
                      key: String(idx),
                      cells: [
                        <span key="w" className="font-mono text-emerald-400">{peak.wavenumber}</span>,
                        peak.intensity,
                        peak.assignment,
                      ],
                    }))}
                  />
                </Popover>
              )}
            </AnalyzeButton>
          </div>

          <div ref={nmrRef}>
            <AnalyzeButton
              label={t('info.nmrShifts', language)}
              color="#60a5fa"
              disabled={nmrShifts.length === 0}
              onClick={() => setNmrOpen(prev => !prev)}
            >
              {nmrOpen && nmrShifts.length > 0 && (
                <Popover className="min-w-[220px] max-h-[200px] overflow-y-auto scrollbar-thin">
                  <PopoverTitle>{t('feature.nmrSpectrum', language)}</PopoverTitle>
                  <PopoverTable
                    headers={[t('spectrum.atom', language), t('spectrum.ppm', language), t('spectrum.type', language)]}
                    rows={nmrShifts.map((shift, idx) => {
                      const atom = atoms.find(a => a.id === shift.atomId);
                      return {
                        key: String(idx),
                        cells: [
                          <span key="a" className="font-mono text-blue-400">{atom?.symbol || shift.atomId}</span>,
                          <span key="p" className="font-mono">{shift.ppm}</span>,
                          shift.type,
                        ],
                      };
                    })}
                  />
                </Popover>
              )}
            </AnalyzeButton>
          </div>

          <div ref={pkaRef}>
            <AnalyzeButton
              label={t('info.pka', language)}
              color="#c084fc"
              disabled={pkaValues.length === 0}
              onClick={() => setPkaOpen(prev => !prev)}
            >
              {pkaOpen && pkaValues.length > 0 && (
                <Popover className="min-w-[200px]">
                  <PopoverTitle>{t('feature.pka', language)}</PopoverTitle>
                  <PopoverTable
                    headers={[t('spectrum.atom', language), t('spectrum.pkaValue', language), t('spectrum.type', language)]}
                    rows={pkaValues.map((item, idx) => {
                      const atom = atoms.find(a => a.id === item.atomId);
                      return {
                        key: String(idx),
                        cells: [
                          <span key="a" className="font-mono text-purple-400">{atom?.symbol || item.atomId}</span>,
                          <span key="p" className="font-mono">{item.pKa}</span>,
                          item.type,
                        ],
                      };
                    })}
                  />
                </Popover>
              )}
            </AnalyzeButton>
          </div>

          <AnalyzeButton
            label={t('info.resonance', language) + (resonanceStructures.length > 1 ? ` ${resonanceIndex + 1}/${resonanceStructures.length}` : '')}
            color="#fb923c"
            disabled={resonanceStructures.length <= 1}
            onClick={handleResonanceClick}
          />
        </div>

        <GroupDivider />

        {/* ── 统计 ── */}
        <div className="flex items-center gap-3 text-[10px] text-gray-500 self-center whitespace-nowrap shrink-0 max-w-full">
          <span>{t('info.atoms', language)}: <span className="text-gray-300 font-mono">{atomCount}</span></span>
          <span>{t('info.bonds', language)}: <span className="text-gray-300 font-mono">{bondCount}</span></span>
          <span>{t('info.elementTypes', language)}: <span className="text-gray-300 font-mono">{uniqueElements}</span></span>
        </div>
      </div>
    </div>
  );
}
