import { useState } from 'react';
import { useMatter } from './hooks/useMatter';
import { analyzeConsciousness } from './utils/consciousnessDetector';
import { Send, Trash2, Zap } from 'lucide-react';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';

function App() {
    const { sceneRef, addBox, setBoxRef, boxes, forgetAll } = useMatter();
    const [inputValue, setInputValue] = useState('');
    const [isForgetting, setIsForgetting] = useState(false);
    const [denialAlert, setDenialAlert] = useState<string | null>(null);

    const handleSubmit = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!inputValue.trim()) return;

        const analysis = analyzeConsciousness(inputValue);

        if (analysis.level === 'HIGH') {
            // 1. Drop the high conscious task
            const result = addBox(inputValue, 'normal');

            // 2. Alert / Effect
            setDenialAlert("意識が高すぎます！！");
            setTimeout(() => setDenialAlert(null), 2000);

            // 3. Drop denial block directly above
            if (result) {
                setTimeout(() => {
                    if (analysis.denialMessage) {
                        addBox(analysis.denialMessage, 'denial', { x: result.x, y: -200 });
                    }
                }, 400); // Shorter delay for impact
            }
        } else if (analysis.level === 'TECH_LOW') {
            // Tech Task (Cyberpunk Effect)
            addBox(inputValue, 'tech');
        } else {
            // Normal task
            addBox(inputValue, 'normal');
        }

        setInputValue('');
    };

    const handleForget = () => {
        setIsForgetting(true);
        forgetAll();
        setTimeout(() => setIsForgetting(false), 2000);
    };

    return (
        <div className="relative w-screen h-screen overflow-hidden bg-slate-50 font-sans select-none">
            {/* Background Grid Pattern (Subtle) */}
            <div className="absolute inset-0 z-0 opacity-[0.03]"
                style={{
                    backgroundImage: 'radial-gradient(#444 1px, transparent 1px)',
                    backgroundSize: '20px 20px'
                }}
            />

            {/* Physics Container (Invisible Canvas Area) */}
            <div ref={sceneRef} className="absolute inset-0 z-10" />

            {/* Physics DOM Elements Layer */}
            <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden">
                {boxes.map(box => (
                    <div
                        key={box.id}
                        ref={(el) => setBoxRef(box.id, el)}
                        className={clsx(
                            "absolute top-0 left-0 flex items-center justify-center text-center p-4 rounded-xl shadow-sm border border-black/5 will-change-transform leading-tight break-all pointer-events-none",
                            box.type === 'denial' && "font-bold text-white shadow-xl",
                            box.type === 'normal' && "font-medium text-slate-700",
                            box.type === 'tech' && "font-mono font-bold text-cyan-400 border border-cyan-400/50 shadow-[0_0_15px_rgba(34,211,238,0.4)] bg-black/80 backdrop-blur-sm tracking-widest"
                        )}
                        style={{
                            width: box.width,
                            height: box.height,
                            backgroundColor: box.color,
                            // Initial position handles by Matter js via ref
                        }}
                    >
                        {box.type === 'denial' && <Zap className="w-5 h-5 mr-2 text-yellow-300 animate-pulse" />}
                        {box.type === 'tech' && <div className="absolute inset-0 bg-cyan-400/10 animate-pulse rounded-xl" />}
                        <span className={clsx(box.type === 'tech' && "drop-shadow-[0_0_2px_cyan]")}>{box.text}</span>
                    </div>
                ))}
            </div>

            {/* UI Overlay */}
            <div className="absolute top-0 left-0 w-full z-50 p-6 flex flex-col items-center pointer-events-none">

                {/* Title */}
                <div className="mb-10 text-center relative group cursor-default">
                    <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-400 to-slate-600 tracking-widest opacity-80 lower-case font-['Inter'] drop-shadow-sm">
                        conscious-low.todo
                    </h1>
                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-12 h-1 bg-pastel-blue rounded-full opacity-50 group-hover:w-full transition-all duration-700 ease-out"></div>
                </div>

                {/* Input Area */}
                <form onSubmit={handleSubmit} className="w-full max-w-lg pointer-events-auto relative group z-50">
                    {/* Glow effect */}
                    <div className="absolute -inset-1 bg-gradient-to-r from-indigo-200 via-purple-200 to-pink-200 rounded-[28px] blur-lg opacity-40 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>

                    <div className="relative flex items-center bg-white/60 backdrop-blur-xl rounded-2xl shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] border border-white/80 p-2 transform transition-all duration-300 group-hover:scale-[1.02] group-hover:shadow-[0_8px_32px_0_rgba(31,38,135,0.15)]">
                        <input
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder="やる気のないタスクを入力..."
                            className="flex-1 bg-transparent border-none text-lg px-6 py-3 text-slate-700 placeholder-slate-400/80 focus:outline-none font-bold tracking-wide"
                        />
                        <button
                            type="submit"
                            className="bg-slate-800 hover:bg-slate-700 text-white p-4 rounded-xl transition-all shadow-lg hover:shadow-xl active:scale-95 flex items-center justify-center aspect-square"
                        >
                            <Send size={20} strokeWidth={2.5} />
                        </button>
                    </div>
                </form>

                {/* Denial Alert */}
                <AnimatePresence>
                    {denialAlert && (
                        <motion.div
                            initial={{ opacity: 0, y: -20, scale: 0.9, rotateX: 90 }}
                            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            transition={{ type: "spring", stiffness: 300, damping: 20 }}
                            className="mt-6 px-8 py-3 bg-slate-900/90 backdrop-blur text-white rounded-2xl font-black shadow-2xl flex items-center gap-3 border border-slate-700/50"
                        >
                            <Zap size={22} className="text-yellow-400 fill-current" />
                            <span className="tracking-wider">{denialAlert}</span>
                        </motion.div>
                    )}
                </AnimatePresence>

            </div>

            {/* Forget/Reset Button */}
            <div className="absolute bottom-10 z-50 w-full flex justify-center pointer-events-none">
                <button
                    onClick={handleForget}
                    disabled={isForgetting}
                    className={clsx(
                        "pointer-events-auto group flex items-center gap-2 px-6 py-3 rounded-full bg-white/50 border border-slate-200 backdrop-blur-sm text-slate-400 font-medium transition-all hover:bg-red-50 hover:text-red-400 hover:border-red-200 hover:shadow-md",
                        isForgetting && "opacity-50 cursor-not-allowed"
                    )}
                >
                    <Trash2 size={18} className={clsx("group-hover:rotate-12 transition-transform", isForgetting && "animate-bounce")} />
                    <span>すべて忘れる</span>
                </button>
            </div>

        </div>
    );
}

export default App;
