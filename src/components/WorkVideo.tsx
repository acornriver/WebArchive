'use client';

import { useEffect, useRef, useState } from 'react';
import WorkImage from '@/components/WorkImage';

export type VideoStatus = 'idle' | 'loading' | 'playing' | 'error';
const YOUTUBE_ORIGIN = 'https://www.youtube.com';

interface Props {
    videoId: string | null;
    start?: number;
    poster: string;
    alt: string;
    active?: boolean;
    priority?: boolean;
    mono?: boolean;
    soundOn?: boolean;
    retry?: number;
    // 화면에 보이는지를 부모가 직접 판단할 때(겹쳐 쌓인 장면)
    controlled?: boolean;
    // 유튜브가 시작할 때 잠깐 띄우는 제목과 버튼이 사라진 뒤에 보여준다(ms)
    revealDelay?: number;
    onStatus?: (status: VideoStatus) => void;
    sizes?: string;
}

// The poster remains visible until playback is confirmed. Offscreen players are removed.
export default function WorkVideo({ videoId, start = 0, poster, alt, active, priority, mono,
    soundOn = false, retry = 0, controlled = false, revealDelay = 0, onStatus, sizes = '100vw' }: Props) {
    const boxRef = useRef<HTMLDivElement>(null);
    const [inView, setInView] = useState(false);
    const [pageVisible, setPageVisible] = useState(true);
    const [reduceMotion, setReduceMotion] = useState(true);

    useEffect(() => {
        const media = window.matchMedia('(prefers-reduced-motion: reduce)');
        const updateMotion = () => setReduceMotion(media.matches);
        const updateVisibility = () => setPageVisible(!document.hidden);
        updateMotion();
        updateVisibility();
        media.addEventListener('change', updateMotion);
        document.addEventListener('visibilitychange', updateVisibility);
        const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting && entry.intersectionRatio >= 0.35), { threshold: [0, 0.35] });
        if (boxRef.current) observer.observe(boxRef.current);
        return () => {
            observer.disconnect();
            media.removeEventListener('change', updateMotion);
            document.removeEventListener('visibilitychange', updateVisibility);
        };
    }, []);

    const playing = videoId && (controlled || inView) && pageVisible && active !== false && (!reduceMotion || retry > 0);
    return (
        <div ref={boxRef} className="video-box absolute inset-0 overflow-hidden bg-stage">
            <WorkImage source={poster} alt={alt} priority={priority} sizes={sizes}
                className={`absolute inset-0 h-full w-full object-cover ${mono ? 'grayscale transition duration-500 group-hover:grayscale-0 group-focus-visible:grayscale-0' : ''}`} />
            {playing && <Frame key={`${videoId}-${retry}`} videoId={videoId} start={start} title={alt}
                soundOn={soundOn} revealDelay={revealDelay} onStatus={onStatus} />}
        </div>
    );
}

function Frame({ videoId, start, title, soundOn, revealDelay, onStatus }: {
    videoId: string; start: number; title: string; soundOn: boolean; revealDelay: number;
    onStatus?: (status: VideoStatus) => void;
}) {
    const frameRef = useRef<HTMLIFrameElement>(null);
    const loadedRef = useRef(false);
    const listen = () => frameRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), YOUTUBE_ORIGIN
    );
    const [shown, setShown] = useState(false);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        let settled = false;
        let reveal: ReturnType<typeof setTimeout> | undefined;
        onStatus?.('loading');
        const ask = setInterval(() => {
            if (!loadedRef.current) return;
            listen();
        }, 250);
        const fail = () => {
            clearInterval(ask);
            setFailed(true);
            onStatus?.('error');
        };
        const deadline = setTimeout(fail, 12000);
        const onMessage = (event: MessageEvent) => {
            if (event.origin !== YOUTUBE_ORIGIN || event.source !== frameRef.current?.contentWindow || typeof event.data !== 'string') return;
            try {
                const data = JSON.parse(event.data);
                if (data.event === 'onError') { clearTimeout(deadline); fail(); return; }
                const state = data.info?.playerState ?? (data.event === 'onStateChange' ? data.info : undefined);
                if (state === 1 && !settled) {
                    settled = true;
                    clearTimeout(deadline);
                    clearInterval(ask);
                    reveal = setTimeout(() => {
                        setShown(true);
                        onStatus?.('playing');
                    }, revealDelay);
                }
            } catch { /* Ignore non-player messages. */ }
        };
        window.addEventListener('message', onMessage);
        return () => {
            clearInterval(ask);
            clearTimeout(deadline);
            clearTimeout(reveal);
            window.removeEventListener('message', onMessage);
            onStatus?.('idle');
        };
    }, [onStatus, revealDelay]);

    useEffect(() => {
        if (!shown) return;
        frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: soundOn ? 'unMute' : 'mute', args: [] }), YOUTUBE_ORIGIN);
    }, [shown, soundOn]);

    if (failed) return null;
    return <iframe ref={frameRef} onLoad={() => { loadedRef.current = true; listen(); }}
        src={`${YOUTUBE_ORIGIN}/embed/${videoId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${videoId}&rel=0&playsinline=1&disablekb=1&enablejsapi=1&start=${start}`}
        title={`${title} 미리보기`} allow="autoplay; encrypted-media" referrerPolicy="strict-origin-when-cross-origin"
        tabIndex={-1} aria-hidden="true"
        className={`video-cover pointer-events-none transition-opacity duration-200 ${shown ? 'opacity-100' : 'opacity-0'}`} />;
}
