import { describe, expect, test } from "vitest";
import { type Player, makePlayer, makeVotingSystem } from "../src/systems";
import { ok } from "node:assert";

describe("makePlayer", () => {
    test(
        "normal case", 
        () => expect(makePlayer("p1", 1)).toEqual(
            { ok: true, value: { name: "p1", weight: 1 } }
        )
    );
    test(
        "0 case", 
        () => expect(makePlayer("p1", 0)).toEqual(
            { ok: false, error: "A Player's weight must be > 0" }
        )
    );
    test(
        "-1 case", 
        () => expect(makePlayer("p1", -1)).toEqual(
            { ok: false, error: "A Player's weight must be > 0" }
        )
    );
});

describe("makePlayer", () => {
    const p1: Player = makePlayer("p1", 1);
    const p2: Player = makePlayer("p2", 1);
    const p3: Player = makePlayer("p3", 1);
    const p4: Player = makePlayer("p4", 1);
    const p1dupe: Player = makePlayer("p1", 1);

    const array0 = [];
    const array1 = [p1,p2,p3,p4];
    const array2 = [p1,p2,p3,p1];
    const arrayDupe = [p1,p2,p3,p1dupe];
    test(
        "normal case", 
        () => expect(makeVotingSystem("p1", 1)).toEqual(
            { ok: true, value: { name: "p1", weight: 1 } }
        )
    );
});