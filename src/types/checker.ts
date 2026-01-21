import type {
	ArrayLiteral,
	AssignmentExpression,
	BinaryExpression,
	BlockStatement,
	CallExpression,
	ClassDeclaration,
	Expression,
	ExpressionStatement,
	ForStatement,
	FunctionDeclaration,
	Identifier,
	IfStatement,
	IndexExpression,
	LambdaExpression,
	MemberExpression,
	NewExpression,
	Program,
	ReturnStatement,
	Statement,
	UnaryExpression,
	VariableDeclaration,
	WhileStatement,
} from "../parser/ast";
import {
	ANY_TYPE,
	type ArrayMochiType,
	annotationToType,
	BOOL_TYPE,
	type ClassMochiType,
	createArrayMochiType,
	createClassMochiType,
	createFunctionMochiType,
	FLOAT_TYPE,
	type FunctionMochiType,
	INT_TYPE,
	isAssignable,
	type MochiType,
	NULL_TYPE,
	STRING_TYPE,
	TypeEnvironment,
	typeToString,
	VOID_TYPE,
} from "./environment";

export interface TypeError {
	message: string;
	line?: number;
	column?: number;
}

export class TypeChecker {
	private globalEnv: TypeEnvironment;
	private errors: TypeError[] = [];
	private currentReturnType: MochiType | null = null;
	private currentClass: ClassMochiType | null = null;

	constructor() {
		this.globalEnv = new TypeEnvironment();
		this.registerBuiltinTypes();
	}

	private registerBuiltinTypes(): void {
		// Register builtin functions
		this.globalEnv.define(
			"print",
			createFunctionMochiType([ANY_TYPE], VOID_TYPE),
		);
		this.globalEnv.define(
			"println",
			createFunctionMochiType([ANY_TYPE], VOID_TYPE),
		);
		this.globalEnv.define("len", createFunctionMochiType([ANY_TYPE], INT_TYPE));
		this.globalEnv.define(
			"push",
			createFunctionMochiType([ANY_TYPE, ANY_TYPE], ANY_TYPE),
		);
		this.globalEnv.define("pop", createFunctionMochiType([ANY_TYPE], ANY_TYPE));
		this.globalEnv.define(
			"map",
			createFunctionMochiType([ANY_TYPE, ANY_TYPE], ANY_TYPE),
		);
		this.globalEnv.define(
			"filter",
			createFunctionMochiType([ANY_TYPE, ANY_TYPE], ANY_TYPE),
		);
		this.globalEnv.define(
			"reduce",
			createFunctionMochiType([ANY_TYPE, ANY_TYPE, ANY_TYPE], ANY_TYPE),
		);
		this.globalEnv.define(
			"type",
			createFunctionMochiType([ANY_TYPE], STRING_TYPE),
		);
		this.globalEnv.define(
			"parseInt",
			createFunctionMochiType([ANY_TYPE], INT_TYPE),
		);
		this.globalEnv.define(
			"parseFloat",
			createFunctionMochiType([ANY_TYPE], FLOAT_TYPE),
		);
		this.globalEnv.define(
			"toString",
			createFunctionMochiType([ANY_TYPE], STRING_TYPE),
		);
		this.globalEnv.define("abs", createFunctionMochiType([ANY_TYPE], ANY_TYPE));
		this.globalEnv.define(
			"floor",
			createFunctionMochiType([ANY_TYPE], INT_TYPE),
		);
		this.globalEnv.define(
			"ceil",
			createFunctionMochiType([ANY_TYPE], INT_TYPE),
		);
		this.globalEnv.define(
			"round",
			createFunctionMochiType([ANY_TYPE], INT_TYPE),
		);
		this.globalEnv.define(
			"sqrt",
			createFunctionMochiType([ANY_TYPE], FLOAT_TYPE),
		);
		this.globalEnv.define(
			"pow",
			createFunctionMochiType([ANY_TYPE, ANY_TYPE], ANY_TYPE),
		);
		this.globalEnv.define("min", createFunctionMochiType([ANY_TYPE], ANY_TYPE));
		this.globalEnv.define("max", createFunctionMochiType([ANY_TYPE], ANY_TYPE));
		this.globalEnv.define(
			"substring",
			createFunctionMochiType([STRING_TYPE, INT_TYPE, INT_TYPE], STRING_TYPE),
		);
		this.globalEnv.define(
			"indexOf",
			createFunctionMochiType([STRING_TYPE, STRING_TYPE], INT_TYPE),
		);
		this.globalEnv.define(
			"split",
			createFunctionMochiType(
				[STRING_TYPE, STRING_TYPE],
				createArrayMochiType(STRING_TYPE),
			),
		);
		this.globalEnv.define(
			"join",
			createFunctionMochiType([ANY_TYPE, STRING_TYPE], STRING_TYPE),
		);
		this.globalEnv.define(
			"trim",
			createFunctionMochiType([STRING_TYPE], STRING_TYPE),
		);
		this.globalEnv.define(
			"toUpperCase",
			createFunctionMochiType([STRING_TYPE], STRING_TYPE),
		);
		this.globalEnv.define(
			"toLowerCase",
			createFunctionMochiType([STRING_TYPE], STRING_TYPE),
		);
		this.globalEnv.define(
			"range",
			createFunctionMochiType([INT_TYPE], createArrayMochiType(INT_TYPE)),
		);
	}

