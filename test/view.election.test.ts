// @vitest-environment jsdom
import { describe, expect, test } from "vitest";
import { createElectionForm, updateAllowedChoices } from "../src/view/election";

describe("election form choice updates", () => {
	test("submits the current allowed choices after one is removed", () => {
		let allowedChoices = ["old", "keep"];
		const playerChoices = new Map([["alice", ["keep"]]]);
		let submittedChoices: string[] = [];
		let form: HTMLDivElement;
		form = createElectionForm(
			allowedChoices,
			() => {},
			(choice) => {
				allowedChoices = allowedChoices.filter((value) => value !== choice);
				updateAllowedChoices(form, allowedChoices, () => {});
			},
			(_method, _ballots, choices) => {
				submittedChoices = choices;
			},
			[{ id: "alice", name: "Alice", weight: 1 }],
			playerChoices,
			new Map(),
		);

		(form.querySelector(".remove-choice-btn") as HTMLButtonElement).click();
		(form.querySelector('input[value="Run Vote"]') as HTMLInputElement).click();

		expect(submittedChoices).to.deep.equal(["keep"]);
	});
});