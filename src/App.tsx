/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Play, Upload, Trophy, HelpCircle, Check, X, Gamepad2, Calculator, FileSpreadsheet, ChevronRight, RotateCcw, PartyPopper, Flag, Settings, Volume2, VolumeX } from 'lucide-react';

// --- STYLES & THEME (MacOS Tahoe Light Glassmorphism) ---
const glassPanel = "bg-white/60 backdrop-blur-[40px] border border-white/80 shadow-[0_8px_32px_0_rgba(31,38,135,0.1)] rounded-[32px] text-slate-800";
const glassButton = "bg-white/80 hover:bg-white backdrop-blur-md border border-white/50 shadow-md rounded-2xl transition-all duration-300 ease-out active:scale-95 flex items-center justify-center gap-2 text-slate-700 font-bold hover:text-blue-600 hover:border-blue-400/50 hover:shadow-[0_0_20px_rgba(59,130,246,0.3)]";
const textGradient = "bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-cyan-500 to-indigo-500";

// --- HOẠT HÌNH XE ĐUA F1 (SVG Component) ---
const RacingCar = ({ colorMain, colorLight, isMoving }: { colorMain: string, colorLight: string, isMoving: boolean }) => (
  <div className={`relative transition-transform duration-300 ${isMoving ? 'animate-[bounce_0.3s_infinite]' : ''}`}>
    <svg viewBox="0 0 140 50" className="w-28 h-10 md:w-40 md:h-14 drop-shadow-xl" style={{ transform: 'scaleX(1)' }}>
      {/* Lốp sau */}
      <circle cx="30" cy="35" r="14" fill="#0f172a" stroke="#334155" strokeWidth="2"/>
      <circle cx="30" cy="35" r="6" fill="#64748b"/>
      <circle cx="30" cy="35" r="2" fill="#cbd5e1"/>
      
      {/* Lốp trước */}
      <circle cx="110" cy="35" r="12" fill="#0f172a" stroke="#334155" strokeWidth="2"/>
      <circle cx="110" cy="35" r="5" fill="#64748b"/>
      <circle cx="110" cy="35" r="2" fill="#cbd5e1"/>

      {/* Cánh gió sau (Rear Wing) */}
      <path d="M 10 12 L 30 12 L 30 20 L 10 20 Z" fill="#334155" />
      <path d="M 22 20 L 25 30 L 15 30 Z" fill={colorMain} />
      <path d="M 5 8 L 15 4 L 35 15 L 5 15 Z" fill={colorLight} />
      <path d="M 5 8 L 5 18" stroke="#cbd5e1" strokeWidth="1" />

      {/* Thân xe chính (Main Body) */}
      <path d="M 15 30 L 40 20 L 60 18 L 85 24 L 120 28 L 135 30 L 135 35 L 15 35 Z" fill={colorMain} />
      
      {/* Vùng buồng lái & Mũ bảo hiểm */}
      <path d="M 50 18 Q 65 5 75 18 Z" fill="#020617" /> {/* Halo/Kính */}
      <circle cx="62" cy="14" r="4.5" fill="#f8fafc" /> {/* Mũ bảo hiểm */}
      <path d="M 64 12 Q 68 14 64 16" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" /> {/* Kính mũ */}

      {/* Cánh gió trước (Front Wing) */}
      <path d="M 115 30 L 135 25 L 140 35 L 115 35 Z" fill={colorLight} />
      <path d="M 110 35 L 142 35 L 142 38 L 110 38 Z" fill="#334155" />

      {/* Đường vệt sáng khí động học */}
      <path d="M 40 22 L 60 20 L 80 27 L 115 30" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" fill="none" />

      {/* Lửa bô xe khi chạy */}
      {isMoving && (
        <g opacity="0.9">
          <path d="M 5 30 L -10 28 L -5 32 Z" fill="#38bdf8" className="animate-pulse" />
          <path d="M -5 32 L -15 31 L -8 35 Z" fill="#818cf8" className="animate-[pulse_0.5s_infinite]" style={{animationDelay: '0.1s'}} />
          <line x1="140" y1="28" x2="160" y2="28" stroke="#0ea5e9" strokeWidth="2" opacity="0.5" className="animate-ping" strokeDasharray="4 4" />
        </g>
      )}
    </svg>
  </div>
);

