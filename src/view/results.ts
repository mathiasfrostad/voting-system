/**
 * View functions for preference table and result display.
 */

/** Creates the preference table element */
export function createPreferenceTable(
	preferenceTable: Map<string, { count: number; ballot: string[] }>,
	allowedChoices: string[]
): HTMLTableElement {
	const table = document.createElement("table");
	table.className = "preference-table";

	// Caption
	const caption = document.createElement("caption");
	caption.textContent = "Preference Table";
	table.appendChild(caption);

	// Header
	const thead = document.createElement("thead");
	const headerRow = document.createElement("tr");
	const rankHeader = document.createElement("th");
	rankHeader.textContent = "Rank";
	headerRow.appendChild(rankHeader);

	// Sort columns by count descending
	const sortedColumns = Array.from(preferenceTable.entries()).sort((a, b) => b[1].count - a[1].count);

	sortedColumns.forEach(([key, column]) => {
		const th = document.createElement("th");
		th.textContent = `${column.count} vote${column.count !== 1 ? "s" : ""}`;
		th.title = column.ballot.join(" > ");
		headerRow.appendChild(th);
	});
	thead.appendChild(headerRow);
	table.appendChild(thead);

	// Body - one row per rank
	const tbody = document.createElement("tbody");
	const maxRank = allowedChoices.length;
	for (let rank = 0; rank < maxRank; rank++) {
		const row = document.createElement("tr");
		const rankTh = document.createElement("th");
		rankTh.textContent = String(rank + 1);
		row.appendChild(rankTh);

		sortedColumns.forEach(([, column]) => {
			const td = document.createElement("td");
			td.textContent = column.ballot[rank] ?? "";
			row.appendChild(td);
		});
		tbody.appendChild(row);
	}
	table.appendChild(tbody);

	return table;
}

/** Creates the result display element */
export function createResultDisplay(): HTMLDivElement {
	const container = document.createElement("div");
	container.className = "module";
	const p = document.createElement("p");
	p.className = "result-text";
	p.textContent = "Not run yet";
	container.appendChild(p);
	return container;
}

/** Updates the result display */
export function updateResultDisplay(container: HTMLDivElement, result: string | null, error?: string): void {
	const p = container.querySelector(".result-text") as HTMLParagraphElement;
	if (p) {
		if (error) {
			p.textContent = `Error: ${error}`;
			p.style.color = "red";
		} else if (result) {
			p.textContent = result;
			p.style.color = "";
		} else {
			p.textContent = "Not run yet";
			p.style.color = "";
		}
	}
}

/** Creates the system settings display */
export function createSystemSettingsDisplay(): HTMLDivElement {
	const container = document.createElement("div");
	container.className = "system-settings";

	const quotaP = document.createElement("p");
	quotaP.id = "quota-display";
	quotaP.textContent = "Quota: 0";
	container.appendChild(quotaP);

	const quorumP = document.createElement("p");
	quorumP.id = "quorum-display";
	quorumP.textContent = "Quorum: 0";
	container.appendChild(quorumP);

	const totalVotesP = document.createElement("p");
	totalVotesP.id = "total-votes-display";
	totalVotesP.textContent = "Total Votes: 0";
	container.appendChild(totalVotesP);

	return container;
}

/** Updates the system settings display */
export function updateSystemSettingsDisplay(quota: number, quorum: number, totalVotes: number): void {
	const quotaEl = document.getElementById("quota-display");
	const quorumEl = document.getElementById("quorum-display");
	const totalVotesEl = document.getElementById("total-votes-display");

	if (quotaEl) quotaEl.textContent = `Quota: ${quota}`;
	if (quorumEl) quorumEl.textContent = `Quorum: ${quorum}`;
	if (totalVotesEl) totalVotesEl.textContent = `Total Votes: ${totalVotes}`;
}

