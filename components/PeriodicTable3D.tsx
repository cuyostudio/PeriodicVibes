import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { TWEEN } from '../utils/tween';
import { TrackballControls } from 'three/addons/controls/TrackballControls.js';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';
import { ElementData } from '../types';
import { CATEGORY_STYLES } from '../constants';
import { LanguageCode, getElementName, getCategoryName } from '../translations';

export type ViewMode3D = 'table3d' | 'sphere3d' | 'helix3d' | 'grid3d';

interface PeriodicTable3DProps {
  elements: ElementData[];
  onElementClick: (element: ElementData) => void;
  viewMode: ViewMode3D;
  language: LanguageCode;
}

export const PeriodicTable3D: React.FC<PeriodicTable3DProps> = ({ elements, onElementClick, viewMode, language }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<CSS3DRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<TrackballControls | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  
  // To handle callback freshness without re-binding listeners
  const onElementClickRef = useRef(onElementClick);
  useEffect(() => { onElementClickRef.current = onElementClick; }, [onElementClick]);

  const objects = useRef<CSS3DObject[]>([]);
  const targets = useRef<{
    table: THREE.Object3D[];
    sphere: THREE.Object3D[];
    helix: THREE.Object3D[];
    grid: THREE.Object3D[];
  }>({ table: [], sphere: [], helix: [], grid: [] });

  const animationFrameRef = useRef<number>(0);

  // Wrapper function to handle the interaction logic requested
  const showElementDetails = (data: ElementData) => {
      onElementClickRef.current(data);
  };

  useEffect(() => {
    if (!containerRef.current) return;
    
    // --- 1. INITIALIZATION & SETUP ---
    
    // Camera
    const camera = new THREE.PerspectiveCamera(40, containerRef.current.clientWidth / containerRef.current.clientHeight, 1, 10000);
    camera.position.z = 3000; 
    cameraRef.current = camera;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Renderer
    const renderer = new CSS3DRenderer();
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    
    // Clear container
    while (containerRef.current.firstChild) {
        containerRef.current.removeChild(containerRef.current.firstChild);
    }
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Controls
    // IMPORTANT: TrackballControls attaches to the renderer.domElement.
    // This element covers the screen. Events bubble from the card -> renderer.domElement.
    const controls = new TrackballControls(camera, renderer.domElement);
    controls.rotateSpeed = 0.5;
    controls.minDistance = 500;
    controls.maxDistance = 6000;
    controls.addEventListener('change', () => {
        renderer.render(scene, camera);
    });
    controlsRef.current = controls;

    // Styles
    const styleId = 'periodic-table-3d-styles';
    if (!document.getElementById(styleId)) {
        const styleSheet = document.createElement('style');
        styleSheet.id = styleId;
        styleSheet.textContent = `
            @keyframes element-pulse {
                0%, 100% { opacity: 0.2; }
                50% { opacity: 0.5; }
            }
            .element-card-3d {
                width: 140px;
                height: 180px;
                pointer-events: auto; 
                will-change: transform;
                transform-style: preserve-3d;
                outline: none; /* Custom focus style handled below */
            }
            /* Keyboard Focus Style */
            .element-card-3d:focus .element-card-inner {
                border-color: #fff;
                box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.6);
                z-index: 1001;
            }
            .element-card-inner {
                width: 100%;
                height: 100%;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                padding: 1rem;
                border-radius: 0.75rem;
                border: 1px solid rgba(255, 255, 255, 0.15);
                box-sizing: border-box;
                backface-visibility: hidden; 
                user-select: none;
                cursor: pointer;
                transition: transform 0.3s cubic-bezier(0.19, 1, 0.22, 1), background 0.3s, border-color 0.3s, box-shadow 0.3s;
                background: linear-gradient(135deg, var(--bg-color-base) 0%, var(--bg-color-fade) 100%);
                position: relative;
            }
            /* GPU Optimized Pulse using pseudo-element opacity */
            .element-card-inner::after {
                content: '';
                position: absolute;
                inset: -5px;
                border-radius: 1rem;
                box-shadow: 0 0 30px var(--shadow-color-strong);
                opacity: 0;
                transition: opacity 0.3s;
                pointer-events: none;
                animation: element-pulse 4s infinite ease-in-out;
                animation-delay: var(--anim-delay);
                z-index: -1;
            }
            .element-card-inner:hover {
                transform: scale(1.2) translateZ(50px);
                z-index: 5000;
                background: linear-gradient(135deg, var(--hex-color) 0%, var(--bg-color-hover) 100%);
                border: 2px solid white;
                box-shadow: 0 20px 50px rgba(0,0,0,0.5);
            }
            .element-card-inner:hover::after {
                opacity: 0.8;
                animation: none;
                box-shadow: 0 0 60px var(--shadow-color-strong), 0 0 20px var(--hex-color);
            }
            .element-symbol { text-shadow: 0 2px 4px rgba(0,0,0,0.5); transition: text-shadow 0.3s; }
            .element-card-inner:hover .element-symbol { text-shadow: 0 0 20px rgba(255,255,255,0.9); }
        `;
        document.head.appendChild(styleSheet);
    }

    // --- 2. OBJECTS CREATION ---
    
    const sortedElements = [...elements].sort((a, b) => a.atomicNumber - b.atomicNumber);
    objects.current = [];

    // Template creation
    const template = document.createElement('div');
    template.className = 'element-card-3d'; 
    const inner = document.createElement('div');
    inner.className = 'element-card-inner';
    template.appendChild(inner);
    const numberDiv = document.createElement('div');
    numberDiv.className = 'text-xs font-bold text-white/80 self-start';
    inner.appendChild(numberDiv);
    const symbolDiv = document.createElement('div');
    symbolDiv.className = 'element-symbol text-5xl font-black text-white self-center mt-[-4px] tracking-tighter';
    inner.appendChild(symbolDiv);
    const nameDiv = document.createElement('div');
    nameDiv.className = 'text-[0.65rem] font-bold text-white/90 truncate w-full text-center uppercase tracking-wider mb-1';
    inner.appendChild(nameDiv);
    const massDiv = document.createElement('div');
    massDiv.className = 'text-[0.6rem] font-mono text-white/60 self-center bg-black/20 px-2 py-0.5 rounded-full';
    inner.appendChild(massDiv);

    sortedElements.forEach((item) => {
        const style = CATEGORY_STYLES[item.categoryIndex] || CATEGORY_STYLES[9];
        const element = template.cloneNode(true) as HTMLDivElement;
        const innerCard = element.firstElementChild as HTMLDivElement;

        innerCard.style.setProperty('--bg-color-base', `${style.hex}cc`);
        innerCard.style.setProperty('--bg-color-fade', `${style.hex}44`);
        innerCard.style.setProperty('--bg-color-hover', `${style.hex}ee`);
        innerCard.style.setProperty('--shadow-color-strong', `${style.hex}aa`);
        innerCard.style.setProperty('--hex-color', style.hex);
        innerCard.style.setProperty('--anim-delay', `${Math.random() * 4}s`);

        (innerCard.children[0] as HTMLDivElement).textContent = item.atomicNumber.toString();
        (innerCard.children[1] as HTMLDivElement).textContent = item.symbol;
        const displayName = getElementName(item.atomicNumber, item.name, language);
        (innerCard.children[2] as HTMLDivElement).textContent = displayName;
        (innerCard.children[3] as HTMLDivElement).textContent = item.atomicMass.toFixed(3);

        // --- ACCESSIBILITY ---
        element.setAttribute('role', 'button');
        element.setAttribute('tabindex', '0');
        const categoryName = getCategoryName(item.categoryIndex, language);
        element.setAttribute('aria-label', `${displayName}, Symbol ${item.symbol}, Atomic Number ${item.atomicNumber}, Category ${categoryName}`);
        element.setAttribute('aria-haspopup', 'dialog');

        // --- INTERACTION LOGIC ---
        // Pointer Logic
        let startX = 0;
        let startY = 0;

        element.addEventListener('pointerdown', (e) => {
            startX = e.clientX;
            startY = e.clientY;
        });

        element.addEventListener('pointerup', (e) => {
            const diffX = Math.abs(e.clientX - startX);
            const diffY = Math.abs(e.clientY - startY);
            if (diffX < 5 && diffY < 5) {
                e.preventDefault();
                showElementDetails(item);
            }
        });

        // Keyboard Logic
        element.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                showElementDetails(item);
            }
        });

        const object = new CSS3DObject(element);
        object.position.x = Math.random() * 4000 - 2000;
        object.position.y = Math.random() * 4000 - 2000;
        object.position.z = Math.random() * 4000 - 2000;
        scene.add(object);
        objects.current.push(object);
    });

    // --- 3. TARGETS CALCULATION ---
    const newTargets = { table: [] as THREE.Object3D[], sphere: [] as THREE.Object3D[], helix: [] as THREE.Object3D[], grid: [] as THREE.Object3D[] };
    
    // A. TABLE
    for (let i = 0; i < sortedElements.length; i++) {
        const item = sortedElements[i];
        const object = new THREE.Object3D();
        let col = item.column;
        let row = item.row;
        if (item.atomicNumber >= 57 && item.atomicNumber <= 71) { col = 3 + (item.atomicNumber - 57); row = 9; } 
        else if (item.atomicNumber >= 89 && item.atomicNumber <= 103) { col = 3 + (item.atomicNumber - 89); row = 10; }
        object.position.x = (col * 140) - 1330;
        object.position.y = -(row * 180) + 990;
        object.position.z = 0;
        newTargets.table.push(object);
    }

    // B. SPHERE
    const vector = new THREE.Vector3();
    const spherical = new THREE.Spherical();
    for (let i = 0; i < sortedElements.length; i++) {
        const object = new THREE.Object3D();
        const phi = Math.acos(-1 + (2 * i) / sortedElements.length);
        const theta = Math.sqrt(sortedElements.length * Math.PI) * phi;
        spherical.set(800, phi, theta);
        object.position.setFromSpherical(spherical);
        vector.copy(object.position).multiplyScalar(2);
        object.lookAt(vector);
        newTargets.sphere.push(object);
    }

    // C. HELIX
    const cylindrical = new THREE.Cylindrical();
    for (let i = 0; i < sortedElements.length; i++) {
        const object = new THREE.Object3D();
        const theta = i * 0.175 + Math.PI;
        cylindrical.set(900, theta, -(i * 8) + 450);
        object.position.setFromCylindrical(cylindrical);
        vector.x = object.position.x * 2;
        vector.y = object.position.y;
        vector.z = object.position.z * 2;
        object.lookAt(vector);
        newTargets.helix.push(object);
    }

    // D. GRID
    for (let i = 0; i < sortedElements.length; i++) {
        const object = new THREE.Object3D();
        object.position.x = ((i % 5) * 400) - 800;
        object.position.y = (-(Math.floor(i / 5) % 5) * 400) + 800;
        object.position.z = (Math.floor(i / 25)) * 1000 - 2000;
        newTargets.grid.push(object);
    }

    targets.current = newTargets;

    // --- 4. INITIAL TRANSFORM ---
    const currentMode = viewMode.replace('3d', '') as keyof typeof targets.current;
    transform(targets.current[currentMode] || targets.current.table, 2000);

    // Animation Loop
    const animate = () => {
        animationFrameRef.current = requestAnimationFrame(animate);
        (TWEEN as any).update();
        controls.update();
        renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
        if (!containerRef.current || !camera || !renderer) return;
        camera.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
        controls.handleResize();
        renderer.render(scene, camera);
    };
    window.addEventListener('resize', handleResize);

    return () => {
        window.removeEventListener('resize', handleResize);
        cancelAnimationFrame(animationFrameRef.current);
        controls.dispose();
        (TWEEN as any).removeAll();
    };
  }, [elements, language]); // Re-run if elements/language changes

  // --- VIEW MODE UPDATE ---
  useEffect(() => {
     if (objects.current.length === 0) return;
     const mode = viewMode.replace('3d', '') as keyof typeof targets.current;
     const targetList = targets.current[mode];
     if (targetList) transform(targetList, 2000); 
  }, [viewMode]);

  const transform = (targetsList: THREE.Object3D[], duration: number) => {
      (TWEEN as any).removeAll();
      for (let i = 0; i < objects.current.length; i++) {
          const object = objects.current[i];
          const target = targetsList[i];
          if (!target) continue;
          new (TWEEN as any).Tween(object.position)
              .to({ x: target.position.x, y: target.position.y, z: target.position.z }, Math.random() * duration + duration)
              .easing((TWEEN as any).Easing.Exponential.InOut)
              .start();
          new (TWEEN as any).Tween(object.rotation)
              .to({ x: target.rotation.x, y: target.rotation.y, z: target.rotation.z }, Math.random() * duration + duration)
              .easing((TWEEN as any).Easing.Exponential.InOut)
              .start();
      }
      new (TWEEN as any).Tween({}).to({}, duration * 2).start();
  };

  return (
    <div ref={containerRef} className="w-full h-full bg-black/90 overflow-hidden relative cursor-move touch-none" />
  );
};