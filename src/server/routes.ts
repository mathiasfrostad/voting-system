import { Player, VotingSystem, type Ballot, type SupportedMethods } from "../voting-systems.model";
import { type HttpRequest, type HttpResponse, type Route, respond } from "./framework/router";
import type { AppService } from "./service";

type RecordValue = Record<string, unknown>;

export const routes: Route<AppService>[] = [
	{ method: "GET", pattern: "/health", handler: getHealth },
	{ method: "GET", pattern: "/system", handler: getSystem },
	{ method: "PUT", pattern: "/system/settings", handler: updateSettings },
	{ method: "GET", pattern: "/players", handler: listPlayers },
	{ method: "POST", pattern: "/players", handler: createPlayer },
	{ method: "GET", pattern: "/players/:id", handler: getPlayer },
	{ method: "PUT", pattern: "/players/:id", handler: updatePlayer },
	{ method: "DELETE", pattern: "/players/:id", handler: deletePlayer },
	{ method: "GET", pattern: "/players/:id/share", handler: getVoteShare },
	{ method: "GET", pattern: "/players/:id/dictator", handler: getDictatorStatus },
	{ method: "POST", pattern: "/elections", handler: runElection },
];

export function getHealth(_request: HttpRequest, _service: AppService): HttpResponse {
	return respond(200, { ok: true, service: "voting-systems" });
}

function getSystem(_request: HttpRequest, service: AppService): HttpResponse {
	return respond(200, {
		totalVotes: service.votingSystem.getTotalVotes(),
		quota: service.votingSystem.getQuota(),
		quorum: service.votingSystem.getQuorum(),
		players: playerRecords(service),
	});
}

async function updateSettings(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	const body = request.body;
	if (!isRecord(body) || !isWholeNumber(body.quota) || !isWholeNumber(body.quorum)) {
		return fail(400, "body must be { quota: whole number, quorum: whole number }");
	}
	const previous = copySystem(service);
	const updated = service.votingSystem.changeSettings(body.quota, body.quorum);
	if (!updated.ok) return fail(400, updated.error);
	const saved = await saveOrRestore(service, previous);
	if (saved !== undefined) return saved;
	return respond(200, systemSettings(service));
}

function listPlayers(_request: HttpRequest, service: AppService): HttpResponse {
	return respond(200, playerRecords(service));
}

async function createPlayer(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	const body = request.body;
	if (!isRecord(body) || typeof body.id !== "string" || typeof body.name !== "string" || !isWholeNumber(body.weight)
		|| (body.quota !== undefined && !isWholeNumber(body.quota))
		|| (body.quorum !== undefined && !isWholeNumber(body.quorum))) {
		return fail(400, "body must be { id: string, name: string, weight: positive whole number, quota?: whole number, quorum?: whole number }");
	}
	let player: Player;
	try {
		player = new Player(body.id, body.name, body.weight);
	} catch (error) {
		return fail(400, messageOf(error));
	}
	const previous = copySystem(service);
	const result = service.votingSystem.addPlayer(player, body.quota as number | undefined, body.quorum as number | undefined);
	if (!result.ok) return fail(409, result.error);
	const saved = await saveOrRestore(service, previous);
	if (saved !== undefined) return saved;
	return respond(201, playerRecord(player));
}

function getPlayer(request: HttpRequest, service: AppService): HttpResponse {
	const result = service.votingSystem.getPlayer(request.params.id);
	return result.ok ? respond(200, playerRecord(result.value)) : fail(404, result.error);
}

async function updatePlayer(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	const body = request.body;
	if (!isRecord(body) || (body.name === undefined && body.weight === undefined)
		|| (body.quota !== undefined && !isWholeNumber(body.quota))
		|| (body.quorum !== undefined && !isWholeNumber(body.quorum))) {
		return fail(400, "body must include name and/or weight, with optional quota and quorum");
	}
	if (body.name !== undefined && typeof body.name !== "string") return fail(400, "name must be a string");
	if (body.weight !== undefined && !isWholeNumber(body.weight)) return fail(400, "weight must be a positive whole number");
	const existing = service.votingSystem.getPlayer(request.params.id);
	if (!existing.ok) return fail(404, existing.error);

	const previous = copySystem(service);
	const result = service.votingSystem.changePlayer(
		request.params.id,
		body.weight as number | undefined,
		body.name as string | undefined,
		body.quota as number | undefined,
		body.quorum as number | undefined,
	);
	if (!result.ok) return fail(400, result.error);
	const saved = await saveOrRestore(service, previous);
	if (saved !== undefined) return saved;
	const player = service.votingSystem.getPlayer(request.params.id);
	return player.ok ? respond(200, playerRecord(player.value)) : fail(404, player.error);
}

