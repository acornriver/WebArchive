'use client';

import { useRef, useState } from 'react';
import WorkImage from './WorkImage';

export default function PhotoFold({ images, title }: { images: string[]; title: string }) {
    const [active, setActive] = useState(0);
    const dialog = useRef<HTMLDialogElement>(null);
    const touch = useRef<number | null>(null);
    const step = (delta: number) => setActive(i => (i + delta + images.length) % images.length);
    const label = (i: number) => `${title} 기록 사진 ${i + 1}`;

    return (
        <section className="photo-fold" aria-label="작업 기록 사진"
            onKeyDown={event => {
                if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                    event.preventDefault();
                    step(event.key === 'ArrowLeft' ? -1 : 1);
                }
            }}>
            <div className="fold-head">
                <h2>기록 사진</h2>
                {images.length > 1 && <div>
                    <button type="button" aria-label="이전 기록 사진" onClick={() => step(-1)}>←</button>
                    <span className="meta-index text-muted" aria-live="polite">{active + 1} / {images.length}</span>
                    <button type="button" aria-label="다음 기록 사진" onClick={() => step(1)}>→</button>
                </div>}
            </div>
            <div className="fold-strip">
                {images.map((source, i) => (
                    <button key={source} type="button" aria-pressed={active === i}
                        aria-label={label(i) + (active === i ? ' 크게 보기' : ' 펼치기')}
                        onClick={() => active === i ? dialog.current?.showModal() : setActive(i)}>
                        <WorkImage source={source} alt="" sizes="(min-width: 768px) 75vw, 100vw" />
                    </button>
                ))}
            </div>
            <dialog ref={dialog} className="photo-viewer" aria-label={title + ' 사진 크게 보기'}
                onClick={event => { if (event.target === dialog.current) dialog.current?.close(); }}
                onTouchStart={event => { touch.current = event.touches.length === 1 ? event.touches[0].clientX : null; }}
                onTouchEnd={event => {
                    if (touch.current === null) return;
                    const dx = touch.current - event.changedTouches[0].clientX;
                    if (Math.abs(dx) > 45) step(Math.sign(dx));
                    touch.current = null;
                }}>
                <div>
                    <button type="button" onClick={() => dialog.current?.close()}>닫기</button>
                    <WorkImage source={images[active]} alt={label(active)} sizes="100vw" />
                    {images.length > 1 && <footer>
                        <button type="button" aria-label="이전 사진" onClick={() => step(-1)}>←</button>
                        <span aria-live="polite">{active + 1} / {images.length}</span>
                        <button type="button" aria-label="다음 사진" onClick={() => step(1)}>→</button>
                    </footer>}
                </div>
            </dialog>
        </section>
    );
}
