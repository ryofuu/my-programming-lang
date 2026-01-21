import { type Token, TokenType } from "../lexer/token";
import {
	type BlockStatement,
	type ConstructorDeclaration,
	createArrayLiteral,
	createArrayType,
	createAssignmentExpression,
	createBinaryExpression,
	createBlockStatement,
	createBoolLiteral,
	createCallExpression,
	createClassDeclaration,
	createExpressionStatement,
	createFloatLiteral,
	createForStatement,
	createFunctionDeclaration,
	createIdentifier,
	createIfStatement,
	createIndexExpression,
	createIntLiteral,
	createLambdaExpression,
	createMemberExpression,
	createNewExpression,
	createNullLiteral,
	createProgram,
	createReturnStatement,
	createSimpleType,
	createStringLiteral,
	createSuperExpression,
	createThisExpression,
	createUnaryExpression,
	createVariableDeclaration,
	createWhileStatement,
	type Expression,
	type FieldDeclaration,
	type FunctionDeclaration,
	type Parameter,
	type Program,
	type Statement,
	type TypeAnnotation,
} from "./ast";

export class Parser {
	private tokens: Token[];
	private position: number = 0;

	constructor(tokens: Token[]) {
		this.tokens = tokens;
	}

	parse(): Program {
		const statements: Statement[] = [];

		while (!this.isAtEnd()) {
			const stmt = this.parseStatement();
			if (stmt) {
				statements.push(stmt);
			}
		}

		return createProgram(statements);
	}

	private parseStatement(): Statement | null {
		if (this.check(TokenType.LET) || this.check(TokenType.CONST)) {
			return this.parseVariableDeclaration();
		}
		if (this.check(TokenType.FUNC)) {
			return this.parseFunctionDeclaration();
		}
		if (this.check(TokenType.RETURN)) {
			return this.parseReturnStatement();
		}
		if (this.check(TokenType.IF)) {
			return this.parseIfStatement();
		}
		if (this.check(TokenType.WHILE)) {
			return this.parseWhileStatement();
		}
		if (this.check(TokenType.FOR)) {
			return this.parseForStatement();
		}
		if (this.check(TokenType.LBRACE)) {
			return this.parseBlockStatement();
		}
		if (this.check(TokenType.CLASS)) {
			return this.parseClassDeclaration();
		}

		return this.parseExpressionStatement();
	}

	private parseVariableDeclaration(): Statement {
		const isConst = this.check(TokenType.CONST);
		this.consume(); // consume let/const

		const name = this.consumeExpect(
			TokenType.IDENTIFIER,
			"Expected variable name",
		).value;

		let type: TypeAnnotation | null = null;
		if (this.check(TokenType.COLON)) {
			this.consume();
			type = this.parseTypeAnnotation();
		}

		let value: Expression | null = null;
		if (this.check(TokenType.ASSIGN)) {
			this.consume();
			value = this.parseExpression();
		}

		this.consumeExpect(TokenType.SEMICOLON, "Expected ';' after variable declaration");
		return createVariableDeclaration(name, type, value, isConst);
	}

	private parseFunctionDeclaration(): FunctionDeclaration {
		this.consume(); // consume func
		const name = this.consumeExpect(
			TokenType.IDENTIFIER,
			"Expected function name",
		).value;

		this.consumeExpect(TokenType.LPAREN, "Expected '(' after function name");
		const params = this.parseParameters();
		this.consumeExpect(TokenType.RPAREN, "Expected ')' after parameters");

		let returnType: TypeAnnotation | null = null;
		if (this.check(TokenType.COLON)) {
			this.consume();
			returnType = this.parseTypeAnnotation();
		}

		const body = this.parseBlockStatement();
		return createFunctionDeclaration(name, params, returnType, body);
	}

	private parseParameters(): Parameter[] {
		const params: Parameter[] = [];

		if (!this.check(TokenType.RPAREN)) {
			do {
				const name = this.consumeExpect(
					TokenType.IDENTIFIER,
					"Expected parameter name",
				).value;
				this.consumeExpect(TokenType.COLON, "Expected ':' after parameter name");
				const type = this.parseTypeAnnotation();
				params.push({ name, type });
			} while (this.consumeIf(TokenType.COMMA));
		}

		return params;
	}

	private parseReturnStatement(): Statement {
		this.consume(); // consume return

		let value: Expression | null = null;
		if (!this.check(TokenType.SEMICOLON)) {
			value = this.parseExpression();
		}

		this.consumeExpect(TokenType.SEMICOLON, "Expected ';' after return statement");
		return createReturnStatement(value);
	}