async function deletePlayer(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	const quota = parseOptionalWholeNumber(request.query.quota);
	const quorum = parseOptionalWholeNumber(request.query.quorum);
	if (quota.invalid || quorum.invalid) return fail(400, "quota and quorum query parameters must be whole numbers");
	if (!service.votingSystem.getPlayer(request.params.id).ok) return fail(404, "Player not present in the VotingSystem");
	const previous = copySystem(service);
	const result = service.votingSystem.removePlayer(request.params.id, quota.value, quorum.value);
	if (!result.ok) return fail(400, result.error);
	const saved = await saveOrRestore(service, previous);
	if (saved !== undefined) return saved;
	return respond(200, { id: request.params.id, removed: true });
}

function getVoteShare(request: HttpRequest, service: AppService): HttpResponse {
	const result = service.votingSystem.getVoteShare(request.params.id);
	return result.ok ? respond(200, { id: request.params.id, share: result.value }) : fail(404, result.error);
}

function getDictatorStatus(request: HttpRequest, service: AppService): HttpResponse {
	const result = service.votingSystem.isDictator(request.params.id);
	return result.ok ? respond(200, { id: request.params.id, dictator: result.value }) : fail(404, result.error);
}

function runElection(request: HttpRequest, service: AppService): HttpResponse {
	const body = request.body;
	if (!isRecord(body) || body.method !== "plurality" || !isRecord(body.ballots) || !Array.isArray(body.allowedChoices)) {
		return fail(400, "body must be { method: 'plurality', ballots: Record<string, string[]>, allowedChoices: string[] }");
	}
	if (!body.allowedChoices.every((choice) => typeof choice === "string")) return fail(400, "allowedChoices must contain strings");
	const ballots = new Map<string, Ballot>();
	for (const [id, ballot] of Object.entries(body.ballots)) {
		if (!Array.isArray(ballot) || !ballot.every((choice) => typeof choice === "string")) {
			return fail(400, "each ballot must be an array of strings");
		}
		ballots.set(id, ballot);
	}
	const result = service.votingSystem.runVote(body.method as SupportedMethods, ballots, body.allowedChoices as Ballot);
	return result.ok ? respond(200, { winner: result.value }) : fail(400, result.error);
}

function playerRecords(service: AppService): RecordValue[] {
	return [...service.votingSystem.getPlayers().values()].map(playerRecord);
}

function playerRecord(player: Player): RecordValue {
	return { id: player.getId(), name: player.getName(), weight: player.getWeight() };
}

function systemSettings(service: AppService): RecordValue {
	return {
		totalVotes: service.votingSystem.getTotalVotes(),
		quota: service.votingSystem.getQuota(),
		quorum: service.votingSystem.getQuorum(),
	};
}

function copySystem(service: AppService) {
	const players = [...service.votingSystem.getPlayers().values()].map(
		(player) => new Player(player.getId(), player.getName(), player.getWeight()),
	);
	return new VotingSystem(
		players,
		service.votingSystem.getQuota(),
		service.votingSystem.getQuorum(),
	);
}

async function saveOrRestore(service: AppService, previous: ReturnType<typeof copySystem>): Promise<HttpResponse | undefined> {
	const result = await service.save();
	if (result.ok) return undefined;
	service.votingSystem = previous;
	return fail(500, result.error);
}

function isRecord(value: unknown): value is RecordValue {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isWholeNumber(value: unknown): value is number {
	return typeof value === "number" && Number.isInteger(value);
}

function parseOptionalWholeNumber(value: string | undefined): { value: number | undefined; invalid: boolean } {
	if (value === undefined) return { value: undefined, invalid: false };
	if (value.trim() === "") return { value: undefined, invalid: true };
	const numberValue = Number(value);
	return Number.isInteger(numberValue)
		? { value: numberValue, invalid: false }
		: { value: undefined, invalid: true };
}

function fail(status: number, error: string): HttpResponse {
	return respond(status, { error });
}

function messageOf(error: unknown): string {
	return error instanceof Error ? error.message : String(error);
}