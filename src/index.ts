#!/usr/bin/env bun
import { readFileSync } from "node:fs";
import { Interpreter } from "./interpreter/interpreter";
import { Lexer } from "./lexer/lexer";
import { Parser } from "./parser/parser";
import { startREPL } from "./repl/repl";
import { TypeChecker } from "./types/checker";

function runFile(filePath: string, skipTypeCheck: boolean = false): void {
	try {
		const source = readFileSync(filePath, "utf-8");
		run(source, skipTypeCheck);
	} catch (error: unknown) {
		if (error instanceof Error && "code" in error && error.code === "ENOENT") {
			console.error(`Error: File not found: ${filePath}`);
			process.exit(1);
		}
		throw error;
	}
}

function run(source: string, skipTypeCheck: boolean = false): void {
	try {
		// Lexical analysis
		const lexer = new Lexer(source);
		const tokens = lexer.tokenize();

		// Parsing
		const parser = new Parser(tokens);
		const program = parser.parse();

		// Type checking
		if (!skipTypeCheck) {
			const typeChecker = new TypeChecker();
			const errors = typeChecker.check(program);
			if (errors.length > 0) {
				console.error("Type Errors:");
				for (const error of errors) {
					console.error(`  - ${error.message}`);
				}
				process.exit(1);
			}
		}

		// Interpretation
		const interpreter = new Interpreter();
		interpreter.interpret(program);
	} catch (error: unknown) {
		const message = error instanceof Error ? error.message : String(error);
		console.error(`Error: ${message}`);
		process.exit(1);
	}
}

function printHelp(): void {
	console.log(`
Mochi Language Interpreter v0.1.0

Usage:
  mochi                     Start REPL
  mochi <file.mochi>        Run a Mochi file
  mochi --help, -h          Show this help message
  mochi --version, -v       Show version
  mochi --no-check <file>   Run without type checking

Examples:
  mochi                     # Start interactive REPL
  mochi hello.mochi         # Run hello.mochi file
  mochi examples/test.mochi # Run test file
`);
}

function printVersion(): void {
	console.log("Mochi Language v0.1.0");
}

function main(): void {
	const args = process.argv.slice(2);

	if (args.length === 0) {
		startREPL();
		return;
	}

	const firstArg = args[0];

	if (firstArg === "--help" || firstArg === "-h") {
		printHelp();
		return;
	}

	if (firstArg === "--version" || firstArg === "-v") {
		printVersion();
		return;
	}

	if (firstArg === "--no-check") {
		if (args.length < 2) {
			console.error("Error: --no-check requires a file argument");
			process.exit(1);
		}
		runFile(args[1] as string, true);
		return;
	}

	// Run file
	runFile(firstArg as string);
}

main();
