
import React, { useState, useEffect, useRef } from 'react';
import { initGemini, generateCaseContent, generateCaseOutcome } from './services/geminiService';
import { GamePhase, PlayerStats, CaseDetails, CaseOutcome, Character } from './types';
import { CASE_LIST, INITIAL_STATS, JUDGMENT_OPTIONS } from './constants';
import { Button } from './components/Button';
import { StatBar } from './components/StatBar';
import { 
  Scale, Users, ShieldAlert, Newspaper, Gavel, 
  FileText, Scroll, User, ChevronRight, BookOpen, AlertCircle, Play, Volume2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- SOUND UTILS ---
const playSound = (type: 'click' | 'transition' | 'gavel' | 'paper' | 'strike' | 'hover') => {
  const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  const filter = audioCtx.createBiquadFilter();

  oscillator.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  const now = audioCtx.currentTime;

  switch (type) {
    case 'click':
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(1200, now);
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.08, now + 0.005);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      oscillator.start(now);
      oscillator.stop(now + 0.05);
      break;
    case 'hover':
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(1500, now);
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.02, now + 0.005);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      oscillator.start(now);
      oscillator.stop(now + 0.03);
      break;
    case 'transition':
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(150, now);
      oscillator.frequency.exponentialRampToValueAtTime(300, now + 0.4);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1000, now);
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.05, now + 0.1);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      oscillator.start(now);
      oscillator.stop(now + 0.5);
      break;
    case 'strike':
    case 'gavel':
      const thud = audioCtx.createOscillator();
      const thudGain = audioCtx.createGain();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(65, now);
      thud.frequency.exponentialRampToValueAtTime(30, now + 0.2);
      thudGain.gain.setValueAtTime(0.4, now);
      thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      thud.connect(thudGain);
      thudGain.connect(audioCtx.destination);
      thud.start(now);
      thud.stop(now + 0.4);

      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(180, now);
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(200, now);
      gainNode.gain.setValueAtTime(0.2, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      oscillator.start(now);
      oscillator.stop(now + 0.1);
      break;
    case 'paper':
      const bufferSize = audioCtx.sampleRate * 0.15;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) { data[i] = Math.random() * 2 - 1; }
      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;
      const noiseFilter = audioCtx.createBiquadFilter();
      noiseFilter.type = 'highpass';
      noiseFilter.frequency.setValueAtTime(2000, now);
      const noiseGain = audioCtx.createGain();
      noiseGain.gain.setValueAtTime(0.03, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(audioCtx.destination);
      noise.start(now);
      noise.stop(now + 0.15);
      break;
  }
};

