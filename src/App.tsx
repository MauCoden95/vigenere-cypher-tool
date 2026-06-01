import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Key,
  Shield,
  HelpCircle,
  Copy,
  Check,
  Sparkles,
  RefreshCw,
  ArrowLeftRight,
  Lock,
  Unlock,
  FileText,
  Info,
  Heading,
  Trash,
  Play,
  RotateCcw,
  Share2
} from 'lucide-react';

import { processVigenere, generateRandomKey } from './utils/vigenere';
import VigenereTable from './components/VigenereTable';
import HistoryLog from './components/HistoryLog';
import { CipherHistoryItem, VigenereStep } from './types';

export default function App() {
  // Input settings
  const [inputText, setInputText] = useState('ATTACK AT DAWN');
  const [userKey, setUserKey] = useState('LEMON');
  const [isEncrypt, setIsEncrypt] = useState(true);
  
  // Interactive visualization state
  const [selectedCharIndex, setSelectedCharIndex] = useState(0);
  
  // Clipboard/Share Feedbacks
  const [copied, setCopied] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);

  // History state
  const [history, setHistory] = useState<CipherHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('vigenere_history_logs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Track conversion results reactively
  const { outputText, steps } = processVigenere(inputText, userKey, isEncrypt);

  // Ensure index remains in-bounds when text length changes
  useEffect(() => {
    if (steps.length === 0) {
      setSelectedCharIndex(-1);
    } else if (selectedCharIndex >= steps.length) {
      // Find last alphabetic step or clamp to end
      setSelectedCharIndex(steps.length - 1);
    } else if (selectedCharIndex === -1 && steps.length > 0) {
      setSelectedCharIndex(0);
    }
  }, [inputText, userKey, isEncrypt, steps.length, selectedCharIndex]);

  // Keep localStorage synched
  useEffect(() => {
    localStorage.setItem('vigenere_history_logs', JSON.stringify(history));
  }, [history]);

  // Handle Quick Uppercase Transformation
  const handleMakeUppercase = () => {
    setInputText((prev) => prev.toUpperCase());
    setSelectedCharIndex(0);
  };

  // Handle Quick Keyboard Random Key
  const handleRandomizeKey = () => {
    const random = generateRandomKey(Math.floor(Math.random() * 5) + 5); // 5-9 chars
    setUserKey(random);
    setSelectedCharIndex(0);
  };

  // Copy output to clipboard
  const handleCopyToClipboard = () => {
    if (!outputText) return;
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Clear current inputs
  const handleClearInputs = () => {
    setInputText('');
    setSelectedCharIndex(-1);
  };

  // Load a historic conversion back to state
  const handleSelectHistoryItem = (item: CipherHistoryItem) => {
    setInputText(item.inputText);
    setUserKey(item.key);
    setIsEncrypt(item.isEncrypt);
    setSelectedCharIndex(0);
    // Smooth scroll back to form layout on mobile
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Remove single item
  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  // Clear all items
  const handleClearAllHistory = () => {
    if (window.confirm('Are you sure you want to permanently clear your cryptographic history log?')) {
      setHistory([]);
    }
  };

  // Save active set to history
  const handleSaveToHistory = () => {
    if (!inputText.trim()) return;
    
    // Check if duplicate already exists at start
    const cleanKeyName = userKey.replace(/[^a-zA-Z]/g, '').toUpperCase() || 'EMPTY';
    const newItem: CipherHistoryItem = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
      inputText,
      key: cleanKeyName,
      outputText,
      isEncrypt,
      timestamp: Date.now(),
    };

    setHistory((prev) => [newItem, ...prev].slice(0, 30)); // Cap history records at 30
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 1500);
  };

  // Statistics calculation
  const cleanKeyLetters = userKey.replace(/[^a-zA-Z]/g, '').toUpperCase();
  const letterCount = inputText.replace(/[^a-zA-Z]/g, '').length;
  const nonLetterCount = inputText.length - letterCount;
  
  // Interactive details for selected index
  const activeStep: VigenereStep | undefined = steps[selectedCharIndex];

  return (
    <div className="min-h-screen bg-[#0A0D14] text-slate-200 font-sans antialiased pb-16 grid-bg">
      
      {/* Decorative cyber horizontal coordinate balance ray */}
      <div className="h-[1px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent w-full" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* Symmetric Grid Header Brand Bar */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-900 pb-5 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-sm bg-cyan-500 flex items-center justify-center text-black font-display font-black text-xl shadow-[0_0_15px_rgba(6,182,212,0.4)]">
              V
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-light font-display tracking-[0.2em] uppercase text-slate-100">
                  Vigenere <span className="font-extrabold text-cyan-400">Core</span>
                </h1>
                <span className="text-[9px] font-mono tracking-widest uppercase px-2 py-0.5 rounded-sm bg-cyan-950/80 text-cyan-400 border border-cyan-800/40">
                  STATION NODE-07
                </span>
              </div>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider font-mono mt-0.5">
                Polyalphabetic Substitution Cipher Lab • Educational Workbench
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono">
            {/* Status indicators */}
            <div className="hidden sm:flex items-center gap-4 text-[9px] uppercase tracking-widest text-slate-500 mr-4 border-r border-slate-800 pr-5">
              <span>Entropy: <span className="text-cyan-400">High</span></span>
              <span>Node: <span className="text-cyan-400">Secured</span></span>
            </div>

            <button
              onClick={() => {
                setInputText('ATTACK AT DAWN');
                setUserKey('LEMON');
                setIsEncrypt(true);
                setSelectedCharIndex(0);
              }}
              className="text-[10px] tracking-wider uppercase font-semibold px-3 py-1.5 rounded-sm border border-slate-800 hover:border-slate-700 text-slate-300 bg-slate-900/60 hover:bg-slate-900/100 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
              Reset Lab Defaults
            </button>
          </div>
        </header>

        {/* Dashboard Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT: Controls & Input Card (7 columns on lg) */}
          <section className="lg:col-span-12 xl:col-span-7 space-y-6">
            
            {/* Primary Workbench Card */}
            <div className="bg-[#11141B] border border-slate-850 rounded-sm shadow-xl p-6 space-y-6 relative">
              {/* Top horizontal alignment ray */}
              <div className="absolute top-0 left-6 right-6 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent" />
              
              {/* Header section with state toggles */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900 pb-4">
                <h2 className="text-xs font-bold text-slate-100 uppercase tracking-[0.2em] flex items-center gap-2 font-display">
                  <span className="w-1.5 h-3 bg-cyan-500 rounded-sm" />
                  Workbench Space
                </h2>

                {/* Encrypt vs Decrypt slide toggle */}
                <div className="flex bg-[#0A0D14] p-1 rounded-sm border border-slate-800/80">
                  <button
                    onClick={() => setIsEncrypt(true)}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-sm text-[10px] font-mono tracking-widest uppercase transition-all cursor-pointer ${
                      isEncrypt 
                        ? 'bg-cyan-500 text-black font-extrabold shadow-[0_0_10px_rgba(6,182,212,0.3)]' 
                        : 'text-slate-505 hover:text-slate-200 text-slate-500'
                    }`}
                  >
                    <Lock className="w-3 h-3" />
                    Encrypt
                  </button>
                  <button
                    onClick={() => setIsEncrypt(false)}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-sm text-[10px] font-mono tracking-widest uppercase transition-all cursor-pointer ${
                      !isEncrypt 
                        ? 'bg-cyan-500 text-black font-extrabold shadow-[0_0_10px_rgba(6,182,212,0.3)]' 
                        : 'text-slate-555 hover:text-slate-200 text-slate-500'
                    }`}
                  >
                    <Unlock className="w-3 h-3" />
                    Decrypt
                  </button>
                </div>
              </div>

              {/* User Key Input Module */}
              <div className="space-y-2">
                <div className="flex items-center justify-between font-mono">
                  <label className="text-[10px] uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <Key className="w-3.5 h-3.5 text-cyan-500" />
                    Cipher Secret Key
                  </label>
                  
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleRandomizeKey}
                      className="text-[9px] uppercase tracking-wider text-cyan-400 hover:text-cyan-300 bg-cyan-950/30 hover:bg-cyan-950/60 border border-cyan-850 px-2 py-0.5 rounded-sm transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" />
                      Generate Random
                    </button>
                  </div>
                </div>

                <div className="relative">
                  <input
                    type="text"
                    value={userKey}
                    onChange={(e) => {
                      const clean = e.target.value;
                      setUserKey(clean);
                    }}
                    placeholder="E.g., SECRETKEY"
                    className="w-full text-sm font-bold font-mono tracking-[0.2em] uppercase px-4 py-3 bg-[#0A0D14] border border-slate-800 rounded-sm focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition-all text-cyan-200 placeholder:opacity-30"
                  />
                  
                  {cleanKeyLetters.length === 0 ? (
                    <div className="mt-1.5 text-[10px] text-amber-500 font-mono flex items-center gap-1 bg-amber-950/30 border border-amber-900/40 px-2 py-1 rounded-sm uppercase tracking-wide">
                      <span>⚠️ Key has no alphanumeric characters. Standard shift is 0 (No transformation).</span>
                    </div>
                  ) : (
                    <div className="mt-1.5 px-1 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                      <span>
                        repeating stream index:{' '}
                        <code className="font-bold text-cyan-400">
                          {cleanKeyLetters}
                        </code>
                      </span>
                      <span>STREAM WIDTH: <code className="font-bold text-slate-300">{cleanKeyLetters.length} Chars</code></span>
                    </div>
                  )}
                </div>
              </div>

              {/* Source Text Input */}
              <div className="space-y-2">
                <div className="flex items-center justify-between font-mono">
                  <label className="text-[10px] uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-cyan-500" />
                    {isEncrypt ? 'Source Plaintext Data' : 'Source Ciphertext Data'}
                  </label>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleMakeUppercase}
                      title="Convert fully to uppercase for classical cipher feel."
                      className="text-[9px] uppercase tracking-wider text-slate-400 hover:text-slate-200 bg-slate-900 border border-slate-800 px-2.5 py-0.5 rounded-sm transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <Heading className="w-3 h-3 text-cyan-500" />
                      MAKE UPPERCASE
                    </button>
                    
                    {inputText && (
                      <button
                        onClick={handleClearInputs}
                        className="text-[9px] font-mono uppercase tracking-wider text-slate-500 hover:text-rose-450 focus:text-slate-300 px-1 py-0.5 rounded transition-colors"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value.slice(0, 2000))} // Clamp text length
                  placeholder={
                    isEncrypt
                      ? 'Type some plaintext here to encrypt...'
                      : 'Type some ciphertext here to decrypt...'
                  }
                  rows={4}
                  className="w-full text-sm font-mono p-4 bg-[#0A0D14] border border-slate-800 rounded-sm focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition-all text-slate-350 scrollbar-thin resize-none placeholder:opacity-30"
                />

                <div className="flex justify-between items-center text-[10px] text-slate-500 px-1 font-mono uppercase tracking-wider">
                  <span>BYTE SIZE: <code className="text-slate-400 font-semibold">{inputText.length}</code> / 2000</span>
                  <span>ACTIVE SHIFT NODES: <code className="text-slate-400 font-semibold">{letterCount}</code></span>
                </div>
              </div>

              {/* Result Area */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between font-mono">
                  <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">
                    {isEncrypt ? 'Calculated Cipher Output' : 'Calculated Plaintext Output'}
                  </span>
                  
                  <div className="flex items-center gap-3">
                    {inputText && (
                      <button
                        onClick={handleSaveToHistory}
                        disabled={inputText.length === 0}
                        className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-sm transition-colors flex items-center gap-1 cursor-pointer font-mono ${
                          savedFeedback
                            ? 'bg-cyan-950 text-cyan-400 border border-cyan-800'
                            : 'text-cyan-400 hover:bg-slate-900 border border-transparent'
                        }`}
                      >
                        {savedFeedback ? <Check className="w-3 h-3" /> : null}
                        {savedFeedback ? 'Saved' : 'Save Session'}
                      </button>
                    )}

                    <button
                      onClick={handleCopyToClipboard}
                      disabled={!outputText}
                      className="text-[10px] uppercase tracking-wider text-cyan-400 hover:text-cyan-300 hover:bg-slate-900 border border-slate-800/80 px-2 py-1 rounded transition-all cursor-pointer flex items-center gap-1 font-mono"
                    >
                      {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      {copied ? 'Copied' : 'Copy Output'}
                    </button>
                  </div>
                </div>

                <div className="p-4 bg-slate-950 text-cyan-400 font-mono text-sm rounded-sm border border-slate-900 min-h-[96px] break-all select-all flex flex-col justify-between relative shadow-inner">
                  <div className="whitespace-pre-wrap leading-relaxed select-all">
                    {outputText || (
                      <span className="text-slate-650 text-slate-600 font-sans text-xs italic">
                        Type text above and configure your key to view the cryptographic calculation result.
                      </span>
                    )}
                  </div>
                  {outputText && (
                    <div className="text-[9px] text-[#00E5FF]/40 self-end select-none mt-4 uppercase tracking-[0.2em]">
                      // VIGENERE STATION OUTPUT TERMINALLY VALIDATED
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Interactive Character Sequence Tracer Tape */}
            {steps.length > 0 && (
              <div className="bg-[#11141B] border border-slate-850 rounded-sm shadow-xl p-6 space-y-4">
                <div>
                  <h3 className="text-xs uppercase tracking-[0.2em] text-cyan-400 flex items-center gap-1.5 font-display">
                    <span>Sequence Tape Analysis</span>
                    <span className="text-[9px] font-mono font-normal text-slate-500 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-sm">
                      Interactive Nodes
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-500 uppercase tracking-wide mt-1">
                    Aligns Key repetition below corresponding sequence indices. click index to analyze.
                  </p>
                </div>

                {/* Conveyor Belt letters wrapper */}
                <div className="flex gap-1.5 overflow-x-auto pb-3 pt-1 scrollbar-thin select-none">
                  {steps.map((step, idx) => {
                    const isSelected = selectedCharIndex === idx;
                    
                    return (
                      <button
                        key={`tape-char-${idx}`}
                        onClick={() => setSelectedCharIndex(idx)}
                        className={`flex-shrink-0 w-[42px] py-2 rounded-sm transition-all text-center flex flex-col items-center justify-between border cursor-pointer ${
                          isSelected
                            ? 'bg-cyan-950/80 border-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.35)]'
                            : step.isAlphabetic
                              ? 'bg-slate-900/50 hover:bg-slate-950 border-slate-850/80'
                              : 'bg-slate-950 opacity-50 border-transparent hover:opacity-100'
                        }`}
                      >
                        {/* Plain character */}
                        <div className="text-[11px] font-semibold text-slate-400 font-mono uppercase">
                          {step.originalChar === ' ' ? '␣' : step.originalChar}
                        </div>
                        
                        {/* Math arrow */}
                        <div className="text-[8px] text-slate-700 font-light my-0.5 font-mono">↓</div>

                        {/* Shift Key Character */}
                        <div className={`text-[10px] font-mono font-bold ${
                          isSelected ? 'text-cyan-400' : 'text-slate-500'
                        }`}>
                          {step.isAlphabetic ? step.keyChar : '•'}
                        </div>

                        {/* Math arrow */}
                        <div className="text-[8px] text-slate-700 font-light my-0.5 font-mono">↓</div>

                        {/* Result Character */}
                        <div className={`text-[11px] font-extrabold font-mono rounded-sm px-1 py-0.5 mt-0.5 ${
                          isSelected 
                            ? 'bg-cyan-400 text-black shadow-sm' 
                            : step.isAlphabetic
                              ? 'text-cyan-300 bg-cyan-950/50 border border-cyan-950/80'
                              : 'text-slate-600 bg-slate-950'
                        }`}>
                          {step.resultChar === ' ' ? '␣' : step.resultChar}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Step mathematics explainer detail block */}
                {activeStep && (
                  <div className="p-4 bg-slate-950/70 border border-slate-850 rounded-sm space-y-3 font-mono">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5 text-cyan-500" />
                        INDEX NODE MATHEMATICS
                      </span>
                      <span className="text-[10px] text-slate-500">
                        CharIndex {selectedCharIndex + 1} of {steps.length}
                      </span>
                    </div>

                    <div className="text-xs text-slate-400 leading-relaxed font-sans normal-case">
                      {activeStep.isAlphabetic ? (
                        <>
                          The original data letter <code className="font-bold underline text-slate-200 font-mono">"{activeStep.originalChar}"</code>
                          {' '}(A-Z coordinate value <code className="font-bold text-cyan-400 font-mono">{activeStep.originalVal}</code>)
                          is combined with key stream index element <code className="font-bold underline text-slate-200 font-mono">"{activeStep.keyChar}"</code>
                          {' '}(A-Z shift offset <code className="font-bold text-cyan-400 font-mono">{activeStep.keyVal}</code>0).
                          <span className="block mt-2 font-mono text-[11px] uppercase tracking-wide border-t border-slate-900 pt-2 text-slate-300">
                            {isEncrypt ? (
                              <span>
                                Encryption Sum: ({activeStep.originalVal} + {activeStep.keyVal}) % 26 ={' '}
                                <code className="text-cyan-300 font-bold">{activeStep.resultVal}</code>
                                <span className="text-slate-500"> {'->'} </span>
                                Character output{' '}
                                <code className="bg-cyan-400 text-black px-1.5 py-0.5 rounded-sm font-black">
                                  {activeStep.resultChar}
                                </code>
                              </span>
                            ) : (
                              <span>
                                Decryption Offset: ({activeStep.originalVal} - {activeStep.keyVal} + 26) % 26 ={' '}
                                <code className="text-cyan-300 font-bold">{activeStep.resultVal}</code>
                                <span className="text-slate-500"> {'->'} </span>
                                Character output{' '}
                                <code className="bg-cyan-400 text-black px-1.5 py-0.5 rounded-sm font-black">
                                  {activeStep.resultChar}
                                </code>
                              </span>
                            )}
                          </span>
                        </>
                      ) : (
                        <span className="font-mono text-slate-500 uppercase tracking-wider text-[11px]">
                          Node character <code className="text-slate-350">"{activeStep.originalChar}"</code> is non-alphabetic. No mathematical shifts apply.
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Educational guide card */}
            <div className="bg-[#11141B] border border-slate-850 rounded-sm shadow-xl p-6">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest mb-3 font-display">
                Theory: Vigenère Cipher Structure
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                Developed in 1553 by Giovan Battista Bellaso but historical credit was mistakenly assigned to Blaise de Vigenère. It rotates multiple interwoven Caesar ciphers sequentially to defend against plaintext letter density attacks.
              </p>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-[11px] text-slate-450 font-mono">
                <div className="p-3 bg-slate-950 border border-slate-900 rounded-sm">
                  <span className="font-bold text-cyan-400 block mb-1 uppercase tracking-wider">Polyalphabetic Defenses</span>
                  <span className="text-slate-450">Rotates modular additions across key lengths to flatten single-letter frequency spikes.</span>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-900 rounded-sm">
                  <span className="font-bold text-cyan-400 block mb-1 uppercase tracking-wider">Solving the Code</span>
                  <span className="text-slate-450">Bypassed in 1863 via the Kasiski frequency examination searching for repeating string segment intervals.</span>
                </div>
              </div>
            </div>

          </section>

          {/* RIGHT: Vigenere Table Visualization & History Log (5 columns on lg) */}
          <section className="lg:col-span-12 xl:col-span-5 space-y-6 select-none">
            
            {/* Visual Grid Card */}
            <VigenereTable
              activeOriginalVal={activeStep?.isAlphabetic ? activeStep.originalVal : -1}
              activeKeyVal={activeStep?.isAlphabetic ? activeStep.keyVal : -1}
              activeResultVal={activeStep?.isAlphabetic ? activeStep.resultVal : -1}
              originalChar={activeStep?.originalChar ?? ''}
              keyChar={activeStep?.keyChar ?? ''}
              resultChar={activeStep?.resultChar ?? ''}
              isEncrypt={isEncrypt}
            />

            {/* Translation History Logger */}
            <HistoryLog
              items={history}
              onSelectItem={handleSelectHistoryItem}
              onDeleteItem={handleDeleteHistoryItem}
              onClearAll={handleClearAllHistory}
            />

          </section>

        </div>
      </div>

      {/* Symmetrical Geometric Balance Symmetrical Footer */}
      <footer className="mt-16 border-t border-slate-900 pt-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center text-[10px] text-slate-650 text-slate-550 space-y-4 md:space-y-0 font-mono tracking-widest text-[#52647E]">
        <div className="uppercase">
          // SHA-256 SECURE CORE: F3A1-B2C4-99D0-00A1
        </div>
        <div className="uppercase text-center">
          Vigenere Cipher Offline Workbench Station Node
        </div>
        <div>
          UTC 2026-06-01T16:18:12Z
        </div>
      </footer>

    </div>
  );
}

