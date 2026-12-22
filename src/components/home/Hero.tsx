'use client';

import { useCallback, useMemo, useRef, useState, type PointerEvent } from 'react';
import Link from 'next/link';
import Resonance from './Resonance';
import WorkVideo, { VideoStatus } from '@/components/WorkVideo';
import { FEATURED, HERO_ID, HERO_LINE, getWork } from '@/lib/works';

interface ReelEntry {
    id: string;
    where: string;
    line: string;
}

const REEL_ITEMS: ReelEntry[] = [
    {
        id: HERO_ID,
        where: '사운드 퍼포먼스 · SIA Digitalarts Festival',
        line: HERO_LINE,
    },
    ...FEATURED,
];

export default function Hero() {
    const [activeIndex, setActiveIndex] = useState(0);
    const [soundOn, setSoundOn] = useState(false);
    const [lettering, setLettering] = useState(true);
    const [paused, setPaused] = useState(false);
    const [retry, setRetry] = useState(0);
    const [status, setStatus] = useState<VideoStatus>('idle');

    const resolvedReel = useMemo(
        () =>
            REEL_ITEMS.map((entry) => {
                const work = getWork(entry.id);
                return work ? { ...entry, work } : null;
            }).filter((item): item is ReelEntry & { work: NonNullable<ReturnType<typeof getWork>> } => item !== null),
        []
    );

    const onStatus = useCallback((next: VideoStatus) => {
        setStatus(next);
        if (next !== 'playing') setSoundOn(false);
    }, []);

    // 끌고 난 뒤의 클릭은 무시한다(이름 숨기기, 작업 열기가 눌리지 않게).
    const press = useRef<{ x: number; y: number } | null>(null);
    const dragged = useRef(false);

    const current = resolvedReel[activeIndex] ?? resolvedReel[0];
    if (!current) return null;

    const { work, where, line } = current;

    const selectReel = (index: number) => {
        if (index === activeIndex) return;
        setActiveIndex(index);
        setPaused(false);
        setSoundOn(false);
        setStatus('idle');
        setRetry(0);
    };

    const onPointerDown = (event: PointerEvent) => {
        if (!event.isPrimary) return;
        press.current = { x: event.clientX, y: event.clientY };
        dragged.current = false;
    };
    const onPointerMove = (event: PointerEvent) => {
        if (!press.current || !event.isPrimary) return;
        if (Math.hypot(event.clientX - press.current.x, event.clientY - press.current.y) > 6) dragged.current = true;
    };
    // 손가락으로 옆으로 밀면 이전·다음 작업으로 넘어간다.
    const onPointerUp = (event: PointerEvent) => {
        if (!press.current || !event.isPrimary) return;
        const dx = event.clientX - press.current.x;
        const dy = event.clientY - press.current.y;
        press.current = null;
        if (event.pointerType === 'mouse' || Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
        const count = resolvedReel.length;
        selectReel((activeIndex + (dx < 0 ? 1 : -1) + count) % count);
    };

    const togglePlayback = () => {
        if (status === 'playing' || status === 'loading') {
            setPaused(true);
        } else {
            setPaused(false);
            setRetry((v) => v + 1);
        }
    };

    const isRunning = status === 'playing' || status === 'loading';
    const href = `/project/${work.project.id}/`;
    return (
        <section className="projection" aria-label="대표 작업 상영">
            <div className="screen" onPointerDown={onPointerDown} onPointerMove={onPointerMove}
                onPointerUp={onPointerUp} onPointerCancel={() => { press.current = null; }}
                onClickCapture={event => {
                    if (!dragged.current || event.detail === 0) return;
                    dragged.current = false;
                    event.preventDefault();
                    event.stopPropagation();
                }}>
                <WorkVideo key={work.project.id} videoId={work.videoId} start={work.start}
                    poster={work.project.thumbnail} alt={work.title} priority active={!paused}
                    soundOn={soundOn} retry={retry} onStatus={onStatus} />
                <button type="button" className="letter-switch" aria-label="작가명 표시"
                    aria-pressed={lettering} onClick={() => setLettering(value => !value)}>
                    <Resonance phase={activeIndex} visible={lettering} />
                    {!lettering && <span>acornriver</span>}
                </button>
                <Link href={href} className="screen-link">
                    <div key={work.project.id} className="screen-label screen-label-enter" aria-live="polite">
                        <p className="screen-medium">{work.project.category.trim()} · {work.project.year}</p>
                        <h1>{work.title} <span aria-hidden="true">↗</span></h1>
                        <p className="screen-line">{line}</p>
                    </div>
                </Link>
                <div className="screen-tools">
                    {work.videoId && (
                        <button type="button" onClick={togglePlayback}>
                            {status === 'playing' && <span className="live-dot" aria-hidden="true" />}
                            <span>{isRunning ? '정지' : status === 'error' ? '다시 재생' : '재생'}</span>
                        </button>
                    )}
                    {status === 'playing' && (
                        <button type="button" aria-pressed={soundOn} onClick={() => setSoundOn((v) => !v)}>
                            {soundOn ? '소리 끄기' : '소리 켜기'}
                        </button>
                    )}
                </div>
            </div>
            <div className="reel" role="group" aria-label="상영할 작업 선택">
                {resolvedReel.map(({ work: item }, i) => (
                    <button
                        key={item.project.id}
                        type="button"
                        aria-pressed={activeIndex === i}
                        onClick={() => selectReel(i)}
                    >
                        <span className="reel-num">{item.number}</span>
                        <span className="reel-title">{item.title}</span>
                    </button>
                ))}
            </div>
            <p className="sr-only">{where}</p>
            <a className="descend" href="#selected" aria-label="주요 작업으로 이동">↓</a>
        </section>
    );
}
