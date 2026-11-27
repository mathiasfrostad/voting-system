// /* GENAI DISCLOSURE: this file contains code generated with AI */
/**
 * View functions for display updates.
 */

/** Updates the vote share display for a player */
export function updateVoteShareDisplay(playerId: string, share: string | null, error?: string): void {
	const span = document.querySelector(`.vote-share-result[data-player-id="${playerId}"]`) as HTMLSpanElement;
	if (span) {
		span.textContent = error ? `Error: ${error}` : share ?? "";
		span.style.color = error ? "red" : "";
	}
}

/** Updates the dictator display for a player */
export function updateDictatorDisplay(playerId: string, isDictator: boolean | null, error?: string): void {
	const span = document.querySelector(`.dictator-result[data-player-id="${playerId}"]`) as HTMLSpanElement;
	if (span) {
		span.textContent = error ? `Error: ${error}` : isDictator !== null ? (isDictator ? "yes" : "no") : "";
		span.style.color = error ? "red" : "";
	}
}

/** Updates the veto display for a player */
export function updateVetoDisplay(playerId: string, hasVeto: boolean | null, error?: string): void {
	const span = document.querySelector(`.veto-result[data-player-id="${playerId}"]`) as HTMLSpanElement;
	if (span) {
		span.textContent = error ? `Error: ${error}` : hasVeto !== null ? (hasVeto ? "yes" : "no") : "";
		span.style.color = error ? "red" : "";
	}
}

/** Removes a player element from the DOM */
export function removePlayerElement(playerId: string): void {
	const span = document.querySelector(`[data-player-id="${playerId}"]`);
	if (span) {
		const li = span.closest("li");
		const details = li?.closest("details");
		details?.closest("li")?.remove();
	}
}

/** Simple HTML escaping */
export function escapeHtml(text: string): string {
	const div = document.createElement("div");
	div.textContent = text;
	return div.innerHTML;
}