/** Creates the system settings as a module (like Players module) */
export function createSystemSettingsModule(
	onChangeSettings: (quota: number, quorum: number) => void
): HTMLDivElement {
	const container = document.createElement("div");
	container.className = "module";

	const settingsDiv = document.createElement("div");
	settingsDiv.className = "system-settings";

	const quotaP = document.createElement("p");
	quotaP.id = "quota-display";
	quotaP.textContent = "Quota: 0";
	settingsDiv.appendChild(quotaP);

	const quorumP = document.createElement("p");
	quorumP.id = "quorum-display";
	quorumP.textContent = "Quorum: 0";
	settingsDiv.appendChild(quorumP);

	const totalVotesP = document.createElement("p");
	totalVotesP.id = "total-votes-display";
	totalVotesP.textContent = "Total Votes: 0";
	settingsDiv.appendChild(totalVotesP);

	container.appendChild(settingsDiv);

	// Change Settings Form
	const form = document.createElement("form");
	form.className = "change-settings-form";

	const fieldset = document.createElement("fieldset");
	const legend = document.createElement("legend");
	legend.textContent = "Change Settings";
	fieldset.appendChild(legend);

	// Quota field
	const quotaDiv = document.createElement("div");
	const quotaLabel = document.createElement("label");
	quotaLabel.textContent = "quota";
	const quotaInput = document.createElement("input");
	quotaInput.type = "number";
	quotaInput.min = "0";
	quotaInput.step = "1";
	quotaInput.placeholder = "current";
	quotaDiv.appendChild(quotaLabel);
	quotaDiv.appendChild(quotaInput);
	fieldset.appendChild(quotaDiv);

	// Quorum field
	const quorumDiv = document.createElement("div");
	const quorumLabel = document.createElement("label");
	quorumLabel.textContent = "quorum";
	const quorumInput = document.createElement("input");
	quorumInput.type = "number";
	quorumInput.min = "0";
	quorumInput.step = "1";
	quorumInput.placeholder = "current";
	quorumDiv.appendChild(quorumLabel);
	quorumDiv.appendChild(quorumInput);
	fieldset.appendChild(quorumDiv);

	// Submit button
	const submitDiv = document.createElement("div");
	const submitBtn = document.createElement("input");
	submitBtn.type = "button";
	submitBtn.value = "Save Settings";
	submitBtn.addEventListener("click", () => {
		// Use current values as defaults if fields are left blank
		const quotaValue = quotaInput.value.trim();
		const quorumValue = quorumInput.value.trim();
		
		// Get current values from stored properties (updated by updateSystemSettingsModule)
		const currentQuota = (container as any).__currentQuota;
		const currentQuorum = (container as any).__currentQuorum;
		
		// Use entered value or fall back to current value
		const quota = quotaValue === "" ? currentQuota : Number.parseInt(quotaValue, 10);
		const quorum = quorumValue === "" ? currentQuorum : Number.parseInt(quorumValue, 10);
		
		if (!Number.isNaN(quota) && !Number.isNaN(quorum) && quota >= 0 && quorum >= 0) {
			onChangeSettings(quota, quorum);
			quotaInput.value = "";
			quorumInput.value = "";
		}
	});
	submitDiv.appendChild(submitBtn);
	fieldset.appendChild(submitDiv);

	// Error message
	const errorDiv = document.createElement("div");
	errorDiv.className = "settings-error";
	errorDiv.style.color = "red";
	errorDiv.style.marginTop = "0.5rem";
	errorDiv.style.fontSize = "0.9rem";
	fieldset.appendChild(errorDiv);

	form.appendChild(fieldset);
	container.appendChild(form);

	// Store references for updating
	(container as any).__quotaInput = quotaInput;
	(container as any).__quorumInput = quorumInput;
	(container as any).__errorDiv = errorDiv;
	(container as any).__currentQuota = 0;
	(container as any).__currentQuorum = 0;

	return container;
}

/** Updates the system settings module display values and form inputs */
export function updateSystemSettingsModule(
	container: HTMLDivElement,
	quota: number,
	quorum: number,
	totalVotes: number
): void {
	const quotaEl = document.getElementById("quota-display");
	const quorumEl = document.getElementById("quorum-display");
	const totalVotesEl = document.getElementById("total-votes-display");

	if (quotaEl) quotaEl.textContent = `Quota: ${quota}`;
	if (quorumEl) quorumEl.textContent = `Quorum: ${quorum}`;
	if (totalVotesEl) totalVotesEl.textContent = `Total Votes: ${totalVotes}`;

	// Update form inputs and store current values
	const quotaInput = (container as any).__quotaInput as HTMLInputElement;
	const quorumInput = (container as any).__quorumInput as HTMLInputElement;
	if (quotaInput) quotaInput.value = String(quota);
	if (quorumInput) quorumInput.value = String(quorum);

	// Store current values for default fallback
	(container as any).__currentQuota = quota;
	(container as any).__currentQuorum = quorum;
}

/** Sets error message on the settings form */
export function setSystemSettingsError(container: HTMLDivElement, error: string | null): void {
	const errorDiv = (container as any).__errorDiv as HTMLDivElement;
	if (errorDiv) {
		errorDiv.textContent = error ?? "";
	}
}