/**
 * Main frontend application - wires up the UI to the API client and view functions.
 */

import {
	getSystem,
	listPlayers,
	createPlayer,
	updatePlayer,
	deletePlayer,
	getVoteShare,
	getDictatorStatus,
	updateSettings,
	runElection,
	type PlayerRecord,
	type ElectionRequest,
} from "./client/api";

import {
	createPlayerElement,
} from "./view/players";

import {
	createAddPlayerForm,
	createEditPlayerForm,
} from "./view/players2";

import {
	updateVoteShareDisplay,
	updateDictatorDisplay,
	updateVetoDisplay,
	removePlayerElement,
} from "./view/display";

import {
	createElectionForm,
	updateAllowedChoices,
	setRunVoteError,
} from "./view/election";

import {
	createPreferenceTable,
	createResultDisplay,
	createSystemSettingsModule,
	updateSystemSettingsModule,
	updateResultDisplay,
	setSystemSettingsError,
} from "./view/results";

// State
let players: PlayerRecord[] = [];
let allowedChoices: string[] = [];
let playerChoices: Map<string, string[]> = new Map();
let playerAbstain: Map<string, boolean> = new Map();
let currentSystem = { totalVotes: 0, quota: 0, quorum: 0 };
let editingPlayerId: string | null = null;
let resultDisplayCreated = false;
let systemSettingsModule: HTMLDivElement | null = null;

// DOM Elements
const playersList = document.getElementById("players-list") as HTMLUListElement;
const addPlayerContainer = document.getElementById("add-player-container") as HTMLDivElement;
const electionContainer = document.getElementById("election-container") as HTMLDivElement;
const preferenceTableContainer = document.getElementById("preference-table-container") as HTMLDivElement;
const resultContainer = document.getElementById("result-container") as HTMLDivElement;
const systemSettingsContainer = document.getElementById("system-settings-container") as HTMLDivElement;

// Initialize the application
async function init(): Promise<void> {
	await loadPlayers();
	setupPlayersUI();
	setupElectionUI();
	setupSystemSettingsModule();
	await loadSystem();
}

// Load system settings
async function loadSystem(): Promise<void> {
	const result = await getSystem();
	if (result.ok) {
		currentSystem = {
			totalVotes: result.value.totalVotes,
			quota: result.value.quota,
			quorum: result.value.quorum,
		};
		if (systemSettingsModule) {
			updateSystemSettingsModule(systemSettingsModule, currentSystem.quota, currentSystem.quorum, currentSystem.totalVotes);
		}
	} else {
		console.error("Failed to load system:", result.error);
	}
}

// Load players
async function loadPlayers(): Promise<void> {
	const result = await listPlayers();
	if (result.ok) {
		players = result.value;
		renderPlayersList();
	} else {
		console.error("Failed to load players:", result.error);
	}
}

// Render players list
function renderPlayersList(): void {
	playersList.innerHTML = "";
	players.forEach((player) => {
		const choices = playerChoices.get(player.id) ?? allowedChoices;
		const abstain = playerAbstain.get(player.id) ?? false;
		const li = createPlayerElement(
			player,
			onEditPlayer,
			onGetVoteShare,
			onCheckDictator,
			onCheckVeto,
			onAbstainChange,
			abstain,
			choices,
			onPlayerChoicesChange
		);
		playersList.appendChild(li);
	});
}

// Abstain change handler
function onAbstainChange(playerId: string, abstain: boolean): void {
	playerAbstain.set(playerId, abstain);
}

// Set up players UI
function setupPlayersUI(): void {
	const addPlayerForm = createAddPlayerForm(onAddPlayer);
	addPlayerContainer.appendChild(addPlayerForm);
}

// Set up system settings as a module within the players section
function setupSystemSettingsModule(): void {
	if (systemSettingsContainer) {
		systemSettingsModule = createSystemSettingsModule(onChangeSettings);
		systemSettingsContainer.appendChild(systemSettingsModule);
	}
}

// Set up election UI
function setupElectionUI(): void {
	const electionForm = createElectionForm(
		allowedChoices,
		onAddChoice,
		onRemoveChoice,
		onRunVote,
		players,
		playerChoices,
		playerAbstain
	);
	electionContainer.appendChild(electionForm);

	// Only create result display once
	if (!resultDisplayCreated) {
		const resultDisplay = createResultDisplay();
		resultContainer.appendChild(resultDisplay);
		resultDisplayCreated = true;
	}

	preferenceTableContainer.innerHTML = "<h3>Preference Table</h3>";
}

// Change system settings handler
async function onChangeSettings(quota: number, quorum: number): Promise<void> {
	if (!systemSettingsModule) return;
	setSystemSettingsError(systemSettingsModule, null);
	const result = await updateSettings(quota, quorum);
	if (result.ok) {
		await loadSystem();
	} else {
		setSystemSettingsError(systemSettingsModule, result.error);
	}
}

// Event handlers

async function onAddPlayer(id: string, name: string, weight: number, quota?: number, quorum?: number): Promise<void> {
	const result = await createPlayer(id, name, weight, quota, quorum);
	if (result.ok) {
		await loadSystem();
		await loadPlayers();
		updateElectionFormPlayers();
	} else {
		alert(`Error adding player: ${result.error}`);
	}
}

