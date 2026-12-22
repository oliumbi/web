export interface NewsletterOptions {
	publicUrl: string;
	/** sending identity for subscriber mail (newsletter@) */
	sender: string;
	/** human inbox replies go to (requests inbox, hof@) */
	replyTo: string;
	/** messaging mailbox key selecting the newsletter SMTP credentials */
	mailbox?: string;
}
