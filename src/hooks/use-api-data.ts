'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Loads data from the API when `key` changes: `{ data, error, isLoading, reload }`. A small
 * stand-in for a data library; the last request wins if `key` changes quickly.
 */
export function useApiData<T>(load: () => Promise<T>, key: string, { enabled = true }: { enabled?: boolean } = {}) {
	const [state, setState] = useState<{ data: T | null; error: unknown; isLoading: boolean }>({ data: null, error: null, isLoading: enabled });
	const loadRef = useRef(load);
	loadRef.current = load;
	const run = useRef(0);

	const reload = useCallback(async () => {
		const id = ++run.current;
		setState((s) => ({ ...s, isLoading: true, error: null }));
		try {
			const data = await loadRef.current();
			if (id === run.current) setState({ data, error: null, isLoading: false });
		} catch (error) {
			if (id === run.current) setState((s) => ({ ...s, error, isLoading: false }));
		}
	}, []);

	useEffect(() => {
		if (enabled) void reload();
	}, [key, enabled, reload]);

	return { ...state, reload };
}
