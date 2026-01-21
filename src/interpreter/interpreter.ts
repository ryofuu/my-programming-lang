import type {
	ArrayLiteral,
	AssignmentExpression,
	BinaryExpression,
	BlockStatement,
	BoolLiteral,
	CallExpression,
	ClassDeclaration,
	Expression,
	ExpressionStatement,
	FloatLiteral,
	ForStatement,
	FunctionDeclaration,
	Identifier,
	IfStatement,
	IndexExpression,
	IntLiteral,
	LambdaExpression,
	MemberExpression,
	NewExpression,
	Program,
	ReturnStatement,
	Statement,
	StringLiteral,
	UnaryExpression,
	VariableDeclaration,
	WhileStatement,
} from "../parser/ast";
import { registerBuiltins } from "./builtins";
import { Environment } from "./environment";
import {
	type ArrayValue,
	type BuiltinFunctionValue,
	type ClassValue,
	createArrayValue,
	createBoolValue,
	createClassValue,
	createFloatValue,
	createFunctionValue,
	createInstanceValue,
	createIntValue,
	createLambdaValue,
	createNullValue,
	createReturnValue,
	createStringValue,
	type FloatValue,
	type FunctionValue,
	type InstanceValue,
	type IntValue,
	isTruthy,
	type LambdaValue,
	type ReturnValue,
	type RuntimeValue,
	type StringValue,
	valuesEqual,
	valueToString,
} from "./values";

export class Interpreter {
	private globalEnv: Environment;
	private currentThis: InstanceValue | null = null;
	private currentSuper: ClassValue | null = null;

	constructor() {
		this.globalEnv = new Environment();
		registerBuiltins(this.globalEnv);
	}

	interpret(program: Program): RuntimeValue {
		let result: RuntimeValue = createNullValue();

		for (const statement of program.statements) {
			result = this.executeStatement(statement, this.globalEnv);
			if (result.kind === "ReturnValue") {
				return (result as ReturnValue).value;
			}
		}

		return result;
	}

	private executeStatement(stmt: Statement, env: Environment): RuntimeValue {
		switch (stmt.kind) {
			case "ExpressionStatement":
				return this.evaluateExpression(
					(stmt as ExpressionStatement).expression,
					env,
				);

			case "VariableDeclaration":
				return this.executeVariableDeclaration(
					stmt as VariableDeclaration,
					env,
				);

			case "FunctionDeclaration":
				return this.executeFunctionDeclaration(
					stmt as FunctionDeclaration,
					env,
				);

			case "ReturnStatement":
				return this.executeReturnStatement(stmt as ReturnStatement, env);

			case "IfStatement":
				return this.executeIfStatement(stmt as IfStatement, env);

			case "WhileStatement":
				return this.executeWhileStatement(stmt as WhileStatement, env);

			case "ForStatement":
				return this.executeForStatement(stmt as ForStatement, env);

			case "BlockStatement":
				return this.executeBlockStatement(stmt as BlockStatement, env);

			case "ClassDeclaration":
				return this.executeClassDeclaration(stmt as ClassDeclaration, env);

			default:
				throw new Error(`Unknown statement kind: ${(stmt as { kind: string }).kind}`);
		}
	}

	private executeVariableDeclaration(
		stmt: VariableDeclaration,
		env: Environment,
	): RuntimeValue {
		let value: RuntimeValue = createNullValue();
		if (stmt.value) {
			value = this.evaluateExpression(stmt.value, env);
		}
		env.define(stmt.name, value, stmt.isConst);
		return value;
	}

	private executeFunctionDeclaration(
		stmt: FunctionDeclaration,
		env: Environment,
	): RuntimeValue {
		const fn = createFunctionValue(stmt, env);
		env.define(stmt.name, fn);
		return fn;
	}

	private executeReturnStatement(
		stmt: ReturnStatement,
		env: Environment,
	): RuntimeValue {
		let value: RuntimeValue = createNullValue();
		if (stmt.value) {
			value = this.evaluateExpression(stmt.value, env);
		}
		return createReturnValue(value);
	}

