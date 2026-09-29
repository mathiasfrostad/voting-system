/**
 * A single player in a voting system
 *
 * INVARIANTS:
 * - name is unique to this player
 * - weight >= 0
 */
type Player = {
	name: string;
	weight: number;
};

/**
 * A voting system composed of players
 *
 * Each player has a name and voting weight
 * non-weighted voting systems are actually a subset of weighted voting systems in which all players have equal weight
 *
 * e.g. {}
 *
 * INVARIANTS:
 * - quota is >= total_votes / 2
 * - quorum <= total_votes
 * - weight % 1 === 0 && weight > 0
 * - total_votes = the total votes of all players, must be positive
 */
type WeightedVotingSystem = {
	quota: number;
	quorum: number;
	players: Map<string, Player>; // string is player name, maps to the Player object
	totalVotes: number;
};

/**
 * A voting system composed of players
 *
 * UNDECIDED:
 * Are they allowed to leave something blank? Or rank equally (i.e. a tie)?
 * I think this depends on our implimentations of the voteing sytems
 *
 *
 * INVARIANTS:
 * - quota is >= total_votes / 2
 */
type PreferenceSheet = {
	player: Player;
	choices: Map<string, number>;
};

/**
 * A voting system composed of players
 *
 * UNDECIDED:
 * Are they allowed to leave something blank? Or rank equally (i.e. a tie)?
 * I think this depends on our implimentations of the voteing sytems
 *
 *
 * INVARIANTS:
 * - quota is >= total_votes / 2
 */
type PreferenceTable = {
	system: WeightedVotingSystem;
	list: PreferenceSheet[];
};

/**
 * A voting system composed of players
 *
 * UNDECIDED:
 * Are they allowed to leave something blank? Or rank equally (i.e. a tie)?
 * I think this depends on our implimentations of the voteing sytems
 *
 *
 * INVARIANTS:
 * - quota is >= total_votes / 2
 */
export type Result = {
	ok: boolean;
	system: WeightedVotingSystem;
	table: PreferenceTable;
	value: Map<string, number>;
};

// calcualte nominal vote shares

// isDictator

// hasVeto

// isDummy

// calculate Banzhaf power index

// calculate Shapely-Shubik power index

// runVote (preferenceSheet, method): Result<,>
// I will want to be able to run votes with these systems, what inputs and outputs will that require?
// preference table of all players preferences of all options
// type of voting system to be used (e.g. condorcet, borda, fptp, IRV, etc.)
// so really this will just be a routing function to all those other voting method functions
