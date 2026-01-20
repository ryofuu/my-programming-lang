// Token types for Mochi language

export enum TokenType {
	// Literals
	INT = "INT",
	FLOAT = "FLOAT",
	STRING = "STRING",
	TRUE = "TRUE",
	FALSE = "FALSE",
	NULL = "NULL",

	// Identifiers
	IDENTIFIER = "IDENTIFIER",

	// Keywords
	LET = "LET",
	CONST = "CONST",
	FUNC = "FUNC",
	RETURN = "RETURN",
	IF = "IF",
	ELSE = "ELSE",
	WHILE = "WHILE",
	FOR = "FOR",
	CLASS = "CLASS",
	EXTENDS = "EXTENDS",
	CONSTRUCTOR = "CONSTRUCTOR",
	THIS = "THIS",
	SUPER = "SUPER",
	NEW = "NEW",

	// Operators
	PLUS = "PLUS", // +
	MINUS = "MINUS", // -
	STAR = "STAR", // *
	SLASH = "SLASH", // /
	PERCENT = "PERCENT", // %
	ASSIGN = "ASSIGN", // =
	EQ = "EQ", // ==
	NEQ = "NEQ", // !=
	LT = "LT", // <
	GT = "GT", // >
	LTE = "LTE", // <=
	GTE = "GTE", // >=
	AND = "AND", // &&
	OR = "OR", // ||
	NOT = "NOT", // !
	ARROW = "ARROW", // =>

	// Delimiters
	LPAREN = "LPAREN", // (
	RPAREN = "RPAREN", // )
	LBRACE = "LBRACE", // {
	RBRACE = "RBRACE", // }
	LBRACKET = "LBRACKET", // [
	RBRACKET = "RBRACKET", // ]
	COMMA = "COMMA", // ,
	COLON = "COLON", // :
	SEMICOLON = "SEMICOLON", // ;
	DOT = "DOT", // .

	// Special
	EOF = "EOF",
}

export interface Token {
	type: TokenType;
	value: string;
	line: number;
	column: number;
}

export function createToken(
	type: TokenType,
	value: string,
	line: number,
	column: number,
): Token {
	return { type, value, line, column };
}