	private executeIfStatement(
		stmt: IfStatement,
		env: Environment,
	): RuntimeValue {
		const condition = this.evaluateExpression(stmt.condition, env);

		if (isTruthy(condition)) {
			return this.executeBlockStatement(stmt.consequence, env);
		} else if (stmt.alternative) {
			if (stmt.alternative.kind === "BlockStatement") {
				return this.executeBlockStatement(
					stmt.alternative as BlockStatement,
					env,
				);
			}
			return this.executeStatement(stmt.alternative, env);
		}

		return createNullValue();
	}

	private executeWhileStatement(
		stmt: WhileStatement,
		env: Environment,
	): RuntimeValue {
		let result: RuntimeValue = createNullValue();

		while (isTruthy(this.evaluateExpression(stmt.condition, env))) {
			result = this.executeBlockStatement(stmt.body, env);
			if (result.kind === "ReturnValue") {
				return result;
			}
		}

		return result;
	}

	private executeForStatement(
		stmt: ForStatement,
		env: Environment,
	): RuntimeValue {
		const loopEnv = env.extend();
		let result: RuntimeValue = createNullValue();

		if (stmt.init) {
			this.executeStatement(stmt.init, loopEnv);
		}

		while (
			stmt.condition === null ||
			isTruthy(this.evaluateExpression(stmt.condition, loopEnv))
		) {
			result = this.executeBlockStatement(stmt.body, loopEnv);
			if (result.kind === "ReturnValue") {
				return result;
			}

			if (stmt.update) {
				this.evaluateExpression(stmt.update, loopEnv);
			}
		}

		return result;
	}

	private executeBlockStatement(
		stmt: BlockStatement,
		env: Environment,
	): RuntimeValue {
		const blockEnv = env.extend();
		let result: RuntimeValue = createNullValue();

		for (const s of stmt.statements) {
			result = this.executeStatement(s, blockEnv);
			if (result.kind === "ReturnValue") {
				return result;
			}
		}

		return result;
	}

	private executeClassDeclaration(
		stmt: ClassDeclaration,
		env: Environment,
	): RuntimeValue {
		let superClass: ClassValue | null = null;
		if (stmt.superClass) {
			const superVal = env.lookup(stmt.superClass);
			if (superVal.kind !== "ClassValue") {
				throw new Error(`'${stmt.superClass}' is not a class`);
			}
			superClass = superVal as ClassValue;
		}

		const methods = new Map<string, FunctionDeclaration>();
		for (const method of stmt.methods) {
			methods.set(method.name, method);
		}

		const classValue = createClassValue(
			stmt.name,
			superClass,
			stmt.fields,
			stmt.constructor,
			methods,
		);

		env.define(stmt.name, classValue);
		return classValue;
	}

	private evaluateExpression(expr: Expression, env: Environment): RuntimeValue {
		switch (expr.kind) {
			case "IntLiteral":
				return createIntValue((expr as IntLiteral).value);

			case "FloatLiteral":
				return createFloatValue((expr as FloatLiteral).value);

			case "StringLiteral":
				return createStringLiteral((expr as StringLiteral).value);

			case "BoolLiteral":
				return createBoolValue((expr as BoolLiteral).value);

			case "NullLiteral":
				return createNullValue();

			case "Identifier":
				return env.lookup((expr as Identifier).name);

			case "BinaryExpression":
				return this.evaluateBinaryExpression(expr as BinaryExpression, env);

			case "UnaryExpression":
				return this.evaluateUnaryExpression(expr as UnaryExpression, env);

			case "CallExpression":
				return this.evaluateCallExpression(expr as CallExpression, env);

			case "MemberExpression":
				return this.evaluateMemberExpression(expr as MemberExpression, env);

			case "IndexExpression":
				return this.evaluateIndexExpression(expr as IndexExpression, env);

			case "AssignmentExpression":
				return this.evaluateAssignmentExpression(
					expr as AssignmentExpression,
					env,
				);

			case "ArrayLiteral":
				return this.evaluateArrayLiteral(expr as ArrayLiteral, env);

			case "LambdaExpression":
				return this.evaluateLambdaExpression(expr as LambdaExpression, env);

			case "ThisExpression":
				if (!this.currentThis) {
					throw new Error("'this' is not valid outside of a class method");
				}
				return this.currentThis;

			case "SuperExpression":
				if (!this.currentSuper) {
					throw new Error("'super' is not valid outside of a class method");
				}
				// Return a marker that will be handled in member/call expressions
				return createNullValue(); // Handled specially in call expression

			case "NewExpression":
				return this.evaluateNewExpression(expr as NewExpression, env);

			default:
				throw new Error(`Unknown expression kind: ${(expr as { kind: string }).kind}`);
		}
	}

