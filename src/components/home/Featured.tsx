'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import WorkVideo, { type VideoStatus } from '@/components/WorkVideo';
import { SCENES, getWork, type Work } from '@/lib/works';

const scenes = SCENES.flatMap(scene => {
    const work = getWork(scene.id);
    return work ? [{ ...scene, work }] : [];
});

export default function Featured() {
    const marks = useRef<HTMLDivElement>(null);
    const [onScreen, setOnScreen] = useState<boolean[]>([]);

    // 장면은 겹쳐 쌓이므로(sticky) 장면 자체로는 가려졌는지 알 수 없다.
    // 같은 높이의 보이지 않는 표식으로 지금 보이는 장면만 튼다.
    useEffect(() => {
        const items = Array.from(marks.current?.children ?? []);
        const observer = new IntersectionObserver(entries => {
            setOnScreen(previous => {
                const next = items.map((_, i) => previous[i] ?? false);
                entries.forEach(entry => { next[items.indexOf(entry.target)] = entry.isIntersecting; });
                return next;
            });
        }, { rootMargin: '-2px 0px -2px 0px' });
        items.forEach(item => observer.observe(item));
        return () => observer.disconnect();
    }, []);

    return (
        <section id="selected" className="scenes" aria-labelledby="scenes-heading">
            <h2 id="scenes-heading" className="sr-only">주요 작업</h2>
            <div ref={marks} className="scene-marks" aria-hidden="true">
                {scenes.map(scene => <i key={scene.id} />)}
            </div>
            {scenes.map((scene, i) => (
                <Scene key={scene.id} work={scene.work} line={scene.line} active={onScreen[i] ?? false} first={i === 0} />
            ))}
        </section>
    );
}

function Scene({ work, line, active, first }: {
    work: Work; line: string; active: boolean; first: boolean;
}) {
    const [playing, setPlaying] = useState(false);
    const [soundOn, setSoundOn] = useState(false);
    const onStatus = useCallback((status: VideoStatus) => {
        setPlaying(status === 'playing');
        if (status !== 'playing') setSoundOn(false);
    }, []);

    return (
        <article className="scene">
            <WorkVideo videoId={work.videoId} start={work.start} poster={work.project.thumbnail}
                alt={work.title} active={active} controlled revealDelay={2800} soundOn={soundOn} onStatus={onStatus} />
            {first && <p className="scenes-heading" aria-hidden="true">주요 작업</p>}
            <Link href={`/project/${work.project.id}/`} className="scene-link">
                <p className="scene-meta">{work.medium} · {work.project.year}</p>
                <h3>{work.title} <span aria-hidden="true">↗</span></h3>
                <p className="scene-line">{line}</p>
            </Link>
            {playing && (
                <button type="button" className="scene-sound" aria-pressed={soundOn} onClick={() => setSoundOn(on => !on)}>
                    {soundOn ? '소리 끄기' : '소리 켜기'}
                </button>
            )}
        </article>
    );
}