	check(program: Program): TypeError[] {
		this.errors = [];

		for (const statement of program.statements) {
			this.checkStatement(statement, this.globalEnv);
		}

		return this.errors;
	}

	private addError(message: string): void {
		this.errors.push({ message });
	}

	private checkStatement(stmt: Statement, env: TypeEnvironment): void {
		switch (stmt.kind) {
			case "ExpressionStatement":
				this.checkExpression((stmt as ExpressionStatement).expression, env);
				break;

			case "VariableDeclaration":
				this.checkVariableDeclaration(stmt as VariableDeclaration, env);
				break;

			case "FunctionDeclaration":
				this.checkFunctionDeclaration(stmt as FunctionDeclaration, env);
				break;

			case "ReturnStatement":
				this.checkReturnStatement(stmt as ReturnStatement, env);
				break;

			case "IfStatement":
				this.checkIfStatement(stmt as IfStatement, env);
				break;

			case "WhileStatement":
				this.checkWhileStatement(stmt as WhileStatement, env);
				break;

			case "ForStatement":
				this.checkForStatement(stmt as ForStatement, env);
				break;

			case "BlockStatement":
				this.checkBlockStatement(stmt as BlockStatement, env);
				break;

			case "ClassDeclaration":
				this.checkClassDeclaration(stmt as ClassDeclaration, env);
				break;

			default:
				this.addError(`Unknown statement kind: ${(stmt as { kind: string }).kind}`);
		}
	}

	private checkVariableDeclaration(
		stmt: VariableDeclaration,
		env: TypeEnvironment,
	): void {
		let declaredType: MochiType | null = null;

		if (stmt.type) {
			try {
				declaredType = annotationToType(stmt.type, env);
			} catch (e: unknown) {
				this.addError(e instanceof Error ? e.message : String(e));
				return;
			}
		}

		if (stmt.value) {
			const valueType = this.checkExpression(stmt.value, env);

			if (declaredType) {
				if (!isAssignable(declaredType, valueType)) {
					this.addError(
						`Cannot assign ${typeToString(valueType)} to ${typeToString(declaredType)}`,
					);
				}
				env.define(stmt.name, declaredType);
			} else {
				env.define(stmt.name, valueType);
			}
		} else {
			if (declaredType) {
				env.define(stmt.name, declaredType);
			} else {
				this.addError(
					`Variable '${stmt.name}' must have a type annotation or initializer`,
				);
				env.define(stmt.name, ANY_TYPE);
			}
		}
	}

	private checkFunctionDeclaration(
		stmt: FunctionDeclaration,
		env: TypeEnvironment,
	): void {
		const paramTypes: MochiType[] = [];
		const funcEnv = env.extend();

		for (const param of stmt.params) {
			try {
				const paramType = annotationToType(param.type, env);
				paramTypes.push(paramType);
				funcEnv.define(param.name, paramType);
			} catch (e: unknown) {
				this.addError(e instanceof Error ? e.message : String(e));
				paramTypes.push(ANY_TYPE);
				funcEnv.define(param.name, ANY_TYPE);
			}
		}

		let returnType: MochiType = VOID_TYPE;
		if (stmt.returnType) {
			try {
				returnType = annotationToType(stmt.returnType, env);
			} catch (e: unknown) {
				this.addError(e instanceof Error ? e.message : String(e));
			}
		}

		const funcType = createFunctionMochiType(paramTypes, returnType);
		env.define(stmt.name, funcType);

		const prevReturnType = this.currentReturnType;
		this.currentReturnType = returnType;

		this.checkBlockStatement(stmt.body, funcEnv);

		this.currentReturnType = prevReturnType;
	}