	private evaluateBinaryExpression(
		expr: BinaryExpression,
		env: Environment,
	): RuntimeValue {
		const left = this.evaluateExpression(expr.left, env);
		const right = this.evaluateExpression(expr.right, env);

		switch (expr.operator) {
			case "+":
				return this.evaluateAddition(left, right);
			case "-":
				return this.evaluateSubtraction(left, right);
			case "*":
				return this.evaluateMultiplication(left, right);
			case "/":
				return this.evaluateDivision(left, right);
			case "%":
				return this.evaluateModulo(left, right);
			case "==":
				return createBoolValue(valuesEqual(left, right));
			case "!=":
				return createBoolValue(!valuesEqual(left, right));
			case "<":
				return this.evaluateComparison(left, right, "<");
			case ">":
				return this.evaluateComparison(left, right, ">");
			case "<=":
				return this.evaluateComparison(left, right, "<=");
			case ">=":
				return this.evaluateComparison(left, right, ">=");
			case "&&":
				return createBoolValue(isTruthy(left) && isTruthy(right));
			case "||":
				return createBoolValue(isTruthy(left) || isTruthy(right));
			default:
				throw new Error(`Unknown binary operator: ${expr.operator}`);
		}
	}

	private evaluateAddition(
		left: RuntimeValue,
		right: RuntimeValue,
	): RuntimeValue {
		if (left.kind === "IntValue" && right.kind === "IntValue") {
			return createIntValue(
				(left as IntValue).value + (right as IntValue).value,
			);
		}
		if (
			(left.kind === "IntValue" || left.kind === "FloatValue") &&
			(right.kind === "IntValue" || right.kind === "FloatValue")
		) {
			return createFloatValue(
				(left as IntValue | FloatValue).value +
					(right as IntValue | FloatValue).value,
			);
		}
		if (left.kind === "StringValue" || right.kind === "StringValue") {
			return createStringValue(valueToString(left) + valueToString(right));
		}
		throw new Error(`Cannot add ${left.kind} and ${right.kind}`);
	}

	private evaluateSubtraction(
		left: RuntimeValue,
		right: RuntimeValue,
	): RuntimeValue {
		if (left.kind === "IntValue" && right.kind === "IntValue") {
			return createIntValue(
				(left as IntValue).value - (right as IntValue).value,
			);
		}
		if (
			(left.kind === "IntValue" || left.kind === "FloatValue") &&
			(right.kind === "IntValue" || right.kind === "FloatValue")
		) {
			return createFloatValue(
				(left as IntValue | FloatValue).value -
					(right as IntValue | FloatValue).value,
			);
		}
		throw new Error(`Cannot subtract ${right.kind} from ${left.kind}`);
	}

	private evaluateMultiplication(
		left: RuntimeValue,
		right: RuntimeValue,
	): RuntimeValue {
		if (left.kind === "IntValue" && right.kind === "IntValue") {
			return createIntValue(
				(left as IntValue).value * (right as IntValue).value,
			);
		}
		if (
			(left.kind === "IntValue" || left.kind === "FloatValue") &&
			(right.kind === "IntValue" || right.kind === "FloatValue")
		) {
			return createFloatValue(
				(left as IntValue | FloatValue).value *
					(right as IntValue | FloatValue).value,
			);
		}
		throw new Error(`Cannot multiply ${left.kind} and ${right.kind}`);
	}