function onEditPlayer(player: PlayerRecord): void {
	editingPlayerId = player.id;
	const details = document.querySelector(`[data-player-id="${player.id}"]`)?.closest("details");
	if (details) {
		const li = details.closest("li");
		if (li) {
			const editForm = createEditPlayerForm(
				player,
				async (id, name, weight, quota, quorum) => {
					const result = await updatePlayer(id, name, weight, quota, quorum);
					if (result.ok) {
						await loadSystem();
						await loadPlayers();
						updateElectionFormPlayers();
						editingPlayerId = null;
					} else {
						alert(`Error updating player: ${result.error}`);
					}
				},
				(id, quota, quorum) => onDeletePlayer(id, quota, quorum),
				() => {
					editingPlayerId = null;
					renderPlayersList();
				}
			);
			li.innerHTML = "";
			li.appendChild(editForm);
		}
	}
}

async function onDeletePlayer(id: string, quota?: number, quorum?: number): Promise<void> {
	if (!confirm(`Delete player ${id}?`)) return;

	const result = await deletePlayer(id, quota, quorum);
	if (result.ok) {
		await loadSystem();
		await loadPlayers();
		playerChoices.delete(id);
		updateElectionFormPlayers();
	} else {
		alert(`Error deleting player: ${result.error}`);
	}
}

async function onGetVoteShare(id: string): Promise<void> {
	const result = await getVoteShare(id);
	if (result.ok) {
		updateVoteShareDisplay(id, result.value.share);
	} else {
		updateVoteShareDisplay(id, null, result.error);
	}
}

async function onCheckDictator(id: string): Promise<void> {
	const result = await getDictatorStatus(id);
	if (result.ok) {
		updateDictatorDisplay(id, result.value.dictator);
	} else {
		updateDictatorDisplay(id, null, result.error);
	}
}

async function onCheckVeto(id: string): Promise<void> {
	updateVetoDisplay(id, null, "Not implemented yet");
}

function onPlayerChoicesChange(playerId: string, newChoices: string[]): void {
	playerChoices.set(playerId, newChoices);
}

function onAddChoice(choice: string): void {
	if (allowedChoices.includes(choice)) {
		alert("Choice already exists");
		return;
	}
	allowedChoices.push(choice);
	players.forEach((player) => {
		if (!playerChoices.has(player.id)) {
			playerChoices.set(player.id, [...allowedChoices]);
		} else {
			const choices = playerChoices.get(player.id)!;
			choices.push(choice);
		}
	});
	renderPlayersList();
	const electionForm = electionContainer.querySelector(".module") as HTMLDivElement;
	if (electionForm) {
		updateAllowedChoices(electionForm, allowedChoices, onRemoveChoice);
	}
}

function onRemoveChoice(choice: string): void {
	allowedChoices = allowedChoices.filter((c) => c !== choice);
	playerChoices.forEach((choices, playerId) => {
		playerChoices.set(playerId, choices.filter((c) => c !== choice));
	});
	renderPlayersList();
	const electionForm = electionContainer.querySelector(".module") as HTMLDivElement;
	if (electionForm) {
		updateAllowedChoices(electionForm, allowedChoices, onRemoveChoice);
	}
}

async function onRunVote(method: string, ballots: Record<string, string[]>, allowedChoicesList: string[]): Promise<void> {
	const electionForm = electionContainer.querySelector(".module") as HTMLDivElement;
	if (electionForm) {
		setRunVoteError(electionForm, null);
	}

	if (allowedChoicesList.length === 0) {
		if (electionForm) setRunVoteError(electionForm, "No choices added");
		updateResultDisplay(resultContainer, null, "No choices added");
		return;
	}

	if (!method) {
		if (electionForm) setRunVoteError(electionForm, "No method selected");
		updateResultDisplay(resultContainer, null, "No method selected");
		return;
	}

	if (Object.keys(ballots).length === 0) {
		if (electionForm) setRunVoteError(electionForm, "No ballots submitted");
		updateResultDisplay(resultContainer, null, "No ballots submitted");
		return;
	}

	const request: ElectionRequest = {
		method: method as "plurality" | "borda",
		ballots,
		allowedChoices: allowedChoicesList,
	};

	const result = await runElection(request);
	if (result.ok) {
		updateResultDisplay(resultContainer, result.value.winner);
		const preferenceTable = computePreferenceTable(ballots, allowedChoicesList, players);
		preferenceTableContainer.innerHTML = "<h3>Preference Table</h3>";
		const table = createPreferenceTable(preferenceTable, allowedChoicesList);
		preferenceTableContainer.appendChild(table);
	} else {
		if (electionForm) setRunVoteError(electionForm, result.error);
		updateResultDisplay(resultContainer, null, result.error);
	}
}

function updateElectionFormPlayers(): void {
	electionContainer.innerHTML = "";
	setupElectionUI();
}

function computePreferenceTable(
	ballots: Record<string, string[]>,
	allowedChoicesList: string[],
	playersList: PlayerRecord[]
): Map<string, { count: number; ballot: string[] }> {
	const table = new Map<string, { count: number; ballot: string[] }>();

	for (const [playerId, ballot] of Object.entries(ballots)) {
		const player = playersList.find((p) => p.id === playerId);
		if (!player) continue;

		const key = ballot.join(",");
		const existing = table.get(key);
		if (existing) {
			existing.count += player.weight;
		} else {
			table.set(key, { count: player.weight, ballot: [...ballot] });
		}
	}

	return table;
}

// Start the application
init().catch(console.error);
