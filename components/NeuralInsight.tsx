import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { generateTextResponse } from '../utils/apiService';
import { useUser } from '../contexts/UserContext';
import { SparklesIcon, BrainIcon } from './Icons';

/**
 * NeuralInsight provides a daily piece of expert knowledge.
 * Enhanced with robust error handling for RPC/XHR failures and fallback persistence.
 */
export const NeuralInsight: React.FC = () => {
    const { userProfile, setDailyInsight } = useUser();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(false);

    const fetchInsight = useCallback(async (retryCount = 0) => {
        // Prevent re-fetching if we already have a fresh insight for the last 24 hours
        if (userProfile?.dailyInsight) {
            const ONE_DAY = 24 * 60 * 60 * 1000;
            if (Date.now() - userProfile.dailyInsight.timestamp < ONE_DAY) {
                return;
            }
        }
        
        setIsLoading(true);
        setError(false);
        try {
            const data = await generateTextResponse("Provide a concise, expert-level ultrasound physics tip or insight for a student preparing for the SPI exam. Focus on a common point of confusion or a clever mnemonic. Keep it under 200 characters. Do not use markdown.");
            
            const text = data.text?.trim();
            if (text && text.length > 5) {
                setDailyInsight(text);
            } else {
                throw new Error("Empty response");
            }
        } catch (e: any) {
            console.warn("Neural Insight Signal Interrupted:", e);
            
            // Extract a safe error message string
            let errorMsg = "unknown";
            if (e instanceof Error) errorMsg = e.message;
            else if (typeof e === 'string') errorMsg = e;
            else errorMsg = JSON.stringify(e);

            const isTransient = /xhr|rpc|network|500|429|quota|timeout/i.test(errorMsg);

            // Attempt exponential backoff retries for transient network/API issues
            if (retryCount < 2 && isTransient) {
                const delay = Math.pow(2, retryCount + 1) * 1500;
                setTimeout(() => fetchInsight(retryCount + 1), delay);
            } else {
                setError(true);
                // Guaranteed operational fallback
                setDailyInsight("Operational Tip: Always maximize your dynamic range when assessing subtle soft-tissue differences.");
            }
        } finally {
            setIsLoading(false);
        }
    }, [userProfile?.dailyInsight, setDailyInsight]);

    useEffect(() => {
        fetchInsight();
    }, [fetchInsight]);

    return (
        <div className="bg-[#0f0f0f]/80 backdrop-blur-md border border-white/10 rounded-3xl p-5 sm:p-6 relative overflow-hidden group shadow-2xl">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />
            
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                        <SparklesIcon className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider">Neural Insight</h3>
                        <p className="text-[8px] text-white/30 font-mono">24H PERSISTENCE ACTIVE</p>
                    </div>
                </div>
                {error && !isLoading && (
                    <button 
                        onClick={() => fetchInsight()}
                        className="text-[8px] font-black text-cyan-400/40 hover:text-cyan-400 uppercase tracking-widest px-2 py-1 rounded border border-cyan-400/10 hover:bg-cyan-400/5 transition-all"
                    >
                        Re-Sync
                    </button>
                )}
            </div>

            <div className="min-h-[60px] flex items-center">
                <AnimatePresence mode="wait">
                    {isLoading ? (
                        <motion.div 
                            key="loading"
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }}
                            className="flex gap-1"
                        >
                            <div className="w-1.5 h-1.5 bg-cyan-400/40 rounded-full animate-bounce" />
                            <div className="w-1.5 h-1.5 bg-cyan-400/40 rounded-full animate-bounce [animation-delay:0.2s]" />
                            <div className="w-1.5 h-1.5 bg-cyan-400/40 rounded-full animate-bounce [animation-delay:0.4s]" />
                        </motion.div>
                    ) : (
                        <motion.p 
                            key="content"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-sm text-white/80 leading-relaxed font-medium italic"
                        >
                            "{userProfile?.dailyInsight?.text || 'Accessing synaptic relay...'}"
                        </motion.p>
                    )}
                </AnimatePresence>
            </div>

            <div className="mt-4 pt-4 border-t border-white/5 flex justify-between items-center opacity-40 group-hover:opacity-100 transition-opacity">
                 <div className="flex items-center gap-2">
                    <BrainIcon className="w-3 h-3 text-cyan-400" />
                    <span className="text-[8px] font-mono text-white/40 uppercase tracking-widest">Acoustic Logic Node</span>
                 </div>
                 {userProfile?.dailyInsight && (
                     <span className="text-[7px] font-mono text-white/20 uppercase">
                        {error ? 'ARCHIVE_OFFLINE' : `EXPIRES IN: ${Math.max(0, Math.floor((86400000 - (Date.now() - userProfile.dailyInsight.timestamp)) / 3600000))}H`}
                     </span>
                 )}
            </div>
        </div>
    );
};

export default NeuralInsight;
