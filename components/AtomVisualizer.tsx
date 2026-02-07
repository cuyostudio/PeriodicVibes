import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ElementData } from '../types';
import { CATEGORY_STYLES } from '../constants';

interface AtomVisualizerProps {
  element: ElementData;
}

// Order of subshell filling (Madelung rule)
const SUBSHELLS = [
  { n: 1, cap: 2 },  // 1s
  { n: 2, cap: 2 },  // 2s
  { n: 2, cap: 6 },  // 2p
  { n: 3, cap: 2 },  // 3s
  { n: 3, cap: 6 },  // 3p
  { n: 4, cap: 2 },  // 4s
  { n: 3, cap: 10 }, // 3d
  { n: 4, cap: 6 },  // 4p
  { n: 5, cap: 2 },  // 5s
  { n: 4, cap: 10 }, // 4d
  { n: 5, cap: 6 },  // 5p
  { n: 6, cap: 2 },  // 6s
  { n: 4, cap: 14 }, // 4f
  { n: 5, cap: 10 }, // 5d
  { n: 6, cap: 6 },  // 6p
  { n: 7, cap: 2 },  // 7s
  { n: 5, cap: 14 }, // 5f
  { n: 6, cap: 10 }, // 6d
  { n: 7, cap: 6 },  // 7p
];

const getElectronConfiguration = (atomicNumber: number): Record<number, number> => {
  const shells: Record<number, number> = {};
  let electronsLeft = atomicNumber;

  for (const sub of SUBSHELLS) {
    if (electronsLeft <= 0) break;
    const take = Math.min(electronsLeft, sub.cap);
    shells[sub.n] = (shells[sub.n] || 0) + take;
    electronsLeft -= take;
  }
  return shells;
};

