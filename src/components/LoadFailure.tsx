'use client';

import { useEffect, useState } from 'react';

const KEY = 'load-retry-at';
const WAIT = 20_000; // 이 안에 또 실패하면 되풀이하지 않고 안내를 보여준다(ms)

// 새 버전이 올라갔거나 연결이 끊겨 페이지의 코드 파일을 받지 못한 경우
const isMissingFile = (error: Error) =>
    error.name === 'ChunkLoadError' || /loading (css )?chunk|dynamically imported module/i.test(error.message);

function mayRetry(): boolean {
    try {
        return navigator.onLine && Date.now() - Number(sessionStorage.getItem(KEY) ?? 0) > WAIT;
    } catch {
        return false; // 기록을 남길 수 없으면 새로고침이 끝없이 이어질 수 있다.
    }
}

export default function LoadFailure({ error }: { error: Error }) {
    const [retrying] = useState(() => isMissingFile(error) && mayRetry());

    useEffect(() => {
        if (retrying) {
            sessionStorage.setItem(KEY, String(Date.now()));
            window.location.reload();
            return;
        }
        // 연결이 돌아오면 누르지 않아도 다시 연다.
        const reload = () => window.location.reload();
        window.addEventListener('online', reload);
        return () => window.removeEventListener('online', reload);
    }, [retrying]);

    if (retrying) return <main id="main-content" className="load-failure" aria-busy="true" />;
    return (
        <main id="main-content" className="load-failure" role="alert">
            <h1>페이지를 불러오지 못했습니다.</h1>
            <p>연결이 잠시 끊겼을 수 있습니다.</p>
            <div>
                <button type="button" onClick={() => window.location.reload()}>다시 불러오기</button>
                {/* 파일이 어긋난 상태라 화면만 바꾸지 않고 처음부터 새로 연다. */}
                {/* eslint-disable-next-line @next/next/no-location-assign-relative-destination */}
                <button type="button" onClick={() => window.location.assign('/')}>처음으로</button>
            </div>
        </main>
    );
}
