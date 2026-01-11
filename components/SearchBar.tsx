import React, { useState, useEffect, useRef } from 'react';
import { generateGroundingSearchResponse } from '../utils/apiService';
import { useDebounce } from '../hooks/useDebounce';
import { useSearch, SearchResult } from '../hooks/useSearch';
import { DemoId } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { SparklesIcon, ChevronRightIcon, TargetIcon, CheckBadgeIcon } from './Icons';

interface SearchBarProps {
    onResultClick: (moduleId: DemoId) => void;
    className?: string;
}

const SearchIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
);

const SearchBar: React.FC<SearchBarProps> = ({ onResultClick, className }) => {
    const [query, setQuery] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const [searchMode, setSearchMode] = useState<'Local' | 'Global'>('Local');
    const [isGroundingLoading, setIsGroundingLoading] = useState(false);
    const [groundingResults, setGroundingResults] = useState<{text: string, urls: {uri: string, title: string}[]} | null>(null);
    
    const debouncedQuery = useDebounce(query, 300);
    const localResults = useSearch(debouncedQuery);
    const wrapperRef = useRef<HTMLDivElement>(null);

    const handleResultClick = (moduleId: DemoId) => {
        onResultClick(moduleId);
        setQuery('');
        setIsFocused(false);
    };

    const handleGlobalSearch = async () => {
        if (!query.trim()) return;
        setIsGroundingLoading(true);
        setGroundingResults(null);

        try {
            const data = await generateGroundingSearchResponse(query);
            
            const text = data.text;
            const groundingChunks = data.groundingChunks || [];
            const urls = groundingChunks
                .filter((chunk: any) => chunk.web)
                .map((chunk: any) => ({
                    uri: chunk.web.uri,
                    title: chunk.web.title
                }));

            setGroundingResults({ text: text || '', urls });
        } catch (e) {
            console.error("Grounding search failed", e);
        } finally {
            setIsGroundingLoading(false);
        }
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsFocused(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const showResults = isFocused && query.length > 0;

    return (
        <div className={`relative ${className ?? 'hidden md:block w-64'}`} ref={wrapperRef}>
            <div className="relative group">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30 group-focus-within:text-[var(--gold)] transition-colors" />
                <input
                    type="text"
                    placeholder={searchMode === 'Local' ? "Archive Search..." : "Global Research..."}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onKeyDown={(e) => e.key === 'Enter' && searchMode === 'Global' && handleGlobalSearch()}
                    className="bg-black/60 border border-white/10 rounded-xl pl-10 pr-12 py-3 w-full text-xs font-medium focus:ring-1 focus:ring-[var(--gold)]/50 focus:outline-none transition-all text-white placeholder-white/20 shadow-inner"
                />
                {query && searchMode === 'Global' && (
                    <button 
                        onClick={handleGlobalSearch}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all"
                    >
                        <ChevronRightIcon className="w-4 h-4" />
                    </button>
                )}
            </div>

            <AnimatePresence>
            {showResults && (
                <motion.div 
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full mt-3 w-full sm:w-[450px] left-1/2 -translate-x-1/2 max-h-[550px] overflow-y-auto bg-[#0a0a0c]/95 backdrop-blur-3xl border border-white/10 rounded-2xl shadow-[0_50px_100px_rgba(0,0,0,1)] z-50 scrollbar-thin scrollbar-thumb-white/10 ring-1 ring-white/5"
                >
                    <header className="p-2 border-b border-white/5 flex gap-1 sticky top-0 bg-[#0a0a0c]/95 backdrop-blur-xl z-20">
                        {(['Local', 'Global'] as const).map(mode => (
                            <button
                                key={mode}
                                onClick={() => setSearchMode(mode)}
                                className={`flex-1 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${searchMode === mode ? 'bg-white/10 text-white shadow-inner' : 'text-white/20 hover:text-white/40'}`}
                            >
                                {mode} Intelligence
                            </button>
                        ))}
                    </header>

                    <div className="p-2">
                        {searchMode === 'Local' ? (
                            localResults.length > 0 ? (
                                <ul className="space-y-1">
                                    {localResults.map(({ item, highlightedSnippet }) => (
                                        <li key={item.id}>
                                            <button
                                                onClick={() => handleResultClick(item.id)}
                                                className="w-full text-left p-4 hover:bg-white/5 rounded-xl border border-transparent hover:border-white/5 transition-all group"
                                            >
                                                <div className="flex items-start gap-4">
                                                    <span className="text-2xl mt-1 filter drop-shadow-lg">{item.icon}</span>
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-white text-xs group-hover:text-[var(--gold)] transition-colors truncate uppercase tracking-tight">{item.title}</p>
                                                        <p
                                                            className="text-[10px] text-white/40 line-clamp-2 mt-1 leading-relaxed font-medium italic"
                                                            dangerouslySetInnerHTML={{ __html: highlightedSnippet }}
                                                        />
                                                    </div>
                                                </div>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="p-8 text-center text-[10px] font-mono text-white/20 uppercase tracking-[0.3em]">No Local Hits Detected</div>
                            )
                        ) : (
                            <div className="p-4 space-y-5">
                                {isGroundingLoading ? (
                                    <div className="py-12 flex flex-col items-center gap-4">
                                        <div className="w-8 h-8 border-2 border-cyan-400/20 border-t-cyan-400 rounded-full animate-spin shadow-[0_0_10px_rgba(6,182,212,0.2)]" />
                                        <span className="text-[9px] font-mono text-cyan-400/50 uppercase tracking-[0.3em] animate-pulse">Querying Global Network...</span>
                                    </div>
                                ) : groundingResults ? (
                                    <div className="space-y-6 animate-fade-in">
                                        <div className="bg-white/5 border border-white/5 rounded-2xl p-5 relative overflow-hidden group">
                                            <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500 opacity-20" />
                                            <p className="text-[11px] text-white/80 leading-relaxed font-medium">
                                                {groundingResults.text}
                                            </p>
                                        </div>
                                        
                                        {groundingResults.urls.length > 0 && (
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-3 px-2 mb-2">
                                                    <div className="h-px bg-white/5 flex-grow" />
                                                    <p className="text-[9px] font-black text-white/20 uppercase tracking-[0.4em]">Verified Nodes</p>
                                                    <div className="h-px bg-white/5 flex-grow" />
                                                </div>
                                                <div className="grid grid-cols-1 gap-2.5">
                                                    {groundingResults.urls.map((u, i) => (
                                                        <a 
                                                            key={i} href={u.uri} target="_blank" rel="noreferrer"
                                                            className="flex items-start gap-4 p-4 rounded-2xl bg-black/60 border border-white/5 hover:border-cyan-400/30 hover:bg-cyan-400/[0.02] transition-all group/link shadow-lg"
                                                        >
                                                            <div className="w-8 h-8 rounded-xl bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center text-cyan-400 shrink-0 group-hover/link:bg-cyan-400/20 transition-all">
                                                                <span className="text-[10px] font-mono font-black">{String(i+1).padStart(2, '0')}</span>
                                                            </div>
                                                            <div className="min-w-0 flex-grow">
                                                                <div className="flex items-center gap-2 mb-1">
                                                                    <span className="text-[10px] font-black text-white/90 truncate uppercase tracking-tight">{u.title || "External Intelligence"}</span>
                                                                    <CheckBadgeIcon className="w-3 h-3 text-cyan-400/40 shrink-0" />
                                                                </div>
                                                                <p className="text-[8px] font-mono text-white/20 truncate uppercase tracking-widest">{new URL(u.uri).hostname}</p>
                                                            </div>
                                                            <ChevronRightIcon className="w-4 h-4 text-white/10 mt-2 group-hover/link:text-cyan-400 group-hover/link:translate-x-1 transition-all" />
                                                        </a>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="py-12 text-center space-y-6">
                                        <div className="relative inline-block">
                                            <motion.div 
                                                className="absolute -inset-4 bg-cyan-400/5 blur-xl rounded-full"
                                                animate={{ opacity: [0.3, 0.6, 0.3] }}
                                                transition={{ duration: 3, repeat: Infinity }}
                                            />
                                            <SparklesIcon className="relative w-16 h-16 text-cyan-400/20 mx-auto" />
                                        </div>
                                        <p className="text-[10px] font-mono text-white/20 uppercase tracking-[0.3em] px-8 leading-relaxed max-w-xs mx-auto">
                                            Enter a tactical directive and press Enter to scan the global intelligence grid.
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </motion.div>
            )}
            </AnimatePresence>
        </div>
    );
};

export default SearchBar;