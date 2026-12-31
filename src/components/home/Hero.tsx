'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import Resonance from './Resonance';
import WorkVideo, { VideoStatus } from '@/components/WorkVideo';
import { HERO_ID, HERO_LINE, getWork } from '@/lib/works';

const work = getWork(HERO_ID);

export default function Hero() {
    const [soundOn, setSoundOn] = useState(false);
    const [paused, setPaused] = useState(false);
    const [retry, setRetry] = useState(0);
    const [status, setStatus] = useState<VideoStatus>('idle');

    const onStatus = useCallback((next: VideoStatus) => {
        setStatus(next);
        if (next !== 'playing') setSoundOn(false);
    }, []);

    if (!work) return null;

    const isRunning = status === 'playing' || status === 'loading';
    const togglePlayback = () => {
        setPaused(isRunning);
        if (!isRunning) setRetry((v) => v + 1);
    };

    return (
        <section className="projection" aria-label="대표 작업 상영">
            <div className="screen">
                <WorkVideo videoId={work.videoId} start={work.start} poster={work.project.thumbnail} alt={work.title}
                    priority active={!paused} revealDelay={4000} soundOn={soundOn} retry={retry} onStatus={onStatus} />
                <button type="button" className="letter-switch" aria-label="acornriver 이름 튕기기">
                    <Resonance phase={0} />
                </button>
                <Link href={`/project/${work.project.id}/`} className="screen-link">
                    <div className="screen-label screen-label-enter">
                        <p className="screen-medium">{work.medium} · {work.project.year}</p>
                        <h1>{work.title} <span aria-hidden="true">↗</span></h1>
                        <p className="screen-line">{HERO_LINE}</p>
                    </div>
                </Link>
                <div className="screen-tools">
                    {work.videoId && (
                        <button type="button" onClick={togglePlayback}>
                            {isRunning ? '정지' : status === 'error' ? '다시 재생' : '재생'}
                        </button>
                    )}
                    {status === 'playing' && (
                        <button type="button" aria-pressed={soundOn} onClick={() => setSoundOn((v) => !v)}>
                            {soundOn ? '소리 끄기' : '소리 켜기'}
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
}
