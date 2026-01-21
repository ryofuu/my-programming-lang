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

// Type guards for statements
export function isExpressionStatement(
	stmt: Statement,
): stmt is ExpressionStatement {
	return stmt.kind === "ExpressionStatement";
}

export function isVariableDeclaration(
	stmt: Statement,
): stmt is VariableDeclaration {
	return stmt.kind === "VariableDeclaration";
}

export function isFunctionDeclaration(
	stmt: Statement,
): stmt is FunctionDeclaration {
	return stmt.kind === "FunctionDeclaration";
}

export function isReturnStatement(stmt: Statement): stmt is ReturnStatement {
	return stmt.kind === "ReturnStatement";
}

export function isIfStatement(stmt: Statement): stmt is IfStatement {
	return stmt.kind === "IfStatement";
}

export function isWhileStatement(stmt: Statement): stmt is WhileStatement {
	return stmt.kind === "WhileStatement";
}

export function isForStatement(stmt: Statement): stmt is ForStatement {
	return stmt.kind === "ForStatement";
}

export function isBlockStatement(stmt: Statement): stmt is BlockStatement {
	return stmt.kind === "BlockStatement";
}

export function isClassDeclaration(stmt: Statement): stmt is ClassDeclaration {
	return stmt.kind === "ClassDeclaration";
}

// Type guards for expressions
export function isIntLiteral(expr: Expression): expr is IntLiteral {
	return expr.kind === "IntLiteral";
}

export function isFloatLiteral(expr: Expression): expr is FloatLiteral {
	return expr.kind === "FloatLiteral";
}

export function isStringLiteral(expr: Expression): expr is StringLiteral {
	return expr.kind === "StringLiteral";
}

export function isBoolLiteral(expr: Expression): expr is BoolLiteral {
	return expr.kind === "BoolLiteral";
}

export function isNullLiteral(expr: Expression): expr is NullLiteral {
	return expr.kind === "NullLiteral";
}

export function isIdentifier(expr: Expression): expr is Identifier {
	return expr.kind === "Identifier";
}

export function isBinaryExpression(expr: Expression): expr is BinaryExpression {
	return expr.kind === "BinaryExpression";
}

export function isUnaryExpression(expr: Expression): expr is UnaryExpression {
	return expr.kind === "UnaryExpression";
}

export function isCallExpression(expr: Expression): expr is CallExpression {
	return expr.kind === "CallExpression";
}

export function isMemberExpression(expr: Expression): expr is MemberExpression {
	return expr.kind === "MemberExpression";
}

export function isIndexExpression(expr: Expression): expr is IndexExpression {
	return expr.kind === "IndexExpression";
}

export function isAssignmentExpression(
	expr: Expression,
): expr is AssignmentExpression {
	return expr.kind === "AssignmentExpression";
}

export function isArrayLiteral(expr: Expression): expr is ArrayLiteral {
	return expr.kind === "ArrayLiteral";
}

export function isLambdaExpression(expr: Expression): expr is LambdaExpression {
	return expr.kind === "LambdaExpression";
}

export function isThisExpression(expr: Expression): expr is ThisExpression {
	return expr.kind === "ThisExpression";
}

export function isSuperExpression(expr: Expression): expr is SuperExpression {
	return expr.kind === "SuperExpression";
}

export function isNewExpression(expr: Expression): expr is NewExpression {
	return expr.kind === "NewExpression";
}

// Type guards for type annotations
export function isSimpleType(type: TypeAnnotation): type is SimpleType {
	return type.kind === "SimpleType";
}

export function isArrayType(type: TypeAnnotation): type is ArrayType {
	return type.kind === "ArrayType";
}

export function isFunctionType(type: TypeAnnotation): type is FunctionType {
	return type.kind === "FunctionType";
}

// Assertion functions for statements
export function assertExpressionStatement(
	stmt: Statement,
): asserts stmt is ExpressionStatement {
	if (stmt.kind !== "ExpressionStatement") {
		throw new Error(`Expected ExpressionStatement but got ${stmt.kind}`);
	}
}

export function assertVariableDeclaration(
	stmt: Statement,
): asserts stmt is VariableDeclaration {
	if (stmt.kind !== "VariableDeclaration") {
		throw new Error(`Expected VariableDeclaration but got ${stmt.kind}`);
	}
}