	private checkReturnStatement(
		stmt: ReturnStatement,
		env: TypeEnvironment,
	): void {
		if (!this.currentReturnType) {
			this.addError("Return statement outside of function");
			return;
		}

		if (stmt.value) {
			const valueType = this.checkExpression(stmt.value, env);
			if (!isAssignable(this.currentReturnType, valueType)) {
				this.addError(
					`Cannot return ${typeToString(valueType)} from function expecting ${typeToString(this.currentReturnType)}`,
				);
			}
		} else {
			if (
				this.currentReturnType.kind !== "PrimitiveType" ||
				this.currentReturnType.name !== "void"
			) {
				this.addError(
					`Function must return a value of type ${typeToString(this.currentReturnType)}`,
				);
			}
		}
	}

	private checkIfStatement(stmt: IfStatement, env: TypeEnvironment): void {
		const condType = this.checkExpression(stmt.condition, env);
		if (condType.kind !== "PrimitiveType" || condType.name !== "bool") {
			// Allow any type as condition (truthy/falsy)
		}

		this.checkBlockStatement(stmt.consequence, env);

		if (stmt.alternative) {
			if (stmt.alternative.kind === "BlockStatement") {
				this.checkBlockStatement(stmt.alternative as BlockStatement, env);
			} else {
				this.checkStatement(stmt.alternative, env);
			}
		}
	}

	private checkWhileStatement(
		stmt: WhileStatement,
		env: TypeEnvironment,
	): void {
		this.checkExpression(stmt.condition, env);
		this.checkBlockStatement(stmt.body, env);
	}

	private checkForStatement(stmt: ForStatement, env: TypeEnvironment): void {
		const loopEnv = env.extend();

		if (stmt.init) {
			this.checkStatement(stmt.init, loopEnv);
		}

		if (stmt.condition) {
			this.checkExpression(stmt.condition, loopEnv);
		}

		if (stmt.update) {
			this.checkExpression(stmt.update, loopEnv);
		}

		this.checkBlockStatement(stmt.body, loopEnv);
	}

	private checkBlockStatement(
		stmt: BlockStatement,
		env: TypeEnvironment,
	): void {
		const blockEnv = env.extend();

		for (const s of stmt.statements) {
			this.checkStatement(s, blockEnv);
		}
	}

	private checkClassDeclaration(
		stmt: ClassDeclaration,
		env: TypeEnvironment,
	): void {
		let superClass: ClassMochiType | null = null;

		if (stmt.superClass) {
			const superType = env.lookup(stmt.superClass);
			if (!superType) {
				this.addError(`Unknown superclass: ${stmt.superClass}`);
			} else if (superType.kind !== "ClassMochiType") {
				this.addError(`'${stmt.superClass}' is not a class`);
			} else {
				superClass = superType as ClassMochiType;
			}
		}

		const fields = new Map<string, MochiType>();
		const methods = new Map<string, FunctionMochiType>();

		// Inherit fields and methods from superclass
		if (superClass) {
			for (const [name, type] of superClass.fields) {
				fields.set(name, type);
			}
			for (const [name, type] of superClass.methods) {
				methods.set(name, type);
			}
		}

		// Add this class's fields
		for (const field of stmt.fields) {
			try {
				const fieldType = annotationToType(field.type, env);
				fields.set(field.name, fieldType);
			} catch (e: unknown) {
				this.addError(e instanceof Error ? e.message : String(e));
				fields.set(field.name, ANY_TYPE);
			}
		}

		// Create class type early for recursive references
		const classType = createClassMochiType(
			stmt.name,
			superClass,
			fields,
			methods,
		);
		env.define(stmt.name, classType);

		// Check methods
		const prevClass = this.currentClass;
		this.currentClass = classType;

		for (const method of stmt.methods) {
			const methodEnv = env.extend();
			methodEnv.define("this", classType);

			const paramTypes: MochiType[] = [];
			for (const param of method.params) {
				try {
					const paramType = annotationToType(param.type, env);
					paramTypes.push(paramType);
					methodEnv.define(param.name, paramType);
				} catch (e: unknown) {
					this.addError(e instanceof Error ? e.message : String(e));
					paramTypes.push(ANY_TYPE);
					methodEnv.define(param.name, ANY_TYPE);
				}
			}

			let returnType: MochiType = VOID_TYPE;
			if (method.returnType) {
				try {
					returnType = annotationToType(method.returnType, env);
				} catch (e: unknown) {
					this.addError(e instanceof Error ? e.message : String(e));
				}
			}

			const methodType = createFunctionMochiType(paramTypes, returnType);
			methods.set(method.name, methodType);

			const prevReturnType = this.currentReturnType;
			this.currentReturnType = returnType;

			this.checkBlockStatement(method.body, methodEnv);

			this.currentReturnType = prevReturnType;
		}

		// Check constructor
		if (stmt.constructor) {
			const constructorEnv = env.extend();
			constructorEnv.define("this", classType);

			for (const param of stmt.constructor.params) {
				try {
					const paramType = annotationToType(param.type, env);
					constructorEnv.define(param.name, paramType);
				} catch (e: unknown) {
					this.addError(e instanceof Error ? e.message : String(e));
					constructorEnv.define(param.name, ANY_TYPE);
				}
			}

			const prevReturnType = this.currentReturnType;
			this.currentReturnType = VOID_TYPE;

			this.checkBlockStatement(stmt.constructor.body, constructorEnv);

			this.currentReturnType = prevReturnType;
		}

		this.currentClass = prevClass;
	}

