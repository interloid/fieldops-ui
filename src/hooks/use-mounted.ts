'use client';

import { useEffect, useState } from 'react';

/**
 * Returns true only after the component has mounted on the client.
 * Used to defer reading persisted Zustand stores until after hydration,
 * preventing server/client markup mismatches.
 */
export function useMounted() {
    const [mounted, setMounted] = useState(false);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot mount flag for hydration safety
    useEffect(() => setMounted(true), []);
    return mounted;
}