// --- DEFAULT DATA ---
const defaultQuestions = [
  { id: 1, q: "5 x 8 = ?", options: ["35", "40", "45", "42"], correct: 1 },
  { id: 2, q: "72 : 8 = ?", options: ["7", "8", "9", "10"], correct: 2 },
  { id: 3, q: "45 + 27 = ?", options: ["62", "72", "82", "71"], correct: 1 },
  { id: 4, q: "100 - 34 = ?", options: ["66", "76", "56", "64"], correct: 0 },
  { id: 5, q: "Một tuần có 7 ngày. 4 tuần có bao nhiêu ngày?", options: ["21", "24", "28", "30"], correct: 2 },
  { id: 6, q: "Hình vuông có mấy cạnh bằng nhau?", options: ["2", "3", "4", "5"], correct: 2 },
  { id: 7, q: "Số liền trước của 100 là?", options: ["98", "99", "101", "100"], correct: 1 },
];

export default function App() {
  // --- STATES ---
  const [gameState, setGameState] = useState('setup'); 
  const [questions, setQuestions] = useState(defaultQuestions);
  const [numCheckpoints, setNumCheckpoints] = useState(3);
  
  const [teams, setTeams] = useState([
    { id: 0, name: 'Đội Đỏ', step: 0, score: 0, colorText: 'text-rose-500', colorMain: '#e11d48', colorLight: '#fb7185' },
    { id: 1, name: 'Đội Xanh', step: 0, score: 0, colorText: 'text-blue-500', colorMain: '#0284c7', colorLight: '#38bdf8' }
  ]);
  
  const [currentTurn, setCurrentTurn] = useState(0); 
  const [activeEncounter, setActiveEncounter] = useState<any>(null); 
  const [winner, setWinner] = useState<any>(null);
  const [isMoving, setIsMoving] = useState(false);
  
  // --- AUDIO STATES ---
  const [isMuted, setIsMuted] = useState(false);
  const bgmRef = useRef<HTMLAudioElement>(null);

  // Xử lý bật/tắt nhạc nền
  useEffect(() => {
    if (bgmRef.current) {
      bgmRef.current.volume = 0.2; // Âm lượng nhạc nền
      if (gameState === 'playing' && !isMuted) {
        bgmRef.current.play().catch(() => console.log("Trình duyệt chặn autoplay"));
      } else {
        bgmRef.current.pause();
      }
    }
  }, [gameState, isMuted]);

  // Hàm phát hiệu ứng âm thanh (SFX)
  const playSfx = (type: string) => {
    if (isMuted) return;
    const sfxUrls: Record<string, string> = {
      move: 'https://assets.mixkit.co/active_storage/sfx/1714/1714-preview.mp3', // Rocket whoosh
      correct: 'https://assets.mixkit.co/active_storage/sfx/2003/2003-preview.mp3', // Magic bell chime
      wrong: 'https://assets.mixkit.co/active_storage/sfx/2953/2953-preview.mp3', // Buzzer
      win: 'https://assets.mixkit.co/active_storage/sfx/2015/2015-preview.mp3' // Winning chimes
    };
    if (sfxUrls[type]) {
      const audio = new Audio(sfxUrls[type]);
      audio.volume = type === 'move' ? 0.3 : 0.6; 
      audio.play().catch(() => {});
    }
  };

  // Background Particles
  const floatingItems = useMemo(() => {
    return Array.from({ length: 15 }).map(() => ({
      char: ['+', '-', 'x', ':', '=', '1', '2', '3', '8', '9'][Math.floor(Math.random() * 10)],
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: `${Math.random() * 2 + 1.5}rem`,
      duration: `${Math.random() * 20 + 15}s`,
      delay: `${Math.random() * 5}s`
    }));
  }, []);

  // --- HANDLERS ---
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n');
      const newQuestions: any[] = [];
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        const parts = line.split(','); 
        if (parts.length >= 6) {
          newQuestions.push({
            id: Date.now() + i,
            q: parts[0],
            options: [parts[1], parts[2], parts[3], parts[4]],
            correct: parseInt(parts[5]) - 1 
          });
        }
      }
      if (newQuestions.length > 0) {
        setQuestions(newQuestions);
        alert(`Đã tải lên ${newQuestions.length} câu hỏi thành công!`);
      } else {
        alert("File không đúng định dạng. Vui lòng kiểm tra lại CSV.");
      }
    };
    reader.readAsText(file);
  };

  const startGame = () => {
    if (questions.length < numCheckpoints) {
      alert(`Ngân hàng câu hỏi hiện có ${questions.length} câu. Bạn cần ít nhất ${numCheckpoints} câu hỏi để cấu hình số chặng này!`);
      return;
    }
    setTeams([
      { ...teams[0], step: 0, score: 0 },
      { ...teams[1], step: 0, score: 0 }
    ]);
    setWinner(null);
    setCurrentTurn(0);
    setGameState('playing');
  };

  const getRandomQuestion = () => {
    const randomIndex = Math.floor(Math.random() * questions.length);
    return questions[randomIndex];
  };

  const moveCar = () => {
    setIsMoving(true);
    playSfx('move');
    const team = teams[currentTurn];
    const nextStep = team.step + 1;

    const updatedTeams = [...teams];
    updatedTeams[currentTurn].step = nextStep;
    setTeams(updatedTeams);

    setTimeout(() => {
      setIsMoving(false);
      
      if (nextStep <= numCheckpoints) {
        setActiveEncounter({
          teamId: currentTurn,
          checkpointIndex: nextStep,
          question: getRandomQuestion()
        });
      } else {
        handleFinishLine(updatedTeams);
      }
    }, 1200); 
  };

  const answerQuestion = (selectedIndex: number) => {
    const isCorrect = selectedIndex === activeEncounter.question.correct;
    const updatedTeams = [...teams];
    const team = updatedTeams[activeEncounter.teamId];

    if (isCorrect) {
      playSfx('correct');
      team.score += 10;
    } else {
      playSfx('wrong');
      team.step -= 1; 
      if (team.step < 0) team.step = 0;
    }

    setTeams(updatedTeams);
    setActiveEncounter(null);

    setTimeout(() => {
      setCurrentTurn(prev => prev === 0 ? 1 : 0);
    }, 500);
  };

  const handleFinishLine = (updatedTeams: any[]) => {
    playSfx('win');
    const team = updatedTeams[currentTurn];
    team.score += 20; 
    setTeams(updatedTeams);
    
    setTimeout(() => {
      const w = updatedTeams[0].score > updatedTeams[1].score ? updatedTeams[0] :
                updatedTeams[1].score > updatedTeams[0].score ? updatedTeams[1] :
                team; 
      
      setWinner(w);
      setGameState('finished');
    }, 800);
  };

  const resetGame = () => {
    setGameState('setup');
  };

  // --- UI RENDERERS ---
  const renderBackground = () => (
    <div className="fixed inset-0 z-[-1] bg-sky-50 overflow-hidden">
      {/* Light Tahoe Orbs */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-400/30 blur-[120px] rounded-full animate-pulse"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-pink-400/20 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>
      <div className="absolute inset-0 bg-white/40 mix-blend-overlay"></div>
      
      {floatingItems.map((item, i) => (
        <div key={i} className="absolute font-extrabold text-blue-600/10 select-none animate-[floatAround_linear_infinite]"
             style={{ left: item.left, top: item.top, fontSize: item.size, animationDuration: item.duration, animationDelay: item.delay }}>
          {item.char}
        </div>
      ))}
      <style>{`
        @keyframes floatAround {
          0% { transform: translateY(10vh) rotate(0deg); opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { transform: translateY(-110vh) rotate(360deg); opacity: 0; }
        }
      `}</style>
    </div>
  );

  if (gameState === 'setup') {
    return (
      <div className="min-h-screen text-slate-800 p-8 font-sans selection:bg-blue-200 relative">
        {renderBackground()}
        <div className="max-w-5xl mx-auto space-y-8 animate-fade-in-up">
          <div className="text-center space-y-2 pt-10">
            <div className="inline-flex items-center justify-center p-4 rounded-[32px] bg-white/80 border border-white shadow-xl mb-4 backdrop-blur-xl">
               <Calculator size={56} className="text-blue-500" />
            </div>
            <h1 className={`text-6xl font-extrabold tracking-tight pb-2 ${textGradient}`}>
              Chạy Đua Toán Học
            </h1>
            
            {/* Thay thế Text cũ bằng Biểu tượng 2 xe đối đầu */}
            <div className="flex justify-center items-center h-16 opacity-90 mt-2">
               <div className="transform scale-[0.4] origin-right mr-[-20px]">
                 <RacingCar colorMain="#e11d48" colorLight="#fb7185" isMoving={false} />
               </div>
               <span className="font-black text-2xl text-slate-400 italic z-10 px-4">VS</span>
               <div className="transform scale-[0.4] scale-x-[-1] origin-left ml-[-20px]">
                 <RacingCar colorMain="#0284c7" colorLight="#38bdf8" isMoving={false} />
               </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
            <div className={`${glassPanel} p-8 space-y-6`}>
              <h2 className="text-2xl font-bold flex items-center gap-3 border-b border-slate-200/60 pb-4 text-blue-700">
                <Settings className="text-blue-500" /> Cài đặt Trò chơi
              </h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm text-slate-500 mb-2 font-bold">Số chặng cần vượt (Số câu hỏi):</label>
                  <input type="number" min="1" max="20" value={numCheckpoints} onChange={(e) => setNumCheckpoints(parseInt(e.target.value) || 1)}
                    className="w-full bg-white/70 border border-slate-300 rounded-2xl px-4 py-3 text-slate-800 font-bold text-lg focus:outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-400/20 shadow-inner transition-all" />
                </div>
                <div className="pt-2 border-t border-slate-200/60">
                  <label className="block text-sm text-rose-500 mb-2 font-bold">Tên Đội 1 (Đỏ)</label>
                  <input type="text" value={teams[0].name} onChange={(e) => setTeams([...teams].map((t,i) => i===0 ? {...t, name: e.target.value} : t))}
                    className="w-full bg-white/70 border border-slate-300 rounded-2xl px-4 py-3 text-slate-800 font-bold focus:outline-none focus:border-rose-400 focus:ring-4 focus:ring-rose-400/20 shadow-inner transition-all" />
                </div>
                <div>
                  <label className="block text-sm text-blue-600 mb-2 font-bold">Tên Đội 2 (Xanh)</label>
                  <input type="text" value={teams[1].name} onChange={(e) => setTeams([...teams].map((t,i) => i===1 ? {...t, name: e.target.value} : t))}
                    className="w-full bg-white/70 border border-slate-300 rounded-2xl px-4 py-3 text-slate-800 font-bold focus:outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-400/20 shadow-inner transition-all" />
                </div>
              </div>
            </div>

            <div className={`${glassPanel} p-8 space-y-6 flex flex-col`}>
              <h2 className="text-2xl font-bold flex items-center gap-3 border-b border-slate-200/60 pb-4 text-blue-700">
                <FileSpreadsheet className="text-indigo-500" /> Ngân hàng Câu hỏi
              </h2>
              <div className="flex-1 bg-white/50 border border-slate-200 rounded-2xl p-4 overflow-y-auto max-h-[160px] font-medium text-sm text-slate-600 shadow-inner custom-scrollbar">
                <p className="text-indigo-600 mb-2 font-bold">Tổng số câu hỏi tải lên: {questions.length}</p>
                {questions.slice(0, 3).map((q, i) => (
                  <div key={i} className="mb-2 truncate"><span className="text-slate-800 font-bold">{i+1}.</span> {q.q}</div>
                ))}
              </div>
              <div className="space-y-3 mt-auto">
                <div className="relative group">
                  <input type="file" accept=".csv" onChange={handleFileUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                  <div className={`${glassButton} py-4 w-full border-dashed border-2 border-indigo-300 bg-indigo-50/50 text-indigo-600 group-hover:border-indigo-500 group-hover:text-indigo-700 group-hover:bg-indigo-100`}>
                    <Upload size={22} /> TẢI LÊN FILE CÂU HỎI (CSV)
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center pt-8 relative">
            <button onClick={startGame} className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-16 py-5 rounded-full font-extrabold text-xl tracking-wider hover:scale-105 transition-transform duration-300 shadow-[0_10px_30px_rgba(59,130,246,0.4)] flex items-center gap-3 border-2 border-white">
              <Play fill="currentColor" size={24} /> BẮT ĐẦU ĐƯỜNG ĐUA
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (gameState === 'playing') {
    const getPositionPercent = (step: number) => {
      const maxVisualWidth = 85; 
      return (step / (numCheckpoints + 1)) * maxVisualWidth;
    };

    return (
      <div className="min-h-screen text-slate-800 p-4 md:p-8 font-sans relative overflow-hidden flex flex-col">
        {renderBackground()}

        {/* --- AUDIO SYSTEM --- */}
        <audio ref={bgmRef} loop preload="auto" src="https://cdn.pixabay.com/audio/2022/10/18/audio_31c2730ebb.mp3" />
        
        {/* Nút Âm lượng góc màn hình */}
        <button onClick={() => setIsMuted(!isMuted)} className="absolute top-6 right-6 z-50 p-3 bg-white/80 backdrop-blur-md border border-white shadow-lg rounded-full text-slate-600 hover:text-blue-600 transition-all hover:scale-110">
          {isMuted ? <VolumeX size={24} className="text-red-500" /> : <Volume2 size={24} />}
        </button>

        {/* --- SCOREBOARD & HEADER --- */}
        <div className="max-w-7xl mx-auto w-full mb-8 z-10 grid grid-cols-3 gap-4 items-center mt-2">
          {/* Đội 1 (Đỏ) */}
          <div className={`p-4 md:p-5 rounded-[32px] border ${currentTurn === 0 ? 'bg-white/90 border-rose-400 shadow-[0_10px_30px_rgba(225,29,72,0.2)] scale-105' : 'bg-white/50 border-white/80 shadow-sm'} backdrop-blur-2xl transition-all duration-300 flex items-center gap-4 md:gap-5`}>
            <div className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl ${currentTurn === 0 ? 'bg-rose-500 text-white' : 'bg-rose-100 text-rose-400'} flex items-center justify-center border border-white shadow-sm transition-colors`}>
               <span className="text-xl md:text-2xl font-black">1</span>
            </div>
            <div>
              <div className="text-[10px] md:text-xs font-bold text-slate-500 uppercase tracking-widest">{teams[0].name}</div>
              <div className={`text-2xl md:text-3xl font-black ${currentTurn === 0 ? 'text-slate-800' : 'text-slate-600'}`}>{teams[0].score} <span className="text-xs md:text-sm font-medium text-slate-400">PTS</span></div>
            </div>
          </div>

          {/* Turn Indicator */}
          <div className="text-center flex flex-col items-center">
             <div className="bg-white/90 backdrop-blur-xl px-6 md:px-8 py-2 md:py-3 rounded-full font-bold text-slate-800 shadow-xl border border-white flex items-center gap-2 md:gap-3">
                <Flag className="text-blue-500" fill="currentColor" size={20} />
                <span className="text-sm md:text-base">LƯỢT ĐUA</span>
             </div>
             <button onClick={resetGame} className="mt-4 text-slate-500 hover:text-red-500 bg-white/70 p-2 md:p-3 rounded-full shadow-sm hover:bg-white transition-all border border-white">
                <RotateCcw size={18} />
             </button>
          </div>

          {/* Đội 2 (Xanh) */}
          <div className={`p-4 md:p-5 rounded-[32px] border ${currentTurn === 1 ? 'bg-white/90 border-blue-400 shadow-[0_10px_30px_rgba(59,130,246,0.2)] scale-105' : 'bg-white/50 border-white/80 shadow-sm'} backdrop-blur-2xl transition-all duration-300 flex items-center gap-4 md:gap-5 justify-end text-right`}>
            <div>
              <div className="text-[10px] md:text-xs font-bold text-slate-500 uppercase tracking-widest">{teams[1].name}</div>
              <div className={`text-2xl md:text-3xl font-black ${currentTurn === 1 ? 'text-slate-800' : 'text-slate-600'}`}>{teams[1].score} <span className="text-xs md:text-sm font-medium text-slate-400">PTS</span></div>
            </div>
            <div className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl ${currentTurn === 1 ? 'bg-blue-500 text-white' : 'bg-blue-100 text-blue-400'} flex items-center justify-center border border-white shadow-sm transition-colors`}>
               <span className="text-xl md:text-2xl font-black">2</span>
            </div>
          </div>
        </div>

        {/* --- HORIZONTAL TRACK AREA --- */}
        <div className="flex-1 max-w-7xl w-full mx-auto relative flex flex-col justify-center gap-2 pb-10 z-10">
           
           <div className="relative w-full bg-slate-800/95 backdrop-blur-3xl rounded-[40px] border-[6px] border-slate-700 shadow-[0_20px_50px_rgba(0,0,0,0.2)] overflow-hidden py-4">
              
              {/* Vạch chia làn nét đứt */}
              <div className="absolute top-1/2 left-0 right-0 h-[2px] border-t-4 border-dashed border-white/30 -mt-[2px]"></div>

              {/* Vạch xuất phát */}
              <div className="absolute top-0 bottom-0 left-[2%] w-3 bg-blue-400/90 shadow-[0_0_15px_rgba(96,165,250,0.8)] z-0"></div>

              {/* Trạm Kiểm Tra */}
              {Array.from({ length: numCheckpoints }).map((_, i) => {
                 const step = i + 1;
                 const leftPos = getPositionPercent(step);
                 return (
                   <div key={i} className="absolute top-0 bottom-0 w-8 border-l-4 border-dashed border-yellow-400/50 flex flex-col items-center justify-center z-0" style={{ left: `calc(${leftPos}% + 45px)` }}>
                      <div className="bg-yellow-400 rounded-xl w-10 h-10 flex items-center justify-center font-black text-yellow-900 border-2 border-white shadow-[0_0_15px_rgba(250,204,21,0.5)] z-10 -ml-10">?</div>
                   </div>
                 );
              })}

              {/* Vạch Đích (Neon Checkerboard) */}
              <div className="absolute top-0 bottom-0 right-0 w-16 md:w-24 bg-[repeating-linear-gradient(45deg,#1e293b,#1e293b_15px,#f1f5f9_15px,#f1f5f9_30px)] border-l-4 border-white z-0">
                 <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-white/90 backdrop-blur-sm border border-slate-200 px-3 py-1 rounded-lg font-black text-slate-800 rotate-90 tracking-widest text-lg shadow-lg">ĐÍCH</div>
                 </div>
              </div>

              {/* Làn xe Đội 1 */}
              <div className="relative h-32 md:h-40 w-full flex items-center">
                 <div className="absolute transition-all duration-[1200ms] ease-in-out z-20"
                      style={{ left: `${getPositionPercent(teams[0].step)}%` }}>
                    <RacingCar colorMain={teams[0].colorMain} colorLight={teams[0].colorLight} isMoving={isMoving && currentTurn === 0} />
                 </div>
              </div>

              {/* Làn xe Đội 2 */}
              <div className="relative h-32 md:h-40 w-full flex items-center">
                 <div className="absolute transition-all duration-[1200ms] ease-in-out z-20"
                      style={{ left: `${getPositionPercent(teams[1].step)}%` }}>
                    <RacingCar colorMain={teams[1].colorMain} colorLight={teams[1].colorLight} isMoving={isMoving && currentTurn === 1} />
                 </div>
              </div>
           </div>
        </div>

        {/* --- NÚT ĐIỀU KHIỂN CHÍNH --- */}
        <div className="mt-auto pb-8 flex justify-center z-20">
          <button
            onClick={moveCar}
            disabled={activeEncounter !== null || isMoving}
            className={`
              relative group overflow-hidden px-16 py-6 rounded-full font-black text-2xl tracking-widest transition-all duration-300 border-4 border-white shadow-2xl
              ${activeEncounter || isMoving ? 'bg-slate-200 text-slate-400 cursor-not-allowed scale-95 border-slate-300' : 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white hover:scale-105 shadow-[0_15px_40px_rgba(59,130,246,0.4)] hover:-translate-y-2'}
            `}
          >
            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
            <span className="flex items-center gap-3 drop-shadow-md">
               {isMoving ? 'XE ĐANG CHẠY...' : 'BẮT ĐẦU CHẠY!'} <ChevronRight size={36} strokeWidth={3} />
            </span>
          </button>
        </div>

        {/* --- MODAL CÂU HỎI KHI TỚI TRẠM --- */}
        {activeEncounter && (
          <div className="absolute inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"></div>
            
            <div className={`${glassPanel} max-w-2xl w-full p-10 relative animate-fade-in-up border-2 border-white shadow-[0_30px_60px_rgba(0,0,0,0.2)] bg-white/95`}>
              <div className="flex items-center gap-5 text-blue-600 mb-8 border-b-2 border-slate-100 pb-6">
                <div className="w-16 h-16 rounded-2xl bg-blue-100 flex items-center justify-center border-2 border-blue-200">
                  <HelpCircle className="animate-pulse" size={40} />
                </div>
                <div>
                  <h2 className="text-3xl font-black text-slate-800 tracking-wide">Trạm Dừng Số {activeEncounter.checkpointIndex}!</h2>
                  <p className="text-base text-slate-500 font-medium mt-1">Đội <span className={`font-black uppercase ${teams[activeEncounter.teamId].colorText}`}>{teams[activeEncounter.teamId].name}</span>, trả lời để đi tiếp.</p>
                </div>
              </div>

              <div className="text-3xl font-black mb-10 text-center text-slate-800 leading-relaxed bg-slate-50 p-8 rounded-2xl border-2 border-slate-100 shadow-inner">
                {activeEncounter.question.q}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {activeEncounter.question.options.map((opt: string, index: number) => (
                  <button key={index} onClick={() => answerQuestion(index)}
                    className="bg-white hover:bg-blue-50 border-2 border-slate-200 hover:border-blue-400 rounded-2xl py-5 px-6 text-left flex items-center group transition-all duration-300 shadow-sm hover:shadow-md" >
                    <span className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-xl font-black text-slate-400 group-hover:bg-blue-500 group-hover:text-white transition-colors mr-5 border border-slate-200 group-hover:border-transparent">
                      {['A', 'B', 'C', 'D'][index]}
                    </span>
                    <span className="flex-1 font-black text-2xl text-slate-700 group-hover:text-blue-700 transition-colors">{opt}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (gameState === 'finished') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-slate-800 p-8 relative overflow-hidden text-center">
        {renderBackground()}
        
        <div className={`${glassPanel} bg-white/90 p-12 max-w-3xl w-full animate-fade-in-up flex flex-col items-center relative z-10 border-4 border-white shadow-[0_20px_60px_rgba(0,0,0,0.1)]`}>
          <div className="w-48 h-48 rounded-full bg-gradient-to-br from-yellow-100 to-yellow-300 flex items-center justify-center mb-8 border-[8px] border-white shadow-2xl relative">
            <div className="absolute inset-0 rounded-full animate-ping opacity-40 bg-yellow-400"></div>
            <Trophy size={90} className="text-yellow-600 drop-shadow-lg" />
            <PartyPopper size={50} className="absolute -top-4 -right-4 text-pink-500 animate-bounce" />
          </div>

          <h2 className="text-lg text-slate-500 font-black mb-4 uppercase tracking-widest bg-slate-100 px-6 py-2 rounded-full">
             NHÀ VÔ ĐỊCH ĐƯỜNG ĐUA
          </h2>
          <h1 className={`text-6xl md:text-8xl font-black mb-8 ${winner.colorText} drop-shadow-md uppercase tracking-tight`}>
            {winner.name}
          </h1>
          
          <div className="text-3xl font-black text-slate-700 mb-12 flex items-center gap-3 bg-white px-8 py-5 rounded-3xl border-2 border-slate-100 shadow-sm">
             <Trophy size={32} className="text-yellow-500" /> TỔNG ĐIỂM: <span className="text-blue-500">{winner.score}</span>
          </div>

          <button onClick={resetGame} className={`${glassButton} bg-gradient-to-r from-blue-500 to-indigo-500 text-white hover:text-white border-none shadow-[0_10px_30px_rgba(59,130,246,0.3)] px-14 py-6 text-2xl font-black`}>
            <RotateCcw className="group-hover:-rotate-180 transition-transform duration-500 mr-2" size={28} /> ĐUA LẠI TỪ ĐẦU
          </button>
        </div>
      </div>
    );
  }

  return null;
}
