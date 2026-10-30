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
 */
export async function startService(): Promise<AppService> {
	const savePath = "data/voting-system.json";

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
			const loadedData = await readJsonFile(savePath);
			if (!loadedData.ok) {
				return err(loadedData.error);
			}
			if (loadedData.value === undefined) {
				return ok(undefined);
			}
			return ok(undefined);
		},
	};

	await service.load();

	return service;
}

// helper
function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
