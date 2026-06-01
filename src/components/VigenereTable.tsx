import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HelpCircle, ChevronDown, ChevronUp, ZoomIn, ZoomOut, Check } from 'lucide-react';

interface VigenereTableProps {
  activeOriginalVal: number; // 0-25
  activeKeyVal: number;      // 0-25
  activeResultVal: number;    // 0-25
  originalChar: string;
  keyChar: string;
  resultChar: string;
  isEncrypt: boolean;
}

export default function VigenereTable({
  activeOriginalVal,
  activeKeyVal,
  activeResultVal,
  originalChar,
  keyChar,
  resultChar,
  isEncrypt,
}: VigenereTableProps) {
  const [isCompact, setIsCompact] = useState(true);
  const [isGridZoomed, setIsGridZoomed] = useState(false);

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  // Generate the 26x26 grid shift letters.
  const getLetterAt = (row: number, col: number): string => {
    return String.fromCharCode(65 + ((row + col) % 26));
  };

  const hasSelection = activeOriginalVal >= 0 && activeKeyVal >= 0;

  // For compact view, we render a subset of the grid around the active row and column
  // such as 2 rows/cols before and after. E.g. [row - 2, row + 2]
  const getCompactRange = (centerVal: number) => {
    const range: number[] = [];
    const min = Math.max(0, centerVal - 2);
    const max = Math.min(25, centerVal + 2);
    for (let i = min; i <= max; i++) {
      range.push(i);
    }
    // Pad to ensure there has 5 columns/rows if possible
    while (range.length < 5 && range[0] > 0) {
      range.unshift(range[0] - 1);
    }
    while (range.length < 5 && range[range.length - 1] < 25) {
      range.push(range[range.length - 1] + 1);
    }
    return range;
  };

  const rowIndices = (isCompact && hasSelection) ? getCompactRange(activeKeyVal) : Array.from({ length: 26 }, (_, idx) => idx);
  const colIndices = (isCompact && hasSelection) ? getCompactRange(activeOriginalVal) : Array.from({ length: 26 }, (_, idx) => idx);

  return (
    <div className="bg-[#11141B] border border-slate-850 rounded-sm shadow-xl p-6 relative">
      {/* Absolute design indicator */}
      <div className="absolute top-0 left-6 right-6 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/45 to-transparent" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <h3 className="text-xs uppercase tracking-[0.2em] text-cyan-400 flex items-center gap-2 font-display">
            <span>Algorithm Matrix</span>
            <span className="text-[9px] font-mono font-normal text-slate-500 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">
              Tabula Recta
            </span>
          </h3>
          <p className="text-[11px] text-slate-500 mt-1 uppercase tracking-tight">
            Visual intersection of clean plaintext columns & key rows.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {hasSelection && (
            <button
              onClick={() => setIsCompact(!isCompact)}
              className="text-[10px] font-mono tracking-wider uppercase px-2.5 py-1.5 rounded-sm border border-slate-800 hover:border-slate-700 text-slate-300 bg-slate-900/60 flex items-center gap-1 transition-all cursor-pointer"
            >
              {isCompact ? 'Show Full 26x26' : 'Show Focus View'}
            </button>
          )}
          {!isCompact && (
            <button
              onClick={() => setIsGridZoomed(!isGridZoomed)}
              className="text-[10px] font-mono tracking-wider uppercase px-2.5 py-1.5 rounded-sm border border-slate-800 hover:border-slate-700 text-slate-300 bg-slate-900/60 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              {isGridZoomed ? <ZoomOut className="w-3 h-3" /> : <ZoomIn className="w-3 h-3" />}
              {isGridZoomed ? 'Small Cells' : 'Large Cells'}
            </button>
          )}
        </div>
      </div>

      {/* Visual Indicator of Highlight Interaction */}
      {hasSelection ? (
        <div className="mb-6 p-4 bg-slate-950/80 border border-slate-850 rounded-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-center">
              <span className="text-[9px] uppercase tracking-widest text-slate-500 font-mono">Plaintext Col</span>
              <span className="text-base font-bold font-mono text-[#00E5FF] bg-slate-900 w-9 h-9 flex items-center justify-center rounded-sm border border-slate-800 shadow mt-1">
                {originalChar.toUpperCase()}
              </span>
              <span className="text-[9px] font-mono text-slate-600 mt-0.5">({activeOriginalVal})</span>
            </div>

            <div className="text-slate-700 text-lg font-light font-mono mb-2">+</div>

            <div className="flex flex-col items-center">
              <span className="text-[9px] uppercase tracking-widest text-slate-500 font-mono">Key Row</span>
              <span className="text-base font-bold font-mono text-cyan-400 bg-slate-900 w-9 h-9 flex items-center justify-center rounded-sm border border-slate-800 shadow mt-1">
                {keyChar.toUpperCase()}
              </span>
              <span className="text-[9px] font-mono text-slate-600 mt-0.5">({activeKeyVal})</span>
            </div>

            <div className="text-slate-700 text-lg font-light font-mono mb-2">=</div>

            <div className="flex flex-col items-center">
              <span className="text-[9px] uppercase tracking-widest text-slate-500 font-mono">Output Char</span>
              <span className="text-base font-bold font-mono text-black bg-cyan-400 w-9 h-9 flex items-center justify-center rounded-sm border border-cyan-300 shadow mt-1 animate-pulse">
                {resultChar.toUpperCase()}
              </span>
              <span className="text-[9px] font-mono text-slate-600 mt-0.5">({activeResultVal})</span>
            </div>
          </div>

          <div className="text-[11px] bg-[#0E1117] border border-slate-800 p-3 rounded-sm text-slate-400 max-w-sm font-mono space-y-1">
            <div className="font-semibold text-slate-300 text-[10px] uppercase tracking-widest">
              {isEncrypt ? 'Encryption Formula:' : 'Decryption Formula:'}
            </div>
            <code className="text-cyan-400 text-[11px] block select-all">
              {isEncrypt 
                ? `C = (P + K) mod 26`
                : `P = (C - K + 26) mod 26`
              }
            </code>
            <code className="text-slate-500 text-[10px] block">
              {isEncrypt 
                ? `${activeResultVal} = (${activeOriginalVal} + ${activeKeyVal}) % 26`
                : `${activeResultVal} = (${activeOriginalVal} - ${activeKeyVal} + 26) % 26`
              }
            </code>
          </div>
        </div>
      ) : (
        <div className="mb-6 p-4 bg-[#0A0D14] border border-dashed border-slate-800/80 rounded-sm flex items-center gap-3 text-slate-500">
          <HelpCircle className="w-4 h-4 text-slate-600 flex-shrink-0" />
          <p className="text-[11px] uppercase tracking-wide">
            Select or click on any letter in your conveyor tape below to isolate its mathematical node in the Tabula Recta matrix.
          </p>
        </div>
      )}

      {/* Grid Table Layout */}
      <div className="relative w-full border border-slate-850 rounded-sm overflow-auto bg-[#0A0D14] max-h-[380px] scrollbar-thin">
        <table className="w-full border-collapse select-none">
          <thead>
            {/* Top row header labels A-Z */}
            <tr className="sticky top-0 bg-[#161B26] z-20 shadow">
              <th className="p-1 px-2 text-center text-[10px] font-mono font-bold bg-[#131822] text-slate-400 border-b border-r border-slate-800 min-w-[32px] h-[32px]">
                🔑 \ 📄
              </th>
              {colIndices.map((colIdx) => {
                const char = alphabet[colIdx];
                const isColActive = activeOriginalVal === colIdx;
                return (
                  <th
                    key={`th-col-${colIdx}`}
                    className={`p-1 text-center font-mono text-[11px] font-bold border-b border-slate-900 min-w-[28px] h-[32px] transition-colors ${
                      isColActive
                        ? 'bg-cyan-500 text-black font-extrabold'
                        : 'text-slate-400 hover:bg-slate-800/50'
                    }`}
                  >
                    {char}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rowIndices.map((rowIdx) => {
              const rowChar = alphabet[rowIdx];
              const isRowActive = activeKeyVal === rowIdx;

              return (
                <tr key={`tr-row-${rowIdx}`} className="h-[28px]">
                  {/* Left Column row header labels A-Z */}
                  <td
                    className={`sticky left-0 p-1 font-mono text-[11px] font-bold text-center border-r border-slate-800 z-10 transition-colors uppercase h-[28px] min-w-[32px] ${
                      isRowActive
                        ? 'bg-cyan-600 text-black font-extrabold shadow'
                        : 'bg-[#11141B] text-slate-400 border-b border-dashed border-slate-900'
                    }`}
                  >
                    {rowChar}
                  </td>

                  {/* Vigenere cells */}
                  {colIndices.map((colIdx) => {
                    const letter = getLetterAt(rowIdx, colIdx);
                    const isColHighlighted = activeOriginalVal === colIdx;
                    const isRowHighlighted = activeKeyVal === rowIdx;
                    const isIntersection = isColHighlighted && isRowHighlighted;

                    let cellBg = 'bg-transparent';
                    let textClass = 'text-slate-500 font-mono text-[9px]';

                    if (isIntersection) {
                      cellBg = 'bg-cyan-400 border border-cyan-200 font-extrabold scale-105 z-10';
                      textClass = 'text-black font-mono text-[11px] font-black animate-pulse';
                    } else if (isColHighlighted) {
                      cellBg = 'bg-[#00E5FF]/10';
                      textClass = 'text-cyan-300 font-mono font-medium text-[10px]';
                    } else if (isRowHighlighted) {
                      cellBg = 'bg-cyan-900/15';
                      textClass = 'text-cyan-400 font-mono font-medium text-[10px]';
                    } else {
                      textClass = 'text-slate-600 hover:text-slate-300 hover:bg-slate-800/30';
                    }

                    return (
                      <td
                        key={`cell-${rowIdx}-${colIdx}`}
                        className={`p-1 text-center border-b border-r border-dashed border-slate-900 h-[28px] min-w-[28px] transition-all relative ${cellBg} ${
                          isGridZoomed ? 'scale-110' : ''
                        }`}
                        title={`Plain: ${alphabet[colIdx]}, Key: ${alphabet[rowIdx]} -> Target: ${letter}`}
                      >
                        <span className={textClass}>{letter}</span>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 items-center text-[10px] uppercase text-slate-500 border-t border-slate-900 pt-3 font-mono">
        <span className="font-semibold text-slate-400">INDEX LEGEND:</span>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-cyan-500 inline-block" />
          <span>Plaintext Col</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-cyan-700 inline-block" />
          <span>Key Row</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-cyan-400 inline-block" />
          <span>Intersection</span>
        </div>
      </div>
    </div>
  );
}

