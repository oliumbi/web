/*
 * Shared overlay geometry. Every floating surface uses the same overlay
 * panel: --surface-overlay (darker than raised cards in dark mode), a strong
 * hairline, 8px corners, no shadow. Menus and selects match their trigger
 * width and edge; dense picker popovers stay compact at the trigger's leading
 * edge; selects open below the trigger.
 */

export const overlayPopupClass =
	"overlay-reveal rounded-md border border-line-strong bg-surface-overlay text-fg";

export const overlayPositionerClass = "z-[var(--z-modal)]";

export const overlayOffset = 6;

export const overlayCollisionPadding = 8;

export const overlayItemClass =
	"flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-sm px-3 text-left text-sm text-fg data-disabled:cursor-not-allowed data-disabled:opacity-40 data-highlighted:bg-fg data-highlighted:text-bg";

/* Modal sizes: confirmation (sm), short form (md), picker/content (lg), wide
 * content (xl). The viewport gutter stays 16px on every size. */
export const dialogSizes = {
	sm: "max-w-md",
	md: "max-w-lg",
	lg: "max-w-3xl",
	xl: "max-w-5xl",
} as const;

export type DialogSize = keyof typeof dialogSizes;

export const dialogFrameClass =
	"fixed left-1/2 top-1/2 z-[var(--z-modal)] flex w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden";
