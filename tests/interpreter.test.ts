import { describe, expect, test } from "bun:test";
import { Interpreter } from "../src/interpreter/interpreter";
import type { RuntimeValue } from "../src/interpreter/values";
import { Lexer } from "../src/lexer/lexer";
import { Parser } from "../src/parser/parser";

describe("Interpreter", () => {
	function interpret(source: string): RuntimeValue {
		const lexer = new Lexer(source);
		const tokens = lexer.tokenize();
		const parser = new Parser(tokens);
		const program = parser.parse();
		const interpreter = new Interpreter();
		return interpreter.interpret(program);
	}

	function getValue(source: string): any {
		const result = interpret(source);
		if (
			result.kind === "IntValue" ||
			result.kind === "FloatValue" ||
			result.kind === "BoolValue"
		) {
			return (result as any).value;
		}
		if (result.kind === "StringValue") {
			return (result as any).value;
		}
		if (result.kind === "ArrayValue") {
			return (result as any).elements.map((e: any) => e.value);
		}
		return result;
	}

	test("evaluates integer literals", () => {
		expect(getValue("42;")).toBe(42);
	});

	test("evaluates float literals", () => {
		expect(getValue("3.14;")).toBe(3.14);
	});

	test("evaluates string literals", () => {
		expect(getValue('"hello";')).toBe("hello");
	});

	test("evaluates boolean literals", () => {
		expect(getValue("true;")).toBe(true);
		expect(getValue("false;")).toBe(false);
	});

	test("evaluates arithmetic expressions", () => {
		expect(getValue("1 + 2;")).toBe(3);
		expect(getValue("5 - 3;")).toBe(2);
		expect(getValue("4 * 3;")).toBe(12);
		expect(getValue("10 / 2;")).toBe(5);
		expect(getValue("10 % 3;")).toBe(1);
	});

	test("respects operator precedence", () => {
		expect(getValue("1 + 2 * 3;")).toBe(7);
		expect(getValue("(1 + 2) * 3;")).toBe(9);
	});

	test("evaluates string concatenation", () => {
		expect(getValue('"Hello" + " " + "World";')).toBe("Hello World");
	});

	test("evaluates comparison expressions", () => {
		expect(getValue("1 < 2;")).toBe(true);
		expect(getValue("2 > 1;")).toBe(true);
		expect(getValue("1 <= 1;")).toBe(true);
		expect(getValue("2 >= 2;")).toBe(true);
		expect(getValue("1 == 1;")).toBe(true);
		expect(getValue("1 != 2;")).toBe(true);
	});

	test("evaluates logical expressions", () => {
		expect(getValue("true && true;")).toBe(true);
		expect(getValue("true && false;")).toBe(false);
		expect(getValue("false || true;")).toBe(true);
		expect(getValue("false || false;")).toBe(false);
		expect(getValue("!true;")).toBe(false);
		expect(getValue("!false;")).toBe(true);
	});

	test("evaluates unary minus", () => {
		expect(getValue("-5;")).toBe(-5);
		expect(getValue("-3.14;")).toBe(-3.14);
	});

	test("evaluates variable declaration and usage", () => {
		expect(getValue("let x: int = 10; x;")).toBe(10);
	});

	test("evaluates variable assignment", () => {
		expect(getValue("let x: int = 5; x = 10; x;")).toBe(10);
	});

	test("throws on const reassignment", () => {
		expect(() => interpret("const x: int = 5; x = 10;")).toThrow();
	});

	test("evaluates if statement", () => {
		expect(getValue("let x: int = 0; if (true) { x = 1; } x;")).toBe(1);
		expect(getValue("let x: int = 0; if (false) { x = 1; } x;")).toBe(0);
	});

	test("evaluates if-else statement", () => {
		expect(
			getValue("let x: int = 0; if (false) { x = 1; } else { x = 2; } x;"),
		).toBe(2);
	});

	test("evaluates while loop", () => {
		expect(
			getValue(`
      let sum: int = 0;
      let i: int = 1;
      while (i <= 5) {
        sum = sum + i;
        i = i + 1;
      }
      sum;
    `),
		).toBe(15);
	});

	test("evaluates for loop", () => {
		expect(
			getValue(`
      let sum: int = 0;
      for (let i: int = 1; i <= 5; i = i + 1) {
        sum = sum + i;
      }
      sum;
    `),
		).toBe(15);
	});

	test("evaluates function declaration and call", () => {
		expect(
			getValue(`
      func add(a: int, b: int): int {
        return a + b;
      }
      add(3, 4);
    `),
		).toBe(7);
	});

	test("evaluates recursive function", () => {
		expect(
			getValue(`
      func factorial(n: int): int {
        if (n <= 1) { return 1; }
        return n * factorial(n - 1);
      }
      factorial(5);
    `),
		).toBe(120);
	});

	test("evaluates closure", () => {
		expect(
			getValue(`
      func makeAdder(x: int): int {
        func add(y: int): int {
          return x + y;
        }
        return add(10);
      }
      makeAdder(5);
    `),
		).toBe(15);
	});

	test("evaluates lambda expression", () => {
		expect(
			getValue(`
      let nums: Array<int> = [1, 2, 3];
      let doubled: Array<int> = map(nums, (x: int): int => x * 2);
      doubled[1];
    `),
		).toBe(4);
	});

	test("evaluates array literal", () => {
		const result = getValue("[1, 2, 3];");
		expect(result).toEqual([1, 2, 3]);
	});

	test("evaluates array index", () => {
		expect(getValue("let arr: Array<int> = [10, 20, 30]; arr[1];")).toBe(20);
	});

	test("evaluates array assignment", () => {
		expect(
			getValue("let arr: Array<int> = [1, 2, 3]; arr[0] = 10; arr[0];"),
		).toBe(10);
	});

	test("evaluates array length", () => {
		expect(getValue("let arr: Array<int> = [1, 2, 3]; len(arr);")).toBe(3);
	});

	test("evaluates string index", () => {
		expect(getValue('let s: string = "hello"; s[0];')).toBe("h");
	});

	test("evaluates string length", () => {
		expect(getValue('let s: string = "hello"; len(s);')).toBe(5);
	});

	test("evaluates class instantiation", () => {
		const result = interpret(`
      class Point {
        x: int;
        y: int;

        constructor(x: int, y: int) {
          this.x = x;
          this.y = y;
        }
      }
      new Point(3, 4);
    `);
		expect(result.kind).toBe("InstanceValue");
	});

	test("evaluates class method", () => {
		expect(
			getValue(`
      class Calculator {
        value: int;

        constructor(v: int) {
          this.value = v;
        }

        func add(n: int): int {
          return this.value + n;
        }
      }
      let calc: Calculator = new Calculator(10);
      calc.add(5);
    `),
		).toBe(15);
	});

	test("evaluates class inheritance", () => {
		expect(
			getValue(`
      class Animal {
        name: string;

        constructor(name: string) {
          this.name = name;
        }

        func speak(): string {
          return "...";
        }
      }

      class Dog extends Animal {
        constructor(name: string) {
          super(name);
        }

        func speak(): string {
          return "Woof!";
        }
      }

      let dog: Dog = new Dog("Buddy");
      dog.speak();
    `),
		).toBe("Woof!");
	});

	test("evaluates map function", () => {
		const result = getValue(`
      let nums: Array<int> = [1, 2, 3];
      map(nums, (x: int): int => x * 2);
    `);
		expect(result).toEqual([2, 4, 6]);
	});

	test("evaluates filter function", () => {
		const result = getValue(`
      let nums: Array<int> = [1, 2, 3, 4, 5];
      filter(nums, (x: int): bool => x > 2);
    `);
		expect(result).toEqual([3, 4, 5]);
	});

	test("evaluates reduce function", () => {
		expect(
			getValue(`
      let nums: Array<int> = [1, 2, 3, 4, 5];
      reduce(nums, (acc: int, x: int): int => acc + x, 0);
    `),
		).toBe(15);
	});

	test("evaluates builtin math functions", () => {
		expect(getValue("abs(-5);")).toBe(5);
		expect(getValue("floor(3.7);")).toBe(3);
		expect(getValue("ceil(3.2);")).toBe(4);
		expect(getValue("round(3.5);")).toBe(4);
		expect(getValue("min(3, 1, 4);")).toBe(1);
		expect(getValue("max(3, 1, 4);")).toBe(4);
	});

	test("evaluates builtin string functions", () => {
		expect(getValue('toUpperCase("hello");')).toBe("HELLO");
		expect(getValue('toLowerCase("HELLO");')).toBe("hello");
		expect(getValue('trim("  hello  ");')).toBe("hello");
		expect(getValue('indexOf("hello", "l");')).toBe(2);
		expect(getValue('substring("hello", 1, 4);')).toBe("ell");
	});

	test("evaluates range function", () => {
		const result = getValue("range(5);");
		expect(result).toEqual([0, 1, 2, 3, 4]);
	});

	test("evaluates type function", () => {
		expect(getValue("type(42);")).toBe("int");
		expect(getValue("type(3.14);")).toBe("float");
		expect(getValue('type("hello");')).toBe("string");
		expect(getValue("type(true);")).toBe("bool");
		expect(getValue("type([1, 2, 3]);")).toBe("array");
	});
});
