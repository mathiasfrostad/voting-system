import { describe, expect, test } from "vitest";
import { makePlayer } from "../src/systems";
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