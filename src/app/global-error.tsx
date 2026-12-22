'use client';

import './globals.css';
import LoadFailure from '@/components/LoadFailure';

// 레이아웃까지 실패했을 때. 레이아웃을 대신하므로 html부터 그린다.
export default function GlobalError({ error }: { error: Error }) {
    return (
        <html lang="ko">
            <body>
                <title>acornriver 강민혁</title>
                <LoadFailure error={error} />
            </body>
        </html>
    );
}
