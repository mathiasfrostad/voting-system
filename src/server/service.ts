import { readJsonFile, writeJsonFile } from "./persistence";
import { Player, VotingSystem } from "../voting-systems.model";
import { err, ok, Result } from "../result";

/**
 * The state your handlers work on. Every handler receives this state.
 *
 * The current voting system and the persistence operations shared by handlers.
 */
export type AppService = {
	votingSystem: VotingSystem;
	savePath: string;
	save: () => Promise<Result<void, string>>;
	load: () => Promise<Result<void, string>>;
};

/**
 * Builds the service and restores the voting system from disk. A missing save
 * file starts empty; invalid saved data is reported and leaves it empty.
 *
 * @param savePath the JSON file path (injectable for tests)
 * @returns the service handlers will be given
 */
export async function startService(savePath: string = "data/voting-system.json"): Promise<AppService> {

	const service: AppService = {
		votingSystem: new VotingSystem([]),
    	savePath,
    	save: async (): Promise<Result<void, string>> => {
			const data = {
				players: [...service.votingSystem.getPlayers().values()].map((player) => ({
					id: player.getId(),
					name: player.getName(),
					weight: player.getWeight(),
				})),
				quota: service.votingSystem.getQuota(),
				quorum: service.votingSystem.getQuorum(),
			};
			return writeJsonFile(service.savePath, data);
		},

    	load: async (): Promise<Result<void, string>> => {
 			const result = await readJsonFile(service.savePath);
			if (!result.ok) {
				return err(result.error);
			}
			if (result.value === undefined) {
				return ok(undefined);
			}
			const loadedData = result.value;
			if (!isRecord(loadedData)) {
				return err("Save file must contain an object");
			}
			const savedPlayers = loadedData.players;
			const quota = loadedData.quota;
			const quorum = loadedData.quorum;
			if (!Array.isArray(savedPlayers)) {
				return err("Save file players must be an array");
			}
			if (typeof quota !== "number" || !Number.isInteger(quota)) {
				return err("Save file quota must be a whole number");
			}
			if (typeof quorum !== "number" || !Number.isInteger(quorum)) {
				return err("Save file quorum must be a whole number");
			}

			try {
				const players: Player[] = [];

				for (const savedPlayer of savedPlayers) {
					if (
						!isRecord(savedPlayer)
						|| typeof savedPlayer.id !== "string"
						|| typeof savedPlayer.name !== "string"
						|| typeof savedPlayer.weight !== "number"
						|| !Number.isInteger(savedPlayer.weight)
					) {
						return err("Save file contains an invalid player");
					}

					players.push(new Player(
						savedPlayer.id,
						savedPlayer.name,
						savedPlayer.weight,
					));
				}
				const restoredSystem = new VotingSystem(players, quota, quorum);
				service.votingSystem = restoredSystem;

				return ok(undefined);
			} catch (error) {
				return err("Save file violates voting-system rules: " + String(error));
			}
		},
	};

	const loadResult = await service.load();
	if (!loadResult.ok) {
		process.stderr.write("Could not restore voting system: " + loadResult.error + "\n");
	}

	return service;
}

// helper to ensure that loadedData is a Record<string, unknown>
function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
