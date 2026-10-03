import { describe, expect, test } from "vitest";
import { unwrap } from "../src/result";
import {
    type Choice,
    type Choices,
    type Player,
    makePlayer,
    makeVotingSystem,
    addPlayer,
    changePlayer,
    removePlayer,
    runVote,
} from "../src/systems";

const QUOTA_ERROR = "Quota must be a whole number, less than the total votes, and more than half of the total votes";
const QUORUM_ERROR = "Quorum must be a whole number, from 0 up to the total votes of the system";
const DUPLICATE_ERROR = "A VotingSystem must not contain duplicate Player ids";
const NOT_PRESENT_ERROR = "Player not present in the VotingSystem";
const EMPTY_ERROR = "A VotingSystem must contain at least 1 Player";
const WEIGHT_ERROR = "A Player's weight must be > 0";
const WHOLE_ERROR = "A Player's weight must be a whole number";
const UNKNOWN_ERROR = "Preference table includes a Player not present in the VotingSystem";
const UNLISTED_ERROR = "A ballot's first choice is not listed in the allowed choices";
const QUORUM_NOT_MET_ERROR = "Quorum not met: the submitted voting power is below quorum";
const NO_VOTES_ERROR = "No valid votes: no ballot contains a first choice";
const TIE_ERROR = "No single winner: the top options are tied";
const WARN_MISSING = "Not all players submitted ballots; proceeding with the ballots cast";
const WARN_INCOMPLETE = "A ballot does not rank all allowed options; only its first choice counts";
const WARN_EMPTY = "A ballot has no first choice and is ignored";

function freshPlayers(): { p1: Player; p2: Player } {
    return {
        p1: unwrap(makePlayer(1, "Alice", 3)),
        p2: unwrap(makePlayer(2, "Bob", 2)),
    };
}

describe("makePlayer", () => {
    test("normal case", () =>
        expect(makePlayer(1, "p1", 1)).toEqual({
            ok: true,
            value: { id: 1, name: "p1", weight: 1 },
        }),
    );
    test("0 case", () =>
        expect(makePlayer(2, "p1", 0)).toEqual({ ok: false, error: WEIGHT_ERROR }),
    );
    test("-1 case", () =>
        expect(makePlayer(3, "p1", -1)).toEqual({ ok: false, error: WEIGHT_ERROR }),
    );
    test("non-integer weight", () =>
        expect(makePlayer(4, "p1", 1.5)).toEqual({ ok: false, error: WHOLE_ERROR }),
    );
});

describe("makeVotingSystem", () => {
    test("defaults: total, quota just above half, quorum 0", () => {
        const { p1, p2 } = freshPlayers();
        const result = makeVotingSystem([p1, p2]);
        expect(result.ok).toBe(true);
        const system = unwrap(result);
        expect(system.totalVotes).toBe(5);
        expect(system.quota).toBe(3);
        expect(system.quorum).toBe(0);
        expect(system.players.size).toBe(2);
    });
    test("explicit valid quota and quorum", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2], 4, 2));
        expect(system.quota).toBe(4);
        expect(system.quorum).toBe(2);
    });
    test("empty roster errors", () =>
        expect(makeVotingSystem([])).toEqual({ ok: false, error: EMPTY_ERROR }),
    );
    test("duplicate ids error", () => {
        const { p1 } = freshPlayers();
        const dupe = unwrap(makePlayer(1, "Cara", 4));
        expect(makeVotingSystem([p1, dupe])).toEqual({ ok: false, error: DUPLICATE_ERROR });
    });
    test("quota too low errors", () => {
        const { p1, p2 } = freshPlayers();
        expect(makeVotingSystem([p1, p2], 1, 0)).toEqual({ ok: false, error: QUOTA_ERROR });
    });
    test("quota above total errors", () => {
        const { p1, p2 } = freshPlayers();
        expect(makeVotingSystem([p1, p2], 6, 0)).toEqual({ ok: false, error: QUOTA_ERROR });
    });
    test("quorum out of range errors", () => {
        const { p1, p2 } = freshPlayers();
        expect(makeVotingSystem([p1, p2], 3, -1)).toEqual({ ok: false, error: QUORUM_ERROR });
        expect(makeVotingSystem([p1, p2], 3, 6)).toEqual({ ok: false, error: QUORUM_ERROR });
    });
});

