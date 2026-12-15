import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import PhotoFold from '@/components/PhotoFold';
import WorkImage, { imageAsset } from '@/components/WorkImage';
import { workDetails } from '@/data/work-details';
import { works } from '@/lib/works';

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
    return works.map((work) => ({ id: work.project.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    const work = works.find((w) => w.project.id === id);
    if (!work) notFound();
    const details = workDetails[id];
    const description =
        details?.summary ??
        `${work.title}, ${work.project.year}. acornriver(강민혁)의 ${work.project.category.trim()} 작업과 기록.`;
    const url = `/project/${id}/`;
    const image = imageAsset(work.project.thumbnail);
    return {
        title: work.title,
        description,
        alternates: { canonical: url },
        openGraph: {
            title: `${work.title} · acornriver`,
            description,
            url,
            type: 'article',
            images: [{ url: image.src, alt: work.title }],
        },
        twitter: {
            card: 'summary_large_image',
            title: work.title,
            description,
            images: [image.src],
        },
    };
}

export default async function ProjectDetail({ params }: Props) {
    const { id } = await params;
    const index = works.findIndex((w) => w.project.id === id);
    if (index < 0) notFound();
    const work = works[index];
    const { project } = work;
    const details = workDetails[id];
    const prev = works[index - 1];
    const next = works[index + 1];

    const facts = [
        ['매체', details?.medium ?? project.category.trim()],
        ['연도', project.year],
        ['역할', details?.role],
        ['장소', details?.venue],
        ['참여 작가', details?.collaborators],
        ['재료·도구', details?.materials],
        ['수상', details?.recognition],
    ].filter(([, value]) => value);

    return (
        <main id="main-content" className="mx-auto max-w-[1600px] px-5 pb-16 md:px-10 md:pb-24">
            {/* Monograph Folio Header */}
            <header className="pt-10 pb-8 md:pt-16 md:pb-12">
                <div className="flex items-center justify-between gap-4">
                    <Link
                        href="/#works"
                        className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-accent"
                    >
                        <span aria-hidden>←</span>
                        <span>아카이브</span>
                    </Link>

                </div>

                <h1 className="display-title detail-name">
                    {work.title}
                </h1>
            </header>

            {/* Exhibition Wall Label + Summary */}
            <div className="grid grid-cols-1 gap-10 border-t border-rule pt-7 pb-10 md:grid-cols-12 md:pb-14">
                <dl className="grid content-start gap-3 text-sm md:col-span-5">
                    {facts.map(([label, value]) => (
                        <div
                            key={label}
                            className="grid grid-cols-[5rem_1fr] gap-4"
                        >
                            <dt className="text-muted">{label}</dt>
                            <dd className="text-ink">{value}</dd>
                        </div>
                    ))}
                </dl>

                {details?.summary && (
                    <p className="editorial-serif max-w-2xl text-xl leading-[1.8] text-ink md:col-span-6 md:col-start-7 md:text-[1.4rem]">
                        {details.summary}
                    </p>
                )}
            </div>

            {/* Dark Projection Stage */}
            <div className={`relative z-0 isolate w-full bg-stage ${work.videoId ? 'aspect-video' : ''}`}>
                {work.videoId ? (
                    <iframe
                        className="absolute inset-0 h-full w-full"
                        src={`https://www.youtube.com/embed/${work.videoId}?controls=1&rel=0&playsinline=1&start=${work.start}`}
                        allow="autoplay; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        title={work.title}
                        referrerPolicy="strict-origin-when-cross-origin"
                    />
                ) : (
                    <WorkImage
                        source={project.thumbnail}
                        alt={work.title}
                        priority
                        className="max-h-[82svh] w-full object-contain"
                    />
                )}
            </div>

            {project.youtubeUrl && (
                <div className="mt-3 flex justify-end">
                    <a
                        href={project.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 py-1 text-sm text-muted underline decoration-rule-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                    >
                        <span>YouTube</span>
                        <span aria-hidden>↗</span>
                    </a>
                </div>
            )}

            {project.images.length > 0 && <PhotoFold images={project.images} title={work.title} />}

            {/* Artist Note Essay */}
            <section
                aria-labelledby="note-heading"
                className="mt-16 grid grid-cols-1 gap-x-10 gap-y-6 border-t border-rule pt-10 md:mt-24 md:grid-cols-12 md:pt-14"
            >
                <div className="md:col-span-4">
                    <h2 id="note-heading" className="text-sm font-medium text-ink">
                        작업 노트
                    </h2>
                    <p className="meta-index mt-2 text-muted">
                        {work.project.category.trim()} · {project.year}
                    </p>
                </div>

                <div className="note prose min-w-0 max-w-[68ch] md:col-span-7 md:col-start-6">
                    <ReactMarkdown
                        remarkPlugins={[remarkGfm, remarkBreaks]}
                        components={{
                            a: ({ href, children }) => (
                                <a href={href} target="_blank" rel="noopener noreferrer">
                                    {children}
                                </a>
                            ),
                        }}
                    >
                        {project.description}
                    </ReactMarkdown>
                </div>
            </section>

            {/* Prev / Next Diptych Navigation */}
            <nav
                aria-label="다른 작업"
                className="mt-20 grid grid-cols-2 gap-5 border-t border-rule-strong pt-7 md:mt-36 md:gap-8 md:pt-8"
            >
                <div>
                    {prev && (
                        <Link href={`/project/${prev.project.id}`} className="group block">
                            <span className="meta-index inline-flex items-center gap-1.5 text-muted transition-colors group-hover:text-ink">
                                <span aria-hidden className="inline-block transition-transform duration-200 group-hover:-translate-x-1">←</span>
                                <span>이전 · {prev.number}</span>
                            </span>
                            <span className="display-title mt-2 block text-lg transition-colors group-hover:text-accent md:text-3xl">
                                {prev.title}
                            </span>
                        </Link>
                    )}
                </div>
                <div className="text-right">
                    {next && (
                        <Link href={`/project/${next.project.id}`} className="group block">
                            <span className="meta-index inline-flex items-center gap-1.5 text-muted transition-colors group-hover:text-ink">
                                <span>{next.number} · 다음</span>
                                <span aria-hidden className="inline-block transition-transform duration-200 group-hover:translate-x-1">→</span>
                            </span>
                            <span className="display-title mt-2 block text-lg transition-colors group-hover:text-accent md:text-3xl">
                                {next.title}
                            </span>
                        </Link>
                    )}
                </div>
            </nav>
        </main>
    );
}