export const AtomVisualizer: React.FC<AtomVisualizerProps> = ({ element }) => {
  const style = CATEGORY_STYLES[element.categoryIndex] || CATEGORY_STYLES[9];
  const baseColor = style.hex;
  
  const shellsConfig = useMemo(() => {
    return getElectronConfiguration(element.atomicNumber);
  }, [element.atomicNumber]);

  const shellNumbers = Object.keys(shellsConfig).map(Number).sort((a, b) => a - b);
  
  // Sizing constants
  const viewBoxSize = 400;
  const center = viewBoxSize / 2;

  return (
    <div className="w-full h-full flex items-center justify-center relative select-none pointer-events-none">
      <svg 
        viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`} 
        className="w-full h-full max-w-[500px] max-h-[500px]"
      >
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Nucleus */}
        <motion.g
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1 }}
        >
          <circle
            cx={center}
            cy={center}
            r={12}
            fill={baseColor}
            className="text-white"
            style={{ filter: 'url(#glow)' }}
          />
          <text
            x={center}
            y={center}
            dy=".35em"
            textAnchor="middle"
            className="fill-white font-bold text-[10px] pointer-events-none"
          >
            {element.symbol}
          </text>
        </motion.g>

        {/* Render Shells */}
        {shellNumbers.map((shellNum, i) => {
          const electronCount = shellsConfig[shellNum];
          return (
            <OrbitalShell
              key={shellNum}
              shellIndex={shellNum} // 1-based index (K=1, L=2...)
              electronCount={electronCount}
              center={center}
              totalShells={shellNumbers.length}
            />
          );
        })}
      </svg>
      
      {/* Ambient background glow */}
      <div 
        className="absolute inset-0 opacity-20 blur-3xl rounded-full"
        style={{ 
          zIndex: -1, 
          transform: 'scale(0.6)',
          backgroundColor: baseColor 
        }}
      />
    </div>
  );
};

interface OrbitalShellProps {
  shellIndex: number;
  electronCount: number;
  center: number;
  totalShells: number;
}

const OrbitalShell: React.FC<OrbitalShellProps> = ({ shellIndex, electronCount, center, totalShells }) => {
  // Base radius calculation: distribute shells nicely within the viewbox
  const minRadius = 45;
  const maxRadius = 180;
  const radiusStep = (maxRadius - minRadius) / Math.max(totalShells - 1, 1);
  const baseRadius = totalShells === 1 ? 100 : minRadius + (shellIndex - 1) * radiusStep;

  // Split electrons into multiple visual orbits to create a "sphere" look
  // Max electrons per visual ring to avoid crowding
  const maxPerOrbit = 8;
  const numberOfVisualOrbits = Math.ceil(electronCount / maxPerOrbit);
  
  const orbits = [];
  for (let i = 0; i < numberOfVisualOrbits; i++) {
    const electronsInThisOrbit = Math.min(maxPerOrbit, electronCount - (i * maxPerOrbit));
    
    // Vary the tilt (rotation) for each sub-orbit in this shell
    // Distribute angles evenly: 0, 180/N, 360/N...
    const rotationAngle = (180 / numberOfVisualOrbits) * i + (Math.random() * 20);
    
    // Create Elliptical shape
    // rx is the base radius
    // ry varies to simulate 3D inclination (0.4 to 1.0 of rx)
    const ellipticity = 0.4 + (Math.random() * 0.5);
    const rx = baseRadius;
    const ry = baseRadius * ellipticity;

    orbits.push(
      <EllipticalOrbit 
        key={`shell-${shellIndex}-orbit-${i}`}
        center={center}
        rx={rx}
        ry={ry}
        rotation={rotationAngle}
        electronCount={electronsInThisOrbit}
        shellIndex={shellIndex}
      />
    );
  }

  return <g>{orbits}</g>;
};

interface EllipticalOrbitProps {
  center: number;
  rx: number;
  ry: number;
  rotation: number;
  electronCount: number;
  shellIndex: number;
}

const EllipticalOrbit: React.FC<EllipticalOrbitProps> = ({ center, rx, ry, rotation, electronCount, shellIndex }) => {
  // Inner shells move faster.
  // Duration in seconds.
  const duration = 2 + (shellIndex * 1.5) + (Math.random() * 1);
  const direction = Math.random() > 0.5 ? 1 : -1;

  return (
    <g transform={`rotate(${rotation} ${center} ${center})`}>
      {/* The Orbit Path (Ring) */}
      <ellipse
        cx={center}
        cy={center}
        rx={rx}
        ry={ry}
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        className="text-white/10"
      />

      {/* Electrons */}
      {Array.from({ length: electronCount }).map((_, idx) => {
        // Distribute electrons evenly along the time/phase of the ellipse
        const phaseOffset = idx * (360 / electronCount); 
        
        return (
          <ParametricElectron
            key={idx}
            center={center}
            rx={rx}
            ry={ry}
            duration={duration}
            initialPhase={phaseOffset}
            direction={direction}
          />
        );
      })}
    </g>
  );
};

interface ParametricElectronProps {
  center: number;
  rx: number;
  ry: number;
  duration: number;
  initialPhase: number;
  direction: number;
}

const ParametricElectron: React.FC<ParametricElectronProps> = ({ center, rx, ry, duration, initialPhase, direction }) => {
  return (
    <motion.circle
      r={3}
      className="fill-blue-100 drop-shadow-[0_0_3px_rgba(255,255,255,0.9)]"
      animate={{
        // Animate a custom value 't' from 0 to 360 (degrees)
        // We can't map directly to cx/cy in 'animate' easily with elliptical math in pure CSS/SVG keyframes linearly
        // But we can keyframe the positions.
        // Creating keyframes for x and y over one cycle.
        cx: Array.from({ length: 37 }).map((_, i) => {
          const deg = (i * 10) * direction + initialPhase;
          const rad = (deg * Math.PI) / 180;
          return center + rx * Math.cos(rad);
        }),
        cy: Array.from({ length: 37 }).map((_, i) => {
          const deg = (i * 10) * direction + initialPhase;
          const rad = (deg * Math.PI) / 180;
          return center + ry * Math.sin(rad);
        }),
        // Simulate breathing/pulsing size
        r: [2.5, 3.5, 2.5]
      }}
      transition={{
        cx: {
          duration: duration,
          repeat: Infinity,
          ease: "linear"
        },
        cy: {
          duration: duration,
          repeat: Infinity,
          ease: "linear"
        },
        r: {
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }
      }}
    />
  );
};