	private checkExpression(expr: Expression, env: TypeEnvironment): MochiType {
		switch (expr.kind) {
			case "IntLiteral":
				return INT_TYPE;

			case "FloatLiteral":
				return FLOAT_TYPE;

			case "StringLiteral":
				return STRING_TYPE;

			case "BoolLiteral":
				return BOOL_TYPE;

			case "NullLiteral":
				return NULL_TYPE;

			case "Identifier": {
				const name = (expr as Identifier).name;
				const type = env.lookup(name);
				if (!type) {
					this.addError(`Undefined variable: ${name}`);
					return ANY_TYPE;
				}
				return type;
			}

			case "BinaryExpression":
				return this.checkBinaryExpression(expr as BinaryExpression, env);

			case "UnaryExpression":
				return this.checkUnaryExpression(expr as UnaryExpression, env);

			case "CallExpression":
				return this.checkCallExpression(expr as CallExpression, env);

			case "MemberExpression":
				return this.checkMemberExpression(expr as MemberExpression, env);

			case "IndexExpression":
				return this.checkIndexExpression(expr as IndexExpression, env);

			case "AssignmentExpression":
				return this.checkAssignmentExpression(
					expr as AssignmentExpression,
					env,
				);

			case "ArrayLiteral":
				return this.checkArrayLiteral(expr as ArrayLiteral, env);

			case "LambdaExpression":
				return this.checkLambdaExpression(expr as LambdaExpression, env);

			case "ThisExpression":
				if (!this.currentClass) {
					this.addError("'this' is not valid outside of a class");
					return ANY_TYPE;
				}
				return this.currentClass;

			case "SuperExpression":
				if (!this.currentClass || !this.currentClass.superClass) {
					this.addError("'super' is not valid here");
					return ANY_TYPE;
				}
				return this.currentClass.superClass;

			case "NewExpression":
				return this.checkNewExpression(expr as NewExpression, env);

			default:
				this.addError(`Unknown expression kind: ${(expr as { kind: string }).kind}`);
				return ANY_TYPE;
		}
	}

