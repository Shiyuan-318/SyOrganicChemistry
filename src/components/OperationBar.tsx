import { useState } from 'react';
import { useChemStore } from '@/store/useChemStore';
import { t } from '@/data/i18n';
import { Flame, Zap, Link2, Droplets, Wind, ArrowRightLeft, Plus, Minus, RotateCcw, LayoutGrid, Maximize, FileInput } from 'lucide-react';

const OPERATIONS = [
  { type: '加热', labelKey: 'op.heat', icon: Flame, color: '#ff6400', descKey: 'op.heat' },
  { type: '催化', labelKey: 'op.catalyst', icon: Zap, color: '#64c8ff', descKey: 'op.catalyst' },
  { type: '加聚', labelKey: 'op.polymerize', icon: Link2, color: '#00ff88', descKey: 'op.polymerize' },
  { type: '燃烧', labelKey: 'op.burn', icon: Wind, color: '#ff3200', descKey: 'op.burn' },
  { type: '取代', labelKey: 'op.substitute', icon: ArrowRightLeft, color: '#ffff00', descKey: 'op.substitute' },
  { type: '加成', labelKey: 'op.addition', icon: Plus, color: '#00c8ff', descKey: 'op.addition' },
  { type: '消去', labelKey: 'op.eliminate', icon: Minus, color: '#c864ff', descKey: 'op.eliminate' },
  { type: '水解', labelKey: 'op.hydrolyze', icon: Droplets, color: '#0096ff', descKey: 'op.hydrolyze' },
];

/** 统一的彩色胶囊操作按钮 */
function ChipButton({
  icon: Icon,
  label,
  color,
  disabled,
  onClick,
  title,
}: {
  icon: typeof Flame;
  label: string;
  color: string;
  disabled?: boolean;
  onClick: () => void;
  title?: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        flex items-center gap-1.5 h-7 px-3 rounded-full text-xs font-medium
        border transition-all duration-200 flex-shrink-0
        ${disabled ? 'border-chem-muted text-gray-600 cursor-not-allowed opacity-40' : ''}
      `}
      style={
        disabled
          ? undefined
          : { borderColor: `${color}30`, color }
      }
      onMouseEnter={e => {
        if (!disabled) {
          e.currentTarget.style.backgroundColor = `${color}10`;
          e.currentTarget.style.borderColor = `${color}60`;
          e.currentTarget.style.boxShadow = `0 0 15px ${color}20`;
        }
      }}
      onMouseLeave={e => {
        e.currentTarget.style.backgroundColor = '';
        e.currentTarget.style.borderColor = disabled ? '' : `${color}30`;
        e.currentTarget.style.boxShadow = '';
      }}
      title={title}
    >
      <Icon size={12} />
      <span>{label}</span>
    </button>
  );
}

function BarDivider() {
  return <div className="w-px h-5 bg-chem-muted flex-shrink-0 mx-1" />;
}

export default function OperationBar() {
  const executeOperation = useChemStore(s => s.executeOperation);
  const clearCanvas = useChemStore(s => s.clearCanvas);
  const atoms = useChemStore(s => s.atoms);
  const language = useChemStore(s => s.language);

  // SMILES 导入对话框状态
  const [smilesInputOpen, setSmilesInputOpen] = useState(false);
  const [smilesInput, setSmilesInput] = useState('');

  const isEmpty = atoms.length === 0;

  const handleAutoLayout = () => {
    useChemStore.getState().autoLayout();
  };

  const handleFitView = () => {
    useChemStore.getState().fitToView(window.innerWidth, window.innerHeight);
  };

  const handleSmilesImport = () => {
    if (!smilesInput.trim()) return;
    useChemStore.getState().importSMILES(smilesInput.trim());
    setSmilesInput('');
    setSmilesInputOpen(false);
  };

  return (
    <>
      <div className="bg-chem-panel/90 backdrop-blur-xl border-t border-chem-accent/10 px-4 py-2">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
          <span className="text-[10px] text-gray-500 tracking-wider flex-shrink-0 mr-1">{language === 'zh' ? '操作' : 'Ops'}</span>

          {OPERATIONS.map(op => (
            <ChipButton
              key={op.type}
              icon={op.icon}
              label={t(op.labelKey, language)}
              color={op.color}
              disabled={isEmpty}
              onClick={() => executeOperation(op.type)}
              title={t(op.descKey, language)}
            />
          ))}

          <BarDivider />

          <ChipButton
            icon={LayoutGrid}
            label={t('feature.autoLayout', language)}
            color="#00ff88"
            disabled={isEmpty}
            onClick={handleAutoLayout}
            title={t('feature.autoLayout', language)}
          />
          <ChipButton
            icon={Maximize}
            label={t('feature.fitView', language)}
            color="#64c8ff"
            disabled={isEmpty}
            onClick={handleFitView}
            title={t('feature.fitView', language)}
          />
          <ChipButton
            icon={FileInput}
            label={t('feature.smilesImport', language)}
            color="#ff79c6"
            onClick={() => setSmilesInputOpen(true)}
            title={t('feature.smilesImport', language)}
          />

          <BarDivider />

          <ChipButton
            icon={RotateCcw}
            label={t('op.clear', language)}
            color="#ef4444"
            disabled={isEmpty}
            onClick={clearCanvas}
            title={t('op.clear', language)}
          />
        </div>
      </div>

      {/* SMILES 导入对话框 */}
      {smilesInputOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setSmilesInputOpen(false)}>
          <div className="bg-chem-panel border border-chem-accent/20 rounded-xl shadow-2xl shadow-black/60 p-5 min-w-[360px]" onClick={e => e.stopPropagation()}>
            <div className="text-sm font-bold text-white/90 mb-3 tracking-wider">
              {t('feature.smilesImport', language)}
            </div>
            <input
              type="text"
              value={smilesInput}
              onChange={e => setSmilesInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleSmilesImport();
                if (e.key === 'Escape') setSmilesInputOpen(false);
              }}
              placeholder="e.g. CCO, c1ccccc1, CC(=O)O"
              className="w-full bg-black/30 border border-chem-accent/20 rounded-lg px-3 py-2 text-sm text-white/90 font-mono placeholder-gray-500 focus:outline-none focus:border-chem-accent/50"
              autoFocus
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => setSmilesInputOpen(false)}
                className="px-4 py-1.5 rounded-lg text-xs text-gray-400 border border-chem-muted hover:bg-chem-muted/20 transition-colors"
              >
                {language === 'zh' ? '取消' : 'Cancel'}
              </button>
              <button
                onClick={handleSmilesImport}
                disabled={!smilesInput.trim()}
                className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  smilesInput.trim()
                    ? 'bg-chem-accent/20 text-chem-accent border border-chem-accent/30 hover:bg-chem-accent/30'
                    : 'bg-chem-muted/20 text-gray-600 border border-chem-muted cursor-not-allowed'
                }`}
              >
                {language === 'zh' ? '导入' : 'Import'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