	private parseIfStatement(): Statement {
		this.consume(); // consume if
		this.consumeExpect(TokenType.LPAREN, "Expected '(' after 'if'");
		const condition = this.parseExpression();
		this.consumeExpect(TokenType.RPAREN, "Expected ')' after condition");

		const consequence = this.parseBlockStatement();

		let alternative: Statement | null = null;
		if (this.consumeIf(TokenType.ELSE)) {
			if (this.check(TokenType.IF)) {
				alternative = this.parseIfStatement();
			} else {
				alternative = this.parseBlockStatement();
			}
		}

		return createIfStatement(condition, consequence, alternative);
	}

	private parseWhileStatement(): Statement {
		this.consume(); // consume while
		this.consumeExpect(TokenType.LPAREN, "Expected '(' after 'while'");
		const condition = this.parseExpression();
		this.consumeExpect(TokenType.RPAREN, "Expected ')' after condition");

		const body = this.parseBlockStatement();
		return createWhileStatement(condition, body);
	}

	private parseForStatement(): Statement {
		this.consume(); // consume for
		this.consumeExpect(TokenType.LPAREN, "Expected '(' after 'for'");

		let init: Statement | null = null;
		if (!this.check(TokenType.SEMICOLON)) {
			if (this.check(TokenType.LET) || this.check(TokenType.CONST)) {
				init = this.parseVariableDeclaration();
			} else {
				init = this.parseExpressionStatement();
			}
		} else {
			this.consume(); // consume ;
		}

		let condition: Expression | null = null;
		if (!this.check(TokenType.SEMICOLON)) {
			condition = this.parseExpression();
		}
		this.consumeExpect(TokenType.SEMICOLON, "Expected ';' after for condition");

		let update: Expression | null = null;
		if (!this.check(TokenType.RPAREN)) {
			update = this.parseExpression();
		}
		this.consumeExpect(TokenType.RPAREN, "Expected ')' after for clauses");

		const body = this.parseBlockStatement();
		return createForStatement(init, condition, update, body);
	}

	private parseBlockStatement(): BlockStatement {
		this.consumeExpect(TokenType.LBRACE, "Expected '{'");

		const statements: Statement[] = [];
		while (!this.check(TokenType.RBRACE) && !this.isAtEnd()) {
			const stmt = this.parseStatement();
			if (stmt) {
				statements.push(stmt);
			}
		}

		this.consumeExpect(TokenType.RBRACE, "Expected '}'");
		return createBlockStatement(statements);
	}

	private parseClassDeclaration(): Statement {
		this.consume(); // consume class
		const name = this.consumeExpect(TokenType.IDENTIFIER, "Expected class name").value;

		let superClass: string | null = null;
		if (this.consumeIf(TokenType.EXTENDS)) {
			superClass = this.consumeExpect(
				TokenType.IDENTIFIER,
				"Expected superclass name",
			).value;
		}

		this.consumeExpect(TokenType.LBRACE, "Expected '{' after class name");

		const fields: FieldDeclaration[] = [];
		let ctor: ConstructorDeclaration | null = null;
		const methods: FunctionDeclaration[] = [];

		while (!this.check(TokenType.RBRACE) && !this.isAtEnd()) {
			if (this.check(TokenType.CONSTRUCTOR)) {
				ctor = this.parseConstructorDeclaration();
			} else if (this.check(TokenType.FUNC)) {
				methods.push(this.parseFunctionDeclaration());
			} else if (this.check(TokenType.IDENTIFIER)) {
				const fieldName = this.consume().value;
				this.consumeExpect(TokenType.COLON, "Expected ':' after field name");
				const fieldType = this.parseTypeAnnotation();
				this.consumeExpect(
					TokenType.SEMICOLON,
					"Expected ';' after field declaration",
				);
				fields.push({ name: fieldName, type: fieldType });
			} else {
				throw this.error("Unexpected token in class body");
			}
		}

		this.consumeExpect(TokenType.RBRACE, "Expected '}' after class body");
		return createClassDeclaration(name, superClass, fields, ctor, methods);
	}

	private parseConstructorDeclaration(): ConstructorDeclaration {
		this.consume(); // consume constructor
		this.consumeExpect(TokenType.LPAREN, "Expected '(' after 'constructor'");
		const params = this.parseParameters();
		this.consumeExpect(TokenType.RPAREN, "Expected ')' after parameters");

		const body = this.parseBlockStatement();
		return { kind: "ConstructorDeclaration", params, body };
	}

	private parseExpressionStatement(): Statement {
		const expr = this.parseExpression();
		this.consumeExpect(TokenType.SEMICOLON, "Expected ';' after expression");
		return createExpressionStatement(expr);
	}

	private parseExpression(): Expression {
		return this.parseAssignment();
	}