	private checkBinaryExpression(
		expr: BinaryExpression,
		env: TypeEnvironment,
	): MochiType {
		const leftType = this.checkExpression(expr.left, env);
		const rightType = this.checkExpression(expr.right, env);

		switch (expr.operator) {
			case "+":
				if (
					(leftType.kind === "PrimitiveType" && leftType.name === "string") ||
					(rightType.kind === "PrimitiveType" && rightType.name === "string")
				) {
					return STRING_TYPE;
				}
				if (this.isNumeric(leftType) && this.isNumeric(rightType)) {
					return this.getNumericResult(leftType, rightType);
				}
				this.addError(
					`Cannot add ${typeToString(leftType)} and ${typeToString(rightType)}`,
				);
				return ANY_TYPE;

			case "-":
			case "*":
				if (this.isNumeric(leftType) && this.isNumeric(rightType)) {
					return this.getNumericResult(leftType, rightType);
				}
				this.addError(
					`Invalid operands for ${expr.operator}: ${typeToString(leftType)} and ${typeToString(rightType)}`,
				);
				return ANY_TYPE;

			case "/":
				if (this.isNumeric(leftType) && this.isNumeric(rightType)) {
					return FLOAT_TYPE;
				}
				this.addError(
					`Invalid operands for /: ${typeToString(leftType)} and ${typeToString(rightType)}`,
				);
				return ANY_TYPE;

			case "%":
				if (
					leftType.kind === "PrimitiveType" &&
					leftType.name === "int" &&
					rightType.kind === "PrimitiveType" &&
					rightType.name === "int"
				) {
					return INT_TYPE;
				}
				this.addError(
					`Invalid operands for %: ${typeToString(leftType)} and ${typeToString(rightType)}`,
				);
				return ANY_TYPE;

			case "==":
			case "!=":
				return BOOL_TYPE;

			case "<":
			case ">":
			case "<=":
			case ">=":
				if (
					(this.isNumeric(leftType) && this.isNumeric(rightType)) ||
					(leftType.kind === "PrimitiveType" &&
						leftType.name === "string" &&
						rightType.kind === "PrimitiveType" &&
						rightType.name === "string")
				) {
					return BOOL_TYPE;
				}
				this.addError(
					`Cannot compare ${typeToString(leftType)} and ${typeToString(rightType)}`,
				);
				return BOOL_TYPE;

			case "&&":
			case "||":
				return BOOL_TYPE;

			default:
				this.addError(`Unknown binary operator: ${expr.operator}`);
				return ANY_TYPE;
		}
	}

	private checkUnaryExpression(
		expr: UnaryExpression,
		env: TypeEnvironment,
	): MochiType {
		const operandType = this.checkExpression(expr.operand, env);

		switch (expr.operator) {
			case "-":
				if (this.isNumeric(operandType)) {
					return operandType;
				}
				this.addError(`Cannot negate ${typeToString(operandType)}`);
				return ANY_TYPE;

			case "!":
				return BOOL_TYPE;

			default:
				this.addError(`Unknown unary operator: ${expr.operator}`);
				return ANY_TYPE;
		}
	}

	private checkCallExpression(
		expr: CallExpression,
		env: TypeEnvironment,
	): MochiType {
		// Handle super() call
		if (expr.callee.kind === "SuperExpression") {
			if (!this.currentClass || !this.currentClass.superClass) {
				this.addError("'super' is not valid here");
				return VOID_TYPE;
			}
			return VOID_TYPE;
		}

		const calleeType = this.checkExpression(expr.callee, env);

		if (calleeType.kind !== "FunctionMochiType") {
			if (calleeType.kind !== "AnyType") {
				this.addError(`Cannot call ${typeToString(calleeType)}`);
			}
			return ANY_TYPE;
		}

		const funcType = calleeType as FunctionMochiType;

		// Check argument count and types
		for (let i = 0; i < expr.arguments.length; i++) {
			const arg = expr.arguments[i];
			if (!arg) continue;
			const argType = this.checkExpression(arg, env);
			const paramType = funcType.paramTypes[i];
			if (paramType && !isAssignable(paramType, argType)) {
				this.addError(
					`Argument ${i + 1}: expected ${typeToString(paramType)}, got ${typeToString(argType)}`,
				);
			}
		}

		return funcType.returnType;
	}

	private checkMemberExpression(
		expr: MemberExpression,
		env: TypeEnvironment,
	): MochiType {
		const objectType = this.checkExpression(expr.object, env);

		if (objectType.kind === "ClassMochiType") {
			const classType = objectType as ClassMochiType;

			// Check fields
			if (classType.fields.has(expr.property)) {
				return classType.fields.get(expr.property) as MochiType;
			}

			// Check methods
			if (classType.methods.has(expr.property)) {
				return classType.methods.get(expr.property) as MochiType;
			}

			this.addError(
				`Property '${expr.property}' does not exist on ${classType.name}`,
			);
			return ANY_TYPE;
		}

		if (objectType.kind === "ArrayMochiType" && expr.property === "length") {
			return INT_TYPE;
		}

		if (
			objectType.kind === "PrimitiveType" &&
			objectType.name === "string" &&
			expr.property === "length"
		) {
			return INT_TYPE;
		}

		if (objectType.kind !== "AnyType") {
			this.addError(
				`Cannot access property '${expr.property}' on ${typeToString(objectType)}`,
			);
		}
		return ANY_TYPE;
	}

