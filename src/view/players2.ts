/**
 * View functions for player forms and display updates.
 */

import { PlayerRecord } from "../client/api";

/** Creates the "Add Player" form element */
export function createAddPlayerForm(
	onSubmit: (id: string, name: string, weight: number, quota?: number, quorum?: number) => void
): HTMLFormElement {
	const form = document.createElement("form");
	const fieldset = document.createElement("fieldset");
	const legend = document.createElement("legend");
	legend.textContent = "Add New Player";
	fieldset.appendChild(legend);

	// ID field
	const idDiv = document.createElement("div");
	const idLabel = document.createElement("label");
	idLabel.textContent = "id";
	const idInput = document.createElement("input");
	idInput.type = "text";
	idInput.className = "player-text-input";
	idInput.required = true;
	idDiv.appendChild(idLabel);
	idDiv.appendChild(idInput);
	fieldset.appendChild(idDiv);

	// Name field
	const nameDiv = document.createElement("div");
	const nameLabel = document.createElement("label");
	nameLabel.textContent = "name";
	const nameInput = document.createElement("input");
	nameInput.type = "text";
	nameInput.className = "player-text-input";
	nameInput.required = true;
	nameDiv.appendChild(nameLabel);
	nameDiv.appendChild(nameInput);
	fieldset.appendChild(nameDiv);

	// Weight field
	const weightDiv = document.createElement("div");
	const weightLabel = document.createElement("label");
	weightLabel.textContent = "weight";
	const weightInput = document.createElement("input");
	weightInput.type = "number";
	weightInput.className = "player-number-input";
	weightInput.min = "1";
	weightInput.step = "1";
	weightInput.required = true;
	weightDiv.appendChild(weightLabel);
	weightDiv.appendChild(weightInput);
	fieldset.appendChild(weightDiv);

	// Quota field (optional)
	const quotaDiv = document.createElement("div");
	const quotaLabel = document.createElement("label");
	quotaLabel.textContent = "quota (optional)";
	const quotaInput = document.createElement("input");
	quotaInput.type = "number";
	quotaInput.className = "player-number-input";
	quotaInput.min = "0";
	quotaInput.step = "1";
	quotaInput.placeholder = "auto";
	quotaDiv.appendChild(quotaLabel);
	quotaDiv.appendChild(quotaInput);
	fieldset.appendChild(quotaDiv);

	// Quorum field (optional)
	const quorumDiv = document.createElement("div");
	const quorumLabel = document.createElement("label");
	quorumLabel.textContent = "quorum (optional)";
	const quorumInput = document.createElement("input");
	quorumInput.type = "number";
	quorumInput.className = "player-number-input";
	quorumInput.min = "0";
	quorumInput.step = "1";
	quorumInput.placeholder = "auto";
	quorumDiv.appendChild(quorumLabel);
	quorumDiv.appendChild(quorumInput);
	fieldset.appendChild(quorumDiv);

	// Submit button
	const submitDiv = document.createElement("div");
	const submitBtn = document.createElement("input");
	submitBtn.type = "button";
	submitBtn.value = "add +";
	const errorText = document.createElement("span");
	errorText.className = "add-player-error";
	errorText.setAttribute("role", "alert");
	submitBtn.addEventListener("click", () => {
		errorText.textContent = "";
		const id = idInput.value.trim();
		const name = nameInput.value.trim();
		const weight = Number(weightInput.value);
		const quota = quotaInput.value ? Number.parseInt(quotaInput.value, 10) : undefined;
		const quorum = quorumInput.value ? Number.parseInt(quorumInput.value, 10) : undefined;
		if (!Number.isInteger(weight) || weight <= 0) {
			errorText.textContent = "Weight must be a positive whole number.";
			return;
		}
		if (!id || !name) {
			errorText.textContent = "Enter both an ID and a name.";
			return;
		}
		if ((quota !== undefined && !Number.isInteger(quota)) || (quorum !== undefined && !Number.isInteger(quorum))) {
			errorText.textContent = "Quota and quorum must be whole numbers.";
			return;
		}
		onSubmit(id, name, weight, quota, quorum);
		idInput.value = "";
		nameInput.value = "";
		weightInput.value = "";
		quotaInput.value = "";
		quorumInput.value = "";
	});
	submitDiv.appendChild(submitBtn);
	submitDiv.appendChild(errorText);
	fieldset.appendChild(submitDiv);

	form.appendChild(fieldset);
	(form as HTMLFormElement & { addPlayerError?: HTMLSpanElement }).addPlayerError = errorText;
	return form;
}

/** Shows an API error beside the Add Player button. */
export function setAddPlayerError(form: HTMLFormElement, error: string | null): void {
	const errorText = (form as HTMLFormElement & { addPlayerError?: HTMLSpanElement }).addPlayerError;
	if (errorText) errorText.textContent = error ?? "";
}

