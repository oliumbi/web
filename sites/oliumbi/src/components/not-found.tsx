import { Link } from "@tanstack/react-router";

export function NotFound() {
	return (
		<div className="frame">
			<section className="status">
				<p className="label">ERR / 404</p>
				<h1 className="status-title">Page not found.</h1>
				<p className="status-copy">
					The page you were looking for does not exist or has moved.
				</p>
				<div className="status-actions">
					<Link className="btn btn-signal" to="/">
						Back to home
					</Link>
				</div>
			</section>
		</div>
	);
}
