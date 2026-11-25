/**
 * View functions for rendering players list and player details.
 * Pure functions that take data and return DOM elements or HTML strings.
 */

import { PlayerRecord } from "../client/api";

/** Simple HTML escaping */
function escapeHtml(text: string): string {
	const div = document.createElement("div");
	div.textContent = text;
	return div.innerHTML;
}

/** Creates a player list item element with dropdown menu */
export function createPlayerElement(
	player: PlayerRecord,
	onEdit: (player: PlayerRecord) => void,
	onDelete: (id: string) => void,
	onGetVoteShare: (id: string) => void,
	onCheckDictator: (id: string) => void,
	onCheckVeto: (id: string) => void,
	onAbstainChange: (id: string, abstain: boolean) => void,
	abstain: boolean,
	choices: string[],
	onChoicesChange: (id: string, newChoices: string[]) => void
): HTMLLIElement {
	const li = document.createElement("li");

	const details = document.createElement("details");
	details.className = "dropdown";

	const summary = document.createElement("summary");
	summary.innerHTML = `<b>${escapeHtml(player.name)}</b>  id: ${player.id}  weight: ${player.weight}`;
	details.appendChild(summary);

	const menu = document.createElement("ul");
	menu.className = "dropdown-menu";

	// Vote share button
	const voteShareLi = document.createElement("li");
	const voteShareBtn = document.createElement("input");
	voteShareBtn.type = "button";
	voteShareBtn.value = "Get vote share:";
	voteShareBtn.addEventListener("click", () => onGetVoteShare(player.id));
	voteShareLi.appendChild(voteShareBtn);
	const voteShareSpan = document.createElement("span");
	voteShareSpan.className = "vote-share-result";
	voteShareSpan.dataset.playerId = player.id;
	voteShareLi.appendChild(voteShareSpan);
	menu.appendChild(voteShareLi);

	// Dictator button
	const dictatorLi = document.createElement("li");
	const dictatorBtn = document.createElement("input");
	dictatorBtn.type = "button";
	dictatorBtn.value = "Is dictator?";
	dictatorBtn.addEventListener("click", () => onCheckDictator(player.id));
	dictatorLi.appendChild(dictatorBtn);
	const dictatorSpan = document.createElement("span");
	dictatorSpan.className = "dictator-result";
	dictatorSpan.dataset.playerId = player.id;
	dictatorLi.appendChild(dictatorSpan);
	menu.appendChild(dictatorLi);

	// Veto button
	const vetoLi = document.createElement("li");
	const vetoBtn = document.createElement("input");
	vetoBtn.type = "button";
	vetoBtn.value = "Has veto?";
	vetoBtn.addEventListener("click", () => onCheckVeto(player.id));
	vetoLi.appendChild(vetoBtn);
	const vetoSpan = document.createElement("span");
	vetoSpan.className = "veto-result";
	vetoSpan.dataset.playerId = player.id;
	vetoLi.appendChild(vetoSpan);
	menu.appendChild(vetoLi);

	// Abstain toggle
	const abstainLi = document.createElement("li");
	const abstainLabel = document.createElement("label");
	abstainLabel.style.display = "flex";
	abstainLabel.style.alignItems = "center";
	abstainLabel.style.gap = "0.5rem";
	abstainLabel.style.cursor = "pointer";
	const abstainCheckbox = document.createElement("input");
	abstainCheckbox.type = "checkbox";
	abstainCheckbox.checked = abstain;
	abstainCheckbox.addEventListener("change", () => {
		onAbstainChange(player.id, abstainCheckbox.checked);
	});
	abstainLabel.appendChild(abstainCheckbox);
	abstainLabel.appendChild(document.createTextNode("Abstain from vote"));
	abstainLi.appendChild(abstainLabel);
	menu.appendChild(abstainLi);

	// Choices - draggable list
	const choicesLi = document.createElement("li");
	choicesLi.innerHTML = "Choices: (drag to reorder) ";
	const choicesModule = document.createElement("div");
	choicesModule.className = "module";
	const choicesDiv = document.createElement("div");
	choicesDiv.className = "choices";
	const ol = document.createElement("ol");
	choices.forEach((choice, index) => {
		const choiceLi = document.createElement("li");
		choiceLi.textContent = choice;
		choiceLi.draggable = true;
		choiceLi.dataset.index = String(index);
		choiceLi.dataset.playerId = player.id;
		ol.appendChild(choiceLi);
	});
	choicesDiv.appendChild(ol);
	choicesModule.appendChild(choicesDiv);
	choicesLi.appendChild(choicesModule);
	menu.appendChild(choicesLi);

	// Edit/Delete buttons in summary
	const editBtn = document.createElement("input");
	editBtn.type = "button";
	editBtn.value = "edit";
	editBtn.addEventListener("click", (e) => {
		e.stopPropagation();
		onEdit(player);
	});
	summary.appendChild(editBtn);

	const deleteBtn = document.createElement("input");
	deleteBtn.type = "button";
	deleteBtn.value = "delete";
	deleteBtn.addEventListener("click", (e) => {
		e.stopPropagation();
		onDelete(player.id);
	});
	summary.appendChild(deleteBtn);

	details.appendChild(menu);
	li.appendChild(details);

	// Add drag and drop handlers
	setupDragAndDrop(ol, player.id, onChoicesChange);

	return li;
}

/** Sets up drag and drop for a player's choices list */
function setupDragAndDrop(
	ol: HTMLOListElement,
	playerId: string,
	onChoicesChange: (id: string, newChoices: string[]) => void
): void {
	let draggedItem: HTMLLIElement | null = null;

	ol.addEventListener("dragstart", (e) => {
		const target = e.target as HTMLLIElement;
		if (target.tagName === "LI") {
			draggedItem = target;
			target.classList.add("dragging");
			e.dataTransfer?.setData("text/plain", target.dataset.index ?? "");
		}
	});

	ol.addEventListener("dragend", (e) => {
		const target = e.target as HTMLLIElement;
		if (target.tagName === "LI") {
			target.classList.remove("dragging");
		}
		draggedItem = null;
	});

	ol.addEventListener("dragover", (e) => {
		e.preventDefault();
		const afterElement = getDragAfterElement(ol, e.clientY);
		const dragging = ol.querySelector(".dragging");
		if (dragging && afterElement == null) {
			ol.appendChild(dragging);
		} else if (dragging && afterElement) {
			ol.insertBefore(dragging, afterElement);
		}
	});

	ol.addEventListener("drop", () => {
		const choices = Array.from(ol.querySelectorAll("li")).map((li) => li.textContent ?? "");
		onChoicesChange(playerId, choices);
	});
}

/** Helper to find element after cursor during drag */
function getDragAfterElement(container: HTMLOListElement, y: number): HTMLLIElement | null {
	const draggableElements = [...container.querySelectorAll("li:not(.dragging)")] as HTMLLIElement[];

	return draggableElements.reduce(
		(closest, child) => {
			const box = child.getBoundingClientRect();
			const offset = y - box.top - box.height / 2;
			if (offset < 0 && offset > closest.offset) {
				return { offset, element: child };
			}
			return closest;
		},
		{ offset: Number.NEGATIVE_INFINITY, element: null as HTMLLIElement | null }
	).element;
}