	private parseAssignment(): Expression {
		const expr = this.parseOr();

		if (this.check(TokenType.ASSIGN)) {
			this.consume();
			const value = this.parseAssignment();
			return createAssignmentExpression(expr, value);
		}

		return expr;
	}

	private parseOr(): Expression {
		let left = this.parseAnd();

		while (this.consumeIf(TokenType.OR)) {
			const right = this.parseAnd();
			left = createBinaryExpression("||", left, right);
		}

		return left;
	}

	private parseAnd(): Expression {
		let left = this.parseEquality();

		while (this.consumeIf(TokenType.AND)) {
			const right = this.parseEquality();
			left = createBinaryExpression("&&", left, right);
		}

		return left;
	}

	private parseEquality(): Expression {
		let left = this.parseComparison();

		while (this.check(TokenType.EQ) || this.check(TokenType.NEQ)) {
			const operator = this.consume().value;
			const right = this.parseComparison();
			left = createBinaryExpression(operator, left, right);
		}

		return left;
	}

	private parseComparison(): Expression {
		let left = this.parseTerm();

		while (
			this.check(TokenType.LT) ||
			this.check(TokenType.GT) ||
			this.check(TokenType.LTE) ||
			this.check(TokenType.GTE)
		) {
			const operator = this.consume().value;
			const right = this.parseTerm();
			left = createBinaryExpression(operator, left, right);
		}

		return left;
	}

	private parseTerm(): Expression {
		let left = this.parseFactor();

		while (this.check(TokenType.PLUS) || this.check(TokenType.MINUS)) {
			const operator = this.consume().value;
			const right = this.parseFactor();
			left = createBinaryExpression(operator, left, right);
		}

		return left;
	}

	private parseFactor(): Expression {
		let left = this.parseUnary();

		while (
			this.check(TokenType.STAR) ||
			this.check(TokenType.SLASH) ||
			this.check(TokenType.PERCENT)
		) {
			const operator = this.consume().value;
			const right = this.parseUnary();
			left = createBinaryExpression(operator, left, right);
		}

		return left;
	}

	private parseUnary(): Expression {
		if (this.check(TokenType.NOT) || this.check(TokenType.MINUS)) {
			const operator = this.consume().value;
			const operand = this.parseUnary();
			return createUnaryExpression(operator, operand);
		}

		return this.parseCall();
	}

	private parseCall(): Expression {
		let expr = this.parsePrimary();

		while (true) {
			if (this.check(TokenType.LPAREN)) {
				this.consume();
				const args = this.parseArguments();
				this.consumeExpect(TokenType.RPAREN, "Expected ')' after arguments");
				expr = createCallExpression(expr, args);
			} else if (this.check(TokenType.DOT)) {
				this.consume();
				const property = this.consumeExpect(
					TokenType.IDENTIFIER,
					"Expected property name",
				).value;
				expr = createMemberExpression(expr, property);
			} else if (this.check(TokenType.LBRACKET)) {
				this.consume();
				const index = this.parseExpression();
				this.consumeExpect(TokenType.RBRACKET, "Expected ']' after index");
				expr = createIndexExpression(expr, index);
			} else {
				break;
			}
		}

		return expr;
	}

	private parseArguments(): Expression[] {
		const args: Expression[] = [];

		if (!this.check(TokenType.RPAREN)) {
			do {
				args.push(this.parseExpression());
			} while (this.consumeIf(TokenType.COMMA));
		}

		return args;
	}

	private parsePrimary(): Expression {
		// Lambda expression: (params) => body
		if (this.check(TokenType.LPAREN) && this.isLambda()) {
			return this.parseLambda();
		}

		// Parenthesized expression
		if (this.consumeIf(TokenType.LPAREN)) {
			const expr = this.parseExpression();
			this.consumeExpect(TokenType.RPAREN, "Expected ')' after expression");
			return expr;
		}

		// Array literal
		if (this.consumeIf(TokenType.LBRACKET)) {
			const elements: Expression[] = [];
			if (!this.check(TokenType.RBRACKET)) {
				do {
					elements.push(this.parseExpression());
				} while (this.consumeIf(TokenType.COMMA));
			}
			this.consumeExpect(TokenType.RBRACKET, "Expected ']' after array elements");
			return createArrayLiteral(elements);
		}

		// new expression
		if (this.consumeIf(TokenType.NEW)) {
			const className = this.consumeExpect(
				TokenType.IDENTIFIER,
				"Expected class name",
			).value;
			this.consumeExpect(TokenType.LPAREN, "Expected '(' after class name");
			const args = this.parseArguments();
			this.consumeExpect(TokenType.RPAREN, "Expected ')' after arguments");
			return createNewExpression(className, args);
		}

		// this
		if (this.consumeIf(TokenType.THIS)) {
			return createThisExpression();
		}

		// super
		if (this.consumeIf(TokenType.SUPER)) {
			return createSuperExpression();
		}

		// Literals
		if (this.check(TokenType.INT)) {
			return createIntLiteral(parseInt(this.consume().value, 10));
		}
		if (this.check(TokenType.FLOAT)) {
			return createFloatLiteral(parseFloat(this.consume().value));
		}
		if (this.check(TokenType.STRING)) {
			return createStringLiteral(this.consume().value);
		}
		if (this.consumeIf(TokenType.TRUE)) {
			return createBoolLiteral(true);
		}
		if (this.consumeIf(TokenType.FALSE)) {
			return createBoolLiteral(false);
		}
		if (this.consumeIf(TokenType.NULL)) {
			return createNullLiteral();
		}

		// Identifier
		if (this.check(TokenType.IDENTIFIER)) {
			return createIdentifier(this.consume().value);
		}

		throw this.error(`Unexpected token: ${this.peek().type}`);
	}

