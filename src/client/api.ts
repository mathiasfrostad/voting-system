// /* GENAI DISCLOSURE: this file contains code generated with AI */
/**
 * API Client - Typed functions for each backend endpoint.
 * Only this code talks to the backend.
 * Builds relative URLs, turns failure status into Result carrying server's message,
 * and checks the shape of a successful body before returning a typed value.
 */

import { err, ok, Result } from "../result";
import { SupportedMethods } from "../voting-systems.model";

/** Player as returned by the API */
export interface PlayerRecord {
	id: string;
	name: string;
	weight: number;
}

/** System settings as returned by the API */
export interface SystemSettings {
	totalVotes: number;
	quota: number;
	quorum: number;
	players?: PlayerRecord[];
}

/** Vote share response */
export interface VoteShareResponse {
	id: string;
	share: string;
}

/** Dictator status response */
export interface DictatorResponse {
	id: string;
	dictator: boolean;
}

/** Veto status response */
export interface VetoResponse {
	id: string;
	veto: boolean;
}

/** Election request body */
export interface ElectionRequest {
	method: SupportedMethods;
	ballots: Record<string, string[]>;
	allowedChoices: string[];
}

/** Election response */
export interface ElectionResponse {
	winner: string;
}

/** Runtime predicates keep untrusted JSON from crossing the API boundary as typed data. */
type Validator<T> = (value: unknown) => value is T;

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPlayerRecord(value: unknown): value is PlayerRecord {
	return (
		isRecord(value) &&
		typeof value.id === "string" &&
		typeof value.name === "string" &&
		typeof value.weight === "number" &&
		Number.isInteger(value.weight) &&
		value.weight > 0
	);
}

function isSystemSettings(value: unknown): value is SystemSettings {
	return (
		isRecord(value) &&
		typeof value.totalVotes === "number" &&
		Number.isInteger(value.totalVotes) &&
		typeof value.quota === "number" &&
		Number.isInteger(value.quota) &&
		typeof value.quorum === "number" &&
		Number.isInteger(value.quorum) &&
		(value.players === undefined || (Array.isArray(value.players) && value.players.every(isPlayerRecord)))
	);
}

function isSystemSnapshot(value: unknown): value is SystemSettings & { players: PlayerRecord[] } {
	return isSystemSettings(value) && Array.isArray(value.players);
}

function isVoteShareResponse(value: unknown): value is VoteShareResponse {
	return isRecord(value) && typeof value.id === "string" && typeof value.share === "string";
}

function isDictatorResponse(value: unknown): value is DictatorResponse {
	return isRecord(value) && typeof value.id === "string" && typeof value.dictator === "boolean";
}

function isVetoResponse(value: unknown): value is VetoResponse {
	return isRecord(value) && typeof value.id === "string" && typeof value.veto === "boolean";
}

function isElectionResponse(value: unknown): value is ElectionResponse {
	return isRecord(value) && typeof value.winner === "string";
}

function isDeletePlayerResponse(value: unknown): value is { id: string; removed: boolean } {
	return isRecord(value) && typeof value.id === "string" && typeof value.removed === "boolean";
}

/**
 * Fetches a URL and returns a Result with typed value or server error message.
 */
async function fetchJson<T>(url: string, isBody: Validator<T>, options?: RequestInit): Promise<Result<T, string>> {
	try {
		const response = await fetch(url, {
			headers: { "Content-Type": "application/json" },
			...options,
		});
		let body: unknown;
		try {
			body = await response.json();
		} catch {
			return err(response.ok ? "Server returned invalid JSON" : `HTTP ${response.status}`);
		}

		if (!response.ok) {
			if (isRecord(body) && typeof body.error === "string") return err(body.error);
			return err(`HTTP ${response.status}`);
		}
		if (!isBody(body)) return err("Server returned a response with an unexpected shape");
		return ok(body);
	} catch (error) {
		return err(error instanceof Error ? error.message : String(error));
	}
}

/** GET /system - Get system settings and players */
export function getSystem(): Promise<Result<SystemSettings & { players: PlayerRecord[] }, string>> {
	return fetchJson("system", isSystemSnapshot);
}

/** PUT /system/settings - Update quota and quorum */
export function updateSettings(quota: number, quorum: number): Promise<Result<SystemSettings, string>> {
	return fetchJson("system/settings", isSystemSettings, {
		method: "PUT",
		body: JSON.stringify({ quota, quorum }),
	});
}

/** GET /players - List all players */
export function listPlayers(): Promise<Result<PlayerRecord[], string>> {
	return fetchJson("players", (value): value is PlayerRecord[] => Array.isArray(value) && value.every(isPlayerRecord));
}

/** POST /players - Create a new player */
export function createPlayer(
	id: string,
	name: string,
	weight: number,
	quota?: number,
	quorum?: number,
): Promise<Result<PlayerRecord, string>> {
	const body: Record<string, unknown> = { id, name, weight };
	if (quota !== undefined) body.quota = quota;
	if (quorum !== undefined) body.quorum = quorum;

	return fetchJson("players", isPlayerRecord, {
		method: "POST",
		body: JSON.stringify(body),
	});
}

/** GET /players/:id - Get a specific player */
export function getPlayer(id: string): Promise<Result<PlayerRecord, string>> {
	return fetchJson(`players/${encodeURIComponent(id)}`, isPlayerRecord);
}

/** PUT /players/:id - Update a player */
export function updatePlayer(
	id: string,
	name?: string,
	weight?: number,
	quota?: number,
	quorum?: number,
): Promise<Result<PlayerRecord, string>> {
	const body: Record<string, unknown> = {};
	if (name !== undefined) body.name = name;
	if (weight !== undefined) body.weight = weight;
	if (quota !== undefined) body.quota = quota;
	if (quorum !== undefined) body.quorum = quorum;

	return fetchJson(`players/${encodeURIComponent(id)}`, isPlayerRecord, {
		method: "PUT",
		body: JSON.stringify(body),
	});
}

/** DELETE /players/:id - Delete a player */
export function deletePlayer(
	id: string,
	quota?: number,
	quorum?: number,
): Promise<Result<{ id: string; removed: boolean }, string>> {
	const params = new URLSearchParams();
	if (quota !== undefined) params.set("quota", String(quota));
	if (quorum !== undefined) params.set("quorum", String(quorum));
	const query = params.toString() ? `?${params.toString()}` : "";

	return fetchJson(`players/${encodeURIComponent(id)}${query}`, isDeletePlayerResponse, {
		method: "DELETE",
	});
}

/** GET /players/:id/share - Get vote share for a player */
export function getVoteShare(id: string): Promise<Result<VoteShareResponse, string>> {
	return fetchJson(`players/${encodeURIComponent(id)}/share`, isVoteShareResponse);
}

/** GET /players/:id/dictator - Get dictator status for a player */
export function getDictatorStatus(id: string): Promise<Result<DictatorResponse, string>> {
	return fetchJson(`players/${encodeURIComponent(id)}/dictator`, isDictatorResponse);
}

/** GET /players/:id/veto - Get veto status for a player */
export function getVetoStatus(id: string): Promise<Result<VetoResponse, string>> {
	return fetchJson(`players/${encodeURIComponent(id)}/veto`, isVetoResponse);
}

/** POST /elections - Run an election */
export function runElection(request: ElectionRequest): Promise<Result<ElectionResponse, string>> {
	return fetchJson("elections", isElectionResponse, {
		method: "POST",
		body: JSON.stringify(request),
	});
}
