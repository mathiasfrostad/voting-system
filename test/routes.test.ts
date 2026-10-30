import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, test } from "vitest";
import { dispatch } from "../src/server/framework/router";
import { routes } from "../src/server/routes";
import { startService, type AppService } from "../src/server/service";

const temporaryDirectories: string[] = [];

async function newService(): Promise<AppService> {
	const directory = await mkdtemp(join(tmpdir(), "voting-routes-"));
	temporaryDirectories.push(directory);
	return startService(join(directory, "state.json"));
}

afterEach(async () => {
	await Promise.all(temporaryDirectories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

async function call(service: AppService, method: "GET" | "POST" | "PUT" | "DELETE", path: string, body?: unknown) {
	return dispatch(routes, service, method, path, body);
}

async function addAliceAndBob(service: AppService): Promise<void> {
	await call(service, "POST", "/players", { id: "alice", name: "Alice", weight: 3 });
	await call(service, "POST", "/players", { id: "bob", name: "Bob", weight: 2, quota: 3 });
}

describe("Story 1: create and edit the singleton voting system", () => {
	test("starts with an empty system, adds players, changes settings, updates, and removes players", async () => {
		const service = await newService();
		expect((await call(service, "GET", "/system")).body).to.deep.equal({ totalVotes: 0, quota: 0, quorum: 0, players: [] });

		const addAlice = await call(service, "POST", "/players", { id: "alice", name: "Alice", weight: 2 });
		expect(addAlice.status).to.equal(201);
		const addBob = await call(service, "POST", "/players", { id: "bob", name: "Bob", weight: 3, quota: 4 });
		expect(addBob.status).to.equal(201);
		const settingResult = await call(service, "PUT", "/system/settings", { quota: 4, quorum: 3 });
		expect(settingResult.status).to.equal(200);
		const updateResult = await call(service, "PUT", "/players/alice", { name: "Alicia", weight: 3, quota: 4, quorum: 3 });
		expect(updateResult.status).to.equal(200);
		expect(updateResult.body).to.deep.equal({ id: "alice", name: "Alicia", weight: 3 });
		const deleteResult = await call(service, "DELETE", "/players/bob?quota=2&quorum=0");
		expect(deleteResult.status).to.equal(200);
		expect((await call(service, "GET", "/system")).body).to.deep.equal({
			totalVotes: 3,
			quota: 2,
			quorum: 0,
			players: [{ id: "alice", name: "Alicia", weight: 3 }],
		});
	});

	test("returns client errors for malformed input, duplicate IDs, and invalid settings", async () => {
		const service = await newService();
		expect((await call(service, "POST", "/players", { id: "alice", name: "Alice", weight: 0 })).status).to.equal(400);
		await addAliceAndBob(service);
		const duplicate = await call(service, "POST", "/players", { id: "alice", name: "Other", weight: 1 });
		expect(duplicate.status).to.equal(409);
		expect(duplicate.body).to.have.property("error");
		const invalidSettings = await call(service, "PUT", "/system/settings", { quota: 1, quorum: 0 });
		expect(invalidSettings.status).to.equal(400);
		expect(invalidSettings.body).to.have.property("error");
	});
});

describe("Story 2: view players and system settings", () => {
	test("returns the singleton, player list, and one player", async () => {
		const service = await newService();
		await addAliceAndBob(service);

		expect((await call(service, "GET", "/system")).body).to.deep.equal({
			totalVotes: 5,
			quota: 3,
			quorum: 0,
			players: [
				{ id: "alice", name: "Alice", weight: 3 },
				{ id: "bob", name: "Bob", weight: 2 },
			],
		});
		expect((await call(service, "GET", "/players")).status).to.equal(200);
		expect((await call(service, "GET", "/players/alice")).body).to.deep.equal({ id: "alice", name: "Alice", weight: 3 });
	});

	test("returns 404 with error body for an unknown player", async () => {
		const response = await call(await newService(), "GET", "/players/missing");
		expect(response.status).to.equal(404);
		expect(response.body).to.have.property("error").that.is.a("string");
	});
});

describe("Story 3: vote share and dictator check", () => {
	test("returns vote share and dictator status", async () => {
		const service = await newService();
		await addAliceAndBob(service);
		expect((await call(service, "GET", "/players/alice/share")).body).to.deep.equal({ id: "alice", share: "60.0" });
		expect((await call(service, "GET", "/players/alice/dictator")).body).to.deep.equal({ id: "alice", dictator: true });
		expect((await call(service, "GET", "/players/bob/dictator")).body).to.deep.equal({ id: "bob", dictator: false });
	});

	test("returns 404 with error body for unknown-player derived operations", async () => {
		const service = await newService();
		const share = await call(service, "GET", "/players/missing/share");
		const dictator = await call(service, "GET", "/players/missing/dictator");
		expect(share.status).to.equal(404);
		expect(share.body).to.have.property("error");
		expect(dictator.status).to.equal(404);
		expect(dictator.body).to.have.property("error");
	});
});

describe("Story 4: run plurality election", () => {
	test("returns the weighted first-choice winner", async () => {
		const service = await newService();
		await addAliceAndBob(service);
		const response = await call(service, "POST", "/elections", {
			method: "plurality",
			ballots: { alice: ["apple", "banana"], bob: ["banana", "apple"] },
			allowedChoices: ["apple", "banana"],
		});
		expect(response.status).to.equal(200);
		expect(response.body).to.deep.equal({ winner: "apple" });
	});

	test("returns 4xx errors for malformed ballots, ties, quota, quorum, and unknown voters", async () => {
		const service = await newService();
		await addAliceAndBob(service);
		const malformed = await call(service, "POST", "/elections", { method: "plurality", ballots: [], allowedChoices: [] });
		expect(malformed.status).to.equal(400);
		const unknown = await call(service, "POST", "/elections", {
			method: "plurality", ballots: { ghost: ["yes", "no"] }, allowedChoices: ["yes", "no"],
		});
		expect(unknown.status).to.equal(400);
		const tieSystem = await newService();
		await call(tieSystem, "POST", "/players", { id: "one", name: "One", weight: 2 });
		await call(tieSystem, "POST", "/players", { id: "two", name: "Two", weight: 2 });
		const tie = await call(tieSystem, "POST", "/elections", {
			method: "plurality", ballots: { one: ["yes", "no"], two: ["no", "yes"] }, allowedChoices: ["yes", "no"],
		});
		expect(tie.status).to.equal(400);
		expect(tie.body).to.have.property("error");
		await call(service, "PUT", "/system/settings", { quota: 4, quorum: 0 });
		const quotaFailure = await call(service, "POST", "/elections", {
			method: "plurality", ballots: { alice: ["yes", "no"], bob: ["no", "yes"] }, allowedChoices: ["yes", "no"],
		});
		expect(quotaFailure.status).to.equal(400);

		await call(service, "PUT", "/system/settings", { quota: 3, quorum: 4 });
		const quorum = await call(service, "POST", "/elections", {
			method: "plurality", ballots: { alice: ["yes", "no"] }, allowedChoices: ["yes", "no"],
		});
		expect(quorum.status).to.equal(400);
		expect(quorum.body).to.have.property("error");
	});
});

describe("Story 5: save state after changes", () => {
	test("persists an accepted route mutation and restores it in a fresh service", async () => {
		const service = await newService();
		expect((await call(service, "POST", "/players", { id: "alice", name: "Alice", weight: 3 })).status).to.equal(201);
		expect((await call(service, "POST", "/players", { id: "bob", name: "Bob", weight: 2, quota: 4 })).status).to.equal(201);
		expect((await call(service, "PUT", "/system/settings", { quota: 4, quorum: 2 })).status).to.equal(200);
		expect((await call(service, "PUT", "/players/alice", { name: "Alicia" })).status).to.equal(200);
		expect((await call(service, "DELETE", "/players/bob?quota=3&quorum=2")).status).to.equal(200);

		const restored = await startService(service.savePath);
		expect((await call(restored, "GET", "/system")).body).to.deep.equal({
			totalVotes: 3,
			quota: 3,
			quorum: 2,
			players: [{ id: "alice", name: "Alicia", weight: 3 }],
		});
	});

	test("returns 500 and rolls back an accepted mutation when saving fails", async () => {
		const directory = await mkdtemp(join(tmpdir(), "voting-routes-blocked-"));
		temporaryDirectories.push(directory);
		const blockedPath = join(directory, "file-as-parent");
		await writeFile(blockedPath, "blocked", "utf8");
		const service = await startService(join(blockedPath, "state.json"));

		const response = await call(service, "POST", "/players", { id: "alice", name: "Alice", weight: 3 });
		expect(response.status).to.equal(500);
		expect(response.body).to.have.property("error");
		expect((await call(service, "GET", "/players")).body).to.deep.equal([]);
	});
});

describe("Story 6: restore state on startup", () => {
	test("loads persisted settings and players; bad files are refused", async () => {
		const service = await newService();
		await addAliceAndBob(service);
		await call(service, "PUT", "/system/settings", { quota: 4, quorum: 2 });
		await service.save();
		const restored = await startService(service.savePath);
		expect((await call(restored, "GET", "/system")).body).to.deep.equal({
			totalVotes: 5,
			quota: 4,
			quorum: 2,
			players: [
				{ id: "alice", name: "Alice", weight: 3 },
				{ id: "bob", name: "Bob", weight: 2 },
			],
		});

		const malformedPath = join(service.savePath, "..", "bad.json");
		await writeFile(malformedPath, "invalid JSON", "utf8");
		const malformedService = await startService(malformedPath);
		expect((await call(malformedService, "GET", "/system")).body).to.deep.equal({
			totalVotes: 0, quota: 0, quorum: 0, players: [],
		});
	});

	test("restores empty state when the save path does not exist", async () => {
		const service = await newService();
		expect((await call(service, "GET", "/system")).body).to.deep.equal({ totalVotes: 0, quota: 0, quorum: 0, players: [] });
	});
});