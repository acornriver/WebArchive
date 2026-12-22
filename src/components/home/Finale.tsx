'use client';

import { useRef } from 'react';
import Resonance from './Resonance';
import { PROFILE } from '@/lib/works';

// 첫 화면의 이름으로 끝난다. 여기서도 당길 수 있고, 누르면 맨 위로 돌아간다.
export default function Finale() {
    const press = useRef<{ x: number; y: number } | null>(null);
    return (
        <section className="finale" aria-label="연락처">
            <button type="button" className="letter-switch" aria-label="맨 위로"
                onPointerDown={event => { press.current = { x: event.clientX, y: event.clientY }; }}
                onClick={event => {
                    const from = press.current;
                    press.current = null;
                    if (event.detail && from && Math.hypot(event.clientX - from.x, event.clientY - from.y) > 6) return;
                    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
                    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
                }}>
                <Resonance phase={1} visible />
            </button>
            <footer>
                <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
                <ul>
                    {PROFILE.links.map(link => (
                        <li key={link.href}>
                            <a href={link.href} target="_blank" rel="noopener noreferrer">{link.label} <span aria-hidden="true">↗</span></a>
                        </li>
                    ))}
                </ul>
                <span>© 2026 {PROFILE.name}</span>
            </footer>
        </section>
    );
}
