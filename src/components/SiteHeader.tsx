'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PROFILE } from '@/lib/works';

const Menu = () => (
    <nav aria-label="주요 메뉴">
        <Link href="/#selected">주요 작업</Link>
        <Link href="/#works">아카이브</Link>
        <Link href="/#about">소개</Link>
    </nav>
);

export default function SiteHeader() {
    const home = usePathname() === '/';
    return (
        <>
            <header className={home ? 'masthead' : 'masthead compact'}>
                <Link href="/" className="signature" aria-label="acornriver 홈">
                    {home ? PROFILE.realName : PROFILE.name}
                    {home && <span>미디어 아티스트</span>}
                </Link>
                <Menu />
            </header>
            <ReturningHeader />
        </>
    );
}

// 내려가 있다가 위로 올릴 때만 나타난다. 내려가며 보는 동안에는 영상을 가리지 않는다.
function ReturningHeader() {
    const [shown, setShown] = useState(false);
    // 메뉴나 '맨 위로', 뒤로 가기를 눌러 저절로 움직이는 동안에는 나타나지 않는다.
    const automatic = useRef(false);

    useEffect(() => {
        let last = window.scrollY;
        const onScroll = () => {
            const y = window.scrollY;
            const delta = y - last;
            const bottom = document.documentElement.scrollHeight - window.innerHeight;
            if (y < 90) setShown(false);
            else if (Math.abs(delta) < 5) return;
            else if (delta > 0) setShown(false);
            // 맨 아래에서 튕겨 올라오는 움직임은 넘어간다.
            else if (!automatic.current && y < bottom - 4) setShown(true);
            last = y;
        };
        const byHand = () => { automatic.current = false; };
        const byClick = () => { automatic.current = true; };
        const hands = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const;
        window.addEventListener('scroll', onScroll, { passive: true });
        hands.forEach(type => window.addEventListener(type, byHand, { passive: true }));
        window.addEventListener('click', byClick);
        window.addEventListener('popstate', byClick);
        return () => {
            window.removeEventListener('scroll', onScroll);
            hands.forEach(type => window.removeEventListener(type, byHand));
            window.removeEventListener('click', byClick);
            window.removeEventListener('popstate', byClick);
        };
    }, []);

    return (
        <header className="masthead returning" data-shown={shown} inert={!shown} onClick={() => setShown(false)}>
            <Link href="/" className="signature" aria-label="acornriver 홈">{PROFILE.name}</Link>
            <Menu />
        </header>
    );
}
