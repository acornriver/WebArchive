'use client';

import { useRef, useEffect } from 'react';

// 이름을 세로로 가늘게 나눈 한 장의 판으로 다룬다. 영상 위에서도 가볍도록 캔버스에 그린다.
// 평소에는 약하게 일렁이고, 잡아당기면 휘고, 놓으면 떨림이 양옆으로 번지다 잦아든다.
const COUNT = 112;
const WIDTH = 1200;
const HEIGHT = 340;
const STEP = WIDTH / COUNT;
// 휘어 나간 글자가 잘리지 않도록 캔버스를 글자 칸보다 넉넉히 잡는다.
const PAD_X = 20;
const PAD_Y = 200;

const PLUCK = 1500; // 눌러서 튕길 때의 속도
const DT = 0.002; // 물리 계산 간격(초). 화면 주사율과 무관하다.
const TENSION = 38000; // 떨림이 옆으로 번지는 빠르기
const STIFFNESS = 210; // 제자리로 돌아오려는 힘
const DAMPING = 4.4; // 잦아드는 빠르기
const MAX_PULL = 130; // 아무리 당겨도 이 이상 휘지 않는다
const BEND = 0.1; // 당긴 자리 주변이 함께 휘는 폭

const FONT = "500 300px 'Pretendard Variable', Pretendard, sans-serif";
const WORD = 'acornriver';

// 글자를 화면 해상도로 한 번만 그려 둔다. 움직일 때는 이 그림의 세로 조각만 옮긴다.
function drawWord(scale: number): HTMLCanvasElement {
    const word = document.createElement('canvas');
    word.width = Math.ceil((WIDTH + PAD_X * 2) * scale);
    word.height = Math.ceil(HEIGHT * scale);
    const ink = word.getContext('2d')!;
    ink.font = FONT;
    const tracking = -19;
    // 앞 글자까지의 폭으로 자리를 잡아 커닝을 살린다.
    const at = Array.from(WORD, (letter, i) =>
        ink.measureText(WORD.slice(0, i + 1)).width - ink.measureText(letter).width + tracking * i);
    // 글자의 왼쪽 끝과 오른쪽 끝을 화면 여백에 정확히 맞춘다.
    const left = -ink.measureText(WORD[0]).actualBoundingBoxLeft;
    const right = at[WORD.length - 1] + ink.measureText(WORD[WORD.length - 1]).actualBoundingBoxRight;
    const squeeze = WIDTH / (right - left);
    ink.setTransform(scale * squeeze, 0, 0, scale, (PAD_X - left * squeeze) * scale, 0);
    ink.fillStyle = '#f6f6ef';
    at.forEach((x, i) => ink.fillText(WORD[i], x, 262));
    return word;
}

const plate = () => ({ u: new Float32Array(COUNT), v: new Float32Array(COUNT) });

