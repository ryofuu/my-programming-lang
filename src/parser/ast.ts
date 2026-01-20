// AST Node definitions for Mochi language

export type ASTNode = Program | Statement | Expression;

// Program
export interface Program {
	kind: "Program";
	statements: Statement[];
}

// Statements
export type Statement =
	| ExpressionStatement
	| VariableDeclaration
	| FunctionDeclaration
	| ReturnStatement
	| IfStatement
	| WhileStatement
	| ForStatement
	| BlockStatement
	| ClassDeclaration;

export interface ExpressionStatement {
	kind: "ExpressionStatement";
	expression: Expression;
}

export interface VariableDeclaration {
	kind: "VariableDeclaration";
	name: string;
	type: TypeAnnotation | null;
	value: Expression | null;
	isConst: boolean;
}

export interface FunctionDeclaration {
	kind: "FunctionDeclaration";
	name: string;
	params: Parameter[];
	returnType: TypeAnnotation | null;
	body: BlockStatement;
}

export interface Parameter {
	name: string;
	type: TypeAnnotation;
}

export interface ReturnStatement {
	kind: "ReturnStatement";
	value: Expression | null;
}

export interface IfStatement {
	kind: "IfStatement";
	condition: Expression;
	consequence: BlockStatement;
	alternative: Statement | null;
}

export interface WhileStatement {
	kind: "WhileStatement";
	condition: Expression;
	body: BlockStatement;
}

export interface ForStatement {
	kind: "ForStatement";
	init: Statement | null;
	condition: Expression | null;
	update: Expression | null;
	body: BlockStatement;
}

export interface BlockStatement {
	kind: "BlockStatement";
	statements: Statement[];
}

export interface ClassDeclaration {
	kind: "ClassDeclaration";
	name: string;
	superClass: string | null;
	fields: FieldDeclaration[];
	constructor: ConstructorDeclaration | null;
	methods: FunctionDeclaration[];
}

export interface FieldDeclaration {
	name: string;
	type: TypeAnnotation;
}

export interface ConstructorDeclaration {
	kind: "ConstructorDeclaration";
	params: Parameter[];
	body: BlockStatement;
}

// Expressions
export type Expression =
	| IntLiteral
	| FloatLiteral
	| StringLiteral
	| BoolLiteral
	| NullLiteral
	| Identifier
	| BinaryExpression
	| UnaryExpression
	| CallExpression
	| MemberExpression
	| IndexExpression
	| AssignmentExpression
	| ArrayLiteral
	| LambdaExpression
	| ThisExpression
	| SuperExpression
	| NewExpression;

export interface IntLiteral {
	kind: "IntLiteral";
	value: number;
}

export interface FloatLiteral {
	kind: "FloatLiteral";
	value: number;
}

export interface StringLiteral {
	kind: "StringLiteral";
	value: string;
}

export interface BoolLiteral {
	kind: "BoolLiteral";
	value: boolean;
}

export interface NullLiteral {
	kind: "NullLiteral";
}

export interface Identifier {
	kind: "Identifier";
	name: string;
}

export interface BinaryExpression {
	kind: "BinaryExpression";
	operator: string;
	left: Expression;
	right: Expression;
}

export interface UnaryExpression {
	kind: "UnaryExpression";
	operator: string;
	operand: Expression;
}

export interface CallExpression {
	kind: "CallExpression";
	callee: Expression;
	arguments: Expression[];
}

export interface MemberExpression {
	kind: "MemberExpression";
	object: Expression;
	property: string;
}

export interface IndexExpression {
	kind: "IndexExpression";
	object: Expression;
	index: Expression;
}

export interface AssignmentExpression {
	kind: "AssignmentExpression";
	target: Expression;
	value: Expression;
}

export interface ArrayLiteral {
	kind: "ArrayLiteral";
	elements: Expression[];
}

export interface LambdaExpression {
	kind: "LambdaExpression";
	params: Parameter[];
	returnType: TypeAnnotation | null;
	body: Expression | BlockStatement;
}

export interface ThisExpression {
	kind: "ThisExpression";
}

export interface SuperExpression {
	kind: "SuperExpression";
}

export interface NewExpression {
	kind: "NewExpression";
	className: string;
	arguments: Expression[];
}

// Type Annotations
export type TypeAnnotation = SimpleType | ArrayType | FunctionType;

export interface SimpleType {
	kind: "SimpleType";
	name: string;
}

export interface ArrayType {
	kind: "ArrayType";
	elementType: TypeAnnotation;
}

export interface FunctionType {
	kind: "FunctionType";
	paramTypes: TypeAnnotation[];
	returnType: TypeAnnotation;
}