	private evaluateDivision(
		left: RuntimeValue,
		right: RuntimeValue,
	): RuntimeValue {
		if (
			(left.kind === "IntValue" || left.kind === "FloatValue") &&
			(right.kind === "IntValue" || right.kind === "FloatValue")
		) {
			const rightVal = (right as IntValue | FloatValue).value;
			if (rightVal === 0) {
				throw new Error("Division by zero");
			}
			return createFloatValue((left as IntValue | FloatValue).value / rightVal);
		}
		throw new Error(`Cannot divide ${left.kind} by ${right.kind}`);
	}

	private evaluateModulo(
		left: RuntimeValue,
		right: RuntimeValue,
	): RuntimeValue {
		if (left.kind === "IntValue" && right.kind === "IntValue") {
			const rightVal = (right as IntValue).value;
			if (rightVal === 0) {
				throw new Error("Modulo by zero");
			}
			return createIntValue((left as IntValue).value % rightVal);
		}
		throw new Error(`Cannot modulo ${left.kind} by ${right.kind}`);
	}

	private evaluateComparison(
		left: RuntimeValue,
		right: RuntimeValue,
		op: string,
	): RuntimeValue {
		if (
			(left.kind === "IntValue" || left.kind === "FloatValue") &&
			(right.kind === "IntValue" || right.kind === "FloatValue")
		) {
			const leftVal = (left as IntValue | FloatValue).value;
			const rightVal = (right as IntValue | FloatValue).value;

			switch (op) {
				case "<":
					return createBoolValue(leftVal < rightVal);
				case ">":
					return createBoolValue(leftVal > rightVal);
				case "<=":
					return createBoolValue(leftVal <= rightVal);
				case ">=":
					return createBoolValue(leftVal >= rightVal);
			}
		}
		if (left.kind === "StringValue" && right.kind === "StringValue") {
			const leftVal = (left as StringValue).value;
			const rightVal = (right as StringValue).value;

			switch (op) {
				case "<":
					return createBoolValue(leftVal < rightVal);
				case ">":
					return createBoolValue(leftVal > rightVal);
				case "<=":
					return createBoolValue(leftVal <= rightVal);
				case ">=":
					return createBoolValue(leftVal >= rightVal);
			}
		}
		throw new Error(`Cannot compare ${left.kind} and ${right.kind}`);
	}

	private evaluateUnaryExpression(
		expr: UnaryExpression,
		env: Environment,
	): RuntimeValue {
		const operand = this.evaluateExpression(expr.operand, env);

		switch (expr.operator) {
			case "-":
				if (operand.kind === "IntValue") {
					return createIntValue(-(operand as IntValue).value);
				}
				if (operand.kind === "FloatValue") {
					return createFloatValue(-(operand as FloatValue).value);
				}
				throw new Error(`Cannot negate ${operand.kind}`);

			case "!":
				return createBoolValue(!isTruthy(operand));

			default:
				throw new Error(`Unknown unary operator: ${expr.operator}`);
		}
	}

