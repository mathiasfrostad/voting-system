import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, test } from "vitest";
import { Player, VotingSystem } from "../src/voting-systems.model";
import { startService } from "../src/server/service";

const temporaryDirectories: string[] = [];

async function createSavePath(): Promise<string> {
	const directory = await mkdtemp(join(tmpdir(), "voting-service-"));
	temporaryDirectories.push(directory);
	return join(directory, "voting-system.json");
}

afterEach(async () => {
	await Promise.all(temporaryDirectories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

describe("AppService persistence", () => {
	test("starts with an empty system when there is no save file", async () => {
		const service = await startService(await createSavePath());

		expect(service.votingSystem.getPlayers().size).to.equal(0);
		expect(service.votingSystem.getTotalVotes()).to.equal(0);
		expect(service.votingSystem.getQuota()).to.equal(0);
		expect(service.votingSystem.getQuorum()).to.equal(0);
	});

	test("saves a system and restores its players and settings on startup", async () => {
		const savePath = await createSavePath();
		const service = await startService(savePath);
		service.votingSystem = new VotingSystem([
			new Player("alice", "Alice", 3),
			new Player("bob", "Bob", 2),
		], 4, 2);

		const saveResult = await service.save();
		expect(saveResult.ok).to.equal(true);

		const restoredService = await startService(savePath);
		const restoredPlayers = [...restoredService.votingSystem.getPlayers().values()];
		expect(restoredPlayers.map((player) => ({
			id: player.getId(),
			name: player.getName(),
			weight: player.getWeight(),
		}))).to.deep.equal([
			{ id: "alice", name: "Alice", weight: 3 },
			{ id: "bob", name: "Bob", weight: 2 },
		]);
		expect(restoredService.votingSystem.getTotalVotes()).to.equal(5);
		expect(restoredService.votingSystem.getQuota()).to.equal(4);
		expect(restoredService.votingSystem.getQuorum()).to.equal(2);
	});

	test("saves and restores an empty voting system", async () => {
		const savePath = await createSavePath();
		const service = await startService(savePath);

		const saveResult = await service.save();
		expect(saveResult.ok).to.equal(true);

		const restoredService = await startService(savePath);
		expect(restoredService.votingSystem.getPlayers().size).to.equal(0);
		expect(restoredService.votingSystem.getTotalVotes()).to.equal(0);
		expect(restoredService.votingSystem.getQuota()).to.equal(0);
		expect(restoredService.votingSystem.getQuorum()).to.equal(0);
	});

	test("reports malformed JSON and leaves the service empty", async () => {
		const savePath = await createSavePath();
		await writeFile(savePath, "{ this is not JSON", "utf8");
		const service = await startService(savePath);

		const loadResult = await service.load();
		expect(loadResult.ok).to.equal(false);
		if (!loadResult.ok) {
			expect(loadResult.error).to.contain("not valid JSON");
		}
		expect(service.votingSystem.getPlayers().size).to.equal(0);
	});

	test("refuses saved data that violates the player invariant", async () => {
		const savePath = await createSavePath();
		await writeFile(savePath, JSON.stringify({
			players: [{ id: "alice", name: "Alice", weight: -1 }],
			quota: 1,
			quorum: 0,
		}), "utf8");
		const service = await startService(savePath);

		const loadResult = await service.load();
		expect(loadResult.ok).to.equal(false);
		expect(service.votingSystem.getPlayers().size).to.equal(0);
	});

	test("refuses an empty system with nonzero saved settings", async () => {
		const savePath = await createSavePath();
		await writeFile(savePath, JSON.stringify({ players: [], quota: 1, quorum: 0 }), "utf8");
		const service = await startService(savePath);

		const loadResult = await service.load();
		expect(loadResult.ok).to.equal(false);
		expect(service.votingSystem.getQuota()).to.equal(0);
		expect(service.votingSystem.getQuorum()).to.equal(0);
	});

	test("returns a failed result when the save path cannot be written", async () => {
		const savePath = await createSavePath();
		const blockedDirectory = join(dirname(savePath), "parent-is-a-file");
		await writeFile(blockedDirectory, "not a directory", "utf8");
		const service = await startService(join(blockedDirectory, "save.json"));
		service.votingSystem = new VotingSystem([new Player("alice", "Alice", 3)]);

		const saveResult = await service.save();
		expect(saveResult.ok).to.equal(false);
	});

	test("writes the agreed JSON data shape", async () => {
		const savePath = await createSavePath();
		const service = await startService(savePath);
		service.votingSystem = new VotingSystem([new Player("alice", "Alice", 3)]);

		await service.save();

		expect(JSON.parse(await readFile(savePath, "utf8"))).to.deep.equal({
			players: [{ id: "alice", name: "Alice", weight: 3 }],
			quota: 2,
			quorum: 0,
		});
	});
});