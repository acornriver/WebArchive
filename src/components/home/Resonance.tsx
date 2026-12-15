'use client';

import { useId, useRef, useEffect } from 'react';

// One word, refracted through a moving bank of narrow vertical strips.
const count = 112;
const step = 1200 / count;
export default function Resonance({ phase, visible }: { phase: number; visible: boolean }) {
    const id = useId().replace(/[^a-z0-9]/gi, '');
    const ref = useRef<SVGSVGElement>(null);
    useEffect(() => {
        const svg = ref.current;
        const stage = svg?.closest('section');
        if (!stage || !svg || !visible) return;
        const parts = svg.querySelectorAll('use');
        const reduce = matchMedia('(prefers-reduced-motion: reduce)');
        const rest = [0.63, 0.28, 0.78, 0.45][phase % 4];
        let center = rest, target = rest, intensity = .68, frame = 0;
        let inView = false, last = 0, lastInput = -Infinity, clock = 0;
        const paint = (now: number) => {
            frame = 0;
            if (!inView || document.hidden) return;
            if (!reduce.matches) frame = requestAnimationFrame(paint);
            const responding = now - lastInput < 950;
            if (!reduce.matches && now - last < (responding ? 15 : 32)) return;
            const dt = Math.min(50, now - last);
            last = now;
            clock += dt * .001;
            const drift = Math.sin(clock * .53) * .051 + Math.sin(clock * .91) * .012;
            const goal = responding ? target : rest + drift;
            const force = responding ? 1.08 : .65 + .11 * Math.sin(clock * 1.35);
            center += (goal - center) * (1 - Math.exp(-dt / (responding ? 90 : 560)));
            intensity += (force - intensity) * (1 - Math.exp(-dt / 230));
            parts.forEach((part, i) => {
                const d = (i + .5) / count - center;
                if (Math.abs(d) > .36) {
                    if (part.hasAttribute('transform')) part.removeAttribute('transform');
                    return;
                }
                const envelope = Math.exp(-d * d * 75) * intensity;
                const y = Math.sin(d * 66 - clock * .72) * envelope * 38;
                const dx = Math.sin(d * 89 - clock * .5) * envelope * 4;
                part.setAttribute('transform', `translate(${dx.toFixed(2)} ${y.toFixed(2)})`);
            });
        };
        const sync = () => {
            cancelAnimationFrame(frame);
            if (reduce.matches) {
                parts.forEach(part => part.removeAttribute('transform'));
                return;
            }
            if (inView && !document.hidden) frame = requestAnimationFrame(paint);
        };
        const observer = new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            sync();
        });
        observer.observe(svg);
        document.addEventListener('visibilitychange', sync);
        reduce.addEventListener('change', sync);
        const move = (event: PointerEvent) => {
            if (reduce.matches) return;
            const bounds = svg.getBoundingClientRect();
            if (!bounds.width) return;
            target = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
            lastInput = performance.now();
        };
        const reset = () => { lastInput = -Infinity; };
        const release = (event: PointerEvent) => { if (event.pointerType !== 'mouse') reset(); };
        stage.addEventListener('pointermove', move);
        stage.addEventListener('pointerdown', move);
        stage.addEventListener('pointerleave', reset);
        stage.addEventListener('pointerup', release);
        stage.addEventListener('pointercancel', reset);
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            document.removeEventListener('visibilitychange', sync);
            reduce.removeEventListener('change', sync);
            stage.removeEventListener('pointermove', move);
            stage.removeEventListener('pointerdown', move);
            stage.removeEventListener('pointerleave', reset);
            stage.removeEventListener('pointerup', release);
            stage.removeEventListener('pointercancel', reset);
        };
    }, [phase, visible]);
    return (
        <svg ref={ref} className="resonance" viewBox="0 0 1200 340" aria-hidden="true" focusable="false">
            <defs>
                <text id={id+'word'} x="-6" y="262" fontSize="300" fontWeight="500" letterSpacing="-19"
                    textLength="1200" lengthAdjust="spacingAndGlyphs">acornriver</text>
            </defs>
            {Array.from({ length: count }, (_, i) => (
                <g key={i}>
                    <clipPath id={id+'cut'+i}><rect x={i*step-.35} width={step+.7} height="340" /></clipPath>
                    <g clipPath={`url(#${id}cut${i})`}><use href={'#'+id+'word'} /></g>
                </g>
            ))}
        </svg>
    );
}
