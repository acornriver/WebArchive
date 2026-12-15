import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cvData } from '@/data/projects';
import { PROFILE, works } from '@/lib/works';

const CV_ORDER: [heading: string, label: string][] = [
    ['Exhibitions', '전시와 공연'],
    ['Awards', '수상'],
    ['Press', '음원 발매'],
    ['Education', '학력'],
];

const skills = (cvData.split(/^### Skills\s*$/m)[1] ?? '')
    .split(/^### /m)[0]
    .split('\n')
    .filter((line) => line.startsWith('- '))
    .map((line) => line.slice(2).trim());

const sections = Object.fromEntries(
    cvData
        .split(/^### /m)
        .slice(1)
        .map((chunk) => {
            const [heading, ...body] = chunk.split('\n');
            return [heading.trim(), body.join('\n').trim()];
        })
);

const cvBody = CV_ORDER.filter(([heading]) => sections[heading])
    .map(([heading, label]) => `### ${label}\n${sections[heading]}`)
    .join('\n\n');

const years = works.map((w) => parseInt(w.project.year, 10)).filter(Boolean);

export default function About() {
    return (
        <section
            id="about"
            className="mx-auto max-w-[1600px] border-t border-rule px-5 pt-20 md:px-10 md:pt-32"
        >
            <div className="grid grid-cols-1 gap-14 pb-24 md:grid-cols-12">
                <div className="md:col-span-4">
                    <h2 className="display-title text-2xl md:text-3xl">
                        {PROFILE.realName}{' '}
                        <span className="font-normal text-muted">{PROFILE.name}</span>
                    </h2>
                    <ul className="mt-8 space-y-2.5 text-sm">
                        <li>
                            <a
                                href={`mailto:${PROFILE.email}`}
                                className="font-medium text-ink underline decoration-rule-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                            >
                                {PROFILE.email}
                            </a>
                        </li>
                        {PROFILE.links.map((link) => (
                            <li key={link.href}>
                                <a
                                    href={link.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-baseline gap-1 text-muted transition-colors hover:text-accent"
                                >
                                    <span>{link.label}</span>
                                    <span aria-hidden className="text-xs">↗</span>
                                </a>
                            </li>
                        ))}
                    </ul>

                </div>

                <div className="cv md:col-span-7 md:col-start-6">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{cvBody}</ReactMarkdown>
                    <h3>다루는 것</h3>
                    <p className="meta-index leading-loose text-muted">
                        {skills.map((skill, i) => (
                            <span key={skill}>
                                {i > 0 && ' · '}
                                {skill}
                            </span>
                        ))}
                    </p>
                </div>
            </div>

            <footer className="border-t border-rule py-6">
                <div className="flex flex-wrap justify-between gap-2 text-xs text-muted">
                    <span className="meta-index">
                        작업 {works.length}점 · {Math.min(...years)}–{Math.max(...years)}
                    </span>
                    <span className="meta-index">© 2026 acornriver</span>
                </div>
            </footer>
        </section>
    );
}
