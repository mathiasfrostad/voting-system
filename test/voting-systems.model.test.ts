import { describe, expect, test } from "vitest";
import { Player, VotingSystem } from "../src/voting-systems.model";

function sampleSystem(): VotingSystem {
	return new VotingSystem([
		new Player("alice", "Alice", 3),
		new Player("bob", "Bob", 2),
	]);
}

describe("Player", () => {
	test("stores and returns its id, name, and weight", () => {
		const player = new Player("alice", "Alice", 3);

		expect(player.getId()).to.equal("alice");
		expect(player.getName()).to.equal("Alice");
		expect(player.getWeight()).to.equal(3);
	});

	test("uses default name and weight", () => {
		const player = new Player("alice");

		expect(player.getName()).to.equal("Player");
		expect(player.getWeight()).to.equal(1);
	});

	test("rejects a non-positive weight", () => {
		expect(() => new Player("alice", "Alice", -1)).to.throw("A Player's weight must be > 0");
	});

	test("rejects a non-whole-number weight", () => {
		expect(() => new Player("alice", "Alice", 1.5)).to.throw("A Player's weight must be a whole number");
	});
});

describe("VotingSystem construction and inspection", () => {
	test("computes total votes and defaults quota and quorum", () => {
		const system = sampleSystem();

		expect(system.getTotalVotes()).to.equal(5);
		expect(system.getQuota()).to.equal(3);
		expect(system.getQuorum()).to.equal(0);
		expect(system.getPlayers().size).to.equal(2);
	});

	test("accepts valid explicit quota and quorum", () => {
		const system = new VotingSystem([
			new Player("alice", "Alice", 3),
			new Player("bob", "Bob", 2),
		], 4, 2);

		expect(system.getQuota()).to.equal(4);
		expect(system.getQuorum()).to.equal(2);
	});

	test("allows an empty voting system with zero settings", () => {
		const system = new VotingSystem([]);

		expect(system.getPlayers().size).to.equal(0);
		expect(system.getTotalVotes()).to.equal(0);
		expect(system.getQuota()).to.equal(0);
		expect(system.getQuorum()).to.equal(0);
	});

	test("rejects duplicate player ids", () => {
		expect(() => new VotingSystem([
			new Player("alice", "Alice", 3),
			new Player("alice", "Another Alice", 2),
		])).to.throw("A VotingSystem must not contain duplicate Player ids");
	});

	test("rejects a quota at or below half the total", () => {
		expect(() => new VotingSystem([
			new Player("alice", "Alice", 3),
			new Player("bob", "Bob", 2),
		], 2)).to.throw("Quota must be a whole number, less than the total votes, and more than half of the total votes");
	});

	test("rejects a quota above the total", () => {
		expect(() => new VotingSystem([
			new Player("alice", "Alice", 3),
			new Player("bob", "Bob", 2),
		], 6)).to.throw("Quota must be a whole number, less than the total votes, and more than half of the total votes");
	});

	test("rejects a quorum outside zero through total votes", () => {
		expect(() => new VotingSystem([
			new Player("alice", "Alice", 3),
			new Player("bob", "Bob", 2),
		], 3, 6)).to.throw("Quorum must be a whole number, from 0 up to the total votes of the system");
	});

	test("rejects nonzero quota and quorum for an empty system", () => {
		expect(() => new VotingSystem([], 1, 0)).to.throw();
		expect(() => new VotingSystem([], 0, 1)).to.throw();
	});
});

