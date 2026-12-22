'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

const DURATION = 3200; // 처음부터 끝까지 풀리는 시간(ms)

// 긴 암호문. 몇 줄만 보이다가, 누르면 앞에서부터 숫자가 원래 글자로 바뀐다.
export default function Cipher({ text }: { text: string }) {
    const hex = text.replace(/[^0-9a-f]/g, '');
    // 풀린 글자마다 암호문의 어디까지 읽었는지 함께 적어 둔다(é처럼 두 바이트인 글자가 있다).
    const letters = useMemo(() => {
        const bytes = Uint8Array.from(hex.match(/../g) ?? [], pair => parseInt(pair, 16));
        const encoder = new TextEncoder();
        const found: { letter: string; end: number }[] = [];
        for (const letter of new TextDecoder().decode(bytes)) {
            found.push({ letter, end: (found.at(-1)?.end ?? 0) + encoder.encode(letter).length * 2 });
        }
        return found;
    }, [hex]);

    const [solved, setSolved] = useState(0); // 풀린 글자 수
    const [open, setOpen] = useState(false);
    const box = useRef<HTMLDivElement>(null);
    const frame = useRef(0);
    useEffect(() => () => cancelAnimationFrame(frame.current), []);

    // 접히거나 풀리면서 길이가 크게 바뀌므로, 첫 줄이 화면 위로 지나갔다면 첫 줄로 돌아간다.
    const showTop = (smooth: boolean) => {
        if (box.current && box.current.getBoundingClientRect().top < 0) {
            box.current.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
        }
    };
    const reset = () => {
        cancelAnimationFrame(frame.current);
        showTop(false);
        setOpen(false);
        setSolved(0);
    };
    const solve = () => {
        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        setOpen(true);
        showTop(!reduce);
        if (reduce) {
            setSolved(letters.length);
            return;
        }
        const from = performance.now();
        const tick = (now: number) => {
            const done = Math.min(1, Math.max(0, now - from) / DURATION);
            setSolved(Math.round(done * letters.length));
            if (done < 1) frame.current = requestAnimationFrame(tick);
        };
        frame.current = requestAnimationFrame(tick);
    };

    return (
        <div ref={box} className="cipher" data-open={open}>
            <p>
                {solved > 0 && <span lang="fr">{letters.slice(0, solved).map(({ letter }) => letter).join('')}</span>}
                <span className="cipher-code">{solved > 0 ? hex.slice(letters[solved - 1].end) : text}</span>
            </p>
            <button type="button" onClick={open ? reset : solve}>{open ? '다시 숫자로' : '풀어보기'}</button>
        </div>
    );
}
