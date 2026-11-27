// /* GENAI DISCLOSURE: this file contains code generated with AI */
/** Main frontend application: owns page state and connects the API client to views. */

import {
	createPlayer,
	deletePlayer,
	type ElectionRequest,
	getDictatorStatus,
	getSystem,
	getVetoStatus,
	getVoteShare,
	listPlayers,
	type PlayerRecord,
	runElection,
	updatePlayer,
	updateSettings,
} from "./client/api";
import { removePlayerElement, updateDictatorDisplay, updateVetoDisplay, updateVoteShareDisplay } from "./view/display";
import { createElectionForm, updateAllowedChoices } from "./view/election";
import { createPlayerElement } from "./view/players";
import {
	clearEditPlayerErrorOnClickAway,
	createAddPlayerForm,
	createEditPlayerForm,
	setAddPlayerError,
	setEditPlayerError,
} from "./view/players2";
import {
	createPreferenceTable,
	createSystemSettingsModule,
	setSystemSettingsError,
	updateResultDisplay,
	updateSystemSettingsModule,
} from "./view/results";
import type { SupportedMethods } from "./voting-systems.model";

class VotingSystemPage {
	private players: PlayerRecord[] = [];
	private allowedChoices: string[] = [];
	private readonly playerChoices = new Map<string, string[]>();
	private readonly playerAbstain = new Map<string, boolean>();
	private systemSettingsModule: HTMLDivElement | null = null;
	private addPlayerForm: HTMLFormElement | null = null;
	private dismissEditError: (() => void) | null = null;

	private readonly playersList = document.getElementById("players-list") as HTMLUListElement;
	private readonly addPlayerContainer = document.getElementById("add-player-container") as HTMLDivElement;
	private readonly electionContainer = document.getElementById("election-container") as HTMLDivElement;
	private readonly preferenceTableContainer = document.getElementById("preference-table-container") as HTMLDivElement;
	private readonly systemSettingsContainer = document.getElementById("system-settings-container") as HTMLDivElement;
	private readonly status = document.getElementById("app-status") as HTMLParagraphElement;

	public async start(): Promise<void> {
		this.addPlayerForm = createAddPlayerForm((id, name, weight, quota, quorum) => {
			void this.addPlayer(id, name, weight, quota, quorum);
		});
		this.addPlayerContainer.appendChild(this.addPlayerForm);
		this.systemSettingsModule = createSystemSettingsModule((quota, quorum) => {
			void this.changeSettings(quota, quorum);
		});
		this.systemSettingsContainer.appendChild(this.systemSettingsModule);

		await Promise.all([this.loadPlayers(), this.loadSystem()]);
		this.renderElectionForm();
	}

	private showPageError(message: string): void {
		this.status.textContent = message;
	}

	private async loadSystem(): Promise<void> {
		const result = await getSystem();
		if (!result.ok) {
			this.showPageError(`Could not load voting system settings: ${result.error}`);
			return;
		}
		if (this.systemSettingsModule) {
			updateSystemSettingsModule(
				this.systemSettingsModule,
				result.value.quota,
				result.value.quorum,
				result.value.totalVotes,
			);
		}
	}

	private async loadPlayers(): Promise<void> {
		const result = await listPlayers();
		if (!result.ok) {
			this.showPageError(`Could not load players: ${result.error}`);
			return;
		}
		this.players = result.value;
		this.renderPlayers();
	}

	private renderPlayers(): void {
		this.playersList.replaceChildren();
		for (const player of this.players) {
			const choices = this.playerChoices.get(player.id) ?? this.allowedChoices;
			const item = createPlayerElement(
				player,
				(value) => this.editPlayer(value),
				(id) => void this.showVoteShare(id),
				(id) => void this.showDictatorStatus(id),
				(id) => void this.showVetoStatus(id),
				(id, abstain) => this.playerAbstain.set(id, abstain),
				this.playerAbstain.get(player.id) ?? false,
				choices,
				(id, reordered) => this.playerChoices.set(id, reordered),
			);
			this.playersList.appendChild(item);
		}
	}

	private renderElectionForm(): void {
		this.electionContainer.replaceChildren();
		this.preferenceTableContainer.replaceChildren();
		this.electionContainer.appendChild(
			createElectionForm(
				this.allowedChoices,
				(choice) => this.addChoice(choice),
				(choice) => this.removeChoice(choice),
				(method, ballots, choices) => void this.runVote(method, ballots, choices),
				this.players,
				this.playerChoices,
				this.playerAbstain,
			),
		);
	}

	private async changeSettings(quota: number, quorum: number): Promise<void> {
		if (!this.systemSettingsModule) return;
		setSystemSettingsError(this.systemSettingsModule, null);
		const result = await updateSettings(quota, quorum);
		if (result.ok) await this.loadSystem();
		else setSystemSettingsError(this.systemSettingsModule, result.error);
	}

	private async addPlayer(id: string, name: string, weight: number, quota?: number, quorum?: number): Promise<void> {
		if (this.addPlayerForm) setAddPlayerError(this.addPlayerForm, null);
		const result = await createPlayer(id, name, weight, quota, quorum);
		if (!result.ok) {
			if (this.addPlayerForm) setAddPlayerError(this.addPlayerForm, `Could not add player: ${result.error}`);
			return;
		}
		await Promise.all([this.loadSystem(), this.loadPlayers()]);
		this.renderElectionForm();
	}

