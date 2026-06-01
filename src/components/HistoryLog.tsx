import { motion, AnimatePresence } from 'motion/react';
import { History, Trash2, ArrowRightLeft, Copy, Check, Clock } from 'lucide-react';
import { useState } from 'react';
import { CipherHistoryItem } from '../types';

interface HistoryLogProps {
  items: CipherHistoryItem[];
  onSelectItem: (item: CipherHistoryItem) => void;
  onDeleteItem: (id: string) => void;
  onClearAll: () => void;
}

export default function HistoryLog({
  items,
  onSelectItem,
  onDeleteItem,
  onClearAll,
}: HistoryLogProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const formatTime = (ts: number) => {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="bg-[#11141B] border border-slate-850 rounded-sm shadow-xl p-6 relative">
      {/* Structural design indicator */}
      <div className="absolute top-0 left-6 right-6 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/45 to-transparent" />

      <div className="flex items-center justify-between border-b border-slate-900 pb-4 mb-4">
        <h3 className="text-xs uppercase tracking-[0.2em] text-slate-100 flex items-center gap-2 font-display">
          <History className="w-4 h-4 text-cyan-400" />
          <span>History Log</span>
          <span className="text-[10px] font-bold text-cyan-400 bg-cyan-950 border border-cyan-800/40 px-2 py-0.5 rounded-full font-mono">
            {items.length}
          </span>
        </h3>
        {items.length > 0 && (
          <button
            onClick={onClearAll}
            className="text-[10px] uppercase tracking-widest text-slate-500 hover:text-rose-400 transition-colors cursor-pointer py-1 px-2 font-mono"
          >
            Clear All
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="py-8 text-center text-slate-500 text-xs flex flex-col items-center justify-center gap-2 font-mono uppercase tracking-wider">
          <div className="w-9 h-9 rounded-sm bg-slate-900 border border-dashed border-slate-800 flex items-center justify-center text-slate-500">
            <History className="w-4 h-4 opacity-70" />
          </div>
          <span className="font-semibold text-slate-400">Log is empty</span>
          <span className="text-[10px] text-slate-600 font-sans normal-case tracking-tight">Offline node state has no cached entries.</span>
        </div>
      ) : (
        <div className="space-y-3 max-h-[380px] overflow-auto pr-1 scrollbar-thin">
          <AnimatePresence initial={false}>
            {items.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="group p-3 border border-slate-850 rounded-sm bg-slate-900/60 hover:bg-slate-900/90 hover:border-cyan-500/40 transition-all flex flex-col gap-2.5 relative"
              >
                {/* Header row of card */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-mono">
                    <span
                      className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-sm ${
                        item.isEncrypt
                          ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/60'
                          : 'bg-cyan-950/85 text-cyan-400 border border-cyan-800/60'
                      }`}
                    >
                      {item.isEncrypt ? 'ENC' : 'DEC'}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      KEY:{' '}
                      <code className="font-bold text-slate-200 bg-slate-950 px-1 py-0.5 border border-slate-800/80">
                        {item.key}
                      </code>
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] text-slate-500 font-mono flex items-center gap-0.5 mr-1 pt-0.5">
                      <Clock className="w-3 h-3 text-slate-600" />
                      {formatTime(item.timestamp)}
                    </span>
                    <button
                      onClick={() => handleCopy(item.id, item.outputText)}
                      title="Copy Output"
                      className="p-1 hover:bg-slate-800 text-slate-500 hover:text-cyan-400 rounded-sm cursor-pointer transition-colors"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      onClick={() => onSelectItem(item)}
                      title="Load Setup back to Workbench"
                      className="p-1 hover:bg-slate-800 text-slate-500 hover:text-cyan-400 rounded-sm cursor-pointer transition-colors"
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteItem(item.id)}
                      title="Delete log record"
                      className="p-1 hover:bg-rose-950 text-slate-500 hover:text-rose-400 rounded-sm cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Sub-content display */}
                <div className="grid grid-cols-2 gap-3 text-[11px] font-mono border-t border-slate-900/60 pt-2 bg-slate-950 p-2 rounded-sm border border-slate-850">
                  <div>
                    <span className="text-[9px] font-semibold text-slate-500 block mb-0.5 uppercase tracking-wider">
                      Input
                    </span>
                    <span className="text-slate-350 break-all line-clamp-2 block h-[32px] overflow-hidden leading-tight">
                      {item.inputText}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] font-semibold text-slate-500 block mb-0.5 uppercase tracking-wider">
                      Output
                    </span>
                    <span className="text-cyan-400 break-all line-clamp-2 font-medium block h-[32px] overflow-hidden leading-tight">
                      {item.outputText}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

