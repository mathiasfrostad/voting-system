// @vitest-environment jsdom
import { describe, expect, test, vi } from "vitest";
import {
	clearEditPlayerErrorOnClickAway,
	createAddPlayerForm,
	createEditPlayerForm,
	setEditPlayerError,
} from "../src/view/players2";

describe("add-player form validation", () => {
	test("shows an inline error and does not submit a non-positive weight", () => {
		const onSubmit = vi.fn();
		const form = createAddPlayerForm(onSubmit);
		const inputs = form.querySelectorAll("input");
		const idInput = inputs[0] as HTMLInputElement;
		const nameInput = inputs[1] as HTMLInputElement;
		const weightInput = inputs[2] as HTMLInputElement;
		idInput.value = "alice";
		nameInput.value = "Alice";
		weightInput.value = "-1";

		inputs[5]?.click();

		expect(onSubmit).not.toHaveBeenCalled();
		expect(form.querySelector('[role="alert"]')?.textContent).to.equal("Weight must be a positive whole number.");
	});
});

describe("edit-player error dismissal", () => {
	test("delete action passes replacement settings to its callback", () => {
		const onDelete = vi.fn();
		const form = createEditPlayerForm(
			{ id: "alice", name: "Alice", weight: 3 },
			() => {},
			onDelete,
			() => {},
		);
		const quota = form.querySelector('input[name="quota"]') as HTMLInputElement;
		quota.value = "2";

		(form.querySelector('input[value="Delete"]') as HTMLInputElement).click();

		expect(onDelete).toHaveBeenCalledWith("alice", 2, undefined);
	});

	test("cancel invokes the page callback", () => {
		const onCancel = vi.fn();
		const form = createEditPlayerForm(
			{ id: "alice", name: "Alice", weight: 3 },
			() => {},
			() => {},
			onCancel,
		);

		(form.querySelector('input[value="Cancel"]') as HTMLInputElement).click();

		expect(onCancel).toHaveBeenCalledOnce();
	});

	test("clears the error when clicking outside the player's item", () => {
		const item = document.createElement("li");
		const form = createEditPlayerForm(
			{ id: "alice", name: "Alice", weight: 3 },
			() => {},
			() => {},
			() => {},
		);
		item.appendChild(form);
		document.body.append(item);
		const outside = document.createElement("button");
		document.body.append(outside);
		setEditPlayerError(form, "Could not update player: invalid quota");
		const removeHandler = clearEditPlayerErrorOnClickAway(item, form);

		outside.click();

		expect(form.querySelector(".edit-player-error")?.textContent).to.equal("");
		removeHandler();
		item.remove();
		outside.remove();
	});
});