import { lookupIdentifier } from "./keywords";
import { createToken, type Token, TokenType } from "./token";

export class Lexer {
	private source: string;
	private position: number = 0;
	private line: number = 1;
	private column: number = 1;

	constructor(source: string) {
		this.source = source;
	}

	tokenize(): Token[] {
		const tokens: Token[] = [];

		while (!this.isAtEnd()) {
			const token = this.nextToken();
			if (token) {
				tokens.push(token);
			}
		}

		tokens.push(createToken(TokenType.EOF, "", this.line, this.column));
		return tokens;
	}

	private nextToken(): Token | null {
		this.skipWhitespaceAndComments();

		if (this.isAtEnd()) {
			return null;
		}

		const startLine = this.line;
		const startColumn = this.column;
		const ch = this.current();

		// String literals
		if (ch === '"') {
			return this.readString(startLine, startColumn);
		}

		// Numbers
		if (this.isDigit(ch)) {
			return this.readNumber(startLine, startColumn);
		}

		// Identifiers and keywords
		if (this.isAlpha(ch)) {
			return this.readIdentifier(startLine, startColumn);
		}

		// Operators and delimiters
		return this.readOperator(startLine, startColumn);
	}

	private readString(line: number, column: number): Token {
		this.advance(); // consume opening quote
		let value = "";

		while (!this.isAtEnd() && this.current() !== '"') {
			if (this.current() === "\\") {
				this.advance();
				if (!this.isAtEnd()) {
					const escaped = this.current();
					switch (escaped) {
						case "n":
							value += "\n";
							break;
						case "t":
							value += "\t";
							break;
						case "r":
							value += "\r";
							break;
						case "\\":
							value += "\\";
							break;
						case '"':
							value += '"';
							break;
						default:
							value += escaped;
					}
					this.advance();
				}
			} else {
				if (this.current() === "\n") {
					this.line++;
					this.column = 0;
				}
				value += this.current();
				this.advance();
			}
		}

		if (this.isAtEnd()) {
			throw new Error(`Unterminated string at line ${line}, column ${column}`);
		}

		this.advance(); // consume closing quote
		return createToken(TokenType.STRING, value, line, column);
	}

	private readNumber(line: number, column: number): Token {
		let value = "";
		let isFloat = false;

		while (!this.isAtEnd() && this.isDigit(this.current())) {
			value += this.current();
			this.advance();
		}

		if (
			!this.isAtEnd() &&
			this.current() === "." &&
			this.isDigit(this.peek(1))
		) {
			isFloat = true;
			value += this.current();
			this.advance();

			while (!this.isAtEnd() && this.isDigit(this.current())) {
				value += this.current();
				this.advance();
			}
		}

		return createToken(
			isFloat ? TokenType.FLOAT : TokenType.INT,
			value,
			line,
			column,
		);
	}

	private readIdentifier(line: number, column: number): Token {
		let value = "";

		while (!this.isAtEnd() && this.isAlphaNumeric(this.current())) {
			value += this.current();
			this.advance();
		}

		const type = lookupIdentifier(value);
		return createToken(type, value, line, column);
	}

	private readOperator(line: number, column: number): Token {
		const ch = this.current();
		this.advance();

		switch (ch) {
			case "+":
				return createToken(TokenType.PLUS, "+", line, column);
			case "-":
				return createToken(TokenType.MINUS, "-", line, column);
			case "*":
				return createToken(TokenType.STAR, "*", line, column);
			case "/":
				return createToken(TokenType.SLASH, "/", line, column);
			case "%":
				return createToken(TokenType.PERCENT, "%", line, column);
			case "(":
				return createToken(TokenType.LPAREN, "(", line, column);
			case ")":
				return createToken(TokenType.RPAREN, ")", line, column);
			case "{":
				return createToken(TokenType.LBRACE, "{", line, column);
			case "}":
				return createToken(TokenType.RBRACE, "}", line, column);
			case "[":
				return createToken(TokenType.LBRACKET, "[", line, column);
			case "]":
				return createToken(TokenType.RBRACKET, "]", line, column);
			case ",":
				return createToken(TokenType.COMMA, ",", line, column);
			case ":":
				return createToken(TokenType.COLON, ":", line, column);
			case ";":
				return createToken(TokenType.SEMICOLON, ";", line, column);
			case ".":
				return createToken(TokenType.DOT, ".", line, column);
			case "=":
				if (this.current() === "=") {
					this.advance();
					return createToken(TokenType.EQ, "==", line, column);
				}
				if (this.current() === ">") {
					this.advance();
					return createToken(TokenType.ARROW, "=>", line, column);
				}
				return createToken(TokenType.ASSIGN, "=", line, column);
			case "!":
				if (this.current() === "=") {
					this.advance();
					return createToken(TokenType.NEQ, "!=", line, column);
				}
				return createToken(TokenType.NOT, "!", line, column);
			case "<":
				if (this.current() === "=") {
					this.advance();
					return createToken(TokenType.LTE, "<=", line, column);
				}
				return createToken(TokenType.LT, "<", line, column);
			case ">":
				if (this.current() === "=") {
					this.advance();
					return createToken(TokenType.GTE, ">=", line, column);
				}
				return createToken(TokenType.GT, ">", line, column);
			case "&":
				if (this.current() === "&") {
					this.advance();
					return createToken(TokenType.AND, "&&", line, column);
				}
				throw new Error(
					`Unexpected character '&' at line ${line}, column ${column}`,
				);
			case "|":
				if (this.current() === "|") {
					this.advance();
					return createToken(TokenType.OR, "||", line, column);
				}
				throw new Error(
					`Unexpected character '|' at line ${line}, column ${column}`,
				);
			default:
				throw new Error(
					`Unexpected character '${ch}' at line ${line}, column ${column}`,
				);
		}
	}

	private skipWhitespaceAndComments(): void {
		while (!this.isAtEnd()) {
			const ch = this.current();
			// Skip whitespace
			if (ch === " " || ch === "\t" || ch === "\r") {
				this.advance();
			} else if (ch === "\n") {
				this.line++;
				this.column = 0;
				this.advance();
			}
			// Skip single-line comment
			else if (ch === "/" && this.peek(1) === "/") {
				while (!this.isAtEnd() && this.current() !== "\n") {
					this.advance();
				}
			}
			// Skip multi-line comment
			else if (ch === "/" && this.peek(1) === "*") {
				this.advance(); // consume /
				this.advance(); // consume *
				while (!this.isAtEnd()) {
					if (this.current() === "*" && this.peek(1) === "/") {
						this.advance(); // consume *
						this.advance(); // consume /
						break;
					}
					if (this.current() === "\n") {
						this.line++;
						this.column = 0;
					}
					this.advance();
				}
			} else {
				break;
			}
		}
	}

	private current(): string {
		if (this.isAtEnd()) return "\0";
		return this.source[this.position] as string;
	}

	private peek(offset: number): string {
		const pos = this.position + offset;
		if (pos >= this.source.length) return "\0";
		return this.source[pos] as string;
	}

	private advance(): void {
		if (!this.isAtEnd()) {
			this.position++;
			this.column++;
		}
	}

	private isAtEnd(): boolean {
		return this.position >= this.source.length;
	}

	private isDigit(ch: string): boolean {
		return ch >= "0" && ch <= "9";
	}

	private isAlpha(ch: string): boolean {
		return (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z") || ch === "_";
	}

	private isAlphaNumeric(ch: string): boolean {
		return this.isAlpha(ch) || this.isDigit(ch);
	}
}
