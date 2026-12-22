import { m } from "@oliumbi/i18n/messages";
import {
	type Campaign,
	type CampaignInput,
	campaignInputFromRecord,
	campaignInputSchema,
	newCampaignInput,
} from "@oliumbi/zelglihof-data/content/campaign";
import {
	createCampaign,
	deleteCampaign,
	getCampaign,
	listCampaigns,
	updateCampaign,
} from "../../../server/content/zelglihof/campaign.functions";
import { CampaignDelivery } from "../../campaign-delivery";
import { CampaignSend } from "../../campaign-send";
import { CampaignTest } from "../../campaign-test";
import { RecordField, RecordFields } from "../../ui/record-fields";
import { TextField } from "../../ui/text-field";
import type { EditorFieldsProps } from "../content-form";
import { displayStatus } from "../display";
import { MarkdownField } from "../markdown-field";
import { PageCollection } from "../page-collection";

export function CampaignsView() {
	return (
		<PageCollection<Campaign, CampaignInput>
			collection="zelglihof.campaign"
			title={m.studio_section_campaign()}
			rowKey={(record) => record.id}
			loadPage={(input) => listCampaigns({ data: input })}
			loadRecord={(id) => getCampaign({ data: { id } })}
			remove={(record) => deleteCampaign({ data: { id: record.id } })}
			canDelete={(record) => record.status === "draft"}
			capability={{
				mode: "creatable",
				editor: {
					schema: campaignInputSchema,
					initialValues: newCampaignInput,
					valuesFromRecord: campaignInputFromRecord,
					renderFields: (props) => <CampaignFields {...props} />,
				},
				create: (values) => createCampaign({ data: values }),
				update: (record, values) =>
					updateCampaign({
						data: {
							key: { id: record.id },
							values,
							updatedAt: record.updatedAt,
						},
					}),
				fallback: {
					canEdit: (record) => record.status === "draft",
					renderDetails: (record) => (
						<div className="grid gap-8">
							<RecordFields>
								<RecordField label={m.subject()}>{record.subject}</RecordField>
								<RecordField label={m.body()}>{record.body}</RecordField>
								<RecordField label={m.status()}>
									{displayStatus(record.status)}
								</RecordField>
							</RecordFields>
							{record.status === "queued" ? (
								<CampaignDelivery id={record.id} />
							) : null}
						</div>
					),
				},
			}}
			columns={[
				{
					id: "subject",
					heading: m.subject(),
					render: (record) => record.subject,
				},
				{
					id: "status",
					heading: m.status(),
					render: (record) => displayStatus(record.status),
				},
			]}
			renderSideActions={(record) => (
				<div className="grid gap-2">
					{record.status === "draft" ? <CampaignSend id={record.id} /> : null}
					<CampaignTest id={record.id} />
				</div>
			)}
		/>
	);
}

function CampaignFields({
	values,
	onChange,
}: EditorFieldsProps<CampaignInput>) {
	return (
		<>
			<TextField
				name="subject"
				label={m.subject()}
				value={values.subject}
				required
				onChange={(event) => onChange("subject", event.target.value)}
			/>
			<MarkdownField
				name="body"
				label={m.body()}
				value={values.body}
				required
				rows={18}
				onChange={(value) => onChange("body", value)}
			/>
		</>
	);
}
