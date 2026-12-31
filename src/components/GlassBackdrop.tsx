'use client';

import { useEffect, useRef } from 'react';
import { FRAGMENT, VERTEX } from './glass-shader';

const FRAME = 1000 / 30; // 느린 빛이라 초당 30장이면 충분하다(ms)
const STILL = 14; // 동작 줄이기일 때 멈춰 둘 장면(초)
const SPARE = 8; // 화면 밖의 판은 여덟 번에 한 번만 그린다

// 화면 높이만 한 판 세 장을 페이지에 이어 붙인다. 스크롤은 브라우저가 글과 함께 민다.
// 보이는 판을 옮기면 빛이 튀므로, 화면을 벗어난 판만 다음 자리로 옮긴다.
function start(host: HTMLDivElement): (() => void) | undefined {
    const plates = Array.from(host.querySelectorAll('canvas'), canvas => ({ canvas, ink: canvas.getContext('2d'), slot: NaN }));
    const lamp = document.createElement('canvas');
    const gl = lamp.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
        const shader = gl.createShader(type);
        if (!shader) return;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
        gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, 'a');
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const [uR, uT, uS, uM] = ['R', 'T', 'S', 'M'].map(at);

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = { x: 0, y: 0, power: 0, toX: 0, toY: 0, to: 0 };
    let view = 1; // 판 한 장의 높이(css px). 주소창이 접혀도 바뀌지 않는 lvh 기준
    let count = 0;
    let frame = 0;
    let last = 0;

    // 주소창이 접히고 펴질 때마다 다시 만들면 깜빡이므로, 크기가 정말 바뀌었을 때만 만든다.
    const resize = () => {
        const { clientWidth: width, clientHeight: height } = plates[0].canvas;
        if (!width || !height || (lamp.width === width && lamp.height === height)) return false;
        view = height;
        for (const canvas of [lamp, ...plates.map(plate => plate.canvas)]) {
            canvas.width = width;
            canvas.height = height;
        }
        gl.viewport(0, 0, width, height);
        gl.uniform2f(uR, width, height);
        return true;
    };
    const draw = (seconds: number, all: boolean) => {
        const scroll = window.scrollY / view; // 화면 높이 단위
        const middle = Math.floor(scroll + 0.5);
        gl.uniform1f(uT, seconds);
        gl.uniform3f(uM, pointer.x, pointer.y - scroll, pointer.power);
        for (let slot = Math.max(0, middle - 1); slot <= middle + 1; slot++) {
            const plate = plates[slot % plates.length];
            const moved = plate.slot !== slot;
            const visible = slot < scroll + 1 && slot + 1 > scroll;
            if (!all && !moved && !visible) continue;
            gl.uniform1f(uS, slot);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            plate.ink?.drawImage(lamp, 0, 0);
            if (!moved) continue;
            plate.slot = slot;
            plate.canvas.style.transform = `translateY(${slot * view}px)`;
        }
    };
    const strayed = () => {
        const middle = Math.floor(window.scrollY / view + 0.5);
        return plates[middle % plates.length].slot !== middle || plates[(middle + 1) % plates.length].slot !== middle + 1
            || (middle > 0 && plates[(middle - 1) % plates.length].slot !== middle - 1);
    };
    const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        if (now - last < FRAME - 2 && !strayed()) return;
        last = now;
        pointer.x += (pointer.toX - pointer.x) * 0.08;
        pointer.y += (pointer.toY - pointer.y) * 0.08;
        pointer.power += (pointer.to - pointer.power) * 0.05;
        draw(now / 1000 + STILL, count++ % SPARE === 0);
    };
    const run = () => {
        cancelAnimationFrame(frame);
        if (calm.matches) draw(STILL, true);
        else frame = requestAnimationFrame(tick);
    };
    const onResize = () => {
        if (!resize()) return;
        for (const plate of plates) plate.slot = NaN;
        draw(calm.matches ? STILL : performance.now() / 1000 + STILL, true);
    };
    const onMove = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return;
        pointer.toX = (event.clientX - window.innerWidth / 2) / view;
        pointer.toY = 0.5 - event.clientY / view;
        pointer.to = 1;
    };
    const onScroll = () => { if (calm.matches && strayed()) draw(STILL, true); };
    const onLeave = () => { pointer.to = 0; };

    onResize();
    run();
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    calm.addEventListener('change', run);
    return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener('resize', onResize);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('pointermove', onMove);
        document.documentElement.removeEventListener('pointerleave', onLeave);
        calm.removeEventListener('change', run);
    };
}

export default function GlassBackdrop() {
    const host = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (host.current) return start(host.current);
    }, []);

    return (
        <div ref={host} className="glass-backdrop" aria-hidden="true">
            <canvas /><canvas /><canvas />
        </div>
    );
}