describe("addPlayer", () => {
    test("adds a player, keeping quota when it stays valid", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2], 5, 0));
        const p3 = unwrap(makePlayer(3, "Cara", 1));
        expect(addPlayer(p3, system)).toEqual({ ok: true, value: undefined });
        expect(system.players.size).toBe(3);
        expect(system.totalVotes).toBe(6);
        expect(system.quota).toBe(5);
    });
    test("adds a player with a new quota when the old one would break", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2]));
        const p3 = unwrap(makePlayer(3, "Cara", 4));
        expect(addPlayer(p3, system, 6)).toEqual({ ok: true, value: undefined });
        expect(system.totalVotes).toBe(9);
        expect(system.quota).toBe(6);
    });
    test("duplicate id errors", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2], 5, 0));
        const dupe = unwrap(makePlayer(1, "Dave", 1));
        expect(addPlayer(dupe, system)).toEqual({ ok: false, error: DUPLICATE_ERROR });
        expect(system.players.size).toBe(2);
    });
    test("errors when the unchanged quota would break", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2]));
        const p3 = unwrap(makePlayer(3, "Cara", 4));
        expect(addPlayer(p3, system)).toEqual({ ok: false, error: QUOTA_ERROR });
        expect(system.players.size).toBe(2);
        expect(system.totalVotes).toBe(5);
    });
    test("invalid newQuota errors", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2], 5, 0));
        const p3 = unwrap(makePlayer(3, "Cara", 1));
        expect(addPlayer(p3, system, 1)).toEqual({ ok: false, error: QUOTA_ERROR });
    });
    test("invalid newQuorum errors", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2], 5, 0));
        const p3 = unwrap(makePlayer(3, "Cara", 1));
        expect(addPlayer(p3, system, undefined, 99)).toEqual({ ok: false, error: QUORUM_ERROR });
    });
});

describe("changePlayer", () => {
    test("changes a name", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2]));
        expect(changePlayer(1, system, "Alicia")).toEqual({ ok: true, value: undefined });
        expect(system.players.get(1)?.name).toBe("Alicia");
        expect(system.totalVotes).toBe(5);
    });
    test("changes a weight and updates the total", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2]));
        expect(changePlayer(2, system, undefined, 1)).toEqual({ ok: true, value: undefined });
        expect(system.players.get(2)?.weight).toBe(1);
        expect(system.totalVotes).toBe(4);
    });
    test("changes a weight with a new quota when needed", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2]));
        expect(changePlayer(2, system, undefined, 5, 5)).toEqual({ ok: true, value: undefined });
        expect(system.totalVotes).toBe(8);
        expect(system.quota).toBe(5);
    });
    test("zero weight errors", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2]));
        expect(changePlayer(1, system, undefined, 0)).toEqual({ ok: false, error: WEIGHT_ERROR });
        expect(system.players.get(1)?.weight).toBe(3);
    });
    test("negative weight errors", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2]));
        expect(changePlayer(1, system, undefined, -2)).toEqual({ ok: false, error: WEIGHT_ERROR });
    });
    test("non-integer weight errors", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2]));
        expect(changePlayer(1, system, undefined, 1.5)).toEqual({ ok: false, error: WHOLE_ERROR });
    });
    test("unknown id errors", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2]));
        expect(changePlayer(99, system, "Ghost")).toEqual({ ok: false, error: NOT_PRESENT_ERROR });
    });
    test("errors when the unchanged quota would break", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2]));
        expect(changePlayer(2, system, undefined, 5)).toEqual({ ok: false, error: QUOTA_ERROR });
        expect(system.players.get(2)?.weight).toBe(2);
        expect(system.totalVotes).toBe(5);
    });
});

describe("removePlayer", () => {
    test("removes a player and updates the total", () => {
        const { p1, p2 } = freshPlayers();
        const p3 = unwrap(makePlayer(3, "Cara", 4));
        const system = unwrap(makeVotingSystem([p1, p2, p3]));
        expect(system.totalVotes).toBe(9);
        expect(removePlayer(3, system)).toEqual({ ok: true, value: undefined });
        expect(system.players.size).toBe(2);
        expect(system.totalVotes).toBe(5);
        expect(system.players.has(3)).toBe(false);
    });
    test("unknown id errors", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2]));
        expect(removePlayer(99, system)).toEqual({ ok: false, error: NOT_PRESENT_ERROR });
    });
    test("removing the last player errors", () => {
        const solo = unwrap(makePlayer(1, "Solo", 2));
        const system = unwrap(makeVotingSystem([solo]));
        expect(removePlayer(1, system)).toEqual({ ok: false, error: EMPTY_ERROR });
        expect(system.players.size).toBe(1);
    });
    test("errors when the unchanged quota would break", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2], 5, 0));
        expect(removePlayer(2, system)).toEqual({ ok: false, error: QUOTA_ERROR });
        expect(system.players.size).toBe(2);
    });
    test("removes with a new quota when needed", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2], 5, 0));
        expect(removePlayer(2, system, 2)).toEqual({ ok: true, value: undefined });
        expect(system.totalVotes).toBe(3);
        expect(system.quota).toBe(2);
    });
});

