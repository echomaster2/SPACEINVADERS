import { CourseModuleData } from './types';

export const LEVEL_THRESHOLD = 1000;

export const COURSE_MODULES: CourseModuleData[] = [
  {
    id: 'waves',
    status: 'Premium',
    icon: '🌊',
    title: 'Propagation Speed & Acoustic Variables',
    description: 'Explore how sound travels through different media. Understand the key acoustic variables and the factors that determine propagation speed in this foundational lesson.',
    features: ['Longitudinal wave simulation', 'Interactive acoustic variables', 'Propagation speed in different media'],
    hasWaveAnimation: true,
    xpReward: 500,
    difficulty: 'Beginner',
    category: 'Theory'
  },
  {
    id: 'transducers',
    status: 'Premium',
    icon: '⚡',
    title: 'Fundamentals of Ultrasound Transducers',
    description: 'A deep dive into exploring Transducers & Transducer Components. Learn about the piezoelectric effect, component trade-offs, frequency selection, and bandwidth.',
    features: ['Piezoelectric Effect Animations', 'Damping & Resolution Trade-off', 'Frequency vs. Resolution/Penetration'],
    xpReward: 500,
    difficulty: 'Intermediate',
    category: 'Theory'
  },
  {
    id: 'resolution',
    status: 'Interactive',
    icon: '🔍',
    title: 'Axial & Lateral Resolution',
    description: 'Understand resolution concepts through precise beam width demonstrations and target separation exercises.',
    features: ['Beam width visualizations', 'Point target simulations', 'Resolution limit testing'],
    xpReward: 400,
    difficulty: 'Intermediate',
    category: 'Simulation'
  },
  {
    id: 'pulsed',
    status: 'Advanced',
    icon: '📡',
    title: 'Pulsed Wave Operation',
    description: 'Master pulse-echo cycles with dynamic timing diagrams and PRF calculations through interactive scenarios.',
    features: ['Pulse-echo timing animations', 'PRF calculation tools', 'Depth-time relationships'],
    xpReward: 600,
    difficulty: 'Advanced',
    category: 'Theory'
  },
   {
    id: 'doppler',
    status: 'Premium',
    icon: '🎯',
    title: 'Doppler Physics & Imaging Modes',
    description: 'Master the Doppler effect, from the core equation to a full breakdown of CW, PW, Color, and Power Doppler modes in clinical practice.',
    features: ['Interactive Doppler Equation Lab', 'CW vs. PW Clinical Scenarios', 'Visualize all 4 Doppler Modes'],
    xpReward: 700,
    difficulty: 'Advanced',
    category: 'Theory'
  },
  {
    id: 'hemodynamics',
    status: 'Clinical',
    icon: '❤️',
    title: 'Hemodynamics & Flow Mechanics',
    description: 'Understand the complex physics of blood flow. Explore Poiseuille\'s Law, the Bernoulli principle, and the difference between laminar and turbulent flow.',
    features: ['Real-time Flow Simulator', 'Stenosis Impact Analysis', 'Resistance Waveform Lab'],
    xpReward: 650,
    difficulty: 'Advanced',
    category: 'Simulation'
  },
  {
    id: 'knobology',
    status: 'Practical',
    icon: '🎛️',
    title: 'System Optimization (Knobology)',
    description: 'A hands-on simulator to master the art of image optimization. Learn what each knob does and how to combine them.',
    features: ['Interactive Control Panel', 'Optimize Suboptimal Images', 'Guided Clinical Scenarios'],
    xpReward: 500,
    difficulty: 'Intermediate',
    category: 'Simulation'
  },
   {
    id: 'artifacts',
    status: 'Premium',
    icon: '🎨',
    title: 'Common Imaging Artifacts',
    description: 'Learn to identify and understand the most common imaging artifacts. Focuses on Reverberation, Shadowing, and Enhancement.',
    features: ['Interactive Reverberation', 'Shadowing vs. Enhancement', 'Clinical Scenarios'],
    xpReward: 500,
    difficulty: 'Beginner',
    category: 'Theory'
  },
  {
    id: 'tgc',
    status: 'Interactive',
    icon: '🎚️',
    title: 'Time Gain Compensation (TGC)',
    description: 'Master the adjustment of amplification at specific depths to compensate for acoustic attenuation.',
    features: ['8-Channel TGC Simulator', 'Attenuation Curves', 'Depth-Gain Mapping'],
    xpReward: 450,
    difficulty: 'Beginner',
    category: 'Simulation'
  },
  {
    id: 'safety',
    status: 'Premium',
    icon: '🛡️',
    title: 'Bioeffects and Safety',
    description: 'A hands-on simulator for understanding ALARA, TI, and MI. Manage patient safety in real-time.',
    features: ['Interactive ALARA Dashboard', 'Thermal & Mechanical Effect Animations'],
    xpReward: 600,
    difficulty: 'Intermediate',
    category: 'Theory'
  },
  {
    id: 'qa',
    status: 'Interactive',
    icon: '✅',
    title: 'Quality Assurance & Phantoms',
    description: 'Master the protocols for equipment calibration and performance testing using tissue-equivalent phantoms.',
    features: ['Distance Accuracy Test', 'Resolution Phantom', 'Integrity Inspection'],
    xpReward: 600,
    difficulty: 'Advanced',
    category: 'Simulation'
  },
  {
    id: 'harmonics',
    status: 'Advanced',
    icon: '🎵',
    title: 'Tissue Harmonic Imaging (THI)',
    description: 'Learn how non-linear sound propagation creates harmonics to reduce near-field artifacts and improve contrast.',
    features: ['Non-linear Wave Sim', 'Artifact Suppression', 'Frequency Analysis'],
    xpReward: 650,
    difficulty: 'Advanced',
    category: 'Theory'
  },
  {
    id: 'dynamic_range',
    status: 'Practical',
    icon: '📊',
    title: 'Dynamic Range & Compression',
    description: 'Understand how the system manages echo signal ratios to control contrast resolution and gray shades.',
    features: ['Contrast Control Lab', 'Compression Curves', 'Grey Scale Mapping'],
    xpReward: 450,
    difficulty: 'Intermediate',
    category: 'Simulation'
  },
  {
    id: 'processing',
    status: 'Advanced',
    icon: '⚙️',
    title: 'Preprocessing vs. Postprocessing',
    description: 'Differentiate between permanent data changes and reversible display enhancements in digital imaging.',
    features: ['Timing Protocol Analysis', 'Reversibility Testing', 'Live vs. Frozen Controls'],
    xpReward: 550,
    difficulty: 'Intermediate',
    category: 'Theory'
  },
  {
    id: 'abdominal',
    status: 'Clinical',
    icon: '🥩',
    title: 'Abdominal Anatomy & Protocols',
    description: 'Study the sonographic appearance of the liver, kidneys, and spleen with interactive labeling and protocol walkthroughs.',
    features: ['Couinaud Segmentation Map', 'Renal RI Calculation', 'Liver Texture Analysis'],
    xpReward: 800,
    difficulty: 'Intermediate',
    category: 'Practice'
  },
  {
    id: 'vascular',
    status: 'Clinical',
    icon: '🩸',
    title: 'Vascular Principles & Carotids',
    description: 'Explore the specific protocols and hemodynamics for carotid artery imaging and peripheral vascular exams.',
    features: ['Stenosis Grading Lab', 'DVT Compression Sim', 'ABI Calculation Walkthrough'],
    xpReward: 850,
    difficulty: 'Advanced',
    category: 'Practice'
  },
  {
    id: 'msk',
    status: 'Clinical',
    icon: '🦵',
    title: 'MSK Anatomy & Anisotropy',
    description: 'Identify musculoskeletal structures and master the maneuvers required to overcome angle-dependent artifacts.',
    features: ['Heel-Toe Maneuver', 'Tendon Tear Pathology', 'Dynamic Impingement Sim'],
    xpReward: 800,
    difficulty: 'Intermediate',
    category: 'Practice'
  },
  {
    id: 'cardiac',
    status: 'Clinical',
    icon: '🫀',
    title: 'Cardiac Anatomy & Ejection Fraction',
    description: 'Study the PLAX view, valvular motion, and measure systolic function using the Teichholz method.',
    features: ['Interactive PLAX Hotspots', 'EF Calculation Lab', 'Mitral M-Mode'],
    xpReward: 950,
    difficulty: 'Advanced',
    category: 'Practice'
  },
  {
    id: 'contrast_agents',
    status: 'Clinical',
    icon: '✨',
    title: 'Microbubble Contrast Agents',
    description: 'Explore the physics of ultrasound contrast agents and their behavior under different Mechanical Indices.',
    features: ['Microbubble Resonance', 'Enhancement Phases', 'Liver Lesion Sim'],
    xpReward: 750,
    difficulty: 'Advanced',
    category: 'Theory'
  },
  {
    id: 'elastography',
    status: 'Advanced',
    icon: '🧱',
    title: 'Stiffness & Elastography',
    description: 'Measure tissue elasticity using Strain and Shear Wave techniques to differentiate benign from malignant lesions.',
    features: ['Stiffness Concepts', 'Strain vs. SWE', 'Liver Fibrosis Staging'],
    xpReward: 800,
    difficulty: 'Advanced',
    category: 'Theory'
  },
  {
    id: '3d_4d',
    status: 'Interactive',
    icon: '🧊',
    title: '3D/4D Volumetric Imaging',
    description: 'Master volume acquisition, rendering techniques, and Multi-Planar Reconstruction (MPR).',
    features: ['Volume Acquisition Sweep', 'MPR Plane Controls', '4D Temporal Trade-offs'],
    xpReward: 900,
    difficulty: 'Intermediate',
    category: 'Simulation'
  },
  {
    id: 'advanced_artifacts',
    status: 'Advanced',
    icon: '🌌',
    title: 'Advanced Acoustic Artifacts',
    description: 'Deep dive into complex artifacts like Mirror Image, Side Lobes, and Propagation Speed Errors.',
    features: ['Path Geometry Analysis', 'Lobe Suppression', 'Depth Error Metrics'],
    xpReward: 700,
    difficulty: 'Advanced',
    category: 'Theory'
  },
  {
    id: 'biomedical_physics',
    status: 'Practical',
    icon: '🔬',
    title: 'Biomedical Physics & Bioeffects',
    description: 'The physical laws governing sound-tissue interaction, impedance matching, and thermal bioeffects.',
    features: ['Impedance Mismatch Lab', 'Attenuation Spectrum', 'Rayleigh Scattering'],
    xpReward: 600,
    difficulty: 'Intermediate',
    category: 'Theory'
  },
  {
    id: 'podcast_studio',
    status: 'Premium',
    icon: '🎙️',
    title: 'Acoustic Waves Podcast',
    description: 'Join Harvey and Guest for an immersive, AI-hosted podcast discussing complex ultrasound physics topics. Audio lessons reimagined for the modern student.',
    features: ['AI Dialogue Engine', 'Cinematic Sound Stage', 'Immersive Physics Lectures'],
    xpReward: 1200,
    difficulty: 'Beginner',
    category: 'Utility'
  },
  {
    id: 'study_guide',
    status: 'Resource',
    icon: '📖',
    title: 'SPI Study Guide & Glossary',
    description: 'A comprehensive study guide covering all core concepts of ultrasound physics, plus an interactive quiz.',
    features: ['Detailed Study Guide', 'Interactive Quiz', 'Glossary'],
    xpReward: 1000,
    difficulty: 'Beginner',
    category: 'Utility'
  },
  {
    id: 'ai_history',
    status: 'Resource',
    icon: '📜',
    title: 'Neural Link History',
    description: 'Review your personalized AI insights, simplified explanations, and generated clinical case data.',
    features: ['Vault Archive', 'Historical AI Briefings', 'Clinical Image Log'],
    xpReward: 200,
    difficulty: 'Beginner',
    category: 'Utility'
  },
  {
    id: 'clinical_case_simulator',
    status: 'New!',
    icon: '🧑‍⚕️',
    title: 'AI Clinical Case Simulator',
    description: 'Practice scanning and diagnosing virtual patients. Use Imagen to generate unique pathology and get real-time feedback from Harvey.',
    features: ['AI Image Generation', 'Interactive Reporting', 'Clinical Reasoning Feed'],
    xpReward: 1500,
    difficulty: 'Advanced',
    category: 'Simulation'
  },
  {
    id: 'jeopardy',
    status: 'Game',
    icon: '🕹️',
    title: 'SPI Jeopardy Challenge',
    description: 'Test your knowledge across core ultrasound physics topics in a fun, competitive Jeopardy-style game.',
    features: ['5 Categories', '50 Questions', 'Scoring & Stats'],
    xpReward: 800,
    difficulty: 'Intermediate',
    category: 'Utility'
  },
  {
    id: 'spi_mock_exam',
    status: 'Challenge',
    icon: '⏱️',
    title: 'SPI Mock Exam',
    description: 'A realistic, full-length mock exam to test your knowledge under pressure. Simulates the official exam.',
    features: ['110 Multiple Choice Questions', '2 Hour Timed Environment'],
    xpReward: 2000,
    difficulty: 'Advanced',
    category: 'Practice'
  }
];