import { TokenType } from "./token";

export const KEYWORDS: Record<string, TokenType> = {
	let: TokenType.LET,
	const: TokenType.CONST,
	func: TokenType.FUNC,
	return: TokenType.RETURN,
	if: TokenType.IF,
	else: TokenType.ELSE,
	while: TokenType.WHILE,
	for: TokenType.FOR,
	class: TokenType.CLASS,
	extends: TokenType.EXTENDS,
	constructor: TokenType.CONSTRUCTOR,
	this: TokenType.THIS,
	super: TokenType.SUPER,
	new: TokenType.NEW,
	true: TokenType.TRUE,
	false: TokenType.FALSE,
	null: TokenType.NULL,
};

export function lookupIdentifier(identifier: string): TokenType {
	if (Object.hasOwn(KEYWORDS, identifier)) {
		return KEYWORDS[identifier] as TokenType;
	}
	return TokenType.IDENTIFIER;
}
