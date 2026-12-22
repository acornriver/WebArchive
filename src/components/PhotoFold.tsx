'use client';

import { useRef, useState } from 'react';
import WorkImage, { imageAsset } from './WorkImage';

type Photo = { source: string; index: number; ratio: number; width: number };

// 원래 비율 그대로, 한 줄의 높이가 같아지도록 묶는다.
function toRows(images: string[]): Photo[][] {
    const assets = images.map(imageAsset);
    // 작은 원본은 크게 늘리면 흐려지므로 한 줄에 더 많이 놓는다.
    const target = assets.some(asset => asset.width < 1000) ? 4.9 : 2.4;
    const photos = images.map((source, index) => ({ source, index, ratio: assets[index].width / assets[index].height, width: assets[index].width }));
    const rows: Photo[][] = [];
    let row: Photo[] = [];
    const sum = (list: Photo[]) => list.reduce((total, photo) => total + photo.ratio, 0);
    for (const photo of photos) {
        row.push(photo);
        if (sum(row) >= target) {
            rows.push(row);
            row = [];
        }
    }
    if (row.length) {
        // 세로 사진 한 장만 남으면 윗줄에 붙인다.
        if (rows.length && sum(row) < 1.2) rows[rows.length - 1].push(...row);
        else rows.push(row);
    }
    return rows;
}

// 작은 원본은 고해상도 화면에서도 흐리지 않을 만큼만 키우고, 남는 자리는 비워 둔다.
function rowLimit(row: Photo[]): number | undefined {
    const total = row.reduce((sum, photo) => sum + photo.ratio, 0);
    const limits = row.filter(photo => photo.width < 1000).map(photo => (photo.width / 1.5) * (total / photo.ratio));
    return limits.length ? Math.round(Math.min(...limits)) : undefined;
}

export default function PhotoFold({ images, title }: { images: string[]; title: string }) {
    const [active, setActive] = useState(0);
    const dialog = useRef<HTMLDialogElement>(null);
    const touch = useRef<number | null>(null);
    const step = (delta: number) => setActive(i => (i + delta + images.length) % images.length);
    const label = (i: number) => `${title} 기록 사진 ${i + 1}`;

    return (
        <section className="photo-wall" aria-label="작업 기록 사진">
            <h2>기록 사진</h2>
            {toRows(images).map(row => (
                <div key={row[0].source} className="photo-row" style={{ maxWidth: rowLimit(row) }}>
                    {row.map(({ source, index, ratio }) => (
                        <button key={source} type="button" aria-label={label(index) + ' 크게 보기'}
                            style={{
                                flexGrow: ratio,
                                aspectRatio: ratio,
                                maxWidth: row.length === 1 ? `min(100%, ${(ratio * 84).toFixed(1)}svh)` : undefined,
                            }}
                            onClick={() => { setActive(index); dialog.current?.showModal(); }}>
                            <WorkImage source={source} alt=""
                                sizes={`(min-width: 768px) ${Math.ceil(95 / row.length)}vw, 100vw`} />
                        </button>
                    ))}
                </div>
            ))}
            <dialog ref={dialog} className="photo-viewer" aria-label={title + ' 사진 크게 보기'}
                onKeyDown={event => {
                    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                        event.preventDefault();
                        step(event.key === 'ArrowLeft' ? -1 : 1);
                    }
                }}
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
