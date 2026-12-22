import type { CSSProperties } from 'react';
import { projects } from '@/data/projects';
import { workDetails } from '@/data/work-details';
import { Project } from '@/types';

export interface Work {
    project: Project;
    number: string;
    title: string;
    medium: string;
    videoId: string | null;
    start: number;
}

// '17 철의 언어v2' → 번호 '17', 제목 '철의 언어v2'
function splitTitle(raw: string): { number: string; title: string } {
    const match = raw.match(/^(\d+)\s+(.+)$/);
    return match ? { number: match[1], title: match[2] } : { number: '', title: raw };
}

function parseYouTube(url?: string): { videoId: string | null; start: number } {
    if (!url) return { videoId: null, start: 0 };
    const id = url.match(/(?:youtu\.be\/|[?&]v=|embed\/)([\w-]{11})/);
    const t = url.match(/[?&](?:t|start)=(\d+)/);
    return { videoId: id ? id[1] : null, start: t ? parseInt(t[1], 10) : 0 };
}

// projects.json의 영문 분류를 화면에서는 한글로 통일한다. work-details의 매체가 있으면 그것이 먼저다.
const MEDIUM: Record<string, string> = {
    'Short Film, Media Art': '숏필름 · 미디어아트',
    'Unreal Engine Art': '언리얼 엔진 아트',
    'VR Artwork': 'VR 작업',
    'Sound / AV': '사운드 · 오디오비주얼',
    'Music / Album': '음악 · 앨범',
    'Video / VFX': '영상 · VFX',
    'Short Film': '숏필름',
    'Sound / Performance': '사운드 퍼포먼스',
    'Music / Release': '음악 · 발매',
    'Book / Publication': '책 · 출판',
    'Research / test': '리서치 · 테스트',
    Project: '프로젝트',
};

function mediumOf(project: Project): string {
    const category = project.category.trim();
    return workDetails[project.id]?.medium ?? MEDIUM[category] ?? category;
}

// 가운데를 자르면 여백만 남는 썸네일의 초점
export const THUMB_FOCUS: Record<string, CSSProperties> = {
    // TaBaCo: 돌 사진을 가운데에 두고, 남는 자리는 원본과 같은 회색으로 잇는다.
    p19: { objectPosition: '100% 50%', transform: 'scale(1.4)', transformOrigin: '134% 50%', boxShadow: '0 0 0 100vw #dcdbd7', outline: '3px solid #dcdbd7', outlineOffset: '-2px' },
};

// 사이트에 싣지 않는 작업. 이력(cv.json)에는 그대로 남는다.
const HIDDEN = new Set(['p10', 'p15']); // 연산적 시, 다민프로젝트 01

export const works: Work[] = projects
    .filter((project) => !HIDDEN.has(project.id))
    .map((project) => ({
        project,
        ...splitTitle(project.title),
        medium: mediumOf(project),
        ...parseYouTube(project.youtubeUrl),
    }));

export const getWork = (id: string) => works.find((w) => w.project.id === id);

// 첫 화면에 트는 작업
export const HERO_ID = 'p17';
export const HERO_LINE = '철판에서 난 소리를 다시 철판에 틀었다.';

// 첫 화면에서 대표 작업 다음으로 넘겨보는 작업. where: 어디서 무엇으로, line: 작업 노트에서 가져온 한 문장.
export const FEATURED: { id: string; where: string; line: string }[] = [
    {
        id: 'p16',
        where: '설치 · 감열 프린터, 마이크, 적외선 램프',
        line: '이곳은 당신의 디지털 언어가 잠시 머물다 영원히 사라지는 정거장입니다.',
    },
    {
        id: 'p11',
        where: '인터랙티브 사운드 퍼포먼스 · acornriver, 김승민, 우성현',
        line: '손이 떠난 자리, 텅 빈 공간에 그림자와 소리만이 공명할 때',
    },
    {
        id: 'p0',
        where: '기획·연출·촬영·편집 · 제16회 BIKY 리본 더 비키 부문 수상',
        line: '고3이 된 민혁은 카메라를 들고 자신의 길을 찾는 영상을 찍기 시작한다.',
    },
];

// 첫 화면 아래에서 화면 가득 이어 트는 주요 작업. 첫 화면과 겹치지 않게 고른다.
export const SCENES: { id: string; line: string }[] = [
    { id: 'p8', line: '스피커 안에는 울림판이 있었다.' },
    { id: 'p18', line: 'utf8 - hexadecimal - decode - french' },
    { id: 'p20', line: '노코시타쿠 나이데스네' },
];

export const ARCHIVE_TABS: { tag: string | null; label: string }[] = [
    { tag: null, label: '전체' },
    { tag: 'Interactive/Tech', label: '설치와 퍼포먼스' },
    { tag: 'Film/Video', label: '영상' },
    { tag: 'Sound/Music', label: '음악' },
    { tag: 'Publication/Project', label: '출판과 프로젝트' },
];

// 작가 이름과 연락처
export const PROFILE = {
    name: 'acornriver',
    realName: '강민혁',
    email: 'minhyuk@acornriver.work',
    links: [
        { label: 'Instagram', href: 'https://instagram.com/acornriver_' },
        { label: 'YouTube', href: 'https://youtube.com/@acornriver' },
        { label: 'Blog', href: 'https://www.acornriver.net' },
    ],
};
