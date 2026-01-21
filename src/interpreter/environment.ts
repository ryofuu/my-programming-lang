import type { RuntimeValue } from "./values";

export class Environment {
	private values: Map<string, RuntimeValue> = new Map();
	private constants: Set<string> = new Set();
	private parent: Environment | null;

	constructor(parent: Environment | null = null) {
		this.parent = parent;
	}

	define(name: string, value: RuntimeValue, isConst: boolean = false): void {
		if (this.values.has(name)) {
			throw new Error(`Variable '${name}' is already defined in this scope`);
		}
		this.values.set(name, value);
		if (isConst) {
			this.constants.add(name);
		}
	}

	assign(name: string, value: RuntimeValue): void {
		if (this.values.has(name)) {
			if (this.constants.has(name)) {
				throw new Error(`Cannot reassign constant '${name}'`);
			}
			this.values.set(name, value);
			return;
		}

		if (this.parent) {
			this.parent.assign(name, value);
			return;
		}

		throw new Error(`Undefined variable '${name}'`);
	}

	lookup(name: string): RuntimeValue {
		if (this.values.has(name)) {
			return this.values.get(name) as RuntimeValue;
		}

		if (this.parent) {
			return this.parent.lookup(name);
		}

		throw new Error(`Undefined variable '${name}'`);
	}

	has(name: string): boolean {
		if (this.values.has(name)) {
			return true;
		}
		if (this.parent) {
			return this.parent.has(name);
		}
		return false;
	}

	getParent(): Environment | null {
		return this.parent;
	}

	extend(): Environment {
		return new Environment(this);
	}
}
