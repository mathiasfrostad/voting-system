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

/** Error response from server */
interface ErrorResponse {
	error: string;
}

/** Generic response wrapper */
type ApiResponse<T> = { ok: true; value: T } | { ok: false; error: string };

/**
 * Fetches a URL and returns a Result with typed value or server error message.
 */
async function fetchJson<T>(url: string, options?: RequestInit): Promise<Result<T, string>> {
	try {
		const response = await fetch(url, {
			headers: { "Content-Type": "application/json" },
			...options,
		});

		const body = (await response.json()) as T | ErrorResponse;

		if (!response.ok) {
			const errorBody = body as ErrorResponse;
			return err(errorBody.error ?? `HTTP ${response.status}`);
		}

		return ok(body as T);
	} catch (error) {
		return err(error instanceof Error ? error.message : String(error));
	}
}

/** GET /system - Get system settings and players */
export async function getSystem(): Promise<Result<SystemSettings, string>> {
	return fetchJson<SystemSettings>("system");
}

/** PUT /system/settings - Update quota and quorum */
export async function updateSettings(quota: number, quorum: number): Promise<Result<SystemSettings, string>> {
	return fetchJson<SystemSettings>("system/settings", {
		method: "PUT",
		body: JSON.stringify({ quota, quorum }),
	});
}

/** GET /players - List all players */
export async function listPlayers(): Promise<Result<PlayerRecord[], string>> {
	return fetchJson<PlayerRecord[]>("players");
}

/** POST /players - Create a new player */
export async function createPlayer(
	id: string,
	name: string,
	weight: number,
	quota?: number,
	quorum?: number
): Promise<Result<PlayerRecord, string>> {
	const body: Record<string, unknown> = { id, name, weight };
	if (quota !== undefined) body.quota = quota;
	if (quorum !== undefined) body.quorum = quorum;

	return fetchJson<PlayerRecord>("players", {
		method: "POST",
		body: JSON.stringify(body),
	});
}

/** GET /players/:id - Get a specific player */
export async function getPlayer(id: string): Promise<Result<PlayerRecord, string>> {
	return fetchJson<PlayerRecord>(`players/${encodeURIComponent(id)}`);
}

/** PUT /players/:id - Update a player */
export async function updatePlayer(
	id: string,
	name?: string,
	weight?: number,
	quota?: number,
	quorum?: number
): Promise<Result<PlayerRecord, string>> {
	const body: Record<string, unknown> = {};
	if (name !== undefined) body.name = name;
	if (weight !== undefined) body.weight = weight;
	if (quota !== undefined) body.quota = quota;
	if (quorum !== undefined) body.quorum = quorum;

	return fetchJson<PlayerRecord>(`players/${encodeURIComponent(id)}`, {
		method: "PUT",
		body: JSON.stringify(body),
	});
}

/** DELETE /players/:id - Delete a player */
export async function deletePlayer(id: string, quota?: number, quorum?: number): Promise<Result<{ id: string; removed: boolean }, string>> {
	const params = new URLSearchParams();
	if (quota !== undefined) params.set("quota", String(quota));
	if (quorum !== undefined) params.set("quorum", String(quorum));
	const query = params.toString() ? `?${params.toString()}` : "";

	return fetchJson<{ id: string; removed: boolean }>(`players/${encodeURIComponent(id)}${query}`, {
		method: "DELETE",
	});
}

/** GET /players/:id/share - Get vote share for a player */
export async function getVoteShare(id: string): Promise<Result<VoteShareResponse, string>> {
	return fetchJson<VoteShareResponse>(`players/${encodeURIComponent(id)}/share`);
}

/** GET /players/:id/dictator - Get dictator status for a player */
export async function getDictatorStatus(id: string): Promise<Result<DictatorResponse, string>> {
	return fetchJson<DictatorResponse>(`players/${encodeURIComponent(id)}/dictator`);
}

/** GET /players/:id/veto - Get veto status for a player */
export async function getVetoStatus(id: string): Promise<Result<VetoResponse, string>> {
	return fetchJson<VetoResponse>(`players/${encodeURIComponent(id)}/veto`);
}

/** POST /elections - Run an election */
export async function runElection(request: ElectionRequest): Promise<Result<ElectionResponse, string>> {
	return fetchJson<ElectionResponse>("elections", {
		method: "POST",
		body: JSON.stringify(request),
	});
}