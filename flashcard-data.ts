import { AIFlashcard } from './types';

// Helper to create simple SVG data URIs for flashcard images
const svg = (content: string) => `data:image/svg+xml;base64,${btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" style="background-color:#000;">${content}</svg>`)}`;

export const PRE_GENERATED_FLASHCARDS: AIFlashcard[] = [
  // --- VISUAL IDENTIFICATION (PICTURE CARDS) ---
  {
    term: 'Identify Transducer Type',
    definition: 'Linear Sequential Array. Features: Rectangular image shape, vertical scan lines. Used for: Vascular, Small Parts, MSK.',
    frontImage: svg('<rect x="25" y="20" width="50" height="10" fill="#888" stroke="#fff"/><rect x="25" y="30" width="50" height="60" fill="none" stroke="#facc15" stroke-dasharray="2"/><text x="50" y="55" fill="#555" font-size="8" text-anchor="middle">RECTANGULAR</text>')
  },
  {
    term: 'Identify Transducer Type',
    definition: 'Curvilinear (Convex) Array. Features: Blunted sector shape, scan lines from curved top. Used for: Abdomen, OB/GYN.',
    frontImage: svg('<path d="M 20 20 Q 50 10 80 20" stroke="#888" stroke-width="8" fill="none"/><path d="M 20 20 L 5 90 Q 50 80 95 90 L 80 20" fill="none" stroke="#facc15" stroke-dasharray="2"/><text x="50" y="60" fill="#555" font-size="8" text-anchor="middle">BLUNTED SECTOR</text>')
  },
  {
    term: 'Identify Transducer Type',
    definition: 'Phased Array. Features: Sector (pie) shape, small footprint. Used for: Cardiac, Transcranial.',
    frontImage: svg('<rect x="40" y="10" width="20" height="5" fill="#888" stroke="#fff"/><path d="M 40 15 L 5 90 Q 50 100 95 90 L 60 15" fill="none" stroke="#facc15" stroke-dasharray="2"/><text x="50" y="50" fill="#555" font-size="8" text-anchor="middle">SECTOR</text>')
  },
  {
    term: 'Identify Artifact',
    definition: 'Acoustic Shadowing. Dark area deep to highly attenuating structure (stone/bone).',
    frontImage: svg('<circle cx="50" cy="30" r="15" fill="#fff"/><path d="M 38 35 L 38 100 L 62 100 L 62 35 Z" fill="#222" stroke="none"/><text x="50" y="70" fill="#666" font-size="8" text-anchor="middle">DARK SHADOW</text>')
  },
  {
    term: 'Identify Artifact',
    definition: 'Posterior Enhancement. Bright area deep to weakly attenuating structure (cyst).',
    frontImage: svg('<circle cx="50" cy="30" r="15" fill="#000" stroke="#fff"/><path d="M 38 45 L 35 100 L 65 100 L 62 45 Z" fill="#fff" fill-opacity="0.3"/><text x="50" y="70" fill="#fff" font-size="8" text-anchor="middle">BRIGHT</text>')
  },
  {
    term: 'Identify Artifact',
    definition: 'Reverberation. Multiple, equally spaced, parallel echoes from bouncing sound.',
    frontImage: svg('<rect x="0" y="20" width="100" height="2" fill="#fff"/><rect x="0" y="40" width="100" height="2" fill="#fff" opacity="0.8"/><rect x="0" y="60" width="100" height="2" fill="#fff" opacity="0.6"/><rect x="0" y="80" width="100" height="2" fill="#fff" opacity="0.4"/>')
  },
  {
    term: 'Identify Artifact',
    definition: 'Comet Tail (Ring Down). Solid, hyperechoic line downward. Small metal/gas reverberation.',
    frontImage: svg('<circle cx="50" cy="20" r="2" fill="#fff"/><path d="M 48 20 L 52 20 L 60 100 L 40 100 Z" fill="url(#grad1)"/><defs><linearGradient id="grad1" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" style="stop-color:rgb(255,255,255);stop-opacity:1" /><stop offset="100%" style="stop-color:rgb(0,0,0);stop-opacity:0" /></linearGradient></defs>')
  },
  {
    term: 'Identify Artifact',
    definition: 'Mirror Image. Duplicate of structure deep to strong reflector (diaphragm).',
    frontImage: svg('<path d="M 0 50 Q 50 40 100 50" stroke="#fff" stroke-width="2" fill="none"/><circle cx="50" cy="30" r="10" fill="#facc15"/><circle cx="50" cy="70" r="10" fill="#facc15" opacity="0.6"/><text x="80" y="45" fill="#fff" font-size="6">Reflector</text>')
  },
  {
    term: 'Identify Flow Profile',
    definition: 'Laminar Flow (Parabolic). Fast in center, slow at walls. Normal pattern.',
    frontImage: svg('<path d="M 0 40 Q 50 40 100 40" stroke="#f87171" stroke-width="2"/><path d="M 0 60 Q 50 60 100 60" stroke="#f87171" stroke-width="2"/><path d="M 10 50 L 30 50 L 25 45 M 30 50 L 25 55" stroke="#fff"/><path d="M 10 45 L 25 45 M 10 55 L 25 55" stroke="#aaa"/>')
  },
  {
    term: 'Identify Flow Profile',
    definition: 'Turbulent Flow. Chaotic flow, spectral broadening. Distal to stenosis.',
    frontImage: svg('<path d="M 0 30 Q 50 30 100 30" stroke="#f87171" stroke-width="2"/><path d="M 0 70 Q 50 70 100 70" stroke="#f87171" stroke-width="2"/><path d="M 20 50 Q 40 20 60 50 T 100 50" stroke="#fff" fill="none" /><circle cx="50" cy="50" r="10" stroke="#aaa" fill="none" stroke-dasharray="2" />')
  },
  {
    term: 'Identify Waveform Type',
    definition: 'High Resistance (Triphasic). Sharp systolic peak, flow reversal, low diastolic flow.',
    frontImage: svg('<path d="M 0 60 L 20 60 L 30 20 L 40 70 L 50 60 L 70 60 L 80 20 L 90 70 L 100 60" stroke="#facc15" stroke-width="2" fill="none"/><line x1="0" y1="60" x2="100" y2="60" stroke="#555" stroke-dasharray="2"/>')
  },
  {
    term: 'Identify Waveform Type',
    definition: 'Low Resistance (Monophasic). Broad systolic peak, continuous forward diastolic flow.',
    frontImage: svg('<path d="M 0 80 L 20 80 C 30 80, 30 30, 40 30 C 50 30, 60 50, 100 55" stroke="#facc15" stroke-width="2" fill="none"/><line x1="0" y1="80" x2="100" y2="80" stroke="#555" stroke-dasharray="2"/>')
  },
  {
    term: 'Identify Artifact',
    definition: 'Aliasing. Spectral waveform wraps around baseline. Shift > PRF/2.',
    frontImage: svg('<path d="M 0 50 L 20 50 L 30 10 M 35 90 L 40 50 L 60 50" stroke="#facc15" stroke-width="2" fill="none"/><line x1="0" y1="50" x2="100" y2="50" stroke="#555"/><text x="50" y="90" fill="#fff" font-size="8">WRAP AROUND</text>')
  },
  {
    term: 'Identify Orientation',
    definition: 'Transverse View. Anterior up, Posterior down, Patient Right = Screen Left.',
    frontImage: svg('<circle cx="50" cy="50" r="30" stroke="#fff" stroke-width="2" fill="none"/><text x="50" y="15" fill="#fff" font-size="8" text-anchor="middle">ANT</text><text x="50" y="90" fill="#fff" font-size="8" text-anchor="middle">POST</text><text x="10" y="50" fill="#fff" font-size="8">RT</text><text x="90" y="50" fill="#fff" font-size="8">LT</text>')
  },
  {
    term: 'Identify Orientation',
    definition: 'Longitudinal View. Anterior up, Patient Head (Superior) = Screen Left.',
    frontImage: svg('<rect x="20" y="40" width="60" height="20" stroke="#fff" stroke-width="2" fill="none"/><text x="50" y="30" fill="#fff" font-size="8" text-anchor="middle">ANT</text><text x="10" y="55" fill="#fff" font-size="8">SUP</text><text x="90" y="55" fill="#fff" font-size="8">INF</text>')
  },
  {
    term: 'Identify Structure',
    definition: 'Simple Cyst. Anechoic, thin walls, posterior enhancement.',
    frontImage: svg('<circle cx="50" cy="40" r="15" fill="#000" stroke="#fff"/><path d="M 40 60 L 35 90 L 65 90 L 60 60 Z" fill="#fff" fill-opacity="0.3"/>')
  },
  {
    term: 'Identify Structure',
    definition: 'Calcification (Stone). Hyperechoic surface, posterior shadowing.',
    frontImage: svg('<circle cx="50" cy="30" r="10" fill="#fff"/><path d="M 40 40 L 40 90 L 60 90 L 60 40 Z" fill="#111"/>')
  },
  {
    term: 'Identify Display Mode',
    definition: 'M-Mode. Depth (Y) vs. Time (X). Measures HR/motion.',
    frontImage: svg('<path d="M 0 60 Q 25 40 50 60 T 100 60" stroke="#fff" fill="none"/>')
  },
  {
    term: 'Identify Control',
    definition: 'Focal Zone. Arrowhead depth = best lateral resolution.',
    frontImage: svg('<path d="M 75 50 L 85 45 L 85 55 Z" fill="#facc15"/>')
  },
  {
    term: 'Identify Control',
    definition: 'TGC Sliders. Adjust depth-specific gain for attenuation.',
    frontImage: svg('<line x1="20" y1="10" x2="60" y2="10" stroke="#555"/><circle cx="30" cy="10" r="3" fill="#fff"/>')
  },

  // --- WAVES & SOUND (30) ---
  { term: 'Acoustic Variable', definition: 'Pressure. Concentration of force in an area.' },
  { term: 'Acoustic Variable', definition: 'Density. Concentration of mass in a volume.' },
  { term: 'Acoustic Variable', definition: 'Distance. Particle motion in the medium.' },
  { term: 'Sound Wave Type', definition: 'Mechanical, Longitudinal. Particles move parallel to wave.' },
  { term: 'Rarefaction', definition: 'Low pressure, low density region.' },
  { term: 'Compression', definition: 'High pressure, high density region.' },
  { term: 'Frequency (f)', definition: 'Cycles per second (Hz). Determined by source.' },
  { term: 'Period (T)', definition: 'Time for one cycle. T = 1/f. Determined by source.' },
  { term: 'Wavelength (λ)', definition: 'Distance of one cycle. λ = c/f. Source and Medium.' },
  { term: 'Propagation Speed (c)', definition: 'Speed of sound. Determined by medium stiffness/density.' },
  { term: 'Speed in Soft Tissue', definition: '1,540 m/s (1.54 mm/µs).' },
  { term: 'Stiffness (Bulk Modulus)', definition: 'Ability of object to resist compression. Stiffness ↑ = Speed ↑.' },
  { term: 'Density', definition: 'Mass per unit volume. Density ↑ = Speed ↓.' },
  { term: 'Speed in Air', definition: '330 m/s.' },
  { term: 'Speed in Fat', definition: '1,450 m/s.' },
  { term: 'Speed in Muscle', definition: '1,600 m/s.' },
  { term: 'Speed in Bone', definition: '4,080 m/s.' },
  { term: 'Amplitude', definition: 'Magnitude of wave. Max value - baseline.' },
  { term: 'Power', definition: 'Rate of energy transfer. Proportional to Amplitude².' },
  { term: 'Intensity', definition: 'Power / Area. Proportional to Amplitude².' },
  { term: 'Attenuation', definition: 'Reduction in power, amplitude, and intensity.' },
  { term: 'Attenuation Components', definition: 'Absorption (heat), Reflection, Scattering.' },
  { term: 'Primary Attenuation', definition: 'Absorption (conversion to heat).' },
  { term: 'Attenuation Coefficient', definition: '0.5 dB/cm/MHz in soft tissue.' },
  { term: 'Reflection (Specular)', definition: 'Mirror-like reflection from large smooth boundary.' },
  { term: 'Reflection (Diffuse)', definition: 'Scattering from rough irregular boundary.' },
  { term: 'Rayleigh Scattering', definition: 'Scattering from structures smaller than λ (RBCs). Proportional to f⁴.' },
  { term: 'Acoustic Impedance (Z)', definition: 'Z = density × speed. Units: Rayls.' },
  { term: 'Refraction Conditions', definition: 'Oblique incidence AND different propagation speeds.' },
  { term: 'Snell\'s Law', definition: 'Law governing the angle of refraction.' },

  // --- TRANSDUCERS (25) ---
  { term: 'Piezoelectric Effect', definition: 'Conversion of pressure to electricity (reception).' },
  { term: 'Reverse Piezo Effect', definition: 'Conversion of electricity to sound (transmission).' },
  { term: 'PZT', definition: 'Lead Zirconate Titanate. Most common crystal material.' },
  { term: 'Curie Point', definition: 'Temp at which PZT loses properties (~300°C).' },
  { term: 'Matching Layer', definition: 'Reduces skin reflection. Thickness = 1/4 wavelength.' },
  { term: 'Backing Material', definition: 'Damping. Shortens pulse for better Axial Res. Lowers sensitivity.' },
  { term: 'Bandwidth', definition: 'Range of frequencies in a pulse. Imaging = Wide Bandwidth.' },
  { term: 'Q-Factor', definition: 'Resonant freq / bandwidth. Imaging = Low Q.' },
  { term: 'CW Transducer', definition: 'Constant ringing, no damping, no axial res.' },
  { term: 'Resonant Frequency', definition: 'Determined by crystal thickness (thinner = higher).' },
  { term: 'Focus', definition: 'Narrowest beam point. Best lateral res.' },
  { term: 'Near Zone Length (NZL)', definition: 'Transducer to focus. Converging region.' },
  { term: 'Divergence', definition: 'Spreading of beam in far field. f ↑ = Divergence ↓.' },
  { term: 'Aperture', definition: 'Diameter of active crystal group.' },
  { term: 'Diffraction', definition: 'V-shaped Huygens wavelets.' },
  { term: 'Internal Focusing', definition: 'Curved crystal.' },
  { term: 'External Focusing', definition: 'Acoustic lens.' },
  { term: 'Electronic Focusing', definition: 'Phased time delays during transmit.' },
  { term: 'Sector Shape', definition: 'Pie shape. Phased array.' },
  { term: 'Rectangular Shape', definition: 'Linear sequential array.' },
  { term: 'Blunted Sector', definition: 'Convex/Curvilinear array.' },
  { term: 'Annular Array', definition: 'Ring elements. Mechanical steering, multiple focus.' },
  { term: 'Vector Array', definition: 'Flat top sector. Combo of linear/phased.' },
  { term: 'Side Lobes', definition: 'Off-axis energy from single element.' },
  { term: 'Grating Lobes', definition: 'Off-axis energy from array transducers.' },

  // --- PULSED WAVE & RESOLUTION (25) ---
  { term: 'Pulse Duration (PD)', definition: 'Time pulse is "on". PD = # cycles × Period.' },
  { term: 'Spatial Pulse Length (SPL)', definition: 'Length of pulse in space. SPL = # cycles × λ.' },
  { term: 'PRP', definition: 'Time from start of one pulse to next. Depth dependent.' },
  { term: 'PRF', definition: 'Pulses per second. Inversely related to depth.' },
  { term: 'Duty Factor (DF)', definition: '% time pulse is "on". DF = PD/PRP.' },
  { term: 'Axial Resolution', definition: 'LARRD. Parallel to beam. SPL / 2.' },
  { term: 'Improving Axial Res', definition: 'Higher frequency, more damping.' },
  { term: 'Lateral Resolution', definition: 'LATA. Perpendicular to beam. Beam Width.' },
  { term: 'Improving Lateral Res', definition: 'Focusing, narrower beam.' },
  { term: 'Elevational Resolution', definition: 'Slice thickness. Beam width perpendicular to scan plane.' },
  { term: 'Temporal Resolution', definition: 'Ability to locate moving structures. Frame Rate.' },
  { term: 'Frame Rate Factors', definition: 'Speed of sound (fixed) and Imaging Depth.' },
  { term: 'Frame Rate Trade-offs', definition: 'Multi-focus, deeper imaging, wider sector, higher line density.' },
  { term: 'Spatial Resolution', definition: 'Detail. Sum of axial, lateral, elevational res.' },
  { term: '13 µs Rule', definition: '13 µs round trip = 1 cm depth in soft tissue.' },
  { term: 'Imaging Depth', definition: 'Listening time. Depth ↑ = listening time ↑ = FR ↓.' },
  { term: 'Scan Line Density', definition: 'Lines per frame. Density ↑ = detail ↑ = FR ↓.' },
  { term: 'Multi-Focus', definition: 'Better lateral res, worse temporal res.' },
  { term: 'Line Per Frame (L)', definition: 'PRF / FR.' },
  { term: 'Damping Factor', definition: 'Ratio of SPL to λ.' },
  { term: 'Broadband', definition: 'Very wide frequency range pulses.' },
  { term: 'Quality Factor Formula', definition: 'Main Freq / Bandwidth.' },
  { term: 'NZL Formula', definition: 'D²f / 6.' },
  { term: 'Divergence Angle Formula', definition: '1.2λ / D.' },
  { term: 'Azimuthal Resolution', definition: 'Synonym for Lateral Resolution.' },

  // --- INSTRUMENTATION & PROCESSING (20) ---
  { term: 'Pulser', definition: 'Creates voltage spikes. Determines power, PRP, PRF.' },
  { term: 'Beam Former', definition: 'Directs steering, focusing, apodization.' },
  { term: 'Master Synchronizer', definition: 'The "Brain". Coordinates all timing.' },
  { term: 'Amplification', definition: 'Overall Gain. Increases all signals.' },
  { term: 'Compensation', definition: 'TGC. Corrects for attenuation depth.' },
  { term: 'Compression', definition: 'Dynamic Range. Ratio of signals.' },
  { term: 'Demodulation', definition: 'Rectification & Smoothing. RF to Video.' },
  { term: 'Reject', definition: 'Removes low-level noise.' },
  { term: 'ALARA', definition: 'As Low As Reasonably Achievable. Gain first, Power last.' },
  { term: 'Analog-Digital Conversion', definition: 'Pre-processing. Before storage.' },
  { term: 'Post-processing', definition: 'After storage (frozen). Read zoom, gray map.' },
  { term: 'Pre-processing', definition: 'Live imaging. Write zoom, persistence.' },
  { term: 'Pixel', definition: 'Picture Element. Spatial detail.' },
  { term: 'Bit', definition: 'Binary Digit. Gray shade depth. 2ⁿ.' },
  { term: 'Write Zoom', definition: 'Rescans ROI. Better spatial res.' },
  { term: 'Read Zoom', definition: 'Enlarges pixels. Pixelated appearance.' },
  { term: 'Frame Averaging (Persistence)', definition: 'Smooths image, lowers FR.' },
  { term: 'Dynamic Range Units', definition: 'Decibels (dB).' },
  { term: 'Edge Enhancement', definition: 'Sharpens boundaries between tissues.' },
  { term: 'Fill-in Interpolation', definition: 'Guesses missing pixels between scan lines.' },

  // --- DOPPLER PHYSICS (30) ---
  { term: 'Doppler Shift', definition: 'Difference between received and transmitted freq.' },
  { term: 'Doppler Equation', definition: 'Shift = (2vf cosθ) / c.' },
  { term: 'Demodulation (Doppler)', definition: 'Extracting shift from carrier freq.' },
  { term: 'Velocity vs Speed', definition: 'Velocity includes direction.' },
  { term: 'Cosine 0°', definition: '1.0. True velocity.' },
  { term: 'Cosine 60°', definition: '0.5. Standard vascular angle.' },
  { term: 'Cosine 90°', definition: '0. No shift detected.' },
  { term: 'CW Doppler Advantages', definition: 'No aliasing, measures very high velocity.' },
  { term: 'CW Doppler Disadvantage', definition: 'Range Ambiguity (no depth info).' },
  { term: 'PW Doppler Advantage', definition: 'Range Resolution (sample gate).' },
  { term: 'PW Doppler Disadvantage', definition: 'Aliasing.' },
  { term: 'Aliasing', definition: 'Spectral wrap-around.' },
  { term: 'Nyquist Limit', definition: 'PRF / 2. Threshold for aliasing.' },
  { term: 'Spectral Analysis', definition: 'Breaking down shift into components (FFT).' },
  { term: 'Fast Fourier Transform (FFT)', definition: 'Digital technique for Spectral Doppler.' },
  { term: 'Autocorrelation', definition: 'Faster technique for Color Doppler.' },
  { term: 'Color Doppler Packet', definition: 'Multiple pulses per color line. Ensemble.' },
  { term: 'Power Doppler', definition: 'Energy mode. Highly sensitive to slow flow.' },
  { term: 'Variance Map', definition: 'Color map indicating flow direction AND turbulence.' },
  { term: 'Velocity Map', definition: 'Color map indicating mean velocity and direction.' },
  { term: 'Wall Filter', definition: 'High-pass filter. Removes clutter/ghosting.' },
  { term: 'Crosstalk', definition: 'Mirror image on spectrum. Gain too high.' },
  { term: 'Clutter', definition: 'Low freq shifts from vessel walls.' },
  { term: 'Flash Artifact', definition: 'Burst of color from probe/patient motion.' },
  { term: 'Spectral Window', definition: 'Clear area under systolic peak. Laminar flow.' },
  { term: 'Spectral Broadening', definition: 'Fill-in of window. Turbulence.' },
  { term: 'PSV', definition: 'Peak Systolic Velocity.' },
  { term: 'EDV', definition: 'End Diastolic Velocity.' },
  { term: 'Nyquist Limit factors', definition: 'PRF, Depth (inversely).' },
  { term: 'Fixing Aliasing #1', definition: 'Increase Scale (PRF).' },

  // --- HEMODYNAMICS & SAFETY (10) ---
  { term: 'Poiseuille’s Law', definition: 'Vessel radius has largest effect on flow.' },
  { term: 'Bernoulli Principle', definition: 'Stenosis: Velocity ↑, Pressure ↓.' },
  { term: 'Reynolds Number', definition: '> 2000 predicts turbulence.' },
  { term: 'Hydrostatic Pressure', definition: 'Weight of blood. 0 at heart, 100 at ankles.' },
  { term: 'Inspiration', definition: 'Abd press ↑, Venous leg flow ↓.' },
  { term: 'Mechanical Index (MI)', definition: 'Relates to Cavitation. High pressure, low freq.' },
  { term: 'Thermal Index (TI)', definition: 'Relates to Heating. TIS (Soft), TIB (Bone).' },
  { term: 'Stable Cavitation', definition: 'Bubbles vibrate but do not burst.' },
  { term: 'Transient Cavitation', definition: 'Bubbles burst violently (Inertial).' },
  { term: 'Hydrophone', definition: 'Measures beam intensity/pressure.' }
];