	private evaluateCallExpression(
		expr: CallExpression,
		env: Environment,
	): RuntimeValue {
		// Handle super() call
		if (expr.callee.kind === "SuperExpression") {
			if (!this.currentThis || !this.currentSuper) {
				throw new Error("'super' is not valid outside of a class constructor");
			}
			const superConstructor = this.currentSuper.constructor;
			if (!superConstructor) {
				throw new Error(`Superclass has no constructor`);
			}
			const args = expr.arguments.map((arg) =>
				this.evaluateExpression(arg, env),
			);
			this.callConstructor(this.currentSuper, this.currentThis, args, env);
			return createNullValue();
		}

		// Handle super.method() call
		if (expr.callee.kind === "MemberExpression") {
			const memberExpr = expr.callee as MemberExpression;
			if (memberExpr.object.kind === "SuperExpression") {
				if (!this.currentThis || !this.currentSuper) {
					throw new Error("'super' is not valid outside of a class method");
				}
				const method = this.currentSuper.methods.get(memberExpr.property);
				if (!method) {
					throw new Error(
						`Method '${memberExpr.property}' not found in superclass`,
					);
				}
				const args = expr.arguments.map((arg) =>
					this.evaluateExpression(arg, env),
				);
				return this.callMethod(method, this.currentThis, args, env);
			}

			// Handle instance.method() call
			const object = this.evaluateExpression(memberExpr.object, env);
			if (object.kind === "InstanceValue") {
				const instance = object as InstanceValue;
				const method = this.findMethod(
					instance.classValue,
					memberExpr.property,
				);
				if (method) {
					const args = expr.arguments.map((arg) =>
						this.evaluateExpression(arg, env),
					);
					return this.callMethod(method, instance, args, env);
				}
			}
		}

		const callee = this.evaluateExpression(expr.callee, env);
		const args = expr.arguments.map((arg) => this.evaluateExpression(arg, env));

		// Handle higher-order functions specially
		if (callee.kind === "BuiltinFunctionValue") {
			const builtin = callee as BuiltinFunctionValue;
			if (builtin.name === "map") {
				return this.executeMap(args, env);
			}
			if (builtin.name === "filter") {
				return this.executeFilter(args, env);
			}
			if (builtin.name === "reduce") {
				return this.executeReduce(args, env);
			}
			return builtin.fn(...args);
		}

		if (callee.kind === "FunctionValue") {
			return this.callFunction(callee as FunctionValue, args);
		}

		if (callee.kind === "LambdaValue") {
			return this.callLambda(callee as LambdaValue, args, env);
		}

		throw new Error(`Cannot call ${callee.kind}`);
	}

	private callFunction(fn: FunctionValue, args: RuntimeValue[]): RuntimeValue {
		const funcEnv = fn.closure.extend();

		for (let i = 0; i < fn.declaration.params.length; i++) {
			const param = fn.declaration.params[i];
			if (!param) continue;
			const arg = args[i] ?? createNullValue();
			funcEnv.define(param.name, arg);
		}

		const result = this.executeBlockStatement(fn.declaration.body, funcEnv);
		if (result.kind === "ReturnValue") {
			return (result as ReturnValue).value;
		}
		return createNullValue();
	}

	private callLambda(
		lambda: LambdaValue,
		args: RuntimeValue[],
		_env: Environment,
	): RuntimeValue {
		const lambdaEnv = lambda.closure.extend();

		for (let i = 0; i < lambda.params.length; i++) {
			const param = lambda.params[i];
			if (!param) continue;
			const arg = args[i] ?? createNullValue();
			lambdaEnv.define(param.name, arg);
		}

		if (lambda.body.kind === "BlockStatement") {
			const result = this.executeBlockStatement(
				lambda.body as BlockStatement,
				lambdaEnv,
			);
			if (result.kind === "ReturnValue") {
				return (result as ReturnValue).value;
			}
			return createNullValue();
		}

		return this.evaluateExpression(lambda.body as Expression, lambdaEnv);
	}

	private callMethod(
		method: FunctionDeclaration,
		instance: InstanceValue,
		args: RuntimeValue[],
		env: Environment,
	): RuntimeValue {
		const methodEnv = env.extend();

		for (let i = 0; i < method.params.length; i++) {
			const param = method.params[i];
			if (!param) continue;
			const arg = args[i] ?? createNullValue();
			methodEnv.define(param.name, arg);
		}

		const prevThis = this.currentThis;
		const prevSuper = this.currentSuper;
		this.currentThis = instance;
		this.currentSuper = instance.classValue.superClass;

		try {
			const result = this.executeBlockStatement(method.body, methodEnv);
			if (result.kind === "ReturnValue") {
				return (result as ReturnValue).value;
			}
			return createNullValue();
		} finally {
			this.currentThis = prevThis;
			this.currentSuper = prevSuper;
		}
	}

	private callConstructor(
		classValue: ClassValue,
		instance: InstanceValue,
		args: RuntimeValue[],
		env: Environment,
	): void {
		if (!classValue.constructor) {
			return;
		}

		const constructorEnv = env.extend();

		for (let i = 0; i < classValue.constructor.params.length; i++) {
			const param = classValue.constructor.params[i];
			if (!param) continue;
			const arg = args[i] ?? createNullValue();
			constructorEnv.define(param.name, arg);
		}

		const prevThis = this.currentThis;
		const prevSuper = this.currentSuper;
		this.currentThis = instance;
		this.currentSuper = classValue.superClass;

		try {
			this.executeBlockStatement(classValue.constructor.body, constructorEnv);
		} finally {
			this.currentThis = prevThis;
			this.currentSuper = prevSuper;
		}
	}

