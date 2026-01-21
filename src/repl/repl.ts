import * as readline from "node:readline";
import { Interpreter } from "../interpreter/interpreter";
import { valueToRepr } from "../interpreter/values";
import { Lexer } from "../lexer/lexer";
import { Parser } from "../parser/parser";
import { TypeChecker } from "../types/checker";

export class REPL {
	private interpreter: Interpreter;
	private typeChecker: TypeChecker;
	private rl: readline.Interface;

	constructor() {
		this.interpreter = new Interpreter();
		this.typeChecker = new TypeChecker();
		this.rl = readline.createInterface({
			input: process.stdin,
			output: process.stdout,
		});
	}

	start(): void {
		console.log("Mochi Language REPL v0.1.0");
		console.log('Type "exit" or press Ctrl+C to quit.\n');

		this.prompt();
	}

	private prompt(): void {
		this.rl.question("mochi> ", (input) => {
			if (input.trim() === "exit" || input.trim() === "quit") {
				console.log("Goodbye!");
				this.rl.close();
				return;
			}

			if (input.trim() === "") {
				this.prompt();
				return;
			}

			this.execute(input);
			this.prompt();
		});
	}

	private execute(source: string): void {
		try {
			// Lexical analysis
			const lexer = new Lexer(source);
			const tokens = lexer.tokenize();

			// Parsing
			const parser = new Parser(tokens);
			const program = parser.parse();

			// Type checking
			const errors = this.typeChecker.check(program);
			if (errors.length > 0) {
				for (const error of errors) {
					console.error(`Type Error: ${error.message}`);
				}
				// Continue execution despite type errors (optional)
			}

			// Interpretation
			const result = this.interpreter.interpret(program);

			// Only print result if it's not null/void
			if (result.kind !== "NullValue") {
				console.log(valueToRepr(result));
			}
		} catch (error: unknown) {
			const message = error instanceof Error ? error.message : String(error);
			console.error(`Error: ${message}`);
		}
	}
}

export function startREPL(): void {
	const repl = new REPL();
	repl.start();
}
