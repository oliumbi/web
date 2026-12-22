import { dataOf, platformPublic } from "@oliumbi/platform-client/server";
import {
	type ReservationInput,
	reservationSchema,
} from "@oliumbi/zelglihof-data/forms";
import type { ReservationResult } from "@oliumbi/zelglihof-data/reservation.types";
import { createServerFn } from "@tanstack/react-start";
import { parsePlatform, reservationResponseSchema } from "./platform";

export const createReservation = createServerFn({ method: "POST" })
	.validator(reservationSchema)
	.handler(({ data }) => reserveProduct(data));

async function reserveProduct(
	input: ReservationInput,
): Promise<ReservationResult> {
	const result = await dataOf(
		platformPublic().POST("/api/v1/public/zelglihof/reservations", {
			body: input,
		}),
	);
	const response = parsePlatform(reservationResponseSchema, result);
	return response.outcome === "reserved"
		? { outcome: "reserved", reference: response.reference }
		: { outcome: "unavailable" };
}
