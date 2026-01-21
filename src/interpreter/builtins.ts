import type { Environment } from "./environment";
import {
	createArrayValue,
	createBuiltinFunctionValue,
	createFloatValue,
	createIntValue,
	createNullValue,
	createStringValue,
	type FloatValue,
	type IntValue,
	type RuntimeValue,
	valueToString,
} from "./values";

export function registerBuiltins(env: Environment): void {
	// print function
	env.define(
		"print",
		createBuiltinFunctionValue(
			"print",
			(...args: RuntimeValue[]): RuntimeValue => {
				console.log(args.map(valueToString).join(" "));
				return createNullValue();
			},
		),
	);

	// println function (same as print, adds newline is implicit in console.log)
	env.define(
		"println",
		createBuiltinFunctionValue(
			"println",
			(...args: RuntimeValue[]): RuntimeValue => {
				console.log(args.map(valueToString).join(" "));
				return createNullValue();
			},
		),
	);

	// len function
	env.define(
		"len",
		createBuiltinFunctionValue("len", (value: RuntimeValue): RuntimeValue => {
			if (value.kind === "ArrayValue") {
				return createIntValue(value.elements.length);
			}
			if (value.kind === "StringValue") {
				return createIntValue(value.value.length);
			}
			throw new Error("len() requires an array or string argument");
		}),
	);

	// push function (for arrays)
	env.define(
		"push",
		createBuiltinFunctionValue(
			"push",
			(arr: RuntimeValue, value: RuntimeValue): RuntimeValue => {
				if (arr.kind !== "ArrayValue") {
					throw new Error("push() requires an array as first argument");
				}
				arr.elements.push(value);
				return arr;
			},
		),
	);

	// pop function (for arrays)
	env.define(
		"pop",
		createBuiltinFunctionValue("pop", (arr: RuntimeValue): RuntimeValue => {
			if (arr.kind !== "ArrayValue") {
				throw new Error("pop() requires an array argument");
			}
			if (arr.elements.length === 0) {
				throw new Error("Cannot pop from empty array");
			}
			const element = arr.elements.pop();
			return element as RuntimeValue;
		}),
	);

	// map function (higher-order)
	env.define(
		"map",
		createBuiltinFunctionValue(
			"map",
			(arr: RuntimeValue, fn: RuntimeValue): RuntimeValue => {
				if (arr.kind !== "ArrayValue") {
					throw new Error("map() requires an array as first argument");
				}
				if (
					fn.kind !== "FunctionValue" &&
					fn.kind !== "LambdaValue" &&
					fn.kind !== "BuiltinFunctionValue"
				) {
					throw new Error("map() requires a function as second argument");
				}
				// Note: actual mapping will be done by the interpreter since we need to call the function
				// This is a placeholder - the interpreter will handle this specially
				throw new Error("map() must be called through interpreter");
			},
		),
	);

	// filter function (higher-order)
	env.define(
		"filter",
		createBuiltinFunctionValue(
			"filter",
			(arr: RuntimeValue, _fn: RuntimeValue): RuntimeValue => {
				if (arr.kind !== "ArrayValue") {
					throw new Error("filter() requires an array as first argument");
				}
				throw new Error("filter() must be called through interpreter");
			},
		),
	);

	// reduce function (higher-order)
	env.define(
		"reduce",
		createBuiltinFunctionValue(
			"reduce",
			(
				arr: RuntimeValue,
				_fn: RuntimeValue,
				_initial: RuntimeValue,
			): RuntimeValue => {
				if (arr.kind !== "ArrayValue") {
					throw new Error("reduce() requires an array as first argument");
				}
				throw new Error("reduce() must be called through interpreter");
			},
		),
	);

	// type function
	env.define(
		"type",
		createBuiltinFunctionValue("type", (value: RuntimeValue): RuntimeValue => {
			switch (value.kind) {
				case "IntValue":
					return createStringValue("int");
				case "FloatValue":
					return createStringValue("float");
				case "StringValue":
					return createStringValue("string");
				case "BoolValue":
					return createStringValue("bool");
				case "NullValue":
					return createStringValue("null");
				case "ArrayValue":
					return createStringValue("array");
				case "FunctionValue":
				case "LambdaValue":
				case "BuiltinFunctionValue":
					return createStringValue("function");
				case "ClassValue":
					return createStringValue("class");
				case "InstanceValue":
					return createStringValue("instance");
				default:
					return createStringValue("unknown");
			}
		}),
	);

	// parseInt function
	env.define(
		"parseInt",
		createBuiltinFunctionValue(
			"parseInt",
			(value: RuntimeValue): RuntimeValue => {
				if (value.kind === "StringValue") {
					const num = parseInt(value.value, 10);
					if (Number.isNaN(num)) {
						throw new Error(`Cannot parse '${value.value}' as integer`);
					}
					return createIntValue(num);
				}
				if (value.kind === "FloatValue") {
					return createIntValue(Math.floor(value.value));
				}
				if (value.kind === "IntValue") {
					return value;
				}
				throw new Error("parseInt() requires a string, float, or int argument");
			},
		),
	);

	// parseFloat function
	env.define(
		"parseFloat",
		createBuiltinFunctionValue(
			"parseFloat",
			(value: RuntimeValue): RuntimeValue => {
				if (value.kind === "StringValue") {
					const num = parseFloat(value.value);
					if (Number.isNaN(num)) {
						throw new Error(`Cannot parse '${value.value}' as float`);
					}
					return createFloatValue(num);
				}
				if (value.kind === "IntValue") {
					return createFloatValue(value.value);
				}
				if (value.kind === "FloatValue") {
					return value;
				}
				throw new Error(
					"parseFloat() requires a string, int, or float argument",
				);
			},
		),
	);

	// toString function
	env.define(
		"toString",
		createBuiltinFunctionValue(
			"toString",
			(value: RuntimeValue): RuntimeValue => {
				return createStringValue(valueToString(value));
			},
		),
	);

	// Math functions
	env.define(
		"abs",
		createBuiltinFunctionValue("abs", (value: RuntimeValue): RuntimeValue => {
			if (value.kind === "IntValue") {
				return createIntValue(Math.abs(value.value));
			}
			if (value.kind === "FloatValue") {
				return createFloatValue(Math.abs(value.value));
			}
			throw new Error("abs() requires a numeric argument");
		}),
	);

	env.define(
		"floor",
		createBuiltinFunctionValue("floor", (value: RuntimeValue): RuntimeValue => {
			if (value.kind === "IntValue") {
				return value;
			}
			if (value.kind === "FloatValue") {
				return createIntValue(Math.floor(value.value));
			}
			throw new Error("floor() requires a numeric argument");
		}),
	);

	env.define(
		"ceil",
		createBuiltinFunctionValue("ceil", (value: RuntimeValue): RuntimeValue => {
			if (value.kind === "IntValue") {
				return value;
			}
			if (value.kind === "FloatValue") {
				return createIntValue(Math.ceil(value.value));
			}
			throw new Error("ceil() requires a numeric argument");
		}),
	);

	env.define(
		"round",
		createBuiltinFunctionValue("round", (value: RuntimeValue): RuntimeValue => {
			if (value.kind === "IntValue") {
				return value;
			}
			if (value.kind === "FloatValue") {
				return createIntValue(Math.round(value.value));
			}
			throw new Error("round() requires a numeric argument");
		}),
	);

	env.define(
		"sqrt",
		createBuiltinFunctionValue("sqrt", (value: RuntimeValue): RuntimeValue => {
			if (value.kind === "IntValue" || value.kind === "FloatValue") {
				return createFloatValue(Math.sqrt(value.value));
			}
			throw new Error("sqrt() requires a numeric argument");
		}),
	);

	env.define(
		"pow",
		createBuiltinFunctionValue(
			"pow",
			(base: RuntimeValue, exp: RuntimeValue): RuntimeValue => {
				if (
					(base.kind === "IntValue" || base.kind === "FloatValue") &&
					(exp.kind === "IntValue" || exp.kind === "FloatValue")
				) {
					const result = base.value ** exp.value;
					if (
						base.kind === "IntValue" &&
						exp.kind === "IntValue" &&
						exp.value >= 0
					) {
						return createIntValue(result);
					}
					return createFloatValue(result);
				}
				throw new Error("pow() requires numeric arguments");
			},
		),
	);

	env.define(
		"min",
		createBuiltinFunctionValue(
			"min",
			(...args: RuntimeValue[]): RuntimeValue => {
				if (args.length === 0) {
					throw new Error("min() requires at least one argument");
				}
				let minVal = args[0] as RuntimeValue;
				for (const arg of args) {
					if (arg.kind !== "IntValue" && arg.kind !== "FloatValue") {
						throw new Error("min() requires numeric arguments");
					}
					if (
						(minVal as IntValue | FloatValue).value >
						(arg as IntValue | FloatValue).value
					) {
						minVal = arg;
					}
				}
				return minVal;
			},
		),
	);

	env.define(
		"max",
		createBuiltinFunctionValue(
			"max",
			(...args: RuntimeValue[]): RuntimeValue => {
				if (args.length === 0) {
					throw new Error("max() requires at least one argument");
				}
				let maxVal = args[0] as RuntimeValue;
				for (const arg of args) {
					if (arg.kind !== "IntValue" && arg.kind !== "FloatValue") {
						throw new Error("max() requires numeric arguments");
					}
					if (
						(maxVal as IntValue | FloatValue).value <
						(arg as IntValue | FloatValue).value
					) {
						maxVal = arg;
					}
				}
				return maxVal;
			},
		),
	);

	// String functions
	env.define(
		"substring",
		createBuiltinFunctionValue(
			"substring",
			(
				str: RuntimeValue,
				start: RuntimeValue,
				end?: RuntimeValue,
			): RuntimeValue => {
				if (str.kind !== "StringValue") {
					throw new Error("substring() requires a string as first argument");
				}
				if (start.kind !== "IntValue") {
					throw new Error("substring() requires an integer as second argument");
				}
				if (end !== undefined && end.kind !== "IntValue") {
					throw new Error("substring() requires an integer as third argument");
				}
				const endVal = end ? (end as IntValue).value : str.value.length;
				return createStringValue(str.value.substring(start.value, endVal));
			},
		),
	);

	env.define(
		"indexOf",
		createBuiltinFunctionValue(
			"indexOf",
			(str: RuntimeValue, search: RuntimeValue): RuntimeValue => {
				if (str.kind !== "StringValue") {
					throw new Error("indexOf() requires a string as first argument");
				}
				if (search.kind !== "StringValue") {
					throw new Error("indexOf() requires a string as second argument");
				}
				return createIntValue(str.value.indexOf(search.value));
			},
		),
	);

	env.define(
		"split",
		createBuiltinFunctionValue(
			"split",
			(str: RuntimeValue, delimiter: RuntimeValue): RuntimeValue => {
				if (str.kind !== "StringValue") {
					throw new Error("split() requires a string as first argument");
				}
				if (delimiter.kind !== "StringValue") {
					throw new Error("split() requires a string as second argument");
				}
				const parts = str.value.split(delimiter.value);
				return createArrayValue(parts.map(createStringValue));
			},
		),
	);

	env.define(
		"join",
		createBuiltinFunctionValue(
			"join",
			(arr: RuntimeValue, delimiter: RuntimeValue): RuntimeValue => {
				if (arr.kind !== "ArrayValue") {
					throw new Error("join() requires an array as first argument");
				}
				if (delimiter.kind !== "StringValue") {
					throw new Error("join() requires a string as second argument");
				}
				const parts = arr.elements.map(valueToString);
				return createStringValue(parts.join(delimiter.value));
			},
		),
	);

	env.define(
		"trim",
		createBuiltinFunctionValue("trim", (str: RuntimeValue): RuntimeValue => {
			if (str.kind !== "StringValue") {
				throw new Error("trim() requires a string argument");
			}
			return createStringValue(str.value.trim());
		}),
	);

	env.define(
		"toUpperCase",
		createBuiltinFunctionValue(
			"toUpperCase",
			(str: RuntimeValue): RuntimeValue => {
				if (str.kind !== "StringValue") {
					throw new Error("toUpperCase() requires a string argument");
				}
				return createStringValue(str.value.toUpperCase());
			},
		),
	);

	env.define(
		"toLowerCase",
		createBuiltinFunctionValue(
			"toLowerCase",
			(str: RuntimeValue): RuntimeValue => {
				if (str.kind !== "StringValue") {
					throw new Error("toLowerCase() requires a string argument");
				}
				return createStringValue(str.value.toLowerCase());
			},
		),
	);

	// Array functions
	env.define(
		"range",
		createBuiltinFunctionValue(
			"range",
			(
				start: RuntimeValue,
				end?: RuntimeValue,
				step?: RuntimeValue,
			): RuntimeValue => {
				let startVal: number;
				let endVal: number;
				let stepVal: number = 1;

				if (end === undefined) {
					startVal = 0;
					if (start.kind !== "IntValue") {
						throw new Error("range() requires integer arguments");
					}
					endVal = start.value;
				} else {
					if (start.kind !== "IntValue" || end.kind !== "IntValue") {
						throw new Error("range() requires integer arguments");
					}
					startVal = start.value;
					endVal = end.value;
				}

				if (step !== undefined) {
					if (step.kind !== "IntValue") {
						throw new Error("range() step must be an integer");
					}
					stepVal = step.value;
					if (stepVal === 0) {
						throw new Error("range() step cannot be zero");
					}
				}

				const elements: RuntimeValue[] = [];
				if (stepVal > 0) {
					for (let i = startVal; i < endVal; i += stepVal) {
						elements.push(createIntValue(i));
					}
				} else {
					for (let i = startVal; i > endVal; i += stepVal) {
						elements.push(createIntValue(i));
					}
				}

				return createArrayValue(elements);
			},
		),
	);
}
