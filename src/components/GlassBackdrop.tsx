'use client';

import { useEffect, useRef } from 'react';
import { FRAGMENT, VERTEX } from './glass-shader';

const FRAME = 1000 / 30; // 느린 빛이라 초당 30장이면 충분하다(ms)
const MAX_SCALE = 1.25; // 고해상도 화면에서도 이보다 촘촘히 그리지 않는다
const STILL = 14; // 동작 줄이기일 때 멈춰 둘 장면(초)
const COVERS = '.projection, .scenes'; // 화면을 다 덮는 영상 구간. 이때는 그리지 않는다.

function start(canvas: HTMLCanvasElement): (() => void) | undefined {
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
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
    let drawnAt = -1; // 마지막으로 그린 스크롤 위치
    let frame = 0;
    let last = 0;

    const resize = () => {
        const scale = Math.min(window.devicePixelRatio, MAX_SCALE);
        canvas.width = Math.round(canvas.clientWidth * scale);
        canvas.height = Math.round(canvas.clientHeight * scale);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uR, canvas.width, canvas.height);
    };
    const covered = () => [...document.querySelectorAll(COVERS)].some(section => {
        const box = section.getBoundingClientRect();
        return box.top <= 0 && box.bottom >= window.innerHeight;
    });
    const draw = (seconds: number) => {
        gl.uniform1f(uT, seconds);
        drawnAt = window.scrollY;
        gl.uniform1f(uS, drawnAt / canvas.clientHeight);
        gl.uniform3f(uM, pointer.x, pointer.y, pointer.power);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        // 스크롤할 때는 글과 어긋나지 않게 매번 그린다.
        if (now - last < FRAME - 2 && window.scrollY === drawnAt) return;
        last = now;
        if (covered()) return;
        pointer.x += (pointer.toX - pointer.x) * 0.08;
        pointer.y += (pointer.toY - pointer.y) * 0.08;
        pointer.power += (pointer.to - pointer.power) * 0.05;
        draw(now / 1000 + STILL);
    };
    const run = () => {
        cancelAnimationFrame(frame);
        if (calm.matches) draw(STILL);
        else frame = requestAnimationFrame(tick);
    };
    const onResize = () => { resize(); run(); };
    const onMove = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return;
        pointer.toX = (event.clientX - window.innerWidth / 2) / canvas.clientHeight;
        pointer.toY = 0.5 - event.clientY / canvas.clientHeight;
        pointer.to = 1;
    };
    const onScroll = () => { if (calm.matches) draw(STILL); };
    const onLeave = () => { pointer.to = 0; };

    onResize();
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
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (canvasRef.current) return start(canvasRef.current);
    }, []);

    return <canvas ref={canvasRef} className="glass-backdrop" aria-hidden="true" />;
}
