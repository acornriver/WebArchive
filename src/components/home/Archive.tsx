'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import ArchiveOrbit from './ArchiveOrbit';
import WorkImage from '@/components/WorkImage';
import { workDetails } from '@/data/work-details';
import { ARCHIVE_TABS, THUMB_FOCUS, works } from '@/lib/works';

const newestFirst = [...works].reverse();

// 작업을 보고 돌아왔을 때 보던 자리를 그대로 연다. 새로고침하면 처음으로 돌아간다.
const lastView = { spatial: true, tag: null as string | null, activeId: null as string | null };

export default function Archive() {
    const [spatial, setSpatial] = useState(lastView.spatial);
    const [tag, setTag] = useState(lastView.tag);
    const [activeId, setActiveId] = useState(lastView.activeId);
    const reduceMotion = Boolean(useReducedMotion());

    useEffect(() => {
        Object.assign(lastView, { spatial, tag, activeId });
    }, [spatial, tag, activeId]);

    const listed = newestFirst.filter((w) => !tag || w.project.tags?.includes(tag));
    const previewWork = listed.find((w) => w.project.id === activeId) ?? listed[0];
    const previewDetail = previewWork ? workDetails[previewWork.project.id] : undefined;

    return (
        <section
            id="works"
            aria-labelledby="archive-heading"
            className="mx-auto max-w-[1600px] px-5 pt-20 pb-20 md:px-10 md:pt-28 md:pb-28"
        >
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-x-10 sm:gap-y-6 md:mb-12">
                <div className="flex w-full items-baseline gap-3 sm:w-auto">
                    <h2 id="archive-heading" className="display-title text-[1.75rem] md:text-[3rem]">
                        아카이브
                    </h2>
                    <div className="orbit-mode" role="group" aria-label="보기 방식">
                        <button
                            type="button"
                            aria-pressed={spatial}
                            onClick={() => setSpatial(true)}
                            className="transition-colors hover:text-ink"
                        >
                            입체
                        </button>
                        <button
                            type="button"
                            aria-pressed={!spatial}
                            onClick={() => setSpatial(false)}
                            className="transition-colors hover:text-ink"
                        >
                            목록
                        </button>
                    </div>
                </div>

                <div
                    role="group"
                    aria-label="작업 분류"
                    className="no-scrollbar -mx-5 flex flex-nowrap gap-x-5 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 md:gap-x-6"
                >
                    {ARCHIVE_TABS.map((tab) => {
                        const isOn = tab.tag === tag;
                        return (
                            <button
                                key={tab.label}
                                type="button"
                                aria-pressed={isOn}
                                aria-controls="archive-results"
                                onClick={() => {
                                    setTag(tab.tag);
                                    setActiveId(null);
                                }}
                                className={`min-h-11 shrink-0 whitespace-nowrap text-sm transition-colors ${
                                    isOn
                                        ? 'font-semibold text-ink'
                                        : 'text-muted hover:text-ink'
                                }`}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            <p role="status" className="sr-only">
                {listed.length}개의 작업
            </p>

            <AnimatePresence mode="wait" initial={false}>
            {spatial && previewWork ? (
                <motion.div
                    key={`orbit-${tag ?? 'all'}`}
                    initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
                >
                    <ArchiveOrbit items={listed} selected={previewWork} onSelect={setActiveId} />
                </motion.div>
            ) : (
            <motion.div
                key={`list-${tag ?? 'all'}`}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-12"
            >
                {/* Left: Architectural Exhibition Index */}
                <ol
                    id="archive-results"
                    className="lg:col-span-7"
                >
                    {listed.map((work) => {
                        const id = work.project.id;
                        const isSelected = previewWork?.project.id === id;
                        return (
                            <li key={id}>
                                <Link
                                    href={`/project/${id}`}
                                    onMouseEnter={() => setActiveId(id)}
                                    onFocus={() => setActiveId(id)}
                                    className={`group flex items-center gap-3 py-4 md:px-3 transition-colors md:gap-5 md:py-4.5 ${
                                        isSelected
                                            ? 'lg:bg-surface'
                                            : 'hover:bg-surface/50'
                                    }`}
                                >
                                    {/* Mobile inline crisp thumbnail */}
                                    <div className="relative h-16 w-24 shrink-0 overflow-hidden bg-surface outline outline-1 -outline-offset-1 outline-rule lg:hidden">
                                        <WorkImage
                                            source={work.project.thumbnail}
                                            alt={work.title}
                                            style={THUMB_FOCUS[work.project.id]}
                                            sizes={THUMB_FOCUS[work.project.id] ? '240px' : '96px'}
                                            className="h-full w-full object-cover"
                                        />
                                    </div>


                                    <div className="min-w-0 flex-1">
                                        <span className="meta-index mb-0.5 block text-muted lg:hidden">
                                            {work.project.year}
                                        </span>
                                        <h3 className="leading-snug text-[15px] font-medium tracking-[-0.02em] text-ink transition-colors group-hover:text-accent md:text-[1.0625rem]">
                                            {work.title}
                                        </h3>
                                        <p className="mt-0.5 truncate text-xs text-muted md:hidden">
                                            {work.medium}
                                        </p>
                                    </div>

                                    <span className="hidden shrink-0 text-sm text-muted md:inline">
                                        {work.medium}
                                    </span>

                                    <span className="meta-index hidden w-12 shrink-0 text-right text-muted md:inline">
                                        {work.project.year}
                                    </span>

                                    <span
                                        aria-hidden
                                        className="shrink-0 text-sm text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                                    >
                                        ↗
                                    </span>
                                </Link>
                            </li>
                        );
                    })}
                </ol>

                {/* Right: Sticky Exhibition Plate Preview (Desktop) */}
                {previewWork && (
                    <aside
                        aria-label="선택된 작업 미리보기"
                        className="hidden lg:sticky lg:top-24 lg:col-span-5 lg:block"
                    >
                        <Link
                            href={`/project/${previewWork.project.id}`}
                            className="group block"
                        >
                            <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface outline outline-1 -outline-offset-1 outline-rule">
                                <WorkImage
                                    key={previewWork.project.id}
                                    source={previewWork.project.thumbnail}
                                    alt={previewWork.title}
                                    priority
                                    style={THUMB_FOCUS[previewWork.project.id]}
                                    sizes={THUMB_FOCUS[previewWork.project.id] ? '100vw' : '40vw'}
                                    className="plate-preview-enter h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
                                />
                            </div>

                            <div className="mt-4 border-t border-rule-strong pt-4">
                                <div className="meta-index flex items-center justify-between text-muted">
                                    <span>
                                        {previewWork.medium} · {previewWork.project.year}
                                    </span>
                                </div>
                                <h3 className="display-title mt-2.5 text-2xl transition-colors group-hover:text-accent">
                                    {previewWork.title}
                                </h3>
                                {previewDetail?.summary && (
                                    <p className="editorial-serif mt-2.5 line-clamp-3 text-sm leading-[1.85] text-muted">
                                        {previewDetail.summary}
                                    </p>
                                )}
                                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink underline decoration-rule-strong underline-offset-4 transition-colors group-hover:text-accent group-hover:decoration-accent">
                                    작업 보기 ↗
                                </span>
                            </div>
                        </Link>
                    </aside>
                )}
            </motion.div>
            )}
            </AnimatePresence>
        </section>
    );
}
