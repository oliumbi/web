import { Button } from "@base-ui/react/button";
import type { Page } from "@oliumbi/contracts";
import { m } from "@oliumbi/i18n/messages";
import { paginationQueryKey } from "@oliumbi/ui/pagination-state";
import { useInfiniteQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { getReviewPage } from "../data/reviews";
import type { PublicReview } from "../model/content";
import { googleReviewsUrl } from "../model/links";
import { ReviewCard } from "./review-card";

// Two cards already make one full row (the first spans eight columns, the
// second four). Expanding loads the remaining pages in the background.
const collapsedReviewCount = 2;

export function PublicReviews({
	initialPage,
}: {
	// The route loader seeds page 0; null marks a failed load (the home page
	// renders its own error branch instead of going down with the list).
	initialPage: Page<PublicReview> | null;
}) {
	if (!initialPage)
		return (
			<section className="border-y border-bone/10 bg-coal py-24 md:py-32">
				<div className="shell">
					<p role="alert">{m.error_generic()}</p>
				</div>
			</section>
		);
	// No reviews at all: the whole section stays off the page.
	if (initialPage.items.length === 0 && initialPage.nextPage === null)
		return null;
	return <ReviewSection initialPage={initialPage} />;
}

function ReviewSection({ initialPage }: { initialPage: Page<PublicReview> }) {
	const listId = useId();
	const [expanded, setExpanded] = useState(false);
	const query = useInfiniteQuery({
		queryKey: paginationQueryKey(["reviews"], initialPage),
		initialPageParam: 0,
		initialData: { pages: [initialPage], pageParams: [0] },
		queryFn: ({ pageParam }) => getReviewPage({ data: { page: pageParam } }),
		getNextPageParam: (page) => page.nextPage,
	});
	const reviews = query.data.pages.flatMap((page) => page.items);
	const visible = expanded ? reviews : reviews.slice(0, collapsedReviewCount);
	const canToggle = reviews.length > collapsedReviewCount || query.hasNextPage;

	// Expanding shows everything; load the remaining pages one after another.
	useEffect(() => {
		if (
			!expanded ||
			query.isError ||
			!query.hasNextPage ||
			query.isFetchingNextPage
		)
			return;
		void query.fetchNextPage();
	}, [
		expanded,
		query.isError,
		query.hasNextPage,
		query.isFetchingNextPage,
		query.fetchNextPage,
	]);

	return (
		<section className="border-y border-bone/10 bg-coal py-24 md:py-32">
			<div className="shell">
				<div className="grid gap-6 md:grid-cols-[.75fr_1.25fr] md:items-end">
					<div>
						<p className="font-mono text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-brass">
							{m.unclet_reviews_eyebrow()}
						</p>
						<h2 className="font-serif font-medium leading-[0.95] tracking-[-0.045em] mt-6 text-5xl md:text-7xl">
							{m.unclet_reviews_title()}
						</h2>
					</div>
					<div className="max-w-lg md:justify-self-end">
						<p className="text-lg leading-relaxed text-bone/50">
							{m.unclet_reviews_description()}
						</p>
						<a
							href={googleReviewsUrl}
							target="_blank"
							rel="noopener noreferrer"
							className="mt-4 inline-flex items-center gap-2 text-sm font-bold tracking-widest uppercase hover:text-brass-light"
						>
							{m.unclet_reviews_google_link()}
							<ExternalLink size={15} aria-hidden="true" />
						</a>
					</div>
				</div>
			</div>
			<div
				id={listId}
				className="shell mt-14 grid grid-cols-12 gap-4"
				aria-busy={query.isFetchingNextPage}
			>
				{visible.map((review) => (
					<ReviewCard key={review.id} review={review} />
				))}
			</div>
			{query.isError && (
				<p role="alert" className="shell mt-6 text-sm">
					{m.error_generic()}
				</p>
			)}
			{expanded && query.isFetchingNextPage ? (
				<>
					<ReviewSkeleton />
					<p role="status" className="sr-only">
						{m.loading()}
					</p>
				</>
			) : null}
			{canToggle && (
				<div className="shell mt-10 flex justify-center">
					<Button
						type="button"
						className="cta secondary"
						aria-controls={listId}
						aria-expanded={expanded}
						onClick={() => setExpanded((current) => !current)}
					>
						{expanded
							? m.unclet_reviews_show_less()
							: m.unclet_reviews_show_all()}
					</Button>
				</div>
			)}
		</section>
	);
}

// Placeholder rows while the next page loads, in the card grid's own measure.
function ReviewSkeleton() {
	return (
		<div className="shell mt-14 grid grid-cols-12 gap-4" aria-hidden="true">
			{[0, 1].map((index) => (
				<div key={index} className="review-card animate-pulse">
					<div className="h-4 w-24 bg-bone/15" />
					<div className="my-7 h-6 w-3/4 bg-bone/10" />
					<div className="h-6 w-1/2 bg-bone/10" />
				</div>
			))}
		</div>
	);
}
