import { m } from "@oliumbi/i18n/messages";
import { Button } from "./ui/button";
import { ConfirmDialog } from "./ui/dialog";
import { InlineFeedback } from "./ui/inline-feedback";

export function DeleteConfirmation({
	pending,
	error,
	onConfirm,
	onClose,
}: {
	pending: boolean;
	error: boolean;
	onConfirm: () => void;
	onClose: () => void;
}) {
	return (
		<ConfirmDialog
			open
			onOpenChange={(open) => {
				if (!open && !pending) onClose();
			}}
			title={m.confirm_delete()}
			description={m.confirm_delete_description()}
			feedback={
				<InlineFeedback tone="danger" reserve="block">
					{error ? m.error_generic() : null}
				</InlineFeedback>
			}
			actions={
				<>
					<Button onClick={onClose} disabled={pending}>
						{m.cancel()}
					</Button>
					<Button variant="danger" onClick={onConfirm} disabled={pending}>
						{pending ? m.loading() : m.delete_record()}
					</Button>
				</>
			}
		/>
	);
}
