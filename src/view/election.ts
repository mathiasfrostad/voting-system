/**
 * View functions for the election/voting section - form and choices.
 */

import { PlayerRecord } from "../client/api";
import { createResultDisplay } from "./results";

/** Creates the "Run A Vote" form element */
export function createElectionForm(
	allowedChoices: string[],
	onAddChoice: (choice: string) => void,
	onRemoveChoice: (choice: string) => void,
	onRunVote: (method: string, ballots: Record<string, string[]>, allowedChoices: string[]) => void,
	players: PlayerRecord[],
	playerChoices: Map<string, string[]>,
	playerAbstain: Map<string, boolean>
): HTMLDivElement {
	const container = document.createElement("div");
	container.className = "module";

	const form = document.createElement("form");

	// Method selector
	const methodDiv = document.createElement("div");
	const methodLabel = document.createElement("label");
	methodLabel.textContent = "Method";
	const methodSelect = document.createElement("select");
	["plurality", "borda"].forEach((method) => {
		const option = document.createElement("option");
		option.value = method;
		option.textContent = method.charAt(0).toUpperCase() + method.slice(1);
		methodSelect.appendChild(option);
	});
	methodDiv.appendChild(methodLabel);
	methodDiv.appendChild(methodSelect);
	form.appendChild(methodDiv);

	// Allowed choices fieldset
	const choicesFieldset = document.createElement("fieldset");
	const choicesLegend = document.createElement("legend");
	choicesLegend.textContent = "Allowed Choices";
	choicesFieldset.appendChild(choicesLegend);

	const choicesModule = document.createElement("div");
	choicesModule.className = "module";

	const choicesDiv = document.createElement("div");
	choicesDiv.className = "choices";
	const ol = document.createElement("ol");
	allowedChoices.forEach((choice) => {
		const li = document.createElement("li");
		li.textContent = choice;
		const removeBtn = document.createElement("button");
		removeBtn.type = "button";
		removeBtn.textContent = "×";
		removeBtn.className = "remove-choice-btn";
		removeBtn.addEventListener("click", () => onRemoveChoice(choice));
		li.appendChild(removeBtn);
		ol.appendChild(li);
	});
	choicesDiv.appendChild(ol);
	choicesModule.appendChild(choicesDiv);
	choicesFieldset.appendChild(choicesModule);

	// Add choice input
	const addChoiceDiv = document.createElement("div");
	const addChoiceLabel = document.createElement("label");
	addChoiceLabel.textContent = "choice:";
	const addChoiceInput = document.createElement("input");
	addChoiceInput.type = "text";
	const addChoiceBtn = document.createElement("input");
	addChoiceBtn.type = "button";
	addChoiceBtn.value = "add choice";
	addChoiceBtn.addEventListener("click", () => {
		const choice = addChoiceInput.value.trim();
		if (choice) {
			onAddChoice(choice);
			addChoiceInput.value = "";
		}
	});
	addChoiceDiv.appendChild(addChoiceLabel);
	addChoiceDiv.appendChild(addChoiceInput);
	addChoiceDiv.appendChild(addChoiceBtn);
	choicesFieldset.appendChild(addChoiceDiv);

	form.appendChild(choicesFieldset);

	// Run vote button
	const runVoteDiv = document.createElement("div");
	runVoteDiv.className = "vote-actions";
	const runVoteBtn = document.createElement("input");
	runVoteBtn.type = "button";
	runVoteBtn.value = "Run Vote";
	runVoteBtn.addEventListener("click", () => {
		const method = methodSelect.value;
		const ballots: Record<string, string[]> = {};
		playerChoices.forEach((choices, playerId) => {
			// Skip abstaining players
			if (playerAbstain.get(playerId) === true) {
				return;
			}
			if (choices.length > 0) {
				ballots[playerId] = choices;
			}
		});
		onRunVote(method, ballots, allowedChoices);
	});
	runVoteDiv.appendChild(runVoteBtn);

	const resultSection = document.createElement("section");
	resultSection.className = "vote-result-section";
	const resultHeading = document.createElement("h3");
	resultHeading.textContent = "Result";
	resultSection.appendChild(resultHeading);
	const resultContainer = document.createElement("div");
	resultContainer.className = "result-container";
	resultContainer.appendChild(createResultDisplay());
	resultSection.appendChild(resultContainer);
	runVoteDiv.appendChild(resultSection);

	// Error message for run vote
	const runVoteError = document.createElement("span");
	runVoteError.className = "run-vote-error";
	runVoteError.style.color = "red";
	runVoteError.style.marginLeft = "10px";
	runVoteDiv.appendChild(runVoteError);

	form.appendChild(runVoteDiv);
	container.appendChild(form);

	// Store references for later updates
	(container as any).__choicesOl = ol;
	(container as any).__runVoteError = runVoteError;
	(container as any).__resultContainer = resultContainer;

	return container;
}


/** Updates the allowed choices list in the election form */
export function updateAllowedChoices(container: HTMLDivElement, choices: string[], onRemoveChoice: (choice: string) => void): void {
	const ol = (container as any).__choicesOl as HTMLOListElement;
	if (ol) {
		ol.innerHTML = "";
		choices.forEach((choice) => {
			const li = document.createElement("li");
			li.textContent = choice;
			const removeBtn = document.createElement("button");
			removeBtn.type = "button";
			removeBtn.textContent = "×";
			removeBtn.className = "remove-choice-btn";
			removeBtn.addEventListener("click", () => onRemoveChoice(choice));
			li.appendChild(removeBtn);
			ol.appendChild(li);
		});
	}
}

/** Updates the run vote error message */
export function setRunVoteError(container: HTMLDivElement, error: string | null): void {
	const errorSpan = (container as any).__runVoteError as HTMLSpanElement;
	if (errorSpan) {
		errorSpan.textContent = error ?? "";
	}
}