describe("runVote", () => {
    test("plurality winner counts only first choices with weights", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2]));
        const choices: Choices = new Map([
            [1, ["apple", "banana"]],
            [2, ["banana", "apple"]],
        ]);
        expect(runVote(system, choices, ["apple", "banana"])).toEqual({
            ok: true,
            value: "apple",
        });
    });
    test("lower ranks are ignored, even unlisted ones", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2]));
        const choices: Choices = new Map([
            [1, ["apple", "banana", "durian"]],
            [2, ["banana", "apple"]],
        ]);
        expect(runVote(system, choices, ["apple", "banana"])).toEqual({
            ok: true,
            value: "apple",
        });
    });
    test("heavier voter outweighs two lighter voters", () => {
        const dan = unwrap(makePlayer(1, "Dan", 5));
        const erin = unwrap(makePlayer(2, "Erin", 2));
        const finn = unwrap(makePlayer(3, "Finn", 2));
        const system = unwrap(makeVotingSystem([dan, erin, finn]));
        const choices: Choices = new Map([
            [1, ["apple", "banana"]],
            [2, ["banana", "apple"]],
            [3, ["banana", "apple"]],
        ]);
        expect(runVote(system, choices, ["apple", "banana"])).toEqual({
            ok: true,
            value: "apple",
        });
    });
    test("incomplete sheet warns but its first choice still counts", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2]));
        const choices: Choices = new Map([
            [1, ["apple", "banana"]],
            [2, ["banana", "apple"]],
        ]);
        expect(runVote(system, choices, ["apple", "banana", "cherry"])).toEqual({
            ok: true,
            value: "apple",
            warning: WARN_INCOMPLETE,
        });
    });
    test("table missing players warns but the vote continues", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2]));
        const choices: Choices = new Map([[1, ["apple", "banana"]]]);
        expect(runVote(system, choices, ["apple", "banana"])).toEqual({
            ok: true,
            value: "apple",
            warning: WARN_MISSING,
        });
    });
    test("empty ballot warns, is ignored in the tally, but counts toward quorum", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2], 3, 5));
        const choices: Choices = new Map([
            [1, ["apple", "banana"]],
            [2, []],
        ]);
        expect(runVote(system, choices, ["apple", "banana"])).toEqual({
            ok: true,
            value: "apple",
            warning: WARN_EMPTY,
        });
    });
    test("missing players takes precedence when several warnings apply", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2]));
        const choices: Choices = new Map([[1, ["apple"]]]);
        expect(runVote(system, choices, ["apple", "banana", "cherry"])).toEqual({
            ok: true,
            value: "apple",
            warning: WARN_MISSING,
        });
    });
    test("quorum not met errors", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2], 3, 4));
        const choices: Choices = new Map([[2, ["banana", "apple"]]]);
        expect(runVote(system, choices, ["apple", "banana"])).toEqual({
            ok: false,
            error: QUORUM_NOT_MET_ERROR,
        });
    });
    test("unknown player errors", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2]));
        const choices: Choices = new Map([
            [1, ["apple", "banana"]],
            [99, ["banana", "apple"]],
        ]);
        expect(runVote(system, choices, ["apple", "banana"])).toEqual({
            ok: false,
            error: UNKNOWN_ERROR,
        });
    });
    test("unlisted first choice errors", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2]));
        const choices: Choices = new Map([
            [1, ["durian", "apple"]],
            [2, ["banana", "apple"]],
        ]);
        expect(runVote(system, choices, ["apple", "banana"])).toEqual({
            ok: false,
            error: UNLISTED_ERROR,
        });
    });
    test("tied top options error with no winner", () => {
        const g1 = unwrap(makePlayer(1, "Gail", 2));
        const g2 = unwrap(makePlayer(2, "Hank", 2));
        const system = unwrap(makeVotingSystem([g1, g2]));
        const choices: Choices = new Map([
            [1, ["apple", "banana"]],
            [2, ["banana", "apple"]],
        ]);
        expect(runVote(system, choices, ["apple", "banana"])).toEqual({
            ok: false,
            error: TIE_ERROR,
        });
    });
    test("all ballots empty errors", () => {
        const { p1, p2 } = freshPlayers();
        const system = unwrap(makeVotingSystem([p1, p2]));
        const allowed: Choice = ["apple", "banana"];
        const choices: Choices = new Map([
            [1, []],
            [2, []],
        ]);
        expect(runVote(system, choices, allowed)).toEqual({
            ok: false,
            error: NO_VOTES_ERROR,
        });
    });
});