// --- COMPONENTS ---
const CharacterPortrait: React.FC<{ character: Character; isCurrentSpeaker?: boolean; position: 'left' | 'right' | 'center' }> = ({ character, isCurrentSpeaker, position }) => {
  const seed = character.portraitId || 100;
  const mood = (character as any).mood || 'STERN';
  
  const moodGlow = {
    AGGRESSIVE: 'border-red-500/50 shadow-red-900/40',
    CALM: 'border-emerald-500/50 shadow-emerald-900/40',
    DISTRESSED: 'border-amber-500/50 shadow-amber-900/40',
    STERN: 'border-blue-500/50 shadow-blue-900/40'
  }[mood as keyof typeof moodGlow] || 'border-stone-500/50';

  return (
    <motion.div 
      initial={{ y: 20, opacity: 0 }}
      animate={{ 
        y: 0, 
        opacity: 1,
        scale: isCurrentSpeaker ? 1.05 : 1,
        filter: isCurrentSpeaker ? 'grayscale(0%)' : 'grayscale(30%)'
      }}
      transition={{ duration: 0.5 }}
      className={`flex flex-col items-center group relative`}
    >
      <div className={`w-32 h-32 md:w-44 md:h-44 rounded-sm overflow-hidden border-2 md:border-4 ${moodGlow} shadow-2xl relative transition-all duration-700 bg-stone-700`}>
        <motion.img 
          animate={{ 
            y: mood === 'DISTRESSED' ? [0, -2, 0] : [0, -1, 0],
            scale: mood === 'AGGRESSIVE' ? [1, 1.01, 1] : 1
          }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}&backgroundColor=291d18&top=shortHair,longHair,hijab,turban&clothes=blazer,shirt`} 
          alt={character.name} 
          className="w-full h-full object-cover" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-transparent to-transparent opacity-60"></div>
        <div className="absolute bottom-1 right-1 px-1.5 py-0.5 bg-black/60 rounded text-[8px] text-stone-300 uppercase font-mono tracking-tighter">
          {mood}
        </div>
      </div>
      
      <div className="mt-2 text-center w-full">
        <p className="text-stone-100 font-bold text-xs md:text-sm font-serif line-clamp-1">{character.name}</p>
        <p className="text-[10px] text-stone-500 uppercase tracking-widest">{character.role}</p>
      </div>

      {isCurrentSpeaker && (
        <motion.div 
          layoutId="speaker-indicator"
          className="absolute -bottom-4 w-12 h-1 bg-amber-500 shadow-lg shadow-amber-500/50 rounded-full"
        />
      )}
    </motion.div>
  );
};

const GavelStrikeEffect: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  useEffect(() => {
    playSound('strike');
    const timer = setTimeout(onComplete, 800);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-[2px]"
    >
      <div className="relative">
        <div className="w-64 h-8 bg-stone-800 border-b-4 border-amber-900 rounded-b-lg shadow-2xl"></div>
        <motion.div 
          initial={{ rotate: -45, y: -200, x: 50 }}
          animate={{ rotate: [null, 0], y: [null, -40], x: [null, 0] }}
          transition={{ duration: 0.2, ease: "circIn" }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 origin-bottom-right"
        >
          <div className="relative">
             <div className="w-24 h-12 bg-amber-800 rounded border-2 border-amber-600 shadow-lg relative z-10"></div>
             <div className="w-4 h-32 bg-amber-900 rounded-full absolute top-12 left-1/2 -translate-x-1/2 -z-10 border-x border-amber-700"></div>
          </div>
        </motion.div>
        <motion.div 
          initial={{ scale: 0, opacity: 0.8 }}
          animate={{ scale: 4, opacity: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 w-16 h-4 bg-amber-500/30 rounded-full blur-xl"
        />
      </div>
    </motion.div>
  );
};

const App: React.FC = () => {
  // --- STATE ---
  const [phase, setPhase] = useState<GamePhase>(GamePhase.START_SCREEN);
  const [apiKey, setApiKey] = useState('');
  const [caseIndex, setCaseIndex] = useState(0);
  const [stats, setStats] = useState<PlayerStats>(INITIAL_STATS);
  const [currentCaseData, setCurrentCaseData] = useState<CaseDetails | null>(null);
  const [outcomeData, setOutcomeData] = useState<CaseOutcome | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showGavelAnimation, setShowGavelAnimation] = useState(false);

  // --- AMBIENT SOUND REFS ---
  const ambientContextRef = useRef<AudioContext | null>(null);
  const ambientGainRef = useRef<GainNode | null>(null);

  // --- AMBIENT SOUND EFFECT ---
  useEffect(() => {
    if (phase === GamePhase.COURT_HEARING) {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      ambientContextRef.current = audioCtx;
      const masterGain = audioCtx.createGain();
      ambientGainRef.current = masterGain;

      masterGain.gain.setValueAtTime(0, audioCtx.currentTime);
      masterGain.gain.linearRampToValueAtTime(0.04, audioCtx.currentTime + 2); // Slow fade in
      masterGain.connect(audioCtx.destination);

      // Create "Indistinct Voices" Murmur
      const createOsc = (freq: number, type: 'sine' | 'triangle', v: number) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        g.gain.setValueAtTime(v, audioCtx.currentTime);
        
        // Random volume modulation for "talking" effect
        const modulator = audioCtx.createOscillator();
        const mGain = audioCtx.createGain();
        modulator.frequency.setValueAtTime(Math.random() * 2 + 0.1, audioCtx.currentTime);
        mGain.gain.setValueAtTime(v * 0.5, audioCtx.currentTime);
        modulator.connect(mGain);
        mGain.connect(g.gain);
        
        osc.connect(g);
        g.connect(masterGain);
        osc.start();
        modulator.start();
      };

      // Room tone: Brownian-like noise
      const bufferSize = audioCtx.sampleRate * 2;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = data[i];
        data[i] *= 3.5; // Gain compensation
      }
      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      const noiseFilter = audioCtx.createBiquadFilter();
      noiseFilter.type = 'lowpass';
      noiseFilter.frequency.setValueAtTime(400, audioCtx.currentTime);
      noise.connect(noiseFilter);
      noiseFilter.connect(masterGain);
      noise.start();

      // Indistinct low hums
      createOsc(120, 'sine', 0.2);
      createOsc(210, 'triangle', 0.1);
      createOsc(350, 'sine', 0.05);

    } else {
      // Fade out and close if context exists
      if (ambientGainRef.current && ambientContextRef.current) {
        const ctx = ambientContextRef.current;
        const gain = ambientGainRef.current;
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
        setTimeout(() => {
          if (ctx.state !== 'closed') ctx.close();
        }, 1100);
      }
    }

    return () => {
      if (ambientContextRef.current && ambientContextRef.current.state !== 'closed') {
        ambientContextRef.current.close();
      }
    };
  }, [phase]);

  // --- HELPERS ---
  const changePhase = (newPhase: GamePhase) => {
    playSound('transition');
    setPhase(newPhase);
  };

  const handleStartGame = async () => {
    if (!apiKey) {
      alert("Please enter a Gemini API Key to play.");
      return;
    }
    playSound('click');
    try {
      initGemini(apiKey);
      changePhase(GamePhase.CASE_BRIEFING);
      await loadCase(0);
    } catch (e) {
      console.error(e);
      setError("Failed to initialize game. Check API Key.");
    }
  };

  const loadCase = async (index: number) => {
    setLoading(true);
    setError(null);
    try {
      const caseMeta = CASE_LIST[index];
      const data = await generateCaseContent(caseMeta.title, caseMeta.shortDesc);
      
      if (!data.petitioner) data.petitioner = { name: "Adv. K. Singh", role: "Petitioner Counsel", portraitId: 101, dialogue: "We seek justice for the fundamental rights of the citizen." };
      if (!data.respondent) data.respondent = { name: "S. Murthy", role: "Solicitor General", portraitId: 102, dialogue: "The state must maintain order and national security." };
      if (!data.witnesses) data.witnesses = [];
      
      setCurrentCaseData(data);
      changePhase(GamePhase.CASE_BRIEFING);
    } catch (e) {
      console.error(e);
      setError("Failed to load case data. The AI service might be busy.");
    } finally {
      setLoading(false);
    }
  };

  const triggerDeliberation = () => {
    playSound('click');
    setShowGavelAnimation(true);
  };

  const onGavelComplete = () => {
    setShowGavelAnimation(false);
    changePhase(GamePhase.JUDGMENT);
  };

  const handleJudgment = async (option: typeof JUDGMENT_OPTIONS[0]) => {
    playSound('gavel');
    setLoading(true);
    try {
      const outcome = await generateCaseOutcome(
        currentCaseData?.title || "Unknown Case",
        option.label,
        option.philosophy
      );
      
      setOutcomeData(outcome);
      setStats(prev => ({
        publicOpinion: Math.min(100, Math.max(0, prev.publicOpinion + outcome.statChanges.publicOpinion)),
        democracyIndex: Math.min(100, Math.max(0, prev.democracyIndex + outcome.statChanges.democracyIndex)),
        statePressure: Math.min(100, Math.max(0, prev.statePressure + outcome.statChanges.statePressure)),
        mediaNarrative: Math.min(100, Math.max(0, prev.mediaNarrative + outcome.statChanges.mediaNarrative)),
      }));

      changePhase(GamePhase.NATION_REACTION);
    } catch (e) {
      console.error(e);
      setError("Failed to generate judgment outcome.");
    } finally {
      setLoading(false);
    }
  };

  const nextCase = () => {
    playSound('paper');
    if (caseIndex + 1 >= CASE_LIST.length) {
      changePhase(GamePhase.GAME_OVER);
    } else {
      setCaseIndex(prev => prev + 1);
      loadCase(caseIndex + 1);
    }
  };

  // --- RENDERERS ---

  const renderHeader = () => (
    <div className="w-full bg-stone-900 border-b-4 border-amber-700 p-4 shadow-xl flex flex-col md:flex-row justify-between items-center z-50 relative">
      <div className="flex items-center gap-3 mb-4 md:mb-0">
        <div className="bg-amber-600 p-2 rounded-full shadow-lg border border-amber-400">
          <Scale className="text-stone-900" size={24} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-amber-500 font-serif tracking-wide">Supreme Court Chronicles</h1>
          <p className="text-xs text-stone-400 uppercase tracking-widest">Justice Arvind Deshmukh</p>
        </div>
      </div>
      
      {phase !== GamePhase.START_SCREEN && phase !== GamePhase.API_KEY_INPUT && (
        <div className="flex flex-wrap gap-4 md:gap-8 justify-center">
          <StatBar label="Public Opinion" value={stats.publicOpinion} icon={Users} color="bg-emerald-500" />
          <StatBar label="Democracy" value={stats.democracyIndex} icon={ShieldAlert} color="bg-blue-500" />
          <StatBar label="State Pressure" value={stats.statePressure} icon={Gavel} color="bg-red-500" />
          <StatBar label="Media Narrative" value={stats.mediaNarrative} icon={Newspaper} color="bg-purple-500" />
        </div>
      )}
    </div>
  );

  const renderStartScreen = () => (
    <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-stone-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-10"></div>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="z-10 max-w-2xl bg-stone-900/90 p-12 rounded-lg border-2 border-amber-600 shadow-2xl backdrop-blur-sm"
      >
        <Scale size={64} className="text-amber-500 mx-auto mb-6" />
        <h1 className="text-5xl md:text-6xl font-serif text-amber-500 mb-4 drop-shadow-md">Supreme Court Chronicles</h1>
        <h2 className="text-2xl text-stone-300 font-light mb-8 font-serif italic">India Edition</h2>
        <p className="text-stone-400 mb-8 leading-relaxed font-serif">
          The gavel is in your hand. The Constitution is your guide. 
          Defend the democracy from the shadows of power.
        </p>
        <Button onClick={() => changePhase(GamePhase.API_KEY_INPUT)} variant="gold" className="text-lg px-12 py-4">
          Enter Chambers
        </Button>
      </motion.div>
    </div>
  );

  const renderApiKeyInput = () => (
    <div className="flex flex-col items-center justify-center h-full text-center p-8 z-10 relative">
      <div className="max-w-md w-full bg-stone-800 p-8 rounded border border-stone-600 shadow-2xl">
        <h2 className="text-xl text-amber-500 mb-4 font-serif">Judicial Access Required</h2>
        <p className="text-sm text-stone-400 mb-6">Connect to the Gemini LLM engine to start the simulation.</p>
        <input 
          type="password" 
          value={apiKey} 
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="Gemini API Key"
          className="w-full bg-stone-900 border border-stone-700 rounded p-3 text-stone-200 mb-6 focus:outline-none focus:border-amber-500 font-mono"
        />
        <Button onClick={handleStartGame} variant="gold" className="w-full">
          Authenticate
        </Button>
      </div>
    </div>
  );

  const renderLoading = () => (
    <div className="flex flex-col items-center justify-center h-full z-10">
      <div className="w-16 h-16 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mb-4 shadow-[0_0_20px_rgba(217,119,6,0.5)]"></div>
      <p className="text-amber-500 font-serif animate-pulse text-sm tracking-widest uppercase">Consulting the Constitution...</p>
    </div>
  );

  const renderBriefing = () => {
    if (!currentCaseData) return null;
    return (
      <div className="max-w-4xl mx-auto w-full h-full flex flex-col p-4 md:p-8">
        <div className="flex justify-between items-center mb-6 border-b border-stone-700 pb-4">
          <div className="flex items-center gap-2 text-amber-500">
             <FileText size={20} />
             <span className="text-sm uppercase tracking-widest font-bold">Case Briefing #{caseIndex + 1}</span>
          </div>
        </div>

        <motion.div 
          initial={{ rotate: -1, scale: 0.95, opacity: 0 }}
          animate={{ rotate: 0.5, scale: 1, opacity: 1 }}
          className="bg-[#f2e8cf] text-stone-900 p-8 md:p-12 rounded shadow-2xl wood-texture flex-1 overflow-y-auto custom-scrollbar border-8 border-stone-900/5"
        >
          <h2 className="text-3xl font-serif font-bold text-stone-900 mb-6 border-b-2 border-stone-900 pb-2">{currentCaseData.title}</h2>
          <div className="font-serif text-lg leading-relaxed space-y-6">
            <p className="first-letter:text-5xl first-letter:font-bold first-letter:float-left first-letter:mr-2">
              {currentCaseData.summary}
            </p>
            <div className="mt-8 bg-stone-900/10 p-6 border-l-8 border-stone-900 rounded-r-lg">
              <h3 className="font-bold text-stone-800 uppercase text-xs mb-2 tracking-tighter">Constitutional Question</h3>
              <p className="italic font-medium text-stone-800">"{currentCaseData.legalQuestion}"</p>
            </div>
          </div>
        </motion.div>

        <div className="mt-8 flex justify-end gap-4">
           <Button onClick={() => changePhase(GamePhase.COURT_HEARING)} variant="gold" className="flex items-center gap-2 group">
             To Court Hall <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
           </Button>
        </div>
      </div>
    );
  };

  const renderHearing = () => {
    if (!currentCaseData) return null;
    const petitioner = currentCaseData.petitioner || { name: "Advocate", role: "Counsel", portraitId: 44, dialogue: "..." };
    const respondent = currentCaseData.respondent || { name: "Advocate", role: "Counsel", portraitId: 88, dialogue: "..." };
    const witnesses = currentCaseData.witnesses || [];

    return (
      <div className="max-w-6xl mx-auto w-full h-full grid grid-cols-1 md:grid-cols-2 gap-8 p-4 md:p-8 overflow-hidden">
        <div className="bg-stone-900 rounded-lg overflow-hidden border border-stone-700 shadow-2xl relative flex flex-col min-h-[450px]">
          {/* Audio Indicator */}
          <div className="absolute top-4 left-4 z-20 flex items-center gap-2 px-2 py-1 bg-stone-950/50 rounded border border-stone-800/50">
             <div className="flex gap-0.5 items-end h-3">
                <motion.div animate={{ height: [4, 12, 6] }} transition={{ repeat: Infinity, duration: 0.5 }} className="w-0.5 bg-amber-500/50" />
                <motion.div animate={{ height: [8, 4, 10] }} transition={{ repeat: Infinity, duration: 0.7 }} className="w-0.5 bg-amber-500/50" />
                <motion.div animate={{ height: [6, 10, 4] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-0.5 bg-amber-500/50" />
             </div>
             <span className="text-[8px] text-stone-500 uppercase tracking-widest font-mono font-bold">Ambient Active</span>
          </div>

          <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1555374018-13a8994ab246?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center grayscale pointer-events-none"></div>
          <div className="relative z-10 flex-1 p-6 flex flex-col justify-between">
            <div className="flex justify-center gap-6 mb-8 h-28">
               <AnimatePresence>
                 {witnesses.map((w, i) => (
                   <motion.div key={i} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center">
                     <div className="w-16 h-16 rounded-full border-2 border-amber-900/40 overflow-hidden shadow-lg bg-stone-800">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${w.portraitId || (500+i)}&backgroundColor=291d18&top=shortHair,longHair`} alt={w.name} className="w-full h-full" />
                     </div>
                     <span className="text-[9px] bg-stone-800 border border-stone-700 px-2 py-0.5 rounded text-stone-400 mt-2 uppercase">Witness</span>
                   </motion.div>
                 ))}
               </AnimatePresence>
            </div>
            <div className="flex justify-between items-end gap-2 md:gap-8">
               <CharacterPortrait character={petitioner} position="left" isCurrentSpeaker />
               <div className="mb-16 hidden md:block">
                  <div className="w-px h-24 bg-gradient-to-t from-stone-800 to-transparent"></div>
                  <div className="text-stone-700 font-serif italic text-xl -translate-x-1/2">vs</div>
               </div>
               <CharacterPortrait character={respondent} position="right" />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 overflow-hidden">
          <div className="flex-1 bg-stone-950 border border-stone-800 rounded-lg p-6 overflow-y-auto custom-scrollbar shadow-inner space-y-8">
             <div className="relative pl-6 border-l-4 border-blue-900">
                <div className="flex items-center gap-2 mb-2">
                   <User size={14} className="text-blue-500" />
                   <h3 className="text-blue-400 font-bold text-xs uppercase tracking-widest">Petitioner's Argument</h3>
                </div>
                <p className="font-serif text-stone-100 italic leading-relaxed text-lg">"{petitioner.dialogue}"</p>
             </div>
             <div className="relative pl-6 border-l-4 border-red-900">
                <div className="flex items-center gap-2 mb-2">
                   <User size={14} className="text-red-500" />
                   <h3 className="text-red-400 font-bold text-xs uppercase tracking-widest">Respondent's Defense</h3>
                </div>
                <p className="font-serif text-stone-100 italic leading-relaxed text-lg">"{respondent.dialogue}"</p>
             </div>
             {witnesses.length > 0 && (
               <div className="pt-6 border-t border-stone-800">
                 <h4 className="text-amber-500 text-[10px] uppercase font-bold tracking-widest mb-4 flex items-center gap-2">
                   <Volume2 size={12} /> Live Testimonies
                 </h4>
                 {witnesses.map((w, i) => (
                   <div key={i} className="mb-4 bg-stone-900/50 p-4 rounded border border-stone-800 hover:bg-stone-900 transition-colors">
                      <div className="flex items-center gap-3 mb-2">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${w.portraitId || (500+i)}`} alt="" className="w-8 h-8 rounded-full bg-stone-800" />
                        <span className="text-xs font-bold text-stone-400">{w.name} ({w.role})</span>
                      </div>
                      <p className="text-sm text-stone-200 font-serif leading-relaxed italic">"{w.dialogue}"</p>
                   </div>
                 ))}
               </div>
             )}
          </div>
          <div className="grid grid-cols-2 gap-4">
             <Button onClick={() => changePhase(GamePhase.EVIDENCE_ROOM)} variant="secondary" className="h-14">
               <Scroll size={16} className="inline mr-2" /> Evidence
             </Button>
             <Button onClick={triggerDeliberation} variant="gold" className="h-14">
               <Gavel size={16} className="inline mr-2" /> Deliberate
             </Button>
          </div>
        </div>
      </div>
    );
  };

  const renderEvidence = () => {
    if (!currentCaseData) return null;
    const evidence = currentCaseData.evidence || [];
    return (
      <div className="max-w-5xl mx-auto w-full p-4 md:p-8 flex flex-col h-full overflow-hidden">
        <div className="flex items-center gap-4 mb-8">
          <Button onClick={() => changePhase(GamePhase.COURT_HEARING)} variant="secondary">← Court</Button>
          <h2 className="text-2xl font-serif text-amber-500">Exhibit Room</h2>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pr-2 pb-8">
          {evidence.map((item, i) => (
            <motion.div 
              key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              onMouseEnter={() => playSound('hover')}
              className="bg-stone-900 border border-stone-700 p-6 rounded hover:border-amber-500 transition-all group flex flex-col shadow-lg"
            >
              <div className="bg-stone-800 w-12 h-12 flex items-center justify-center rounded mb-4 text-amber-500 shadow-inner group-hover:scale-110 transition-transform">
                {item.type === 'DOCUMENT' && <FileText />}
                {item.type === 'DIGITAL' && <AlertCircle />}
                {item.type === 'TESTIMONY' && <User />}
                {item.type === 'VIDEO' && <Play />}
              </div>
              <h3 className="text-lg font-bold text-stone-200 mb-2">{item.name}</h3>
              <p className="text-sm text-stone-400 font-serif leading-relaxed line-clamp-4">{item.description}</p>
              <div className="mt-auto pt-4 flex justify-end">
                <span className="text-[10px] text-stone-600 font-bold uppercase tracking-widest">{item.type}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  };

  const renderJudgment = () => (
    <div className="max-w-4xl mx-auto w-full flex flex-col items-center p-8 text-center h-full">
      <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5, delay: 0.2 }}>
        <Gavel size={64} className="text-amber-500 mb-6 drop-shadow-[0_0_15px_rgba(217,119,6,0.3)]" />
      </motion.div>
      <h2 className="text-3xl font-serif mb-2 text-stone-100">Justice Deshmukh, your decision?</h2>
      <p className="text-stone-400 mb-12 max-w-lg">History is written by the bold. Ensure your reasoning aligns with the spirit of the Republic.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
        {JUDGMENT_OPTIONS.map((option, i) => (
          <button
            key={i}
            onClick={() => handleJudgment(option)}
            onMouseEnter={() => playSound('hover')}
            className="bg-stone-900 border border-stone-700 p-8 rounded-lg text-left hover:bg-stone-800 hover:border-amber-600 hover:shadow-2xl transition-all group relative"
          >
            <div className="flex justify-between items-start mb-3">
               <h3 className="text-lg font-bold text-amber-500 group-hover:text-amber-400">{option.label}</h3>
               <Scale size={16} className="text-stone-700 group-hover:text-amber-600" />
            </div>
            <p className="text-sm text-stone-400 font-serif italic line-clamp-2">"{option.reasoning}"</p>
          </button>
        ))}
      </div>
      <Button onClick={() => changePhase(GamePhase.COURT_HEARING)} variant="secondary" className="mt-12">Re-examine Evidence</Button>
    </div>
  );

  const renderReaction = () => {
    if (!outcomeData) return null;
    return (
      <div className="max-w-3xl mx-auto w-full p-4 md:p-8 flex flex-col h-full overflow-hidden">
        <motion.div initial={{ y: 100, rotate: -5, opacity: 0 }} animate={{ y: 0, rotate: 1, opacity: 1 }} className="bg-stone-200 text-stone-900 p-8 md:p-12 shadow-2xl overflow-y-auto custom-scrollbar flex-1 border-stone-400 border">
          <div className="border-b-4 border-stone-900 mb-6 pb-2 text-center">
             <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter mb-1 font-serif">The Indian Gazette</h1>
             <div className="flex justify-between text-[10px] font-bold border-t border-b border-stone-900 py-1 px-4">
                <span>NEW DELHI</span><span>{new Date().toLocaleDateString()}</span><span>FREE PRESS</span>
             </div>
          </div>
          <h2 className="text-3xl md:text-4xl font-serif font-bold leading-tight mb-8 text-center italic">"{outcomeData.headline}"</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             <div className="md:col-span-2 font-serif text-justify text-sm leading-loose border-stone-400">
                <p className="first-letter:text-5xl first-letter:font-bold first-letter:mr-2 first-letter:float-left first-letter:text-stone-800">{outcomeData.article}</p>
                <div className="mt-8 border-t border-stone-300 pt-4 italic text-stone-500 text-xs text-right">— Staff Reporter</div>
             </div>
             <div className="space-y-4">
                <div className="bg-stone-800 text-stone-200 p-4 rounded shadow-lg">
                   <h4 className="font-bold text-[10px] uppercase mb-4 text-amber-500 tracking-widest border-b border-stone-700 pb-2">Impact Summary</h4>
                   <div className="space-y-3">
                      <div className="flex justify-between items-center"><span className="text-xs text-stone-400">Public Trust</span><span className={`text-xs font-bold ${outcomeData.statChanges.publicOpinion >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{outcomeData.statChanges.publicOpinion > 0 ? '+' : ''}{outcomeData.statChanges.publicOpinion}</span></div>
                      <div className="flex justify-between items-center"><span className="text-xs text-stone-400">Democracy</span><span className={`text-xs font-bold ${outcomeData.statChanges.democracyIndex >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{outcomeData.statChanges.democracyIndex > 0 ? '+' : ''}{outcomeData.statChanges.democracyIndex}</span></div>
                      <div className="flex justify-between items-center"><span className="text-xs text-stone-400">State Pressure</span><span className={`text-xs font-bold ${outcomeData.statChanges.statePressure >= 0 ? 'text-red-400' : 'text-emerald-400'}`}>{outcomeData.statChanges.statePressure > 0 ? '+' : ''}{outcomeData.statChanges.statePressure}</span></div>
                   </div>
                </div>
             </div>
          </div>
        </motion.div>
        <div className="mt-8 flex justify-center">
          <Button onClick={nextCase} variant="gold" className="text-lg px-12 group">Next Filing <ChevronRight className="inline ml-2 group-hover:translate-x-1 transition-transform" /></Button>
        </div>
      </div>
    );
  };

  const renderGameOver = () => {
    let title = "Retired Justice";
    let desc = "You served your term in the highest court of the land.";
    if (stats.democracyIndex > 85) { title = "Savior of the Republic"; desc = "Your legacy is one of unwavering commitment to civil liberties and the rule of law."; }
    else if (stats.statePressure > 85) { title = "Architect of Order"; desc = "You strengthened the state's foundations, often at the cost of individual dissent."; }
    else if (stats.publicOpinion < 30) { title = "The Ostracized Jurist"; desc = "Your rulings deeply alienated the common man, leading to widespread civil unrest."; }
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8 max-w-2xl mx-auto">
        <BookOpen size={64} className="text-amber-500 mb-8" />
        <h1 className="text-4xl font-serif text-amber-500 mb-4">Historical Record Sealed</h1>
        <h2 className="text-2xl text-stone-100 mb-4 italic">"{title}"</h2>
        <p className="text-stone-400 mb-12 leading-relaxed">{desc}</p>
        <div className="w-full grid grid-cols-2 gap-4 mb-12">
           <div className="bg-stone-900 p-6 border border-stone-800 rounded"><p className="text-[10px] text-stone-600 uppercase font-bold mb-1">Civil Liberties</p><p className="text-2xl font-bold text-blue-500">{Math.round(stats.democracyIndex)}%</p></div>
           <div className="bg-stone-900 p-6 border border-stone-800 rounded"><p className="text-[10px] text-stone-600 uppercase font-bold mb-1">Public Approval</p><p className="text-2xl font-bold text-emerald-500">{Math.round(stats.publicOpinion)}%</p></div>
        </div>
        <Button onClick={() => { playSound('click'); window.location.reload(); }} variant="primary" className="px-12">New Tenure</Button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-200 flex flex-col font-sans selection:bg-amber-500/30 overflow-hidden">
      {renderHeader()}
      <main className="flex-1 overflow-hidden relative flex flex-col wood-texture">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.6)_100%)]"></div>
        <div className="relative z-10 flex-1 flex flex-col overflow-hidden">
          {loading && <div className="absolute inset-0 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center z-50">{renderLoading()}</div>}
          <AnimatePresence>{showGavelAnimation && <GavelStrikeEffect onComplete={onGavelComplete} />}</AnimatePresence>
          {error && (
            <div className="absolute inset-0 bg-stone-950/95 flex items-center justify-center z-50 p-8">
              <div className="bg-red-900/10 border border-red-900/50 p-10 rounded-lg max-w-lg text-center shadow-2xl backdrop-blur-md">
                <AlertCircle className="mx-auto text-red-500 mb-4" size={48} />
                <h3 className="text-2xl text-stone-100 mb-4 font-serif">Constitutional Crisis</h3>
                <p className="text-stone-400 mb-8 leading-relaxed font-mono text-sm">{error}</p>
                <Button onClick={() => { playSound('click'); window.location.reload(); }} variant="danger" className="w-full py-4">Re-seat the Court</Button>
              </div>
            </div>
          )}
          <AnimatePresence mode="wait">
            <motion.div key={phase} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="flex-1 flex flex-col overflow-hidden">
              {phase === GamePhase.START_SCREEN && renderStartScreen()}
              {phase === GamePhase.API_KEY_INPUT && renderApiKeyInput()}
              {phase === GamePhase.CASE_BRIEFING && renderBriefing()}
              {phase === GamePhase.COURT_HEARING && renderHearing()}
              {phase === GamePhase.EVIDENCE_ROOM && renderEvidence()}
              {phase === GamePhase.JUDGMENT && renderJudgment()}
              {phase === GamePhase.NATION_REACTION && renderReaction()}
              {phase === GamePhase.GAME_OVER && renderGameOver()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      <footer className="bg-stone-900 border-t border-stone-800 p-2 text-center text-[10px] text-stone-600 font-mono tracking-widest uppercase">Judiciary Simulation Engine v1.2 | Indian Legal Code Integrated</footer>
    </div>
  );
};

export default App;
