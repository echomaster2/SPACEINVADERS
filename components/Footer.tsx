import React from 'react';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="mt-20 border-t border-white/10 bg-black/40 backdrop-blur-md relative overflow-hidden">
      {/* Technical data scanline effect */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-white/5"></div>
      
      <div className="max-w-[1600px] mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand Info */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
               <svg width="24" height="24" viewBox="0 0 32 32" fill="none" className="text-[var(--gold)]">
                  <path 
                    d="M4 16 C8 8, 12 8, 16 16 S 24 24, 28 16" 
                    stroke="currentColor" 
                    strokeWidth="4" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  />
               </svg>
               <span className="font-black text-lg tracking-tighter text-white uppercase">Echo<span className="text-white/40">Master</span></span>
            </div>
            <p className="text-xs text-white/40 leading-relaxed max-w-xs font-medium italic">
              Precision engineered education platform for diagnostic medical sonography and ultrasound physics.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-6">Archive Access</h4>
            <ul className="space-y-4 text-xs font-bold text-white/50">
              <li><a href="#" className="block py-1 hover:text-[var(--gold)] transition-colors">Course Library</a></li>
              <li><a href="#" className="block py-1 hover:text-[var(--gold)] transition-colors">Study Planner</a></li>
              <li><a href="#" className="block py-1 hover:text-[var(--gold)] transition-colors">SPI Mock Exam</a></li>
              <li><a href="#" className="block py-1 hover:text-[var(--gold)] transition-colors">Neural Glossary</a></li>
            </ul>
          </div>

          {/* Social / Connect */}
          <div>
            <h4 className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-6">Network Nodes</h4>
            <div className="flex gap-4">
              <a href="#" className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:border-[var(--gold)]/50 transition-all">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></svg>
              </a>
              <a href="#" className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:border-[var(--gold)]/50 transition-all">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"></path></svg>
              </a>
              <a href="#" className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-white hover:border-[var(--gold)]/50 transition-all">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"></path></svg>
              </a>
            </div>
          </div>

          {/* System Status */}
          <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6">
            <h4 className="text-[10px] font-black text-white/20 uppercase tracking-[0.3em] mb-4">Diagnostic Ping</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-white/30 uppercase">Neural Processor</span>
                <span className="text-green-400 font-bold">GEMINI-2.5-FLASH</span>
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-white/30 uppercase">Physics Engine</span>
                <span className="text-cyan-400 font-bold">STABLE v4.2</span>
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-white/30 uppercase">Frame Sync</span>
                <span className="text-[var(--gold)] font-bold">LOCKED</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-[10px] font-mono text-white/20 uppercase tracking-widest">
            &copy; {currentYear} ECHO-MASTER ACADEMY // OPERATIONAL CLEARANCE GRANTED
          </p>
          <div className="flex gap-8 text-[10px] font-black text-white/20 uppercase tracking-[0.2em]">
            <a href="#" className="hover:text-white transition-colors">Privacy Protcols</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-white transition-colors">Support Portal</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;