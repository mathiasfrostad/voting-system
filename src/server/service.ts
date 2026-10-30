import { readJsonFile, writeJsonFile } from "./persistence";
import { Player, VotingSystem } from "../voting-systems.model";
import { err, ok, Result } from "../result";

/**
 * The state your handlers work on. Every handler receives this state.
 *
 * Currently, just a name. In Phase 2, you can make it contain any model
 * elements you need to share across your system.
 */
export type AppService = {
	votingSystem: VotingSystem;
	savePath: string;
	save: () => Promise<Result<void, string>>;
	load: () => Promise<Result<void, string>>;
};

/**
 * Builds the service the server runs with. `start.ts` calls it
 * when the server is started. In Phase 2, load saved state from
 * disk here. Tests build their own AppService to control their state.
 *
 * @returns the service handlers will be given
 * 
 * json looks like this: 
 * {
 * 		"players": [
 * 			{ "id": "player1", "name": "Ben", "weight": 3 },
 * 			{ "id": "player2", "name": "Jack", "weight": 2 }
 * 		],
 * 		"quota": 3,
 * 		"quorum": 0
 * }
 * 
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
			const result = await readJsonFile(savePath);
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
			if (typeof quota !== "number") {
				return err("Save file quota must be a number");
			}
			if (typeof quorum !== "number") {
				return err("Save file quorum must be a number");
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

	await service.load();

	return service;
}

// helper to ensure that loadedData is a Record<string, unknown>
function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