export function assertFunctionDeclaration(
	stmt: Statement,
): asserts stmt is FunctionDeclaration {
	if (stmt.kind !== "FunctionDeclaration") {
		throw new Error(`Expected FunctionDeclaration but got ${stmt.kind}`);
	}
}

export function assertReturnStatement(
	stmt: Statement,
): asserts stmt is ReturnStatement {
	if (stmt.kind !== "ReturnStatement") {
		throw new Error(`Expected ReturnStatement but got ${stmt.kind}`);
	}
}

export function assertIfStatement(
	stmt: Statement,
): asserts stmt is IfStatement {
	if (stmt.kind !== "IfStatement") {
		throw new Error(`Expected IfStatement but got ${stmt.kind}`);
	}
}

export function assertWhileStatement(
	stmt: Statement,
): asserts stmt is WhileStatement {
	if (stmt.kind !== "WhileStatement") {
		throw new Error(`Expected WhileStatement but got ${stmt.kind}`);
	}
}

export function assertForStatement(
	stmt: Statement,
): asserts stmt is ForStatement {
	if (stmt.kind !== "ForStatement") {
		throw new Error(`Expected ForStatement but got ${stmt.kind}`);
	}
}

export function assertBlockStatement(
	stmt: Statement,
): asserts stmt is BlockStatement {
	if (stmt.kind !== "BlockStatement") {
		throw new Error(`Expected BlockStatement but got ${stmt.kind}`);
	}
}

export function assertClassDeclaration(
	stmt: Statement,
): asserts stmt is ClassDeclaration {
	if (stmt.kind !== "ClassDeclaration") {
		throw new Error(`Expected ClassDeclaration but got ${stmt.kind}`);
	}
}

// Assertion functions for expressions
export function assertIntLiteral(
	expr: Expression | null | undefined,
): asserts expr is IntLiteral {
	if (expr == null) {
		throw new Error(`Expected IntLiteral but got ${expr}`);
	}
	if (expr.kind !== "IntLiteral") {
		throw new Error(`Expected IntLiteral but got ${expr.kind}`);
	}
}

export function assertFloatLiteral(
	expr: Expression | null | undefined,
): asserts expr is FloatLiteral {
	if (expr == null) {
		throw new Error(`Expected FloatLiteral but got ${expr}`);
	}
	if (expr.kind !== "FloatLiteral") {
		throw new Error(`Expected FloatLiteral but got ${expr.kind}`);
	}
}

export function assertStringLiteral(
	expr: Expression | null | undefined,
): asserts expr is StringLiteral {
	if (expr == null) {
		throw new Error(`Expected StringLiteral but got ${expr}`);
	}
	if (expr.kind !== "StringLiteral") {
		throw new Error(`Expected StringLiteral but got ${expr.kind}`);
	}
}

export function assertBoolLiteral(
	expr: Expression | null | undefined,
): asserts expr is BoolLiteral {
	if (expr == null) {
		throw new Error(`Expected BoolLiteral but got ${expr}`);
	}
	if (expr.kind !== "BoolLiteral") {
		throw new Error(`Expected BoolLiteral but got ${expr.kind}`);
	}
}

export function assertNullLiteral(
	expr: Expression | null | undefined,
): asserts expr is NullLiteral {
	if (expr == null) {
		throw new Error(`Expected NullLiteral but got ${expr}`);
	}
	if (expr.kind !== "NullLiteral") {
		throw new Error(`Expected NullLiteral but got ${expr.kind}`);
	}
}

export function assertIdentifier(
	expr: Expression | null | undefined,
): asserts expr is Identifier {
	if (expr == null) {
		throw new Error(`Expected Identifier but got ${expr}`);
	}
	if (expr.kind !== "Identifier") {
		throw new Error(`Expected Identifier but got ${expr.kind}`);
	}
}

export function assertBinaryExpression(
	expr: Expression | BlockStatement | null | undefined,
): asserts expr is BinaryExpression {
	if (expr == null) {
		throw new Error(`Expected BinaryExpression but got ${expr}`);
	}
	if (expr.kind !== "BinaryExpression") {
		throw new Error(`Expected BinaryExpression but got ${expr.kind}`);
	}
}

export function assertUnaryExpression(
	expr: Expression | null | undefined,
): asserts expr is UnaryExpression {
	if (expr == null) {
		throw new Error(`Expected UnaryExpression but got ${expr}`);
	}
	if (expr.kind !== "UnaryExpression") {
		throw new Error(`Expected UnaryExpression but got ${expr.kind}`);
	}
}

