'use client';

import { useId, useRef, useEffect } from 'react';

// 이름을 세로로 가늘게 나눈 한 장의 판으로 다룬다.
// 평소에는 약하게 일렁이고, 잡아당기면 휘고, 놓으면 떨림이 양옆으로 번지다 잦아든다.
const COUNT = 112;
const WIDTH = 1200;
const STEP = WIDTH / COUNT;

const DT = 0.002; // 물리 계산 간격(초). 화면 주사율과 무관하다.
const TENSION = 38000; // 떨림이 옆으로 번지는 빠르기
const STIFFNESS = 210; // 제자리로 돌아오려는 힘
const DAMPING = 4.4; // 잦아드는 빠르기
const MAX_PULL = 130; // 아무리 당겨도 이 이상 휘지 않는다
const BEND = 0.1; // 당긴 자리 주변이 함께 휘는 폭

const plate = () => ({ u: new Float32Array(COUNT), v: new Float32Array(COUNT) });

export default function Resonance({ phase, visible }: { phase: number; visible: boolean }) {
    const id = useId().replace(/[^a-z0-9]/gi, '');
    const ref = useRef<SVGSVGElement>(null);
    // 작업을 넘겨도 떨림이 끊기지 않도록 effect 바깥에 둔다.
    const state = useRef<ReturnType<typeof plate> | null>(null);

    useEffect(() => {
        const svg = ref.current;
        const stage = svg?.closest('section');
        const handle = svg?.closest('button');
        if (!stage || !svg || !handle || !visible) return;
        const { u, v } = (state.current ??= plate());
        const parts = svg.querySelectorAll('use');
        const reduce = matchMedia('(prefers-reduced-motion: reduce)');
        const rest = [0.63, 0.28, 0.78, 0.45][phase % 4];
        let center = rest, target = rest, intensity = .34, frame = 0;
        let inView = false, last = 0, lastInput = -Infinity, clock = 0, debt = 0;
        let grab: { id: number; x: number; startX: number; startY: number; pull: number; touch: boolean } | null = null;
        let ringing = u.some(value => Math.abs(value) > .05);

        const simulate = (dt: number) => {
            if (grab) {
                const follow = 1 - Math.exp(-dt / .03);
                for (let i = 0; i < COUNT; i++) {
                    const d = ((i + .5) / COUNT - grab.x) / BEND;
                    u[i] += (grab.pull * Math.exp(-d * d / 2) - u[i]) * follow;
                    v[i] = 0;
                }
                ringing = true;
                return;
            }
            if (!ringing) return;
            debt += dt;
            while (debt >= DT) {
                debt -= DT;
                for (let i = 0; i < COUNT; i++) {
                    const left = u[Math.max(0, i - 1)], right = u[Math.min(COUNT - 1, i + 1)];
                    v[i] += (TENSION * (left + right - 2 * u[i]) - STIFFNESS * u[i] - DAMPING * v[i]) * DT;
                }
                for (let i = 0; i < COUNT; i++) u[i] += v[i] * DT;
            }
            let energy = 0;
            for (let i = 0; i < COUNT; i++) energy = Math.max(energy, Math.abs(u[i]), Math.abs(v[i]) * .05);
            if (energy < .15) {
                u.fill(0);
                v.fill(0);
                ringing = false;
            }
        };

        const paint = (now: number) => {
            frame = 0;
            if (!inView || document.hidden || reduce.matches) return;
            frame = requestAnimationFrame(paint);
            const responding = now - lastInput < 950;
            const moving = Boolean(grab) || ringing;
            if (!moving && now - last < (responding ? 15 : 32)) return;
            const dt = Math.min(50, now - last);
            last = now;
            clock += dt * .001;
            simulate(dt * .001);
            const drift = Math.sin(clock * .53) * .051 + Math.sin(clock * .91) * .012;
            const goal = responding ? target : rest + drift;
            const force = moving ? 0 : responding ? .7 : .34 + .08 * Math.sin(clock * 1.35);
            center += (goal - center) * (1 - Math.exp(-dt / (responding ? 90 : 560)));
            intensity += (force - intensity) * (1 - Math.exp(-dt / (moving ? 90 : 420)));
            parts.forEach((part, i) => {
                const d = (i + .5) / COUNT - center;
                const near = Math.abs(d) <= .36;
                if (!near && !moving) {
                    if (part.hasAttribute('transform')) part.removeAttribute('transform');
                    return;
                }
                const envelope = near ? Math.exp(-d * d * 75) * intensity : 0;
                const wave = d * 66 - clock * .72;
                const ripple = Math.sin(wave) * envelope * 38;
                const rippleSlope = (Math.cos(wave) * 66 - Math.sin(wave) * 150 * d) * envelope * 38 / WIDTH;
                // 이웃한 조각끼리 기울기를 맞춰, 크게 휘어도 계단처럼 끊기지 않는다.
                const slope = rippleSlope + (u[Math.min(COUNT - 1, i + 1)] - u[Math.max(0, i - 1)]) / (2 * STEP);
                const y = ripple + u[i] - slope * (i + .5) * STEP;
                part.setAttribute('transform', `matrix(1 ${slope.toFixed(4)} 0 1 0 ${y.toFixed(2)})`);
            });
        };
        const sync = () => {
            cancelAnimationFrame(frame);
            if (reduce.matches) {
                grab = null;
                u.fill(0);
                v.fill(0);
                ringing = false;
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

        const locate = (event: PointerEvent) => {
            const matrix = svg.getScreenCTM();
            return matrix ? new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse()) : null;
        };
        const move = (event: PointerEvent) => {
            if (reduce.matches) return;
            const point = locate(event);
            if (!point) return;
            target = Math.max(0, Math.min(1, point.x / WIDTH));
            lastInput = performance.now();
            if (!grab || event.pointerId !== grab.id) return;
            // 손가락은 옆으로 밀어 작업을 넘기므로, 민 만큼 판이 따라 휜다.
            const distance = grab.touch ? -Math.abs(point.x - grab.startX) * .35 : point.y - grab.startY;
            if (grab.touch) grab.x = target;
            grab.pull = MAX_PULL * Math.tanh(distance / MAX_PULL);
        };
        const press = (event: PointerEvent) => {
            if (reduce.matches || !event.isPrimary || event.button !== 0) return;
            const point = locate(event);
            if (!point) return;
            const touch = event.pointerType !== 'mouse';
            grab = { id: event.pointerId, x: Math.max(0, Math.min(1, point.x / WIDTH)), startX: point.x, startY: point.y, pull: 0, touch };
            if (!touch) handle.setPointerCapture(event.pointerId);
        };
        const letGo = (event: PointerEvent) => {
            if (grab?.id === event.pointerId) {
                grab = null;
                debt = 0;
            }
            if (event.pointerType !== 'mouse') lastInput = -Infinity;
        };
        const leave = () => { if (!grab) lastInput = -Infinity; };
        stage.addEventListener('pointermove', move);
        stage.addEventListener('pointerleave', leave);
        handle.addEventListener('pointerdown', press);
        window.addEventListener('pointerup', letGo);
        window.addEventListener('pointercancel', letGo);
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            document.removeEventListener('visibilitychange', sync);
            reduce.removeEventListener('change', sync);
            stage.removeEventListener('pointermove', move);
            stage.removeEventListener('pointerleave', leave);
            handle.removeEventListener('pointerdown', press);
            window.removeEventListener('pointerup', letGo);
            window.removeEventListener('pointercancel', letGo);
        };
    }, [phase, visible]);

    return (
        <svg ref={ref} className="resonance" viewBox="0 0 1200 340" aria-hidden="true" focusable="false">
            <defs>
                <text id={id+'word'} x="-6" y="262" fontSize="300" fontWeight="500" letterSpacing="-19"
                    textLength="1200" lengthAdjust="spacingAndGlyphs">acornriver</text>
            </defs>
            {Array.from({ length: COUNT }, (_, i) => (
                <g key={i}>
                    <clipPath id={id+'cut'+i}><rect x={i*STEP-.35} y="-200" width={STEP+.7} height="740" /></clipPath>
                    <g clipPath={`url(#${id}cut${i})`}><use href={'#'+id+'word'} /></g>
                </g>
            ))}
        </svg>
    );
}