describe("VotingSystem player changes", () => {
	test("adds a player and updates total votes", () => {
		const system = sampleSystem();
		const result = system.addPlayer(new Player("cara", "Cara", 4), 5);

		expect(result.ok).to.equal(true);
		expect(system.getTotalVotes()).to.equal(9);
		expect(system.getPlayers().has("cara")).to.equal(true);
	});

	test("rejects a duplicate id without changing the system", () => {
		const system = sampleSystem();
		const result = system.addPlayer(new Player("alice", "Another Alice", 4));

		expect(result).to.deep.equal({ ok: false, error: "A VotingSystem must not contain duplicate Player ids" });
		expect(system.getTotalVotes()).to.equal(5);
		expect(system.getPlayers().size).to.equal(2);
	});

	test("rejects an addition that would invalidate the quota without mutating state", () => {
		const system = sampleSystem();
		const result = system.addPlayer(new Player("cara", "Cara", 4), 3, 0);

		expect(result.ok).to.equal(false);
		expect(system.getTotalVotes()).to.equal(5);
		expect(system.getPlayers().has("cara")).to.equal(false);
	});

	test("removes a player and updates total votes using valid new settings", () => {
		const system = new VotingSystem([
			new Player("alice", "Alice", 3),
			new Player("bob", "Bob", 2),
			new Player("cara", "Cara", 4),
		], 6, 2);
		const result = system.removePlayer("cara", 3, 1);

		expect(result.ok).to.equal(true);
		expect(system.getTotalVotes()).to.equal(5);
		expect(system.getPlayers().has("cara")).to.equal(false);
		expect(system.getQuota()).to.equal(3);
	});

	test("rejects removing an unknown player", () => {
		const system = sampleSystem();
		const result = system.removePlayer("nobody");

		expect(result).to.deep.equal({ ok: false, error: "Player not present in the VotingSystem" });
		expect(system.getTotalVotes()).to.equal(5);
	});

	test("removing the last player returns the system to its empty state", () => {
		const system = new VotingSystem([new Player("alice", "Alice", 1)]);
		const result = system.removePlayer("alice");

		expect(result.ok).to.equal(true);
		expect(system.getPlayers().size).to.equal(0);
		expect(system.getTotalVotes()).to.equal(0);
		expect(system.getQuota()).to.equal(0);
		expect(system.getQuorum()).to.equal(0);
	});

	test("changes player name without changing total votes", () => {
		const system = sampleSystem();
		const result = system.changePlayer("alice", undefined, "Alicia");
		const playerResult = system.getPlayer("alice");

		expect(result.ok).to.equal(true);
		expect(playerResult.ok).to.equal(true);
		if (playerResult.ok) expect(playerResult.value.getName()).to.equal("Alicia");
		expect(system.getTotalVotes()).to.equal(5);
	});

	test("changes player weight and updates total votes", () => {
		const system = sampleSystem();
		const result = system.changePlayer("alice", 4, undefined, 4);
		const playerResult = system.getPlayer("alice");

		expect(result.ok).to.equal(true);
		expect(playerResult.ok).to.equal(true);
		if (playerResult.ok) expect(playerResult.value.getWeight()).to.equal(4);
		expect(system.getTotalVotes()).to.equal(6);
	});

	test("rejects an invalid weight change without changing the system", () => {
		const system = sampleSystem();
		const result = system.changePlayer("alice", -1);
		const playerResult = system.getPlayer("alice");

		expect(result.ok).to.equal(false);
		expect(playerResult.ok).to.equal(true);
		if (playerResult.ok) expect(playerResult.value.getWeight()).to.equal(3);
		expect(system.getTotalVotes()).to.equal(5);
	});

	test("rejects changing an unknown player", () => {
		const result = sampleSystem().changePlayer("nobody", 2);

		expect(result).to.deep.equal({ ok: false, error: "Player not present in the VotingSystem" });
	});

	test("adds the first player to an empty system", () => {
		const system = new VotingSystem([]);
		const result = system.addPlayer(new Player("alice", "Alice", 3));

		expect(result.ok).to.equal(true);
		expect(system.getTotalVotes()).to.equal(3);
		expect(system.getQuota()).to.equal(2);
		expect(system.getPlayers().size).to.equal(1);
	});
});

describe("VotingSystem lookup and derived operations", () => {
	test("returns a player by id", () => {
		const result = sampleSystem().getPlayer("alice");

		expect(result.ok).to.equal(true);
		if (result.ok) {
			expect(result.value.getName()).to.equal("Alice");
			expect(result.value.getWeight()).to.equal(3);
		}
	});

	test("returns an error for an unknown player lookup", () => {
		expect(sampleSystem().getPlayer("nobody")).to.deep.equal({
			ok: false,
			error: "Player not present in the VotingSystem",
		});
	});

	test("calculates vote shares", () => {
		const system = sampleSystem();

		expect(system.getVoteShare("alice")).to.deep.equal({ ok: true, value: "60.0" });
		expect(system.getVoteShare("bob")).to.deep.equal({ ok: true, value: "40.0" });
	});

	test("reports an error for an unknown player's vote share", () => {
		expect(sampleSystem().getVoteShare("nobody")).to.deep.equal({
			ok: false,
			error: "Player not present in the VotingSystem",
		});
	});

	test("identifies a dictator and a non-dictator", () => {
		const system = sampleSystem();

		expect(system.isDictator("alice")).to.deep.equal({ ok: true, value: true });
		expect(system.isDictator("bob")).to.deep.equal({ ok: true, value: false });
	});

	test("reports an error for an unknown player's dictator status", () => {
		expect(sampleSystem().isDictator("nobody")).to.deep.equal({
			ok: false,
			error: "Player not present in the VotingSystem",
		});
	});
});

