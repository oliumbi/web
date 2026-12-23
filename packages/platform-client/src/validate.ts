import openapi from "../openapi-v1.json" with { type: "json" };

type Schema = {
	$ref?: string;
	type?: string;
	properties?: Record<string, Schema>;
	required?: string[];
	items?: Schema;
	enum?: unknown[];
	oneOf?: Schema[];
	anyOf?: Schema[];
	allOf?: Schema[];
	nullable?: boolean;
	additionalProperties?: boolean | Schema;
};

type ResponseEntry = {
	content?: Record<string, { schema?: Schema }>;
};

type Operation = {
	responses?: Record<string, ResponseEntry>;
};

type Spec = {
	paths: Record<string, Record<string, Operation>>;
	components: { schemas: Record<string, Schema> };
};

const spec = openapi as unknown as Spec;

function resolveRef(schema: Schema): Schema {
	let current = schema;
	const seen = new Set<string>();
	while (current.$ref) {
		if (seen.has(current.$ref)) return current;
		seen.add(current.$ref);
		const name = current.$ref.replace("#/components/schemas/", "");
		const target = spec.components.schemas[name];
		if (!target) return current;
		current = target;
	}
	return current;
}

function typeMatches(value: unknown, type: string | undefined): boolean {
	if (!type) return true;
	if (type === "object")
		return typeof value === "object" && value !== null && !Array.isArray(value);
	if (type === "array") return Array.isArray(value);
	if (type === "string") return typeof value === "string";
	if (type === "integer")
		return typeof value === "number" && Number.isInteger(value);
	if (type === "number")
		return typeof value === "number" && Number.isFinite(value);
	if (type === "boolean") return typeof value === "boolean";
	if (type === "null") return value === null;
	return true;
}

function validateValue(
	value: unknown,
	inputSchema: Schema,
	path: string,
	optional: boolean,
	errors: string[],
	depth = 0,
): void {
	if (depth > 40) {
		errors.push(`${path}: schema depth exceeded`);
		return;
	}
	if (value === null || value === undefined) {
		const schema = resolveRef(inputSchema);
		if (optional || schema.nullable || schema.type === "null") return;
		errors.push(`${path}: null is not allowed`);
		return;
	}
	const schema = resolveRef(inputSchema);
	if (schema.enum && !schema.enum.includes(value)) {
		errors.push(`${path}: value is not in enum`);
	}
	if (schema.oneOf || schema.anyOf) {
		const variants = schema.oneOf ?? schema.anyOf ?? [];
		const matches = variants.filter((variant) => {
			const variantErrors: string[] = [];
			validateValue(value, variant, path, false, variantErrors, depth + 1);
			return variantErrors.length === 0;
		});
		if (schema.oneOf && matches.length !== 1)
			errors.push(`${path}: must match exactly one schema`);
		if (schema.anyOf && matches.length === 0)
			errors.push(`${path}: matches no schema`);
		return;
	}
	if (schema.allOf) {
		for (const part of schema.allOf)
			validateValue(value, part, path, false, errors, depth + 1);
	}
	if (!typeMatches(value, schema.type)) {
		errors.push(`${path}: expected ${schema.type ?? "schema"}`);
		return;
	}
	if (Array.isArray(value)) {
		const itemSchema = schema.items;
		if (itemSchema) {
			value.forEach((item, index) => {
				validateValue(
					item,
					itemSchema,
					`${path}[${index}]`,
					false,
					errors,
					depth + 1,
				);
			});
		}
		return;
	}
	if (typeof value === "object" && value !== null) {
		const object = value as Record<string, unknown>;
		const required = new Set(schema.required ?? []);
		for (const key of required) {
			if (!(key in object))
				errors.push(`${path}.${key}: required property missing`);
		}
		for (const [key, propertySchema] of Object.entries(
			schema.properties ?? {},
		)) {
			if (!(key in object)) continue;
			validateValue(
				object[key],
				propertySchema,
				`${path}.${key}`,
				!required.has(key),
				errors,
				depth + 1,
			);
		}
	}
}

/**
 * Validates a successful JSON platform response against the checked-in OpenAPI
 * response schema. Optional properties may be absent or null because Spring's
 * generated schemas do not mark nullable optional fields; required properties
 * are enforced when the generated schema declares them.
 */
export function validatePlatformResponse(
	method: string,
	schemaPath: string,
	status: number,
	body: unknown,
): string[] {
	const operation = spec.paths[schemaPath]?.[method.toLowerCase()];
	if (!operation?.responses) return [];
	const responseEntry =
		operation.responses[String(status)] ?? operation.responses.default;
	if (!responseEntry?.content) return [];
	const content =
		responseEntry.content["application/json"] ??
		Object.values(responseEntry.content)[0];
	if (!content?.schema) return [];
	const errors: string[] = [];
	validateValue(body, content.schema, "$", false, errors);
	return errors;
}
