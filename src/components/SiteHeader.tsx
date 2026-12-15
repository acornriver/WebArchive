'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PROFILE } from '@/lib/works';

export default function SiteHeader() {
    const home = usePathname() === '/';
    return (
        <header className={home ? 'masthead' : 'masthead compact'}>
            <Link href="/" className="signature" aria-label="acornriver 홈">
                {home ? PROFILE.realName : PROFILE.name}
                {home && <span>미디어 아티스트</span>}
            </Link>
            <nav aria-label="주요 메뉴">
                <Link href="/#selected">주요 작업</Link>
                <Link href="/#works">아카이브</Link>
                <Link href="/#about">소개</Link>
            </nav>
        </header>
    );
}
