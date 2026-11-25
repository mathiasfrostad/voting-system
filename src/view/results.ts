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