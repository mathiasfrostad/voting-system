import { describe, expect, test } from "vitest";
import { plurality, PreferenceColumn } from "../src/voting-system-class";

describe("Plurality", () => {
	test("normal case", () => {
		const preferenceTable = new Map<string, PreferenceColumn>([
			['apple,banana,orange', { count: 10, ballot: ['apple', 'banana', 'orange']}],
			['banana,orange,apple', { count: 7, ballot: ['banana', 'orange', 'apple']}],
			['orange,banana,apple', { count: 7, ballot: ['orange', 'banana', 'apple']}],
		]);
		const allowedChoices = ['apple', 'banana', 'orange']
		expect(plurality(preferenceTable, allowedChoices)).to.equal("apple");
	});
	test("tie case more choices", () => {
		const preferenceTable = new Map<string, PreferenceColumn>([
			['apple,banana,orange', { count: 10, ballot: ['apple', 'banana', 'orange', 'peach', 'strawberry']}],
			['banana,orange,apple', { count: 10, ballot: ['banana', 'apple', 'orange', 'peach', 'strawberry']}],
			['orange,banana,apple', { count: 10, ballot: ['orange', 'banana', 'apple', 'peach', 'strawberry']}],
			['orange,banana,apple', { count: 8, ballot: ['peach', 'banana', 'orange', 'apple', 'strawberry']}],
			['orange,banana,apple', { count: 11, ballot: ['strawberry', 'banana', 'orange', 'peach', 'apple']}],
		]);
		const allowedChoices = ['apple', 'banana', 'orange', 'peach', 'strawberry']
		expect(() => plurality(preferenceTable, allowedChoices)).to.equal('strawberry');
	});
	test("invalid ballot", () => {
		const preferenceTable = new Map<string, PreferenceColumn>([
			['apple,banana,orange', { count: 10, ballot: ['apple', 'banana', 'orange']}],
			['banana,orange,apple', { count: 10, ballot: ['banana', 'orange', 'appl']}],
			['orange,banana,apple', { count: 7, ballot: ['orange', 'banana', 'apple']}],
		]);
		const allowedChoices = ['apple', 'banana', 'orange']
		expect(() => plurality(preferenceTable, allowedChoices)).toThrow();
	});
	test("tie case", () => {
		const preferenceTable = new Map<string, PreferenceColumn>([
			['apple,banana,orange', { count: 10, ballot: ['apple', 'banana', 'orange', 'peach', 'strawberry']}],
			['banana,orange,apple', { count: 10, ballot: ['banana', 'apple', 'orange', 'peach', 'strawberry']}],
			['orange,banana,apple', { count: 11, ballot: ['orange', 'banana', 'apple', 'peach', 'strawberry']}],
			['orange,banana,apple', { count: 8, ballot: ['peach', 'banana', 'orange', 'apple', 'strawberry']}],
			['orange,banana,apple', { count: 11, ballot: ['strawberry', 'banana', 'orange', 'peach', 'apple']}],
		]);
		const allowedChoices = ['apple', 'banana', 'orange', 'peach', 'strawberry']
		expect(() => plurality(preferenceTable, allowedChoices)).toThrow();
	});
	test("tie case at end", () => {
		const preferenceTable = new Map<string, PreferenceColumn>([
			['apple,banana,orange', { count: 1, ballot: ['apple', 'banana', 'orange']}],
			['banana,orange,apple', { count: 10, ballot: ['banana', 'orange', 'apple']}],
			['orange,banana,apple', { count: 10, ballot: ['orange', 'banana', 'apple']}],
		]);
		const allowedChoices = ['apple', 'banana', 'orange']
		expect(() => plurality(preferenceTable, allowedChoices)).toThrow();
	});
	test("tie case at either end", () => {
		const preferenceTable = new Map<string, PreferenceColumn>([
			['apple,banana,orange', { count: 10, ballot: ['apple', 'banana', 'orange']}],
			['banana,orange,apple', { count: 1, ballot: ['banana', 'orange', 'apple']}],
			['orange,banana,apple', { count: 10, ballot: ['orange', 'banana', 'apple']}],
		]);
		const allowedChoices = ['apple', 'banana', 'orange']
		expect(() => plurality(preferenceTable, allowedChoices)).toThrow();
	});
})