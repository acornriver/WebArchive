'use client';

import LoadFailure from '@/components/LoadFailure';

export default function PageError({ error }: { error: Error }) {
    return <LoadFailure error={error} />;
}
