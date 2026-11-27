# Voting Systems REST API

The API manages one voting system, which exists from server startup. Its initial state is an empty system. All request and response bodies are JSON. Errors use `{ error: string }`.

## System

### GET /system

Returns the current system settings and all players.

* Parameters: none.
* Success: `200` with `{ totalVotes: number, quota: number, quorum: number, players: Array<{ id: string, name: string, weight: number }> }`.
* Errors: none expected.

### PUT /system/settings

Changes the system quota and quorum.

* Parameters: none.
* Body: `{ quota: number, quorum: number }`; both values must be whole numbers.
* Success: `200` with `{ totalVotes: number, quota: number, quorum: number }`.
* Errors:
    * `400` `{ error: string }` when the body has the wrong shape or either setting violates the system invariant. An empty system only accepts quota and quorum `0`.
    * `500` `{ error: string }` when the accepted change cannot be saved; the prior settings are restored in memory.

## Players

### GET /players

Returns every player in the system.

* Parameters: none.
* Success: `200` with `Array<{ id: string, name: string, weight: number }>`.
* Errors: none expected.

### POST /players

Creates and adds a player to the system.

* Parameters: none.
* Body: `{ id: string, name: string, weight: number, quota?: number, quorum?: number }`. `weight` must be a positive whole number. Optional quota and quorum values allow the client to provide valid settings when the old settings would not remain valid after the addition.
* Success: `201` with `{ id: string, name: string, weight: number }`.
* Errors:
    * `400` `{ error: string }` when the body has the wrong shape or the player's weight is invalid.
    * `409` `{ error: string }` when the player id already exists or adding the player would violate system settings.
    * `500` `{ error: string }` when saving the accepted addition fails; the addition is rolled back in memory.

### GET /players/:id

Returns one player.

* Parameters: `id` (path), the player's identifier.
* Success: `200` with `{ id: string, name: string, weight: number }`.
* Errors:
    * `404` `{ error: "Player not present in the VotingSystem" }` when no player has that id.

### PUT /players/:id

Changes a player's name and/or weight.

* Parameters: `id` (path), the player's identifier.
* Body: `{ name?: string, weight?: number, quota?: number, quorum?: number }`. At least one of `name` or `weight` is required. `weight`, when supplied, must be a positive whole number. Optional quota and quorum allow valid replacement settings when changing weight.
* Success: `200` with `{ id: string, name: string, weight: number }`.
* Errors:
    * `400` `{ error: string }` when the body has the wrong shape or the requested weight/settings violate the model invariant.
    * `404` `{ error: "Player not present in the VotingSystem" }` when no player has that id.
    * `500` `{ error: string }` when saving the accepted change fails; the previous system is restored in memory.

### DELETE /players/:id

Removes a player. If it removes the last player, the singleton returns to its empty state with zero total votes, quota, and quorum.

* Parameters: `id` (path), the player's identifier. Optional `quota` and `quorum` query parameters supply replacement settings when removing a player would make the current settings invalid and other players remain; each must be a whole number. Removing the final player resets settings to zero.
* Success: `200` with `{ id: string, removed: true }`.
* Errors:
    * `400` `{ error: string }` when supplied query settings are not whole numbers or the resulting system settings are invalid.
    * `404` `{ error: "Player not present in the VotingSystem" }` when no player has that id.
    * `500` `{ error: string }` when saving the accepted removal fails; the previous system is restored in memory.

### GET /players/:id/share

Returns the player's percentage share of total voting weight, as a string with one decimal place.

* Parameters: `id` (path), the player's identifier.
* Success: `200` with `{ id: string, share: string }`, for example `{ id: "alice", share: "60.0" }`.
* Errors:
    * `404` `{ error: "Player not present in the VotingSystem" }` when no player has that id.

### GET /players/:id/dictator

Returns whether the player can pass a resolution alone under the current quota and quorum.

* Parameters: `id` (path), the player's identifier.
* Success: `200` with `{ id: string, dictator: boolean }`.
* Errors:
    * `404` `{ error: "Player not present in the VotingSystem" }` when no player has that id.

### GET /players/:id/veto

Returns whether the player has veto power: without that player's voting weight, the remaining votes cannot reach quota.

* Parameters: `id` (path), the player's identifier.
* Success: `200` with `{ id: string, veto: boolean }`.
* Errors:
    * `404` `{ error: "Player not present in the VotingSystem" }` when no player has that id.

## Elections

### POST /elections

Runs an election using the requested method (`plurality` or `borda`). Ballots are keyed by player id and must rank each allowed choice exactly once. Plurality counts weighted first choices; Borda awards points according to rank, from the number of choices for first place down to one point for last place. Quorum is always required. For exactly two allowed choices, the implementation also checks the leading tally against the system quota (for Borda, this tally is the Borda score).

* Parameters: none.
* Body: `{ method: "plurality" | "borda", ballots: Record<string, string[]>, allowedChoices: string[] }`. Every ballot must rank each allowed choice exactly once.
* Success: `200` with `{ winner: string }`.
* Errors:
    * `400` `{ error: string }` when the request body is malformed, choices are empty or duplicated, a ballot is malformed or contains an invalid choice set, a voter id is unknown, quorum is not met, two-choice quota is not met, the election ties, or no ballots were submitted. A tie for either supported method returns this error rather than a winner.

## Other

### GET /health

Returns a simple server health response.

* Parameters: none.
* Success: `200` with `{ ok: true, service: "voting-systems" }`.
* Errors: none expected.

Unknown routes return `404` with `{ error: string }`.