	private checkIndexExpression(
		expr: IndexExpression,
		env: TypeEnvironment,
	): MochiType {
		const objectType = this.checkExpression(expr.object, env);
		const indexType = this.checkExpression(expr.index, env);

		if (indexType.kind !== "PrimitiveType" || indexType.name !== "int") {
			this.addError("Index must be an integer");
		}

		if (objectType.kind === "ArrayMochiType") {
			return (objectType as ArrayMochiType).elementType;
		}

		if (objectType.kind === "PrimitiveType" && objectType.name === "string") {
			return STRING_TYPE;
		}

		if (objectType.kind !== "AnyType") {
			this.addError(`Cannot index ${typeToString(objectType)}`);
		}
		return ANY_TYPE;
	}

	private checkAssignmentExpression(
		expr: AssignmentExpression,
		env: TypeEnvironment,
	): MochiType {
		const valueType = this.checkExpression(expr.value, env);
		const targetType = this.checkExpression(expr.target, env);

		if (!isAssignable(targetType, valueType)) {
			this.addError(
				`Cannot assign ${typeToString(valueType)} to ${typeToString(targetType)}`,
			);
		}

		return valueType;
	}

	private checkArrayLiteral(
		expr: ArrayLiteral,
		env: TypeEnvironment,
	): MochiType {
		if (expr.elements.length === 0) {
			return createArrayMochiType(ANY_TYPE);
		}

		const elementTypes = expr.elements.map((elem) =>
			this.checkExpression(elem, env),
		);
		// Use the first element's type as the array type
		return createArrayMochiType(elementTypes[0] ?? ANY_TYPE);
	}

	private checkLambdaExpression(
		expr: LambdaExpression,
		env: TypeEnvironment,
	): MochiType {
		const lambdaEnv = env.extend();
		const paramTypes: MochiType[] = [];

		for (const param of expr.params) {
			try {
				const paramType = annotationToType(param.type, env);
				paramTypes.push(paramType);
				lambdaEnv.define(param.name, paramType);
			} catch (e: unknown) {
				this.addError(e instanceof Error ? e.message : String(e));
				paramTypes.push(ANY_TYPE);
				lambdaEnv.define(param.name, ANY_TYPE);
			}
		}

		let returnType: MochiType = VOID_TYPE;
		if (expr.returnType) {
			try {
				returnType = annotationToType(expr.returnType, env);
			} catch (e: unknown) {
				this.addError(e instanceof Error ? e.message : String(e));
			}
		}

		if (expr.body.kind === "BlockStatement") {
			const prevReturnType = this.currentReturnType;
			this.currentReturnType = returnType;
			this.checkBlockStatement(expr.body as BlockStatement, lambdaEnv);
			this.currentReturnType = prevReturnType;
		} else {
			const bodyType = this.checkExpression(expr.body as Expression, lambdaEnv);
			if (expr.returnType && !isAssignable(returnType, bodyType)) {
				this.addError(
					`Lambda body type ${typeToString(bodyType)} is not assignable to return type ${typeToString(returnType)}`,
				);
			}
			if (!expr.returnType) {
				returnType = bodyType;
			}
		}

		return createFunctionMochiType(paramTypes, returnType);
	}

	private checkNewExpression(
		expr: NewExpression,
		env: TypeEnvironment,
	): MochiType {
		const classType = env.lookup(expr.className);

		if (!classType) {
			this.addError(`Unknown class: ${expr.className}`);
			return ANY_TYPE;
		}

		if (classType.kind !== "ClassMochiType") {
			this.addError(`'${expr.className}' is not a class`);
			return ANY_TYPE;
		}

		// Check constructor arguments
		for (const arg of expr.arguments) {
			this.checkExpression(arg, env);
		}

		return classType;
	}

	private isNumeric(type: MochiType): boolean {
		return (
			type.kind === "PrimitiveType" &&
			(type.name === "int" || type.name === "float")
		);
	}

	private getNumericResult(a: MochiType, b: MochiType): MochiType {
		if (
			(a.kind === "PrimitiveType" && a.name === "float") ||
			(b.kind === "PrimitiveType" && b.name === "float")
		) {
			return FLOAT_TYPE;
		}
		return INT_TYPE;
	}
}
