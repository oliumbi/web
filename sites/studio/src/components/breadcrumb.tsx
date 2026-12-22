import { createContext, useContext, useEffect } from "react";

/*
 * The top bar breadcrumb is derived from the workspace (site / area /
 * section) and an optional record label contributed by the visible
 * `RecordHeader`. A view never builds its own breadcrumb markup; it only
 * declares what record is open, and the shell keeps the trail, the clickable
 * ancestors and the current item in one place.
 */
export const RecordBreadcrumbContext = createContext<
	((label: string | null) => void) | null
>(null);

export function useRecordBreadcrumb(label: string | null, enabled = true) {
	const setRecordLabel = useContext(RecordBreadcrumbContext);
	useEffect(() => {
		if (!setRecordLabel) return;
		setRecordLabel(enabled ? label : null);
		return () => setRecordLabel(null);
	}, [enabled, label, setRecordLabel]);
}
