import type {
	BlockStatement,
	ConstructorDeclaration,
	FieldDeclaration,
	FunctionDeclaration,
	Parameter,
} from "../parser/ast";
import type { Environment } from "./environment";

// Runtime value types
export type RuntimeValue =
	| IntValue
	| FloatValue
	| StringValue
	| BoolValue
	| NullValue
	| ArrayValue
	| FunctionValue
	| LambdaValue
	| ClassValue
	| InstanceValue
	| BuiltinFunctionValue
	| ReturnValue;

export interface IntValue {
	kind: "IntValue";
	value: number;
}

export interface FloatValue {
	kind: "FloatValue";
	value: number;
}

export interface StringValue {
	kind: "StringValue";
	value: string;
}

export interface BoolValue {
	kind: "BoolValue";
	value: boolean;
}

export interface NullValue {
	kind: "NullValue";
}

export interface ArrayValue {
	kind: "ArrayValue";
	elements: RuntimeValue[];
}

export interface FunctionValue {
	kind: "FunctionValue";
	declaration: FunctionDeclaration;
	closure: Environment;
}

export interface LambdaValue {
	kind: "LambdaValue";
	params: Parameter[];
	body: BlockStatement | import("../parser/ast").Expression;
	closure: Environment;
}

export interface ClassValue {
	kind: "ClassValue";
	name: string;
	superClass: ClassValue | null;
	fields: FieldDeclaration[];
	constructor: ConstructorDeclaration | null;
	methods: Map<string, FunctionDeclaration>;
}

export interface InstanceValue {
	kind: "InstanceValue";
	classValue: ClassValue;
	fields: Map<string, RuntimeValue>;
}

export interface BuiltinFunctionValue {
	kind: "BuiltinFunctionValue";
	name: string;
	fn: (...args: RuntimeValue[]) => RuntimeValue;
}

export interface ReturnValue {
	kind: "ReturnValue";
	value: RuntimeValue;
}

// Factory functions
export function createIntValue(value: number): IntValue {
	return { kind: "IntValue", value };
}

export function createFloatValue(value: number): FloatValue {
	return { kind: "FloatValue", value };
}

export function createStringValue(value: string): StringValue {
	return { kind: "StringValue", value };
}

export function createBoolValue(value: boolean): BoolValue {
	return { kind: "BoolValue", value };
}

export function createNullValue(): NullValue {
	return { kind: "NullValue" };
}

export function createArrayValue(elements: RuntimeValue[]): ArrayValue {
	return { kind: "ArrayValue", elements };
}

export function createFunctionValue(
	declaration: FunctionDeclaration,
	closure: Environment,
): FunctionValue {
	return { kind: "FunctionValue", declaration, closure };
}

export function createLambdaValue(
	params: Parameter[],
	body: BlockStatement | import("../parser/ast").Expression,
	closure: Environment,
): LambdaValue {
	return { kind: "LambdaValue", params, body, closure };
}

export function createClassValue(
	name: string,
	superClass: ClassValue | null,
	fields: FieldDeclaration[],
	ctor: ConstructorDeclaration | null,
	methods: Map<string, FunctionDeclaration>,
): ClassValue {
	return {
		kind: "ClassValue",
		name,
		superClass,
		fields,
		constructor: ctor,
		methods,
	};
}

export function createInstanceValue(
	classValue: ClassValue,
	fields: Map<string, RuntimeValue>,
): InstanceValue {
	return { kind: "InstanceValue", classValue, fields };
}

export function createBuiltinFunctionValue(
	name: string,
	fn: (...args: RuntimeValue[]) => RuntimeValue,
): BuiltinFunctionValue {
	return { kind: "BuiltinFunctionValue", name, fn };
}

export function createReturnValue(value: RuntimeValue): ReturnValue {
	return { kind: "ReturnValue", value };
}

// Utility functions
export function isTruthy(value: RuntimeValue): boolean {
	if (value.kind === "NullValue") return false;
	if (value.kind === "BoolValue") return value.value;
	if (value.kind === "IntValue") return value.value !== 0;
	if (value.kind === "FloatValue") return value.value !== 0;
	if (value.kind === "StringValue") return value.value.length > 0;
	if (value.kind === "ArrayValue") return value.elements.length > 0;
	return true;
}

export function valueToString(value: RuntimeValue): string {
	switch (value.kind) {
		case "IntValue":
			return value.value.toString();
		case "FloatValue":
			return value.value.toString();
		case "StringValue":
			return value.value;
		case "BoolValue":
			return value.value.toString();
		case "NullValue":
			return "null";
		case "ArrayValue":
			return `[${value.elements.map(valueToString).join(", ")}]`;
		case "FunctionValue":
			return `<function ${value.declaration.name}>`;
		case "LambdaValue":
			return "<lambda>";
		case "ClassValue":
			return `<class ${value.name}>`;
		case "InstanceValue":
			return `<instance of ${value.classValue.name}>`;
		case "BuiltinFunctionValue":
			return `<builtin ${value.name}>`;
		case "ReturnValue":
			return valueToString(value.value);
		default:
			return "<unknown>";
	}
}

export function valueToRepr(value: RuntimeValue): string {
	switch (value.kind) {
		case "StringValue":
			return `"${value.value}"`;
		case "ArrayValue":
			return `[${value.elements.map(valueToRepr).join(", ")}]`;
		default:
			return valueToString(value);
	}
}

export function valuesEqual(a: RuntimeValue, b: RuntimeValue): boolean {
	if (a.kind !== b.kind) return false;

	switch (a.kind) {
		case "IntValue":
			return a.value === (b as IntValue).value;
		case "FloatValue":
			return a.value === (b as FloatValue).value;
		case "StringValue":
			return a.value === (b as StringValue).value;
		case "BoolValue":
			return a.value === (b as BoolValue).value;
		case "NullValue":
			return true;
		case "ArrayValue": {
			const bArr = b as ArrayValue;
			if (a.elements.length !== bArr.elements.length) return false;
			return a.elements.every((el, i) =>
				valuesEqual(el, bArr.elements[i] as RuntimeValue),
			);
		}
		default:
			return a === b;
	}
}
