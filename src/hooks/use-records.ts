import { useCallback, useEffect, useRef, useState } from 'react';
import db, { type RecordModel } from '@/lib/db-client';

type RecordsOptions = {
	/** Sort, e.g. `'-created'`. */
	sort?: string;
	/** Filter; build it with `db.filter()` when it contains user input. */
	filter?: string;
	/** Page the list with `page` / `setPage` instead of loading every record. */
	perPage?: number;
	/** Reload when records in this collection change elsewhere. */
	realtime?: boolean;
	/** `false` skips loading, e.g. until `useAuth().isAuthed` for an owner-scoped collection. */
	enabled?: boolean;
};

type RecordData = FormData | Record<string, unknown>;

/**
 * One collection on the page: its records with loading and error state, and
 * `create` / `update` / `remove` that keep the list in step. Access rules are
 * enforced by the server; mutations throw `ClientResponseError` for the
 * caller to show.
 */
export function useRecords<T extends RecordModel = RecordModel>(
	collection: string,
	{ sort, filter, perPage, realtime = false, enabled = true }: RecordsOptions = {},
) {
	const [records, setRecords] = useState<T[]>([]);
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [totalItems, setTotalItems] = useState(0);
	const [isLoading, setIsLoading] = useState(enabled);
	const [error, setError] = useState<unknown>(null);
	const request = useRef(0);

	const load = useCallback(async (quiet = false) => {
		if (!enabled) {
			setRecords([]);
			setIsLoading(false);

			return;
		}

		const current = ++request.current;
		const query = { sort, filter };

		if (!quiet) {
			setIsLoading(true);
		}

		setError(null);

		try {
			if (perPage) {
				const result = await db.collection<T>(collection).getList(page, perPage, query);

				if (current === request.current) {
					setRecords(result.items);
					setTotalPages(result.totalPages);
					setTotalItems(result.totalItems);
				}
			} else {
				const items = await db.collection<T>(collection).getFullList(query);

				if (current === request.current) {
					setRecords(items);
					setTotalPages(1);
					setTotalItems(items.length);
				}
			}
		} catch (loadError) {
			if (current === request.current) {
				setError(loadError);
			}
		} finally {
			if (current === request.current) {
				setIsLoading(false);
			}
		}
	}, [collection, sort, filter, perPage, page, enabled]);

	useEffect(() => {
		void load();
	}, [load]);

	useEffect(() => {
		if (!realtime || !enabled) {
			return;
		}

		return db.collection(collection).subscribe(() => {
			void load(true);
		});
	}, [collection, realtime, enabled, load]);

	const create = useCallback(async (data: RecordData) => {
		const record = await db.collection<T>(collection).create(data);

		await load(true);

		return record;
	}, [collection, load]);

	const update = useCallback(async (id: string, data: RecordData) => {
		const record = await db.collection<T>(collection).update(id, data);

		setRecords(current => current.map(item => (item.id === id ? record : item)));

		return record;
	}, [collection]);

	const remove = useCallback(async (id: string) => {
		await db.collection(collection).delete(id);

		setRecords(current => current.filter(item => item.id !== id));
		setTotalItems(current => Math.max(0, current - 1));
	}, [collection]);

	return {
		records,
		isLoading,
		error,
		reload: () => load(),
		page,
		setPage,
		totalPages,
		totalItems,
		create,
		update,
		remove,
	};
}