export default function Resonance({ phase }: { phase: number }) {
    const ref = useRef<SVGSVGElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    // 작업을 넘겨도 떨림이 끊기지 않도록 effect 바깥에 둔다.
    const state = useRef<ReturnType<typeof plate> | null>(null);

    useEffect(() => {
        const svg = ref.current;
        const canvas = canvasRef.current;
        const brush = canvas?.getContext('2d');
        const stage = svg?.closest('section');
        const handle = svg?.closest('button');
        if (!stage || !svg || !canvas || !brush || !handle) return;
        const { u, v } = (state.current ??= plate());
        let word: HTMLCanvasElement | null = null, scale = 1, alive = true;
        const lift = new Float32Array(COUNT + 1); // 조각 경계마다의 높이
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
            if (!moving && now - last < (responding ? 7 : 30)) return;
            const dt = Math.min(50, now - last);
            last = now;
            clock += dt * .001;
            simulate(dt * .001);
            const drift = Math.sin(clock * .53) * .051 + Math.sin(clock * .91) * .012;
            const goal = responding ? target : rest + drift;
            const force = moving ? 0 : responding ? .7 : .34 + .08 * Math.sin(clock * 1.35);
            center += (goal - center) * (1 - Math.exp(-dt / (responding ? 90 : 560)));
            intensity += (force - intensity) * (1 - Math.exp(-dt / (moving ? 90 : 420)));
            render();
        };
        const render = () => {
            if (!word) return;
            for (let i = 0; i <= COUNT; i++) {
                const d = i / COUNT - center;
                const ripple = Math.sin(d * 66 - clock * .72) * Math.exp(-d * d * 75) * intensity * 38;
                lift[i] = ripple + (u[Math.max(0, i - 1)] + u[Math.min(COUNT - 1, i)]) / 2;
            }
            brush.setTransform(1, 0, 0, 1, 0, 0);
            brush.clearRect(0, 0, canvas.width, canvas.height);
            // 양 끝 조각은 여백까지 맡는다. 이웃 조각은 경계의 높이를 나눠 가져 이음매가 없다.
            for (let i = 0; i < COUNT; i++) {
                const from = i === 0 ? 0 : Math.round((PAD_X + i * STEP) * scale);
                const to = i === COUNT - 1 ? word.width : Math.round((PAD_X + (i + 1) * STEP) * scale);
                const slope = (lift[i + 1] - lift[i]) / STEP;
                const y = (PAD_Y + lift[i] - slope * (PAD_X + i * STEP)) * scale;
                brush.setTransform(1, slope, 0, 1, 0, y);
                brush.drawImage(word, from, 0, to - from, word.height, from, 0, to - from, word.height);
            }
        };
        const resize = () => {
            const box = svg.getBoundingClientRect();
            if (!alive || !box.width) return;
            const css = Math.min(svg.clientWidth / WIDTH, svg.clientHeight / HEIGHT);
            scale = css * Math.min(2, devicePixelRatio || 1);
            word = drawWord(scale);
            canvas.width = word.width;
            canvas.height = Math.ceil((HEIGHT + PAD_Y * 2) * scale);
            canvas.style.width = `${(WIDTH + PAD_X * 2) * css}px`;
            canvas.style.height = `${(HEIGHT + PAD_Y * 2) * css}px`;
            canvas.style.left = `${(svg.clientWidth - WIDTH * css) / 2 - PAD_X * css}px`;
            canvas.style.top = `${(svg.clientHeight - HEIGHT * css) / 2 - PAD_Y * css}px`;
            render();
            // 캔버스가 준비되면 같은 자리의 정적인 글자를 감춘다.
            svg.style.opacity = '0';
        };
        const sizer = new ResizeObserver(resize);
        document.fonts.load(FONT, WORD).catch(() => []).then(() => { if (alive) sizer.observe(svg); });
        const sync = () => {
            cancelAnimationFrame(frame);
            if (reduce.matches) {
                grab = null;
                u.fill(0);
                v.fill(0);
                ringing = false;
                intensity = 0;
                render();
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
        // 당기지 않고 누르기만 해도 그 자리를 튕긴다.
        const pluck = (x: number) => {
            for (let i = 0; i < COUNT; i++) {
                const d = ((i + .5) / COUNT - x) / BEND;
                v[i] -= PLUCK * Math.exp(-d * d / 2);
            }
            ringing = true;
        };
        const keyPress = (event: MouseEvent) => { if (event.detail === 0 && !reduce.matches) pluck(rest); };
        const letGo = (event: PointerEvent) => {
            if (grab?.id === event.pointerId) {
                if (event.type === 'pointerup' && Math.abs(grab.pull) < 6) pluck(grab.x);
                grab = null;
                debt = 0;
            }
            if (event.pointerType !== 'mouse') lastInput = -Infinity;
        };
        const leave = () => { if (!grab) lastInput = -Infinity; };
        stage.addEventListener('pointermove', move);
        stage.addEventListener('pointerleave', leave);
        handle.addEventListener('pointerdown', press);
        handle.addEventListener('click', keyPress);
        window.addEventListener('pointerup', letGo);
        window.addEventListener('pointercancel', letGo);
        return () => {
            alive = false;
            sizer.disconnect();
            cancelAnimationFrame(frame);
            observer.disconnect();
            document.removeEventListener('visibilitychange', sync);
            reduce.removeEventListener('change', sync);
            stage.removeEventListener('pointermove', move);
            stage.removeEventListener('pointerleave', leave);
            handle.removeEventListener('pointerdown', press);
            handle.removeEventListener('click', keyPress);
            window.removeEventListener('pointerup', letGo);
            window.removeEventListener('pointercancel', letGo);
        };
    }, [phase]);

    return (
        <span className="resonance" aria-hidden="true">
            <svg ref={ref} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} focusable="false">
                <text x="-6" y="262" fontSize="300" fontWeight="500" letterSpacing="-19"
                    textLength={WIDTH} lengthAdjust="spacingAndGlyphs">{WORD}</text>
            </svg>
            {/* 크기를 재기 전에는 자리를 차지하지 않게 0으로 둔다. */}
            <canvas ref={canvasRef} width={0} height={0} />
        </span>
    );
}
