import { describe, expect, test } from "bun:test";
import { Lexer } from "../lexer/lexer";
import { Parser } from "./parser";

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
		expect(at(program.statements, 0).kind).toBe("ExpressionStatement");

		const expr = (program.statements[0] as any).expression;
		expect(expr.kind).toBe("IntLiteral");
		expect(expr.value).toBe(42);
	});

	test("parses float literal", () => {
		const program = parse("3.14;");

		const expr = (program.statements[0] as any).expression;
		expect(expr.kind).toBe("FloatLiteral");
		expect(expr.value).toBe(3.14);
	});

	test("parses string literal", () => {
		const program = parse('"hello";');

		const expr = (program.statements[0] as any).expression;
		expect(expr.kind).toBe("StringLiteral");
		expect(expr.value).toBe("hello");
	});

	test("parses boolean literals", () => {
		const program = parse("true; false;");

		expect((program.statements[0] as any).expression.kind).toBe("BoolLiteral");
		expect((program.statements[0] as any).expression.value).toBe(true);
		expect((program.statements[1] as any).expression.kind).toBe("BoolLiteral");
		expect((program.statements[1] as any).expression.value).toBe(false);
	});

	test("parses null literal", () => {
		const program = parse("null;");

		const expr = (program.statements[0] as any).expression;
		expect(expr.kind).toBe("NullLiteral");
	});

	test("parses binary expressions", () => {
		const program = parse("1 + 2 * 3;");

		const expr = (program.statements[0] as any).expression;
		expect(expr.kind).toBe("BinaryExpression");
		expect(expr.operator).toBe("+");
		expect(expr.left.kind).toBe("IntLiteral");
		expect(expr.left.value).toBe(1);
		expect(expr.right.kind).toBe("BinaryExpression");
		expect(expr.right.operator).toBe("*");
	});

	test("parses unary expressions", () => {
		const program = parse("-5;");

		const expr = (program.statements[0] as any).expression;
		expect(expr.kind).toBe("UnaryExpression");
		expect(expr.operator).toBe("-");
		expect(expr.operand.kind).toBe("IntLiteral");
		expect(expr.operand.value).toBe(5);
	});

	test("parses variable declaration", () => {
		const program = parse("let x: int = 10;");

		expect(at(program.statements, 0).kind).toBe("VariableDeclaration");
		const decl = program.statements[0] as any;
		expect(decl.name).toBe("x");
		expect(decl.type.kind).toBe("SimpleType");
		expect(decl.type.name).toBe("int");
		expect(decl.value.kind).toBe("IntLiteral");
		expect(decl.value.value).toBe(10);
		expect(decl.isConst).toBe(false);
	});

	test("parses const declaration", () => {
		const program = parse("const PI: float = 3.14;");

		const decl = program.statements[0] as any;
		expect(decl.name).toBe("PI");
		expect(decl.isConst).toBe(true);
	});

	test("parses function declaration", () => {
		const program = parse("func add(a: int, b: int): int { return a + b; }");

		expect(at(program.statements, 0).kind).toBe("FunctionDeclaration");
		const fn = program.statements[0] as any;
		expect(fn.name).toBe("add");
		expect(fn.params.length).toBe(2);
		expect(fn.params[0].name).toBe("a");
		expect(fn.params[0].type.name).toBe("int");
		expect(fn.returnType.name).toBe("int");
		expect(fn.body.statements.length).toBe(1);
	});

	test("parses if statement", () => {
		const program = parse("if (x > 0) { print(x); }");

		expect(at(program.statements, 0).kind).toBe("IfStatement");
		const ifStmt = program.statements[0] as any;
		expect(ifStmt.condition.kind).toBe("BinaryExpression");
		expect(ifStmt.condition.operator).toBe(">");
		expect(ifStmt.consequence.kind).toBe("BlockStatement");
	});

	test("parses if-else statement", () => {
		const program = parse("if (x > 0) { print(1); } else { print(2); }");

		const ifStmt = program.statements[0] as any;
		expect(ifStmt.alternative).not.toBeNull();
		expect(ifStmt.alternative.kind).toBe("BlockStatement");
	});

	test("parses while statement", () => {
		const program = parse("while (x > 0) { x = x - 1; }");

		expect(at(program.statements, 0).kind).toBe("WhileStatement");
		const whileStmt = program.statements[0] as any;
		expect(whileStmt.condition.kind).toBe("BinaryExpression");
		expect(whileStmt.body.kind).toBe("BlockStatement");
	});

	test("parses for statement", () => {
		const program = parse(
			"for (let i: int = 0; i < 10; i = i + 1) { print(i); }",
		);

		expect(at(program.statements, 0).kind).toBe("ForStatement");
		const forStmt = program.statements[0] as any;
		expect(forStmt.init.kind).toBe("VariableDeclaration");
		expect(forStmt.condition.kind).toBe("BinaryExpression");
		expect(forStmt.update.kind).toBe("AssignmentExpression");
	});

	test("parses call expression", () => {
		const program = parse("print(1, 2, 3);");

		const expr = (program.statements[0] as any).expression;
		expect(expr.kind).toBe("CallExpression");
		expect(expr.callee.kind).toBe("Identifier");
		expect(expr.callee.name).toBe("print");
		expect(expr.arguments.length).toBe(3);
	});

	test("parses array literal", () => {
		const program = parse("[1, 2, 3];");

		const expr = (program.statements[0] as any).expression;
		expect(expr.kind).toBe("ArrayLiteral");
		expect(expr.elements.length).toBe(3);
	});

	test("parses index expression", () => {
		const program = parse("arr[0];");

		const expr = (program.statements[0] as any).expression;
		expect(expr.kind).toBe("IndexExpression");
		expect(expr.object.kind).toBe("Identifier");
		expect(expr.index.kind).toBe("IntLiteral");
	});

	test("parses member expression", () => {
		const program = parse("obj.field;");

		const expr = (program.statements[0] as any).expression;
		expect(expr.kind).toBe("MemberExpression");
		expect(expr.object.kind).toBe("Identifier");
		expect(expr.property).toBe("field");
	});

	test("parses lambda expression", () => {
		const program = parse("(x: int): int => x * 2;");

		const expr = (program.statements[0] as any).expression;
		expect(expr.kind).toBe("LambdaExpression");
		expect(expr.params.length).toBe(1);
		expect(expr.params[0].name).toBe("x");
		expect(expr.body.kind).toBe("BinaryExpression");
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

		expect(at(program.statements, 0).kind).toBe("ClassDeclaration");
		const classDecl = program.statements[0] as any;
		expect(classDecl.name).toBe("Person");
		expect(classDecl.fields.length).toBe(2);
		expect(classDecl.constructor).not.toBeNull();
		expect(classDecl.methods.length).toBe(1);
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

		const classDecl = program.statements[0] as any;
		expect(classDecl.name).toBe("Student");
		expect(classDecl.superClass).toBe("Person");
	});

	test("parses new expression", () => {
		const program = parse('new Person("Alice", 30);');

		const expr = (program.statements[0] as any).expression;
		expect(expr.kind).toBe("NewExpression");
		expect(expr.className).toBe("Person");
		expect(expr.arguments.length).toBe(2);
	});

	test("parses array type annotation", () => {
		const program = parse("let arr: Array<int> = [1, 2, 3];");

		const decl = program.statements[0] as any;
		expect(decl.type.kind).toBe("ArrayType");
		expect(decl.type.elementType.kind).toBe("SimpleType");
		expect(decl.type.elementType.name).toBe("int");
	});
});