	private isLambda(): boolean {
		// Look ahead to detect lambda pattern: (params) => or (params): type =>
		let pos = this.position;
		let parenDepth = 0;

		const firstToken = this.tokens[pos];
		if (!firstToken || firstToken.type !== TokenType.LPAREN) return false;
		pos++;
		parenDepth++;

		while (pos < this.tokens.length && parenDepth > 0) {
			const token = this.tokens[pos];
			if (!token) break;
			if (token.type === TokenType.LPAREN) parenDepth++;
			if (token.type === TokenType.RPAREN) parenDepth--;
			pos++;
		}

		// After closing paren, check for optional return type then =>
		while (pos < this.tokens.length) {
			const token = this.tokens[pos];
			if (!token) break;
			if (token.type === TokenType.ARROW) return true;
			if (token.type === TokenType.COLON) {
				pos++;
				continue;
			}
			if (token.type === TokenType.IDENTIFIER) {
				pos++;
				continue;
			}
			if (token.type === TokenType.LT) {
				// Handle Array<T>
				let depth = 1;
				pos++;
				while (pos < this.tokens.length && depth > 0) {
					const innerToken = this.tokens[pos];
					if (!innerToken) break;
					if (innerToken.type === TokenType.LT) depth++;
					if (innerToken.type === TokenType.GT) depth--;
					pos++;
				}
				continue;
			}
			break;
		}

		return false;
	}

	private parseLambda(): Expression {
		this.consumeExpect(TokenType.LPAREN, "Expected '(' for lambda");
		const params = this.parseParameters();
		this.consumeExpect(TokenType.RPAREN, "Expected ')' after lambda parameters");

		let returnType: TypeAnnotation | null = null;
		if (this.check(TokenType.COLON)) {
			this.consume();
			returnType = this.parseTypeAnnotation();
		}

		this.consumeExpect(TokenType.ARROW, "Expected '=>' in lambda");

		let body: Expression | BlockStatement;
		if (this.check(TokenType.LBRACE)) {
			body = this.parseBlockStatement();
		} else {
			body = this.parseExpression();
		}

		return createLambdaExpression(params, returnType, body);
	}

	private parseTypeAnnotation(): TypeAnnotation {
		let type: TypeAnnotation;

		const name = this.consumeExpect(TokenType.IDENTIFIER, "Expected type name").value;

		if (name === "Array" && this.check(TokenType.LT)) {
			this.consume(); // consume <
			const elementType = this.parseTypeAnnotation();
			this.consumeExpect(TokenType.GT, "Expected '>' after array element type");
			type = createArrayType(elementType);
		} else {
			type = createSimpleType(name);
		}

		return type;
	}

	// Utility methods

	private peek(): Token {
		return this.tokens[this.position] as Token;
	}

	private isAtEnd(): boolean {
		return this.peek().type === TokenType.EOF;
	}

	private check(type: TokenType): boolean {
		if (this.isAtEnd()) return false;
		return this.peek().type === type;
	}

	private consumeIf(type: TokenType): boolean {
		if (this.check(type)) {
			this.consume();
			return true;
		}
		return false;
	}

	private consume(): Token {
		if (!this.isAtEnd()) {
			this.position++;
		}
		return this.tokens[this.position - 1] as Token;
	}

	private consumeExpect(type: TokenType, message: string): Token {
		if (this.check(type)) {
			return this.consume();
		}
		throw this.error(message);
	}

	private error(message: string): Error {
		const token = this.peek();
		return new Error(
			`Parse error at line ${token.line}, column ${token.column}: ${message}`,
		);
	}
}