export function assertCallExpression(
	expr: Expression | null | undefined,
): asserts expr is CallExpression {
	if (expr == null) {
		throw new Error(`Expected CallExpression but got ${expr}`);
	}
	if (expr.kind !== "CallExpression") {
		throw new Error(`Expected CallExpression but got ${expr.kind}`);
	}
}

export function assertMemberExpression(
	expr: Expression | null | undefined,
): asserts expr is MemberExpression {
	if (expr == null) {
		throw new Error(`Expected MemberExpression but got ${expr}`);
	}
	if (expr.kind !== "MemberExpression") {
		throw new Error(`Expected MemberExpression but got ${expr.kind}`);
	}
}

export function assertIndexExpression(
	expr: Expression | null | undefined,
): asserts expr is IndexExpression {
	if (expr == null) {
		throw new Error(`Expected IndexExpression but got ${expr}`);
	}
	if (expr.kind !== "IndexExpression") {
		throw new Error(`Expected IndexExpression but got ${expr.kind}`);
	}
}

export function assertAssignmentExpression(
	expr: Expression | null | undefined,
): asserts expr is AssignmentExpression {
	if (expr == null) {
		throw new Error(`Expected AssignmentExpression but got ${expr}`);
	}
	if (expr.kind !== "AssignmentExpression") {
		throw new Error(`Expected AssignmentExpression but got ${expr.kind}`);
	}
}

export function assertArrayLiteral(
	expr: Expression | null | undefined,
): asserts expr is ArrayLiteral {
	if (expr == null) {
		throw new Error(`Expected ArrayLiteral but got ${expr}`);
	}
	if (expr.kind !== "ArrayLiteral") {
		throw new Error(`Expected ArrayLiteral but got ${expr.kind}`);
	}
}

export function assertLambdaExpression(
	expr: Expression | null | undefined,
): asserts expr is LambdaExpression {
	if (expr == null) {
		throw new Error(`Expected LambdaExpression but got ${expr}`);
	}
	if (expr.kind !== "LambdaExpression") {
		throw new Error(`Expected LambdaExpression but got ${expr.kind}`);
	}
}

export function assertThisExpression(
	expr: Expression | null | undefined,
): asserts expr is ThisExpression {
	if (expr == null) {
		throw new Error(`Expected ThisExpression but got ${expr}`);
	}
	if (expr.kind !== "ThisExpression") {
		throw new Error(`Expected ThisExpression but got ${expr.kind}`);
	}
}

export function assertSuperExpression(
	expr: Expression | null | undefined,
): asserts expr is SuperExpression {
	if (expr == null) {
		throw new Error(`Expected SuperExpression but got ${expr}`);
	}
	if (expr.kind !== "SuperExpression") {
		throw new Error(`Expected SuperExpression but got ${expr.kind}`);
	}
}

export function assertNewExpression(
	expr: Expression | null | undefined,
): asserts expr is NewExpression {
	if (expr == null) {
		throw new Error(`Expected NewExpression but got ${expr}`);
	}
	if (expr.kind !== "NewExpression") {
		throw new Error(`Expected NewExpression but got ${expr.kind}`);
	}
}

// Assertion functions for type annotations
export function assertSimpleType(
	type: TypeAnnotation | null | undefined,
): asserts type is SimpleType {
	if (type == null) {
		throw new Error(`Expected SimpleType but got ${type}`);
	}
	if (type.kind !== "SimpleType") {
		throw new Error(`Expected SimpleType but got ${type.kind}`);
	}
}

export function assertArrayType(
	type: TypeAnnotation | null | undefined,
): asserts type is ArrayType {
	if (type == null) {
		throw new Error(`Expected ArrayType but got ${type}`);
	}
	if (type.kind !== "ArrayType") {
		throw new Error(`Expected ArrayType but got ${type.kind}`);
	}
}

export function assertFunctionType(
	type: TypeAnnotation | null | undefined,
): asserts type is FunctionType {
	if (type == null) {
		throw new Error(`Expected FunctionType but got ${type}`);
	}
	if (type.kind !== "FunctionType") {
		throw new Error(`Expected FunctionType but got ${type.kind}`);
	}
}
