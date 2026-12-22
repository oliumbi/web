import { m } from "@oliumbi/i18n/messages";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { sendCampaignTest } from "../server/newsletter.functions";
import { Button } from "./ui/button";
import { ConfirmDialog } from "./ui/dialog";
import { InlineFeedback } from "./ui/inline-feedback";

export function CampaignTest({ id }: { id: string }) {
	const [open, setOpen] = useState(false);
	const send = useServerFn(sendCampaignTest);
	const mutation = useMutation({ mutationFn: () => send({ data: { id } }) });
	const done = mutation.isSuccess;

	return (
		<>
			<Button
				type="button"
				variant="secondary"
				onClick={() => {
					mutation.reset();
					setOpen(true);
				}}
			>
				{m.studio_campaign_test()}
			</Button>
			<ConfirmDialog
				open={open}
				onOpenChange={(nextOpen) => {
					if (mutation.isPending) return;
					if (nextOpen) mutation.reset();
					setOpen(nextOpen);
				}}
				title={m.studio_campaign_test_confirmation_title()}
				description={m.studio_campaign_test_confirmation_description()}
				feedback={
					<InlineFeedback tone={done ? "success" : "danger"} reserve="block">
						{done
							? m.studio_campaign_test_success()
							: mutation.isError
								? m.studio_campaign_test_error()
								: null}
					</InlineFeedback>
				}
				actions={
					done ? (
						<Button onClick={() => setOpen(false)}>{m.close()}</Button>
					) : (
						<>
							<Button
								onClick={() => setOpen(false)}
								disabled={mutation.isPending}
							>
								{m.cancel()}
							</Button>
							<Button
								variant="primary"
								onClick={() => mutation.mutate()}
								disabled={mutation.isPending}
							>
								{m.studio_campaign_test_now()}
							</Button>
						</>
					)
				}
			/>
		</>
	);
}