	private executeMap(args: RuntimeValue[], env: Environment): RuntimeValue {
		if (args.length < 2) {
			throw new Error("map() requires two arguments");
		}
		const arr = args[0] as RuntimeValue;
		const fn = args[1] as RuntimeValue;

		if (arr.kind !== "ArrayValue") {
			throw new Error("map() first argument must be an array");
		}

		const results: RuntimeValue[] = [];
		for (const elem of (arr as ArrayValue).elements) {
			const result = this.callCallable(fn, [elem], env);
			results.push(result);
		}

		return createArrayValue(results);
	}

	private executeFilter(args: RuntimeValue[], env: Environment): RuntimeValue {
		if (args.length < 2) {
			throw new Error("filter() requires two arguments");
		}
		const arr = args[0] as RuntimeValue;
		const fn = args[1] as RuntimeValue;

		if (arr.kind !== "ArrayValue") {
			throw new Error("filter() first argument must be an array");
		}

		const results: RuntimeValue[] = [];
		for (const elem of (arr as ArrayValue).elements) {
			const result = this.callCallable(fn, [elem], env);
			if (isTruthy(result)) {
				results.push(elem);
			}
		}

		return createArrayValue(results);
	}

	private executeReduce(args: RuntimeValue[], env: Environment): RuntimeValue {
		if (args.length < 3) {
			throw new Error("reduce() requires three arguments");
		}
		const arr = args[0] as RuntimeValue;
		const fn = args[1] as RuntimeValue;
		let accumulator = args[2] as RuntimeValue;

		if (arr.kind !== "ArrayValue") {
			throw new Error("reduce() first argument must be an array");
		}

		for (const elem of (arr as ArrayValue).elements) {
			accumulator = this.callCallable(fn, [accumulator, elem], env);
		}

		return accumulator;
	}

	private callCallable(
		callable: RuntimeValue,
		args: RuntimeValue[],
		env: Environment,
	): RuntimeValue {
		if (callable.kind === "FunctionValue") {
			return this.callFunction(callable as FunctionValue, args);
		}
		if (callable.kind === "LambdaValue") {
			return this.callLambda(callable as LambdaValue, args, env);
		}
		if (callable.kind === "BuiltinFunctionValue") {
			return (callable as BuiltinFunctionValue).fn(...args);
		}
		throw new Error(`Cannot call ${callable.kind}`);
	}

	private evaluateMemberExpression(
		expr: MemberExpression,
		env: Environment,
	): RuntimeValue {
		const object = this.evaluateExpression(expr.object, env);

		if (object.kind === "InstanceValue") {
			const instance = object as InstanceValue;

			// Check fields first
			if (instance.fields.has(expr.property)) {
				return instance.fields.get(expr.property) as RuntimeValue;
			}

			// Check methods
			const method = this.findMethod(instance.classValue, expr.property);
			if (method) {
				// Return a bound method
				return createFunctionValue(method, env);
			}

			throw new Error(`Property '${expr.property}' not found on instance`);
		}

		if (object.kind === "ArrayValue") {
			const arr = object as ArrayValue;
			if (expr.property === "length") {
				return createIntValue(arr.elements.length);
			}
		}

		if (object.kind === "StringValue") {
			const str = object as StringValue;
			if (expr.property === "length") {
				return createIntValue(str.value.length);
			}
		}

		throw new Error(
			`Cannot access property '${expr.property}' on ${object.kind}`,
		);
	}

	private findMethod(
		classValue: ClassValue,
		name: string,
	): FunctionDeclaration | null {
		if (classValue.methods.has(name)) {
			return classValue.methods.get(name) as FunctionDeclaration;
		}
		if (classValue.superClass) {
			return this.findMethod(classValue.superClass, name);
		}
		return null;
	}

