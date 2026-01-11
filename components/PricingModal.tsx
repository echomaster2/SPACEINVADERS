import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUser } from '../contexts/UserContext';
import { useSound } from '../contexts/SoundContext';
import ControlButton from './demos/ControlButton';
import { SparklesIcon, CheckBadgeIcon } from './Icons';

interface PricingModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const PricingModal: React.FC<PricingModalProps> = ({ isOpen, onClose }) => {
    const { setPro } = useUser();
    const { playClick, playSuccess } = useSound();

    const handlePurchase = (plan: string) => {
        playSuccess();
        setPro(true);
        onClose();
    };

    const plans = [
        {
            id: 'monthly',
            name: 'Mission Tier',
            period: 'Monthly',
            price: '$26.00',
            description: 'Full access for active cycles.',
            features: ['All Simulation Modules', 'AI Mentor Harvey Access', 'Daily Insights', 'Cloud Syncing']
        },
        {
            id: 'yearly',
            name: 'Campaign Tier',
            period: 'Yearly',
            price: '$143.00',
            description: 'Best value for dedicated operators.',
            features: ['Everything in Mission', 'Priority Neural Sync', 'Exclusive Pro Badge', '2 Months Free equivalent'],
            popular: true
        },
        {
            id: 'lifetime',
            name: 'Command Tier',
            period: 'Lifetime',
            price: '$280.00',
            description: 'Infinite operational clearance.',
            features: ['Permanent PRO Status', 'All Future Modules', 'Legacy Archive Access', 'Ultimate Operator Identity']
        }
    ];

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/90 backdrop-blur-2xl">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="bg-[#0a0a0a] border border-white/10 rounded-[3rem] w-full max-w-5xl overflow-hidden shadow-[0_0_100px_rgba(0,0,0,1)] relative flex flex-col"
                    >
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[var(--gold)] to-transparent opacity-40 shadow-[0_0_20px_var(--gold)]" />
                        
                        <header className="p-8 sm:p-10 border-b border-white/5 bg-white/[0.02] flex items-center justify-between shrink-0">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-[var(--gold)]/10 border border-[var(--gold)]/20 flex items-center justify-center text-[var(--gold)] shadow-inner">
                                    <SparklesIcon className="w-6 h-6" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-white uppercase tracking-tight">Upgrade Operational Clearance</h2>
                                    <p className="text-[10px] text-white/40 font-mono tracking-[0.3em] uppercase">Unrestricted Neural Network Access</p>
                                </div>
                            </div>
                            <button onClick={() => { playClick(); onClose(); }} className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors text-white/40 hover:text-white">✕</button>
                        </header>

                        <div className="p-8 sm:p-12 overflow-y-auto custom-scrollbar flex-grow">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {plans.map((plan) => (
                                    <div 
                                        key={plan.id}
                                        className={`relative group p-8 rounded-[2rem] border transition-all duration-500 flex flex-col ${
                                            plan.popular 
                                            ? 'bg-[var(--gold)]/5 border-[var(--gold)]/40 shadow-[0_20px_50px_rgba(212,175,55,0.1)] scale-105 z-10' 
                                            : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                                        }`}
                                    >
                                        {plan.popular && (
                                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[var(--gold)] text-black text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-lg">
                                                Best Strategy
                                            </div>
                                        )}

                                        <div className="mb-8">
                                            <span className="text-[10px] font-mono text-white/30 uppercase tracking-[0.2em] mb-2 block">{plan.period}</span>
                                            <h3 className="text-xl font-black text-white uppercase mb-1">{plan.name}</h3>
                                            <div className="flex items-baseline gap-1 mt-4">
                                                <span className="text-4xl font-black text-white tracking-tighter">{plan.price}</span>
                                                {plan.id !== 'lifetime' && <span className="text-white/30 text-sm font-bold uppercase">/{plan.id === 'monthly' ? 'mo' : 'yr'}</span>}
                                            </div>
                                            <p className="text-xs text-white/50 mt-4 leading-relaxed">{plan.description}</p>
                                        </div>

                                        <div className="space-y-4 mb-10 flex-grow">
                                            {plan.features.map((feature, i) => (
                                                <div key={i} className="flex items-start gap-3">
                                                    <CheckBadgeIcon className={`w-4 h-4 mt-0.5 shrink-0 ${plan.popular ? 'text-[var(--gold)]' : 'text-white/20'}`} />
                                                    <span className="text-[11px] text-white/70 font-medium leading-tight">{feature}</span>
                                                </div>
                                            ))}
                                        </div>

                                        <ControlButton 
                                            onClick={() => handlePurchase(plan.id)}
                                            fullWidth
                                            className={`h-12 uppercase tracking-widest font-black text-[10px] ${
                                                plan.popular ? 'bg-white text-black' : 'bg-white/5 text-white border-white/10'
                                            }`}
                                        >
                                            Initialize Plan
                                        </ControlButton>
                                    </div>
                                ))}
                            </div>

                            <p className="text-center text-[10px] text-white/20 font-mono uppercase tracking-[0.3em] mt-12">
                                Encrypted Secure Link // No Re-billing on Lifetime
                            </p>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default PricingModal;