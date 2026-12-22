'use client';

import Link from 'next/link';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { THUMB_FOCUS, type Work } from '@/lib/works';
import WorkImage from '@/components/WorkImage';

interface Props {
    items: Work[];
    selected: Work;
    onSelect: (id: string) => void;
}

type Drag = {
    id: number; x: number; y: number; time: number; origin: number; step: number;
    lastX: number; speed: number; captured: boolean;
};

const wrap = (n: number, length: number) => ((n % length) + length) % length;
const clamp = (n: number, limit: number) => Math.min(limit, Math.max(-limit, n));

export default function ArchiveOrbit({ items, selected, onSelect }: Props) {
    const total = items.length;
    const [position, setPosition] = useState(() => items.indexOf(selected));
    const motion = useRef({ x: position, goal: position, speed: 0, frame: 0 });
    const drag = useRef<Drag | null>(null);
    const preventClick = useRef(false);
    const [dragging, setDragging] = useState(false);
    const stage = useRef<HTMLDivElement>(null);
    const center = Math.round(position);
    const index = wrap(center, total);
    const current = items[index];

    useEffect(() => {
        const m = motion.current;
        return () => cancelAnimationFrame(m.frame);
    }, []);

    // Keep position continuous across the end of the archive. Units are slides and seconds.
    const glide = (destination: number, speed = 0) => {
        const m = motion.current;
        cancelAnimationFrame(m.frame);
        m.goal = Math.round(destination);
        m.speed = speed;
        let last = performance.now();
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const tick = (now: number) => {
            const dt = Math.min(.05, Math.max(0, now - last) / 1000);
            last = now;
            // Exact critically damped spring: preserve release speed, settle without bouncing.
            const offset = m.x - m.goal;
            const k = 12;
            const decay = Math.exp(-k * dt);
            const impulse = m.speed + k * offset;
            m.x = m.goal + (offset + impulse * dt) * decay;
            m.speed = (m.speed - k * impulse * dt) * decay;
            if (reduced || (Math.abs(m.x - m.goal) < .0008 && Math.abs(m.speed) < .01)) {
                m.x = m.goal;
                m.speed = m.frame = 0;
                setPosition(m.x);
                onSelect(items[wrap(m.goal, total)].project.id);
                return;
            }
            setPosition(m.x);
            m.frame = requestAnimationFrame(tick);
        };
        m.frame = requestAnimationFrame(tick);
    };
    const step = (delta: number) => {
        const m = motion.current;
        glide(m.goal + delta, m.speed);
    };
    const snapWheel = useEffectEvent(() => glide(motion.current.x));
    useEffect(() => {
        const element = stage.current;
        if (!element || total < 2) return;
        let timer: ReturnType<typeof setTimeout>;
        const wheel = (event: WheelEvent) => {
            if (event.ctrlKey || drag.current) return;
            const dx = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
            if (!dx || (!event.shiftKey && Math.abs(dx) <= Math.abs(event.deltaY))) return;
            event.preventDefault();
            const m = motion.current;
            cancelAnimationFrame(m.frame);
            m.frame = 0;
            const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientWidth : 1;
            m.x += dx * unit / Math.min(340, element.clientWidth * .5);
            m.goal = Math.round(m.x);
            m.speed = 0;
            setPosition(m.x);
            clearTimeout(timer);
            timer = setTimeout(() => { if (!drag.current && !m.frame) snapWheel(); }, 90);
        };
        element.addEventListener('wheel', wheel, { passive: false });
        return () => {
            clearTimeout(timer);
            element.removeEventListener('wheel', wheel);
        };
    }, [total]);
    const release = (commit: boolean, time: number) => {
        const gesture = drag.current;
        if (!gesture) return;
        drag.current = null;
        setDragging(false);
        const m = motion.current;
        if (!gesture.captured && !preventClick.current) return;
        const speed = commit ? gesture.speed * Math.exp(-Math.max(0, time - gesture.time - 25) / 65) : 0;
        const coast = clamp(speed * .24, Math.min(6, total - 1));
        let end = Math.round(m.x + coast);
        const travel = m.x - gesture.origin;
        if (commit && end === Math.round(gesture.origin) && Math.abs(travel) > .22 && travel * speed >= 0) {
            end += Math.sign(travel);
        }
        glide(end, clamp(speed, Math.abs(end - m.x) * 10));
    };

    return (
        <div id="archive-results" role="region" aria-label="작품 사진 회전 보기"
            className="orbit" onKeyDown={event => {
                if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                    event.preventDefault();
                    step(event.key === 'ArrowLeft' ? -1 : 1);
                }
            }}>
            <div ref={stage} className="orbit-stage" data-moving={dragging}
                onDragStart={event => event.preventDefault()}
                onPointerDown={event => {
                    if (!event.isPrimary || event.button !== 0 || total < 2) return;
                    const m = motion.current;
                    preventClick.current = Boolean(m.frame);
                    cancelAnimationFrame(m.frame);
                    m.frame = 0;
                    drag.current = { id: event.pointerId, x: event.clientX, lastX: event.clientX,
                        y: event.clientY, time: event.timeStamp, origin: m.x, speed: 0, captured: false,
                        step: Math.min(320, event.currentTarget.clientWidth * .44) };
                }}
                onPointerMove={event => {
                    const g = drag.current;
                    if (!g || event.pointerId !== g.id) return;
                    const dx = g.x - event.clientX;
                    if (!g.captured) {
                        if (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(g.y - event.clientY)) return;
                        event.currentTarget.setPointerCapture(event.pointerId);
                        preventClick.current = g.captured = true;
                        setDragging(true);
                    }
                    const dt = Math.max(1, event.timeStamp - g.time);
                    const velocity = (g.lastX - event.clientX) * 1000 / (g.step * dt);
                    g.speed += (clamp(velocity, 25) - g.speed) * (1 - Math.exp(-dt / 42));
                    g.lastX = event.clientX;
                    g.time = event.timeStamp;
                    motion.current.x = g.origin + dx / g.step;
                    setPosition(motion.current.x);
                }}
                onPointerUp={event => { if (event.pointerId === drag.current?.id) release(true, event.timeStamp); }}
                onPointerCancel={event => { if (event.pointerId === drag.current?.id) release(false, event.timeStamp); }}
                onLostPointerCapture={event => {
                    if (event.target === event.currentTarget && event.pointerId === drag.current?.id) {
                        release(false, event.timeStamp);
                    }
                }}
                onPointerLeave={event => { if (!drag.current?.captured) release(false, event.timeStamp); }}
                onClickCapture={event => {
                    if (event.detail && preventClick.current) {
                        event.preventDefault();
                        event.stopPropagation();
                    }
                }}>
                {Array.from({ length: 9 }, (_, slot) => {
                    const n = center + slot - 4;
                    const i = wrap(n, total);
                    const work = items[i];
                    const distance = n - position;
                    const d = Math.abs(distance);
                    const edge = Math.min(3.55, total / 2);
                    if (d > edge + .5) return null;
                    const side = Math.sign(distance);
                    const x = side * (Math.min(1, d) * 96 + Math.max(0, d - 1) * 61);
                    const z = -Math.min(d, 1) * 29 - Math.max(0, d - 1) * 18;
                    const angle = side * (Math.min(1, d) * 48 - Math.max(0, d - 1) * 3);
                    const front = n === center;
                    return (
                        <button key={n} type="button" className="orbit-frame"
                            tabIndex={-1} aria-hidden={front || d >= edge} aria-label={work.title}
                            onClick={() => glide(n)}
                            style={{
                                animationDelay: `-${i * 1.73}s`,
                                animationName: front ? 'none' : undefined,
                                transform: `translate(-50%, -50%) translate3d(${x}%,0,${z}cqw) rotateY(${angle}deg)`,
                                zIndex: Math.round(100 - d * 10),
                                opacity: Math.max(0, Math.min(1, (edge - d) * 2)),
                                pointerEvents: d >= edge ? 'none' : 'auto',
                            }}>
                            <WorkImage source={work.project.thumbnail} alt="" style={THUMB_FOCUS[work.project.id]}
                                sizes={THUMB_FOCUS[work.project.id] ? '100vw' : '(max-width: 767px) 66vw, 38vw'}
                                className="h-full w-full object-cover" />
                        </button>
                    );
                })}
                <Link className="orbit-open" href={`/project/${current.project.id}/`}
                    aria-label={`${current.title} 작업 보기`} />
            </div>
            <div className="orbit-legend">
                <button type="button" onClick={() => step(-1)} aria-label="이전 사진" disabled={total < 2}>←</button>
                <div aria-live="polite" aria-atomic="true">
                    <Link href={`/project/${current.project.id}/`}>{current.title} ↗</Link>
                    <p className="text-sm text-muted">{current.medium} · {current.project.year}</p>
                </div>
                <button type="button" onClick={() => step(1)} aria-label="다음 사진" disabled={total < 2}>→</button>
            </div>
        </div>
    );
}
