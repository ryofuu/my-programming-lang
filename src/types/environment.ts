import type {
	ArrayType,
	FunctionType,
	SimpleType,
	TypeAnnotation,
} from "../parser/ast";

export type MochiType =
	| PrimitiveType
	| ArrayMochiType
	| FunctionMochiType
	| ClassMochiType
	| NullType
	| AnyType;

export interface PrimitiveType {
	kind: "PrimitiveType";
	name: "int" | "float" | "string" | "bool" | "void";
}

export interface ArrayMochiType {
	kind: "ArrayMochiType";
	elementType: MochiType;
}

export interface FunctionMochiType {
	kind: "FunctionMochiType";
	paramTypes: MochiType[];
	returnType: MochiType;
}

export interface ClassMochiType {
	kind: "ClassMochiType";
	name: string;
	superClass: ClassMochiType | null;
	fields: Map<string, MochiType>;
	methods: Map<string, FunctionMochiType>;
}

export interface NullType {
	kind: "NullType";
}

export interface AnyType {
	kind: "AnyType";
}

// Type constants
export const INT_TYPE: PrimitiveType = { kind: "PrimitiveType", name: "int" };
export const FLOAT_TYPE: PrimitiveType = {
	kind: "PrimitiveType",
	name: "float",
};
export const STRING_TYPE: PrimitiveType = {
	kind: "PrimitiveType",
	name: "string",
};
export const BOOL_TYPE: PrimitiveType = { kind: "PrimitiveType", name: "bool" };
export const VOID_TYPE: PrimitiveType = { kind: "PrimitiveType", name: "void" };
export const NULL_TYPE: NullType = { kind: "NullType" };
export const ANY_TYPE: AnyType = { kind: "AnyType" };

export function createArrayMochiType(elementType: MochiType): ArrayMochiType {
	return { kind: "ArrayMochiType", elementType };
}

export function createFunctionMochiType(
	paramTypes: MochiType[],
	returnType: MochiType,
): FunctionMochiType {
	return { kind: "FunctionMochiType", paramTypes, returnType };
}

export function createClassMochiType(
	name: string,
	superClass: ClassMochiType | null,
	fields: Map<string, MochiType>,
	methods: Map<string, FunctionMochiType>,
): ClassMochiType {
	return { kind: "ClassMochiType", name, superClass, fields, methods };
}

export function typeToString(type: MochiType): string {
	switch (type.kind) {
		case "PrimitiveType":
			return type.name;
		case "ArrayMochiType":
			return `Array<${typeToString(type.elementType)}>`;
		case "FunctionMochiType": {
			const params = type.paramTypes.map(typeToString).join(", ");
			return `(${params}) => ${typeToString(type.returnType)}`;
		}
		case "ClassMochiType":
			return type.name;
		case "NullType":
			return "null";
		case "AnyType":
			return "any";
		default:
			return "unknown";
	}
}

export function typesEqual(a: MochiType, b: MochiType): boolean {
	if (a.kind !== b.kind) return false;

	switch (a.kind) {
		case "PrimitiveType":
			return a.name === (b as PrimitiveType).name;
		case "ArrayMochiType":
			return typesEqual(a.elementType, (b as ArrayMochiType).elementType);
		case "FunctionMochiType": {
			const bFunc = b as FunctionMochiType;
			if (a.paramTypes.length !== bFunc.paramTypes.length) return false;
			for (let i = 0; i < a.paramTypes.length; i++) {
				const aParam = a.paramTypes[i];
				const bParam = bFunc.paramTypes[i];
				if (!aParam || !bParam || !typesEqual(aParam, bParam)) return false;
			}
			return typesEqual(a.returnType, bFunc.returnType);
		}
		case "ClassMochiType":
			return a.name === (b as ClassMochiType).name;
		case "NullType":
		case "AnyType":
			return true;
		default:
			return false;
	}
}

export function isAssignable(target: MochiType, source: MochiType): boolean {
	// Any type is assignable to/from anything
	if (target.kind === "AnyType" || source.kind === "AnyType") return true;

	// Null is assignable to any reference type
	if (source.kind === "NullType") {
		return target.kind !== "PrimitiveType" || target.name === "void";
	}

	// Same types
	if (typesEqual(target, source)) return true;

	// int is assignable to float
	if (
		target.kind === "PrimitiveType" &&
		target.name === "float" &&
		source.kind === "PrimitiveType" &&
		source.name === "int"
	) {
		return true;
	}

	// Class inheritance
	if (target.kind === "ClassMochiType" && source.kind === "ClassMochiType") {
		return isSubclass(source, target);
	}

	return false;
}

function isSubclass(child: ClassMochiType, parent: ClassMochiType): boolean {
	if (child.name === parent.name) return true;
	if (child.superClass) {
		return isSubclass(child.superClass, parent);
	}
	return false;
}

export class TypeEnvironment {
	private types: Map<string, MochiType> = new Map();
	private parent: TypeEnvironment | null;

	constructor(parent: TypeEnvironment | null = null) {
		this.parent = parent;
	}

	define(name: string, type: MochiType): void {
		this.types.set(name, type);
	}

	lookup(name: string): MochiType | null {
		if (this.types.has(name)) {
			return this.types.get(name) as MochiType;
		}
		if (this.parent) {
			return this.parent.lookup(name);
		}
		return null;
	}

	has(name: string): boolean {
		if (this.types.has(name)) return true;
		if (this.parent) return this.parent.has(name);
		return false;
	}

	extend(): TypeEnvironment {
		return new TypeEnvironment(this);
	}
}

export function annotationToType(
	annotation: TypeAnnotation,
	env: TypeEnvironment,
): MochiType {
	switch (annotation.kind) {
		case "SimpleType": {
			const simple = annotation as SimpleType;
			switch (simple.name) {
				case "int":
					return INT_TYPE;
				case "float":
					return FLOAT_TYPE;
				case "string":
					return STRING_TYPE;
				case "bool":
					return BOOL_TYPE;
				case "void":
					return VOID_TYPE;
				default: {
					// Could be a class name
					const classType = env.lookup(simple.name);
					if (classType) return classType;
					throw new Error(`Unknown type: ${simple.name}`);
				}
			}
		}
		case "ArrayType": {
			const arr = annotation as ArrayType;
			return createArrayMochiType(annotationToType(arr.elementType, env));
		}
		case "FunctionType": {
			const func = annotation as FunctionType;
			const paramTypes = func.paramTypes.map((p) => annotationToType(p, env));
			const returnType = annotationToType(func.returnType, env);
			return createFunctionMochiType(paramTypes, returnType);
		}
		default:
			throw new Error(
				`Unknown type annotation kind: ${(annotation as { kind: string }).kind}`,
			);
	}
}