/** Creates an "Edit Player" form element */
export function createEditPlayerForm(
	player: PlayerRecord,
	onSubmit: (id: string, name: string, weight: number, quota?: number, quorum?: number) => void,
	onDelete: (id: string, quota?: number, quorum?: number) => void,
	onCancel: () => void
): HTMLFormElement {
	const form = document.createElement("form");
	const fieldset = document.createElement("fieldset");
	const legend = document.createElement("legend");
	legend.textContent = `Edit Player: ${player.name}`;
	fieldset.appendChild(legend);

	const errorText = document.createElement("span");
	errorText.className = "edit-player-error";
	errorText.setAttribute("role", "alert");
	errorText.style.color = "#b00020";
	fieldset.appendChild(errorText);

	// ID field (hidden, not displayed but included in form data)
	const idInput = document.createElement("input");
	idInput.type = "hidden";
	idInput.name = "id";
	idInput.value = player.id;
	form.appendChild(idInput);

	// Name field
	const nameDiv = document.createElement("div");
	const nameLabel = document.createElement("label");
	nameLabel.textContent = "name";
	const nameInput = document.createElement("input");
	nameInput.type = "text";
	nameInput.className = "player-text-input";
	nameInput.name = "name";
	nameInput.value = player.name;
	nameInput.required = true;
	nameDiv.appendChild(nameLabel);
	nameDiv.appendChild(nameInput);
	fieldset.appendChild(nameDiv);

	// Weight field
	const weightDiv = document.createElement("div");
	const weightLabel = document.createElement("label");
	weightLabel.textContent = "weight";
	const weightInput = document.createElement("input");
	weightInput.type = "number";
	weightInput.className = "player-number-input";
	weightInput.name = "weight";
	weightInput.min = "1";
	weightInput.step = "1";
	weightInput.value = String(player.weight);
	weightInput.required = true;
	weightDiv.appendChild(weightLabel);
	weightDiv.appendChild(weightInput);
	fieldset.appendChild(weightDiv);

	// Quota field (optional)
	const quotaDiv = document.createElement("div");
	const quotaLabel = document.createElement("label");
	quotaLabel.textContent = "quota (optional)";
	const quotaInput = document.createElement("input");
	quotaInput.type = "number";
	quotaInput.className = "player-number-input";
	quotaInput.name = "quota";
	quotaInput.min = "0";
	quotaInput.step = "1";
	quotaInput.placeholder = "auto";
	quotaDiv.appendChild(quotaLabel);
	quotaDiv.appendChild(quotaInput);
	fieldset.appendChild(quotaDiv);

	// Quorum field (optional)
	const quorumDiv = document.createElement("div");
	const quorumLabel = document.createElement("label");
	quorumLabel.textContent = "quorum (optional)";
	const quorumInput = document.createElement("input");
	quorumInput.type = "number";
	quorumInput.className = "player-number-input";
	quorumInput.name = "quorum";
	quorumInput.min = "0";
	quorumInput.step = "1";
	quorumInput.placeholder = "auto";
	quorumDiv.appendChild(quorumLabel);
	quorumDiv.appendChild(quorumInput);
	fieldset.appendChild(quorumDiv);

	// Buttons
	const buttonDiv = document.createElement("div");
	const submitBtn = document.createElement("input");
	submitBtn.type = "button";
	submitBtn.value = "Save";
	submitBtn.addEventListener("click", () => {
		const name = nameInput.value.trim();
		const weight = Number.parseInt(weightInput.value, 10);
		const quota = quotaInput.value ? Number.parseInt(quotaInput.value, 10) : undefined;
		const quorum = quorumInput.value ? Number.parseInt(quorumInput.value, 10) : undefined;
		if (name && !Number.isNaN(weight) && weight > 0) {
			onSubmit(player.id, name, weight, quota, quorum);
		}
	});
	buttonDiv.appendChild(submitBtn);

	const deleteBtn = document.createElement("input");
	deleteBtn.type = "button";
	deleteBtn.value = "Delete";
	deleteBtn.addEventListener("click", () => {
		const quota = quotaInput.value.trim() ? Number(quotaInput.value) : undefined;
		const quorum = quorumInput.value.trim() ? Number(quorumInput.value) : undefined;
		if ((quota === undefined || Number.isInteger(quota)) && (quorum === undefined || Number.isInteger(quorum))) {
			onDelete(player.id, quota, quorum);
		}
	});
	buttonDiv.appendChild(deleteBtn);

	const cancelBtn = document.createElement("input");
	cancelBtn.type = "button";
	cancelBtn.value = "Cancel";
	cancelBtn.addEventListener("click", onCancel);
	buttonDiv.appendChild(cancelBtn);
	fieldset.appendChild(buttonDiv);

	form.appendChild(fieldset);
	(form as HTMLFormElement & { editPlayerError?: HTMLSpanElement }).editPlayerError = errorText;
	return form;
}

/** Shows an API error inside the corresponding Edit Player form. */
export function setEditPlayerError(form: HTMLFormElement, error: string | null): void {
	const errorText = (form as HTMLFormElement & { editPlayerError?: HTMLSpanElement }).editPlayerError;
	if (errorText) errorText.textContent = error ?? "";
}

/** Clears an edit error when a click happens outside that player's list item. */
export function clearEditPlayerErrorOnClickAway(item: HTMLLIElement, form: HTMLFormElement): () => void {
	let removeHandler = (): void => {};
	const onClickAway = (event: MouseEvent): void => {
		if (event.target instanceof Node && !item.contains(event.target)) {
			setEditPlayerError(form, null);
			removeHandler();
		}
	};
	document.addEventListener("click", onClickAway);
	removeHandler = (): void => document.removeEventListener("click", onClickAway);
	return removeHandler;
}