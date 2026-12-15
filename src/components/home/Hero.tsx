'use client';

import { useCallback, useMemo, useState } from 'react';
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
            <div className="screen">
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
