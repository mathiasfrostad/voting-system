import { afterEach, describe, expect, test, vi } from "vitest";
import { getVetoStatus, listPlayers } from "../src/client/api";

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("API client response validation", () => {
	test("rejects a successful response with the wrong body shape", async () => {
		vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ players: "not an array" }), { status: 200 })));

		const result = await listPlayers();

		expect(result).to.deep.equal({
			ok: false,
			error: "Server returned a response with an unexpected shape",
		});
	});

	test("keeps the API error message from a failed response", async () => {
		vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ error: "Player not present" }), { status: 404 })));

		const result = await getVetoStatus("missing");

		expect(result).to.deep.equal({ ok: false, error: "Player not present" });
	});
});