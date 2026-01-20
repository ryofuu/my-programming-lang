import { describe, expect, test } from "bun:test";
import { Lexer } from "./lexer";
import { TokenType } from "./token";

// Helper to access array elements with assertion
function at<T>(arr: T[], index: number): T {
	const item = arr[index];
	if (item === undefined) throw new Error(`No item at index ${index}`);
	return item;
}

describe("Lexer", () => {
	test("tokenizes integers", () => {
		const lexer = new Lexer("123 456");
		const tokens = lexer.tokenize();

		expect(at(tokens, 0).type).toBe(TokenType.INT);
		expect(at(tokens, 0).value).toBe("123");
		expect(at(tokens, 1).type).toBe(TokenType.INT);
		expect(at(tokens, 1).value).toBe("456");
	});

	test("tokenizes floats", () => {
		const lexer = new Lexer("3.14 2.718");
		const tokens = lexer.tokenize();

		expect(at(tokens, 0).type).toBe(TokenType.FLOAT);
		expect(at(tokens, 0).value).toBe("3.14");
		expect(at(tokens, 1).type).toBe(TokenType.FLOAT);
		expect(at(tokens, 1).value).toBe("2.718");
	});

	test("tokenizes strings", () => {
		const lexer = new Lexer('"hello" "world"');
		const tokens = lexer.tokenize();

		expect(at(tokens, 0).type).toBe(TokenType.STRING);
		expect(at(tokens, 0).value).toBe("hello");
		expect(at(tokens, 1).type).toBe(TokenType.STRING);
		expect(at(tokens, 1).value).toBe("world");
	});

	test("tokenizes escape sequences in strings", () => {
		const lexer = new Lexer('"hello\\nworld"');
		const tokens = lexer.tokenize();

		expect(at(tokens, 0).type).toBe(TokenType.STRING);
		expect(at(tokens, 0).value).toBe("hello\nworld");
	});

	test("tokenizes keywords", () => {
		const lexer = new Lexer("let const func return if else while for class");
		const tokens = lexer.tokenize();

		expect(at(tokens, 0).type).toBe(TokenType.LET);
		expect(at(tokens, 1).type).toBe(TokenType.CONST);
		expect(at(tokens, 2).type).toBe(TokenType.FUNC);
		expect(at(tokens, 3).type).toBe(TokenType.RETURN);
		expect(at(tokens, 4).type).toBe(TokenType.IF);
		expect(at(tokens, 5).type).toBe(TokenType.ELSE);
		expect(at(tokens, 6).type).toBe(TokenType.WHILE);
		expect(at(tokens, 7).type).toBe(TokenType.FOR);
		expect(at(tokens, 8).type).toBe(TokenType.CLASS);
	});

	test("tokenizes boolean literals", () => {
		const lexer = new Lexer("true false");
		const tokens = lexer.tokenize();

		expect(at(tokens, 0).type).toBe(TokenType.TRUE);
		expect(at(tokens, 1).type).toBe(TokenType.FALSE);
	});

	test("tokenizes null", () => {
		const lexer = new Lexer("null");
		const tokens = lexer.tokenize();

		expect(at(tokens, 0).type).toBe(TokenType.NULL);
	});

	test("tokenizes identifiers", () => {
		const lexer = new Lexer("foo bar_123 _test");
		const tokens = lexer.tokenize();

		expect(at(tokens, 0).type).toBe(TokenType.IDENTIFIER);
		expect(at(tokens, 0).value).toBe("foo");
		expect(at(tokens, 1).type).toBe(TokenType.IDENTIFIER);
		expect(at(tokens, 1).value).toBe("bar_123");
		expect(at(tokens, 2).type).toBe(TokenType.IDENTIFIER);
		expect(at(tokens, 2).value).toBe("_test");
	});

	test("tokenizes operators", () => {
		const lexer = new Lexer("+ - * / % = == != < > <= >= && || !");
		const tokens = lexer.tokenize();

		expect(at(tokens, 0).type).toBe(TokenType.PLUS);
		expect(at(tokens, 1).type).toBe(TokenType.MINUS);
		expect(at(tokens, 2).type).toBe(TokenType.STAR);
		expect(at(tokens, 3).type).toBe(TokenType.SLASH);
		expect(at(tokens, 4).type).toBe(TokenType.PERCENT);
		expect(at(tokens, 5).type).toBe(TokenType.ASSIGN);
		expect(at(tokens, 6).type).toBe(TokenType.EQ);
		expect(at(tokens, 7).type).toBe(TokenType.NEQ);
		expect(at(tokens, 8).type).toBe(TokenType.LT);
		expect(at(tokens, 9).type).toBe(TokenType.GT);
		expect(at(tokens, 10).type).toBe(TokenType.LTE);
		expect(at(tokens, 11).type).toBe(TokenType.GTE);
		expect(at(tokens, 12).type).toBe(TokenType.AND);
		expect(at(tokens, 13).type).toBe(TokenType.OR);
		expect(at(tokens, 14).type).toBe(TokenType.NOT);
	});

	test("tokenizes delimiters", () => {
		const lexer = new Lexer("( ) { } [ ] , : ; .");
		const tokens = lexer.tokenize();

		expect(at(tokens, 0).type).toBe(TokenType.LPAREN);
		expect(at(tokens, 1).type).toBe(TokenType.RPAREN);
		expect(at(tokens, 2).type).toBe(TokenType.LBRACE);
		expect(at(tokens, 3).type).toBe(TokenType.RBRACE);
		expect(at(tokens, 4).type).toBe(TokenType.LBRACKET);
		expect(at(tokens, 5).type).toBe(TokenType.RBRACKET);
		expect(at(tokens, 6).type).toBe(TokenType.COMMA);
		expect(at(tokens, 7).type).toBe(TokenType.COLON);
		expect(at(tokens, 8).type).toBe(TokenType.SEMICOLON);
		expect(at(tokens, 9).type).toBe(TokenType.DOT);
	});

	test("tokenizes arrow", () => {
		const lexer = new Lexer("=>");
		const tokens = lexer.tokenize();

		expect(at(tokens, 0).type).toBe(TokenType.ARROW);
	});

	test("skips single-line comments", () => {
		const lexer = new Lexer("1 // comment\n2");
		const tokens = lexer.tokenize();

		expect(at(tokens, 0).type).toBe(TokenType.INT);
		expect(at(tokens, 0).value).toBe("1");
		expect(at(tokens, 1).type).toBe(TokenType.INT);
		expect(at(tokens, 1).value).toBe("2");
	});

	test("skips multi-line comments", () => {
		const lexer = new Lexer("1 /* multi\nline\ncomment */ 2");
		const tokens = lexer.tokenize();

		expect(at(tokens, 0).type).toBe(TokenType.INT);
		expect(at(tokens, 0).value).toBe("1");
		expect(at(tokens, 1).type).toBe(TokenType.INT);
		expect(at(tokens, 1).value).toBe("2");
	});

	test("tracks line numbers", () => {
		const lexer = new Lexer("1\n2\n3");
		const tokens = lexer.tokenize();

		expect(at(tokens, 0).line).toBe(1);
		expect(at(tokens, 1).line).toBe(2);
		expect(at(tokens, 2).line).toBe(3);
	});

	test("tokenizes complete expression", () => {
		const lexer = new Lexer("let x: int = 1 + 2;");
		const tokens = lexer.tokenize();

		expect(tokens.map((t) => t.type)).toEqual([
			TokenType.LET,
			TokenType.IDENTIFIER,
			TokenType.COLON,
			TokenType.IDENTIFIER,
			TokenType.ASSIGN,
			TokenType.INT,
			TokenType.PLUS,
			TokenType.INT,
			TokenType.SEMICOLON,
			TokenType.EOF,
		]);
	});
});
