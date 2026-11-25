/**
 * View functions for player forms and display updates.
 */

import { PlayerRecord } from "../client/api";

/** Creates the "Add Player" form element */
export function createAddPlayerForm(onSubmit: (id: string, name: string, weight: number) => void): HTMLFormElement {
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
	weightInput.min = "1";
	weightInput.step = "1";
	weightInput.required = true;
	weightDiv.appendChild(weightLabel);
	weightDiv.appendChild(weightInput);
	fieldset.appendChild(weightDiv);

	// Submit button
	const submitDiv = document.createElement("div");
	const submitBtn = document.createElement("input");
	submitBtn.type = "button";
	submitBtn.value = "add +";
	submitBtn.addEventListener("click", () => {
		const id = idInput.value.trim();
		const name = nameInput.value.trim();
		const weight = Number.parseInt(weightInput.value, 10);
		if (id && name && !Number.isNaN(weight) && weight > 0) {
			onSubmit(id, name, weight);
			idInput.value = "";
			nameInput.value = "";
			weightInput.value = "";
		}
	});
	submitDiv.appendChild(submitBtn);
	fieldset.appendChild(submitDiv);

	form.appendChild(fieldset);
	return form;
}

/** Creates an "Edit Player" form element */
export function createEditPlayerForm(
	player: PlayerRecord,
	onSubmit: (id: string, name: string, weight: number) => void,
	onCancel: () => void
): HTMLFormElement {
	const form = document.createElement("form");
	const fieldset = document.createElement("fieldset");
	const legend = document.createElement("legend");
	legend.textContent = `Edit Player: ${player.name}`;
	fieldset.appendChild(legend);

	// ID field (read-only)
	const idDiv = document.createElement("div");
	const idLabel = document.createElement("label");
	idLabel.textContent = "id";
	const idInput = document.createElement("input");
	idInput.type = "text";
	idInput.value = player.id;
	idInput.readOnly = true;
	idDiv.appendChild(idLabel);
	idDiv.appendChild(idInput);
	fieldset.appendChild(idDiv);

	// Name field
	const nameDiv = document.createElement("div");
	const nameLabel = document.createElement("label");
	nameLabel.textContent = "name";
	const nameInput = document.createElement("input");
	nameInput.type = "text";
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
	weightInput.min = "1";
	weightInput.step = "1";
	weightInput.value = String(player.weight);
	weightInput.required = true;
	weightDiv.appendChild(weightLabel);
	weightDiv.appendChild(weightInput);
	fieldset.appendChild(weightDiv);

	// Buttons
	const buttonDiv = document.createElement("div");
	const submitBtn = document.createElement("input");
	submitBtn.type = "button";
	submitBtn.value = "Save";
	submitBtn.addEventListener("click", () => {
		const name = nameInput.value.trim();
		const weight = Number.parseInt(weightInput.value, 10);
		if (name && !Number.isNaN(weight) && weight > 0) {
			onSubmit(player.id, name, weight);
		}
	});
	buttonDiv.appendChild(submitBtn);

	const cancelBtn = document.createElement("input");
	cancelBtn.type = "button";
	cancelBtn.value = "Cancel";
	cancelBtn.addEventListener("click", onCancel);
	buttonDiv.appendChild(cancelBtn);
	fieldset.appendChild(buttonDiv);

	form.appendChild(fieldset);
	return form;
}