import {Result, Option, ok, err} from "./result";

/**
 * A single player in a voting system
 *
 * INVARIANTS:
 * - weight % 1 === 0 && weight > 0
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
 * voting systems without a quorum do not exist
 * if quorum = 0 then the decision is based on the preferences of whoever decides to vote
 * if quorum = totalVotes then all players must be present for a vote to pass
 *
 * INVARIANTS:
 * - a voting system must contain at least one player
 * - the name of each player is unique
 * - total votes >= quota is > total_votes / 2 
 * - 0 <= quorum <= total_votes
 * - weight % 1 === 0 && weight > 0
 * - total_votes = the total votes of all players, must be positive and non-zero
 */
type WeightedVotingSystem = {
	quota: number;
	quorum: number;
	players: Map<string, Player>; // string is player name, maps to the Player object
	totalVotes: number;
};

type choice = {
    // what should I put here?
}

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
export type VoteResult = {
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


/**
 * Creates a new Player while holding the Player invariant
 *
 * @param {string} name the Player's name
 * @param {number} weight the Player's voting weight
 * @returns {Result<Player, string>} ok: true when weight > 0 or ok: false when weight <= 0
 */
export function makePlayer(name: string, weight: number): Result<Player, string> {
    if (weight <= 0){
        return err("A Player's weight must be > 0");
    }
    return ok({name: name, weight: weight});
};