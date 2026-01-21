import { describe, expect, test } from "bun:test";
import { Lexer } from "../lexer/lexer";
import { Parser } from "./parser";
import {
	assertArrayLiteral,
	assertArrayType,
	assertBinaryExpression,
	assertBoolLiteral,
	assertCallExpression,
	assertClassDeclaration,
	assertExpressionStatement,
	assertFloatLiteral,
	assertForStatement,
	assertFunctionDeclaration,
	assertIdentifier,
	assertIfStatement,
	assertIndexExpression,
	assertIntLiteral,
	assertLambdaExpression,
	assertMemberExpression,
	assertNewExpression,
	assertNullLiteral,
	assertSimpleType,
	assertStringLiteral,
	assertUnaryExpression,
	assertVariableDeclaration,
	assertWhileStatement,
	isBinaryExpression,
	isVariableDeclaration,
} from "./ast";

// Helper to access array elements with assertion
function at<T>(arr: T[], index: number): T {
	const item = arr[index];
	if (item === undefined) throw new Error(`No item at index ${index}`);
	return item;
}

describe("Parser", () => {
	function parse(source: string) {
		const lexer = new Lexer(source);
		const tokens = lexer.tokenize();
		const parser = new Parser(tokens);
		return parser.parse();
	}

	test("parses integer literal", () => {
		const program = parse("42;");

		expect(program.statements.length).toBe(1);
		const stmt = at(program.statements, 0);
		assertExpressionStatement(stmt);
		assertIntLiteral(stmt.expression);
		expect(stmt.expression.value).toBe(42);
	});

	test("parses float literal", () => {
		const program = parse("3.14;");

		const stmt = at(program.statements, 0);
		assertExpressionStatement(stmt);
		assertFloatLiteral(stmt.expression);
		expect(stmt.expression.value).toBe(3.14);
	});

	test("parses string literal", () => {
		const program = parse('"hello";');

		const stmt = at(program.statements, 0);
		assertExpressionStatement(stmt);
		assertStringLiteral(stmt.expression);
		expect(stmt.expression.value).toBe("hello");
	});

	test("parses boolean literals", () => {
		const program = parse("true; false;");

		const stmt0 = at(program.statements, 0);
		const stmt1 = at(program.statements, 1);

		assertExpressionStatement(stmt0);
		assertBoolLiteral(stmt0.expression);
		expect(stmt0.expression.value).toBe(true);

		assertExpressionStatement(stmt1);
		assertBoolLiteral(stmt1.expression);
		expect(stmt1.expression.value).toBe(false);
	});

	test("parses null literal", () => {
		const program = parse("null;");

		const stmt = at(program.statements, 0);
		assertExpressionStatement(stmt);
		assertNullLiteral(stmt.expression);
	});

	test("parses binary expressions", () => {
		const program = parse("1 + 2 * 3;");

		const stmt = at(program.statements, 0);
		assertExpressionStatement(stmt);
		assertBinaryExpression(stmt.expression);
		expect(stmt.expression.operator).toBe("+");

		assertIntLiteral(stmt.expression.left);
		expect(stmt.expression.left.value).toBe(1);

		assertBinaryExpression(stmt.expression.right);
		expect(stmt.expression.right.operator).toBe("*");
	});

	test("parses unary expressions", () => {
		const program = parse("-5;");

		const stmt = at(program.statements, 0);
		assertExpressionStatement(stmt);
		assertUnaryExpression(stmt.expression);
		expect(stmt.expression.operator).toBe("-");

		assertIntLiteral(stmt.expression.operand);
		expect(stmt.expression.operand.value).toBe(5);
	});

	test("parses variable declaration", () => {
		const program = parse("let x: int = 10;");

		const stmt = at(program.statements, 0);
		assertVariableDeclaration(stmt);
		expect(stmt.name).toBe("x");

		assertSimpleType(stmt.type);
		expect(stmt.type.name).toBe("int");

		assertIntLiteral(stmt.value);
		expect(stmt.value.value).toBe(10);

		expect(stmt.isConst).toBe(false);
	});

	test("parses const declaration", () => {
		const program = parse("const PI: float = 3.14;");

		const stmt = at(program.statements, 0);
		assertVariableDeclaration(stmt);
		expect(stmt.name).toBe("PI");
		expect(stmt.isConst).toBe(true);
	});

	test("parses function declaration", () => {
		const program = parse("func add(a: int, b: int): int { return a + b; }");

		const stmt = at(program.statements, 0);
		assertFunctionDeclaration(stmt);
		expect(stmt.name).toBe("add");
		expect(stmt.params.length).toBe(2);

		const param0 = at(stmt.params, 0);
		expect(param0.name).toBe("a");
		assertSimpleType(param0.type);
		expect(param0.type.name).toBe("int");

		assertSimpleType(stmt.returnType);
		expect(stmt.returnType.name).toBe("int");

		expect(stmt.body.statements.length).toBe(1);
	});

	test("parses if statement", () => {
		const program = parse("if (x > 0) { print(x); }");

		const stmt = at(program.statements, 0);
		assertIfStatement(stmt);
		assertBinaryExpression(stmt.condition);
		expect(stmt.condition.operator).toBe(">");
		expect(stmt.consequence.kind).toBe("BlockStatement");
	});

	test("parses if-else statement", () => {
		const program = parse("if (x > 0) { print(1); } else { print(2); }");

		const stmt = at(program.statements, 0);
		assertIfStatement(stmt);
		expect(stmt.alternative).not.toBeNull();
		expect(stmt.alternative?.kind).toBe("BlockStatement");
	});

	test("parses while statement", () => {
		const program = parse("while (x > 0) { x = x - 1; }");

		const stmt = at(program.statements, 0);
		assertWhileStatement(stmt);
		assertBinaryExpression(stmt.condition);
		expect(stmt.body.kind).toBe("BlockStatement");
	});

	test("parses for statement", () => {
		const program = parse(
			"for (let i: int = 0; i < 10; i = i + 1) { print(i); }",
		);

		const stmt = at(program.statements, 0);
		assertForStatement(stmt);
		expect(stmt.init && isVariableDeclaration(stmt.init)).toBe(true);
		expect(stmt.condition && isBinaryExpression(stmt.condition)).toBe(true);
		expect(stmt.update?.kind).toBe("AssignmentExpression");
	});

	test("parses call expression", () => {
		const program = parse("print(1, 2, 3);");

		const stmt = at(program.statements, 0);
		assertExpressionStatement(stmt);
		assertCallExpression(stmt.expression);
		assertIdentifier(stmt.expression.callee);
		expect(stmt.expression.callee.name).toBe("print");
		expect(stmt.expression.arguments.length).toBe(3);
	});

	test("parses array literal", () => {
		const program = parse("[1, 2, 3];");

		const stmt = at(program.statements, 0);
		assertExpressionStatement(stmt);
		assertArrayLiteral(stmt.expression);
		expect(stmt.expression.elements.length).toBe(3);
	});

	test("parses index expression", () => {
		const program = parse("arr[0];");

		const stmt = at(program.statements, 0);
		assertExpressionStatement(stmt);
		assertIndexExpression(stmt.expression);
		assertIdentifier(stmt.expression.object);
		assertIntLiteral(stmt.expression.index);
	});

	test("parses member expression", () => {
		const program = parse("obj.field;");

		const stmt = at(program.statements, 0);
		assertExpressionStatement(stmt);
		assertMemberExpression(stmt.expression);
		assertIdentifier(stmt.expression.object);
		expect(stmt.expression.property).toBe("field");
	});

	test("parses lambda expression", () => {
		const program = parse("(x: int): int => x * 2;");

		const stmt = at(program.statements, 0);
		assertExpressionStatement(stmt);
		assertLambdaExpression(stmt.expression);
		expect(stmt.expression.params.length).toBe(1);
		expect(at(stmt.expression.params, 0).name).toBe("x");
		assertBinaryExpression(stmt.expression.body);
	});

	test("parses class declaration", () => {
		const program = parse(`
      class Person {
        name: string;
        age: int;

        constructor(name: string, age: int) {
          this.name = name;
          this.age = age;
        }

        func greet(): string {
          return "Hello";
        }
      }
    `);

		const stmt = at(program.statements, 0);
		assertClassDeclaration(stmt);
		expect(stmt.name).toBe("Person");
		expect(stmt.fields.length).toBe(2);
		expect(stmt.constructor).not.toBeNull();
		expect(stmt.methods.length).toBe(1);
	});

	test("parses class with extends", () => {
		const program = parse(`
      class Student extends Person {
        grade: int;

        constructor(name: string, age: int, grade: int) {
          super(name, age);
          this.grade = grade;
        }
      }
    `);

		const stmt = at(program.statements, 0);
		assertClassDeclaration(stmt);
		expect(stmt.name).toBe("Student");
		expect(stmt.superClass).toBe("Person");
	});

	test("parses new expression", () => {
		const program = parse('new Person("Alice", 30);');

		const stmt = at(program.statements, 0);
		assertExpressionStatement(stmt);
		assertNewExpression(stmt.expression);
		expect(stmt.expression.className).toBe("Person");
		expect(stmt.expression.arguments.length).toBe(2);
	});

	test("parses array type annotation", () => {
		const program = parse("let arr: Array<int> = [1, 2, 3];");

		const stmt = at(program.statements, 0);
		assertVariableDeclaration(stmt);

		assertArrayType(stmt.type);
		assertSimpleType(stmt.type.elementType);
		expect(stmt.type.elementType.name).toBe("int");
	});
});