describe("VotingSystem.runVote with plurality", () => {
	test("selects the option with the greatest weighted first-choice total", () => {
		const system = sampleSystem();
		const ballots = new Map([
			["alice", ["apple", "banana"]],
			["bob", ["banana", "apple"]],
		]);

		expect(system.runVote("plurality", ballots, ["apple", "banana"])).to.deep.equal({ ok: true, value: "apple" });
	});

	test("does not count lower-ranked choices", () => {
		const system = sampleSystem();
		const ballots = new Map([
			["alice", ["apple", "banana", "cherry"]],
			["bob", ["banana", "apple", "cherry"]],
		]);

		expect(system.runVote("plurality", ballots, ["apple", "banana", "cherry"])).to.deep.equal({ ok: true, value: "apple" });
	});

	test("returns an error when the leading options tie", () => {
		const system = new VotingSystem([
			new Player("alice", "Alice", 2),
			new Player("bob", "Bob", 2),
		]);
		const ballots = new Map([
			["alice", ["apple", "banana"]],
			["bob", ["banana", "apple"]],
		]);

		expect(system.runVote("plurality", ballots, ["apple", "banana"])).to.deep.equal({ ok: false, error: "Tie" });
	});

	test("detects a tie even when a lower tally is between the tied options", () => {
		const system = new VotingSystem([
			new Player("alice", "Alice", 5),
			new Player("bob", "Bob", 2),
			new Player("cara", "Cara", 5),
		]);
		const ballots = new Map([
			["alice", ["apple", "banana", "cherry"]],
			["bob", ["banana", "apple", "cherry"]],
			["cara", ["cherry", "banana", "apple"]],
		]);

		expect(system.runVote("plurality", ballots, ["apple", "banana", "cherry"])).to.deep.equal({
			ok: false,
			error: "Tie",
		});
	});

	test("returns an error for a ballot that does not rank exactly the allowed choices", () => {
		const system = sampleSystem();
		const ballots = new Map([
			["alice", ["apple", "banana"]],
		]);

		expect(system.runVote("plurality", ballots, ["apple", "banana", "cherry"])).to.deep.equal({
			ok: false,
			error: "Invalid ballot found",
		});
	});

	test("returns an error when a ballot belongs to an unknown player", () => {
		const system = sampleSystem();
		const ballots = new Map([["unknown", ["apple", "banana"]]]);

		expect(system.runVote("plurality", ballots, ["apple", "banana"])).to.deep.equal({
			ok: false,
			error: "Player not present in the VotingSystem",
		});
	});

	test("returns an error when quorum is not met", () => {
		const system = new VotingSystem([
			new Player("alice", "Alice", 3),
			new Player("bob", "Bob", 2),
		], 3, 4);
		const ballots = new Map([["alice", ["apple", "banana"]]]);

		expect(system.runVote("plurality", ballots, ["apple", "banana"])).to.deep.equal({
			ok: false,
			error: "Quorum not met: submitted voting power is below quorum",
		});
	});

	test("enforces quorum before selecting a voting method", () => {
		const system = new VotingSystem([
			new Player("alice", "Alice", 3),
			new Player("bob", "Bob", 2),
		], 3, 4);
		const ballots = new Map([["alice", ["apple", "banana"]]]);

		expect(system.runVote("borda", ballots, ["apple", "banana"])).to.deep.equal({
			ok: false,
			error: "Quorum not met: submitted voting power is below quorum",
		});
	});

	test("requires the winner to meet quota for exactly two choices", () => {
		const system = new VotingSystem([
			new Player("alice", "Alice", 3),
			new Player("bob", "Bob", 2),
		], 4);
		const ballots = new Map([
			["alice", ["yes", "no"]],
			["bob", ["no", "yes"]],
		]);

		expect(system.runVote("plurality", ballots, ["yes", "no"])).to.deep.equal({
			ok: false,
			error: "Quota not met",
		});
	});

	test("does not apply the two-choice quota rule to three choices", () => {
		const system = new VotingSystem([
			new Player("alice", "Alice", 3),
			new Player("bob", "Bob", 2),
		], 4);
		const ballots = new Map([
			["alice", ["apple", "banana", "cherry"]],
			["bob", ["banana", "apple", "cherry"]],
		]);

		expect(system.runVote("plurality", ballots, ["apple", "banana", "cherry"])).to.deep.equal({
			ok: true,
			value: "apple",
		});
	});

	test("returns an error when no ballots are submitted", () => {
		const system = sampleSystem();

		expect(system.runVote("plurality", new Map(), ["apple", "banana"])).to.deep.equal({
			ok: false,
			error: "No ballots to count",
		});
	});

	test("returns an error for a voting method that is not implemented", () => {
		const system = sampleSystem();
		const ballots = new Map([["alice", ["apple", "banana"]]]);

		expect(system.runVote("borda", ballots, ["apple", "banana"])).to.deep.equal({
			ok: false,
			error: "Voting method is not implemented: borda",
		});
	});
});