'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import WorkVideo, { type VideoStatus } from '@/components/WorkVideo';
import { FEATURED, getWork, type Work } from '@/lib/works';

const featured = FEATURED.flatMap(({ id, line }) => {
    const work = getWork(id);
    return work ? [{ id, line, work }] : [];
});

export default function Featured() {
    const list = useRef<HTMLDivElement>(null);
    const [current, setCurrent] = useState<string | null>(null);

    // 화면 한가운데에 온 작업 하나만 튼다. 나란히 놓인 둘은 왼쪽이 먼저고, 마우스를 올린 쪽으로 넘어간다.
    useEffect(() => {
        const items = Array.from(list.current?.children ?? []);
        const observer = new IntersectionObserver(entries => {
            const first = entries.filter(entry => entry.isIntersecting)
                .map(entry => items.indexOf(entry.target)).sort((a, b) => a - b)[0];
            if (first !== undefined) setCurrent(featured[first].id);
        }, { rootMargin: '-50% 0px -50% 0px' });
        items.forEach(item => observer.observe(item));
        return () => observer.disconnect();
    }, []);

    return (
        <section id="selected" className="featured" aria-labelledby="featured-heading">
            <h2 id="featured-heading">주요 작업</h2>
            <div ref={list} className="featured-list">
                {featured.map(({ id, line, work }) => (
                    <Plate key={id} work={work} line={line} active={current === id} onPoint={() => setCurrent(id)} />
                ))}
            </div>
        </section>
    );
}

function Plate({ work, line, active, onPoint }: {
    work: Work; line: string; active: boolean; onPoint: () => void;
}) {
    const [playing, setPlaying] = useState(false);
    const [soundOn, setSoundOn] = useState(false);
    const onStatus = useCallback((status: VideoStatus) => {
        setPlaying(status === 'playing');
        if (status !== 'playing') setSoundOn(false);
    }, []);

    return (
        <article className="plate" onPointerEnter={event => { if (event.pointerType === 'mouse') onPoint(); }}>
            <Link href={`/project/${work.project.id}/`} className="plate-link">
                <div className="plate-video">
                    <WorkVideo videoId={work.videoId} start={work.start} poster={work.project.thumbnail} alt=""
                        active={active} revealDelay={4000} soundOn={soundOn} onStatus={onStatus} />
                </div>
                <h3>{work.title} <span aria-hidden="true">↗</span></h3>
                <p className="plate-meta">{work.medium} · {work.project.year}</p>
                <p className="plate-line">{line}</p>
            </Link>
            {playing && (
                <button type="button" className="plate-sound" aria-pressed={soundOn} onClick={() => setSoundOn(on => !on)}>
                    {soundOn ? '소리 끄기' : '소리 켜기'}
                </button>
            )}
        </article>
    );
}
