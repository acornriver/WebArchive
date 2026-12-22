'use client';

import { useSyncExternalStore } from 'react';
import WorkImage from './WorkImage';

const QUERY = '(prefers-reduced-motion: reduce)';
const subscribe = () => () => {};

// 들어가자마자 소리 없이 재생한다. 동작 줄이기를 켠 사람에게는 자동재생하지 않는다.
export default function DetailVideo({ videoId, start, poster, title }: {
    videoId: string; start: number; poster: string; title: string;
}) {
    const autoplay = useSyncExternalStore<boolean | null>(subscribe, () => !matchMedia(QUERY).matches, () => null);
    return (
        <>
            <WorkImage source={poster} alt="" priority />
            {autoplay !== null && (
                <iframe
                    src={`https://www.youtube.com/embed/${videoId}?controls=1&rel=0&playsinline=1&start=${start}${autoplay ? '&autoplay=1&mute=1' : ''}`}
                    allow="autoplay; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title={title}
                    referrerPolicy="strict-origin-when-cross-origin"
                />
            )}
        </>
    );
}