	private editPlayer(player: PlayerRecord): void {
		this.dismissEditError?.();
		const details = this.playersList.querySelector(`[data-player-id="${CSS.escape(player.id)}"]`)?.closest("details");
		const item = details?.closest("li");
		if (!item) return;
		const form = createEditPlayerForm(
			player,
			(id, name, weight, quota, quorum) => void this.updatePlayer(form, id, name, weight, quota, quorum),
			(id, quota, quorum) => void this.removePlayer(form, id, quota, quorum),
			() => {
				this.dismissEditError?.();
				this.renderPlayers();
			},
		);
		item.replaceChildren(form);

		const removeClickAwayHandler = clearEditPlayerErrorOnClickAway(item, form);
		this.dismissEditError = (): void => {
			removeClickAwayHandler();
			this.dismissEditError = null;
		};
	}

	private async updatePlayer(
		form: HTMLFormElement,
		id: string,
		name: string,
		weight: number,
		quota?: number,
		quorum?: number,
	): Promise<void> {
		const result = await updatePlayer(id, name, weight, quota, quorum);
		if (!result.ok) {
			setEditPlayerError(form, `Could not update player: ${result.error}`);
			return;
		}
		this.dismissEditError?.();
		await Promise.all([this.loadSystem(), this.loadPlayers()]);
		this.renderElectionForm();
	}

	private async removePlayer(form: HTMLFormElement, id: string, quota?: number, quorum?: number): Promise<void> {
		if (!confirm(`Delete player ${id}?`)) return;
		setEditPlayerError(form, null);
		const result = await deletePlayer(id, quota, quorum);
		if (!result.ok) {
			setEditPlayerError(form, `Could not delete player: ${result.error}`);
			return;
		}
		this.dismissEditError?.();
		this.playerChoices.delete(id);
		this.playerAbstain.delete(id);
		removePlayerElement(id);
		await Promise.all([this.loadSystem(), this.loadPlayers()]);
		this.renderElectionForm();
	}

	private async showVoteShare(id: string): Promise<void> {
		const result = await getVoteShare(id);
		if (result.ok) updateVoteShareDisplay(id, result.value.share);
		else updateVoteShareDisplay(id, null, result.error);
	}

	private async showDictatorStatus(id: string): Promise<void> {
		const result = await getDictatorStatus(id);
		if (result.ok) updateDictatorDisplay(id, result.value.dictator);
		else updateDictatorDisplay(id, null, result.error);
	}

	private async showVetoStatus(id: string): Promise<void> {
		const result = await getVetoStatus(id);
		if (result.ok) updateVetoDisplay(id, result.value.veto);
		else updateVetoDisplay(id, null, result.error);
	}

	private addChoice(choice: string): void {
		if (this.allowedChoices.includes(choice)) {
			this.showPageError("That choice has already been added.");
			return;
		}
		this.status.textContent = "";
		const previousChoices = [...this.allowedChoices];
		this.allowedChoices.push(choice);
		for (const player of this.players) {
			const choices = this.playerChoices.get(player.id) ?? previousChoices;
			this.playerChoices.set(player.id, [...choices, choice]);
		}
		this.renderPlayers();
		const form = this.electionContainer.querySelector(".module") as HTMLDivElement | null;
		if (form) updateAllowedChoices(form, this.allowedChoices, (value) => this.removeChoice(value));
	}

	private removeChoice(choice: string): void {
		this.allowedChoices = this.allowedChoices.filter((candidate) => candidate !== choice);
		for (const [id, choices] of this.playerChoices) {
			this.playerChoices.set(
				id,
				choices.filter((candidate) => candidate !== choice),
			);
		}
		this.renderPlayers();
		const form = this.electionContainer.querySelector(".module") as HTMLDivElement | null;
		if (form) updateAllowedChoices(form, this.allowedChoices, (value) => this.removeChoice(value));
	}

	private async runVote(method: string, ballots: Record<string, string[]>, choices: string[]): Promise<void> {
		const form = this.electionContainer.querySelector(".module") as HTMLDivElement | null;
		const resultContainer = form?.querySelector(".result-container") as HTMLDivElement | null;
		if (!resultContainer) return;
		this.preferenceTableContainer.replaceChildren();
		if (choices.length === 0) {
			updateResultDisplay(resultContainer, null, "No choices added");
			return;
		}
		if (!method) {
			updateResultDisplay(resultContainer, null, "No method selected");
			return;
		}
		if (Object.keys(ballots).length === 0) {
			updateResultDisplay(resultContainer, null, "No ballots submitted");
			return;
		}

		const request: ElectionRequest = { method: method as SupportedMethods, ballots, allowedChoices: choices };
		const result = await runElection(request);
		if (!result.ok) {
			updateResultDisplay(resultContainer, null, result.error);
			return;
		}
		updateResultDisplay(resultContainer, result.value.winner);
		this.preferenceTableContainer.appendChild(createPreferenceTable(this.computePreferenceTable(ballots), choices));
	}

	private computePreferenceTable(ballots: Record<string, string[]>): Map<string, { count: number; ballot: string[] }> {
		const table = new Map<string, { count: number; ballot: string[] }>();
		for (const [playerId, ballot] of Object.entries(ballots)) {
			const player = this.players.find((candidate) => candidate.id === playerId);
			if (!player) continue;
			const key = ballot.join(",");
			const existing = table.get(key);
			if (existing) existing.count += player.weight;
			else table.set(key, { count: player.weight, ballot: [...ballot] });
		}
		return table;
	}
}

void new VotingSystemPage().start().catch((error: unknown) => {
	const status = document.getElementById("app-status");
	if (status)
		status.textContent = `Could not start the application: ${error instanceof Error ? error.message : String(error)}`;
});
