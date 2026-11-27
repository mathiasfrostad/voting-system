// @vitest-environment jsdom
import { describe, expect, test } from "vitest";
import { createElectionForm, updateAllowedChoices } from "../src/view/election";
import { Player, VotingSystem } from "../src/voting-systems.model";

describe("election form choice updates", () => {
	test("submits displayed default ballots for players without stored ballot state", () => {
		const allowedChoices = ["red", "blue", "green"];
		const players = [
			{ id: "1", name: "Mat", weight: 7 },
			{ id: "2", name: "Ben", weight: 4 },
			{ id: "3", name: "Joe", weight: 5 },
		];
		const playerChoices = new Map([["1", ["green", "red", "blue"]]]);
		let winner: string | undefined;
		const form = createElectionForm(
			allowedChoices,
			() => {},
			() => {},
			(method, ballots, choices) => {
				const system = new VotingSystem(players.map((player) => new Player(player.id, player.name, player.weight)), 9);
				const result = system.runVote(method as "plurality", new Map(Object.entries(ballots)), choices);
				if (result.ok) winner = result.value;
			},
			players,
			playerChoices,
			new Map(),
		);

		(form.querySelector('input[value="Run Vote"]') as HTMLInputElement).click();

		expect(winner).to.equal("red");
	});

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