	private evaluateIndexExpression(
		expr: IndexExpression,
		env: Environment,
	): RuntimeValue {
		const object = this.evaluateExpression(expr.object, env);
		const index = this.evaluateExpression(expr.index, env);

		if (object.kind === "ArrayValue") {
			if (index.kind !== "IntValue") {
				throw new Error("Array index must be an integer");
			}
			const arr = object as ArrayValue;
			const idx = (index as IntValue).value;
			if (idx < 0 || idx >= arr.elements.length) {
				throw new Error(`Array index out of bounds: ${idx}`);
			}
			return arr.elements[idx] as RuntimeValue;
		}

		if (object.kind === "StringValue") {
			if (index.kind !== "IntValue") {
				throw new Error("String index must be an integer");
			}
			const str = object as StringValue;
			const idx = (index as IntValue).value;
			if (idx < 0 || idx >= str.value.length) {
				throw new Error(`String index out of bounds: ${idx}`);
			}
			return createStringValue(str.value[idx] as string);
		}

		throw new Error(`Cannot index ${object.kind}`);
	}

	private evaluateAssignmentExpression(
		expr: AssignmentExpression,
		env: Environment,
	): RuntimeValue {
		const value = this.evaluateExpression(expr.value, env);

		if (expr.target.kind === "Identifier") {
			env.assign((expr.target as Identifier).name, value);
			return value;
		}

		if (expr.target.kind === "MemberExpression") {
			const memberExpr = expr.target as MemberExpression;
			const object = this.evaluateExpression(memberExpr.object, env);

			if (object.kind === "InstanceValue") {
				const instance = object as InstanceValue;
				instance.fields.set(memberExpr.property, value);
				return value;
			}

			throw new Error(`Cannot assign to property on ${object.kind}`);
		}

		if (expr.target.kind === "IndexExpression") {
			const indexExpr = expr.target as IndexExpression;
			const object = this.evaluateExpression(indexExpr.object, env);
			const index = this.evaluateExpression(indexExpr.index, env);

			if (object.kind === "ArrayValue") {
				if (index.kind !== "IntValue") {
					throw new Error("Array index must be an integer");
				}
				const arr = object as ArrayValue;
				const idx = (index as IntValue).value;
				if (idx < 0 || idx >= arr.elements.length) {
					throw new Error(`Array index out of bounds: ${idx}`);
				}
				arr.elements[idx] = value;
				return value;
			}

			throw new Error(`Cannot assign to index on ${object.kind}`);
		}

		throw new Error(`Invalid assignment target: ${expr.target.kind}`);
	}

	private evaluateArrayLiteral(
		expr: ArrayLiteral,
		env: Environment,
	): RuntimeValue {
		const elements = expr.elements.map((elem) =>
			this.evaluateExpression(elem, env),
		);
		return createArrayValue(elements);
	}

	private evaluateLambdaExpression(
		expr: LambdaExpression,
		env: Environment,
	): RuntimeValue {
		return createLambdaValue(expr.params, expr.body, env);
	}

	private evaluateNewExpression(
		expr: NewExpression,
		env: Environment,
	): RuntimeValue {
		const classValue = env.lookup(expr.className);

		if (classValue.kind !== "ClassValue") {
			throw new Error(`'${expr.className}' is not a class`);
		}

		const cls = classValue as ClassValue;
		const fields = new Map<string, RuntimeValue>();

		// Initialize fields with null
		this.initializeFields(cls, fields);

		const instance = createInstanceValue(cls, fields);

		// Call constructor
		const args = expr.arguments.map((arg) => this.evaluateExpression(arg, env));
		this.callConstructor(cls, instance, args, env);

		return instance;
	}

	private initializeFields(
		classValue: ClassValue,
		fields: Map<string, RuntimeValue>,
	): void {
		// Initialize superclass fields first
		if (classValue.superClass) {
			this.initializeFields(classValue.superClass, fields);
		}

		// Initialize this class's fields
		for (const field of classValue.fields) {
			fields.set(field.name, createNullValue());
		}
	}
}

function createStringLiteral(value: string): RuntimeValue {
	return createStringValue(value);
}
