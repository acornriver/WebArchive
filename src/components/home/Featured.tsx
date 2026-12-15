'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import WorkImage from '@/components/WorkImage';
import { getWork } from '@/lib/works';

// 실제 공연과 설치 기록에서 고른 장면. 각 사진은 작업 노트로 연결된다.
const plates = [
    { id: 'p8', frame: 0, caption: '철판, 피에조 마이크, 스피커', line: '우리는 음악을 연주한 것이 아니다. 소리의 조형물을 세웠다.' },
    { id: 'p11', frame: 2, caption: '카메라, Python, OSC, MaxMSP', line: '우리는 고통의 볼륨을 어디까지 견딜 수 있을까.' },
    { id: 'p17', frame: 2, caption: '서울예술대학교, SIA Digitalarts Festival', line: '루프는 닫히지 않고 변이하며 지속된다.' },
];

export default function Featured() {
    const reduceMotion = Boolean(useReducedMotion());

    return (
        <section id="selected" className="plates" aria-labelledby="plates-heading">
            <h2 id="plates-heading" className="plate-intro display-title">주요 작업</h2>
            <div className="plate-grid">
                {plates.map(({ id, frame, caption, line }, index) => {
                    const work = getWork(id);
                    if (!work) return null;
                    return (
                        <motion.div
                            key={id}
                            className="plate"
                            initial={reduceMotion ? false : { opacity: 0.01, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.14 }}
                            transition={{
                                duration: reduceMotion ? 0 : 0.68,
                                delay: reduceMotion ? 0 : index * 0.06,
                                ease: [0.16, 1, 0.3, 1],
                            }}
                        >
                            <Link href={`/project/${id}/`} className="block">
                                <div className="plate-media">
                                    <WorkImage
                                        source={work.project.images[frame] ?? work.project.thumbnail}
                                        alt={`${work.title} 현장 기록`}
                                        sizes="(min-width: 800px) 56vw, 100vw"
                                    />
                                </div>
                                <div className="plate-credit">
                                    <h3>
                                        {work.title}
                                        <span className="plate-arrow" aria-hidden="true">↗</span>
                                    </h3>
                                    <span className="meta-index text-muted">{work.project.year}</span>
                                </div>
                                <p className="text-sm text-muted">{caption}</p>
                                <p className="plate-line editorial-serif">{line}</p>
                            </Link>
                        </motion.div>
                    );
                })}
            </div>
        </section>
    );
}