// Helper functions
export function createProgram(statements: Statement[]): Program {
	return { kind: "Program", statements };
}

export function createExpressionStatement(
	expression: Expression,
): ExpressionStatement {
	return { kind: "ExpressionStatement", expression };
}

export function createVariableDeclaration(
	name: string,
	type: TypeAnnotation | null,
	value: Expression | null,
	isConst: boolean,
): VariableDeclaration {
	return { kind: "VariableDeclaration", name, type, value, isConst };
}

export function createFunctionDeclaration(
	name: string,
	params: Parameter[],
	returnType: TypeAnnotation | null,
	body: BlockStatement,
): FunctionDeclaration {
	return { kind: "FunctionDeclaration", name, params, returnType, body };
}

export function createReturnStatement(
	value: Expression | null,
): ReturnStatement {
	return { kind: "ReturnStatement", value };
}

export function createIfStatement(
	condition: Expression,
	consequence: BlockStatement,
	alternative: Statement | null,
): IfStatement {
	return { kind: "IfStatement", condition, consequence, alternative };
}

export function createWhileStatement(
	condition: Expression,
	body: BlockStatement,
): WhileStatement {
	return { kind: "WhileStatement", condition, body };
}

export function createForStatement(
	init: Statement | null,
	condition: Expression | null,
	update: Expression | null,
	body: BlockStatement,
): ForStatement {
	return { kind: "ForStatement", init, condition, update, body };
}

export function createBlockStatement(statements: Statement[]): BlockStatement {
	return { kind: "BlockStatement", statements };
}

export function createClassDeclaration(
	name: string,
	superClass: string | null,
	fields: FieldDeclaration[],
	ctor: ConstructorDeclaration | null,
	methods: FunctionDeclaration[],
): ClassDeclaration {
	return {
		kind: "ClassDeclaration",
		name,
		superClass,
		fields,
		constructor: ctor,
		methods,
	};
}

export function createIntLiteral(value: number): IntLiteral {
	return { kind: "IntLiteral", value };
}

export function createFloatLiteral(value: number): FloatLiteral {
	return { kind: "FloatLiteral", value };
}

export function createStringLiteral(value: string): StringLiteral {
	return { kind: "StringLiteral", value };
}

export function createBoolLiteral(value: boolean): BoolLiteral {
	return { kind: "BoolLiteral", value };
}

export function createNullLiteral(): NullLiteral {
	return { kind: "NullLiteral" };
}

export function createIdentifier(name: string): Identifier {
	return { kind: "Identifier", name };
}

export function createBinaryExpression(
	operator: string,
	left: Expression,
	right: Expression,
): BinaryExpression {
	return { kind: "BinaryExpression", operator, left, right };
}

export function createUnaryExpression(
	operator: string,
	operand: Expression,
): UnaryExpression {
	return { kind: "UnaryExpression", operator, operand };
}

export function createCallExpression(
	callee: Expression,
	args: Expression[],
): CallExpression {
	return { kind: "CallExpression", callee, arguments: args };
}

export function createMemberExpression(
	object: Expression,
	property: string,
): MemberExpression {
	return { kind: "MemberExpression", object, property };
}

export function createIndexExpression(
	object: Expression,
	index: Expression,
): IndexExpression {
	return { kind: "IndexExpression", object, index };
}

export function createAssignmentExpression(
	target: Expression,
	value: Expression,
): AssignmentExpression {
	return { kind: "AssignmentExpression", target, value };
}

export function createArrayLiteral(elements: Expression[]): ArrayLiteral {
	return { kind: "ArrayLiteral", elements };
}

export function createLambdaExpression(
	params: Parameter[],
	returnType: TypeAnnotation | null,
	body: Expression | BlockStatement,
): LambdaExpression {
	return { kind: "LambdaExpression", params, returnType, body };
}

export function createThisExpression(): ThisExpression {
	return { kind: "ThisExpression" };
}

export function createSuperExpression(): SuperExpression {
	return { kind: "SuperExpression" };
}

export function createNewExpression(
	className: string,
	args: Expression[],
): NewExpression {
	return { kind: "NewExpression", className, arguments: args };
}

export function createSimpleType(name: string): SimpleType {
	return { kind: "SimpleType", name };
}

export function createArrayType(elementType: TypeAnnotation): ArrayType {
	return { kind: "ArrayType", elementType };
}

export function createFunctionType(
	paramTypes: TypeAnnotation[],
	returnType: TypeAnnotation,
): FunctionType {
	return { kind: "FunctionType", paramTypes, returnType };
}
