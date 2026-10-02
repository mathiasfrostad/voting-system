import { err, Option, ok, Result } from "./result";

/**
 * A single player in a voting system
 *
 * INVARIANTS:
 * - weight % 1 === 0 && weight > 0
 */
export type Player = {
    id: number
	name: string;
	weight: number;
};

/**
 * A voting system composed of players
 *
 * Each player has a name, id, and voting weight
 * non-weighted voting systems are actually a subset of weighted voting systems in which all players have equal weight
 * voting systems without a quorum do not exist
 * if quorum = 0 then the decision is based on the preferences of whoever decides to vote
 * if quorum = totalVotes then all players must be present for a vote to pass
 *
 * INVARIANTS:
 * - a voting system must contain at least one player
 * - the id of each player is unique
 * - total votes >= quota > total_votes / 2
 * - 0 <= quorum <= total_votes
 * - quota and quorum are whole numbers
 * - total_votes = the total votes of all players, must be positive and non-zero
 */
export type VotingSystem = {
	players: Map<number, Player>; // number is player id, maps to the Player object
	totalVotes: number;
	quota: number;
	quorum: number;
};

/**
 * Creates a new Player while holding the Player invariant
 *
 * @param {number} id the Player's unique id
 * @param {string} name the Player's name
 * @param {number} weight the Player's voting weight
 *
 * @returns {Result<Player, string>} ok: true when weight > 0 or ok: false when weight <= 0
 */
export function makePlayer(id: number, name: string, weight: number): Result<Player, string> {
	if (weight <= 0) {
		return err("A Player's weight must be > 0");
	}
	return ok({ id: id, name: name, weight: weight });
}

/**
 * Creates a new Voting System while holding the invariants, trusts that Players weights are valid
 *
 * @param {Player[]} players the players to add to this system
 * @param {number | undefined} quota the quota of the voting system, defaults to just above 50% of total votes
 * @param {number | undefined} quorum the quorum of the voting system, defaults to 0
 *
 * @returns {Result<Player, string>} ok: true when invariants are held or ok: false when they are broken
 */
export function makeVotingSystem(
	playersArray: Player[],
	quota?: number,
	quorum?: number,
): Result<VotingSystem, string> {
	if (playersArray.length <= 0) {
		return err("A VotingSystem must contain at least 1 Player");
	}
	const totalVotes: number = 0;
	const playersMap: Map<number, Player> = new Map();
	for (const player of playersArray) {
		if (playersMap.has(player.id)) {
			return err("A VotingSystem must not contain duplicate Player ids");
		}
		playersMap.set(player.id, player);
	}

	if (quota === undefined) {
		quota = Math.floor(totalVotes / 2) + 1;
	} else if (quota % 1 !== 0 || quota > totalVotes || quota <= Math.floor(totalVotes / 2)) {
		return err("Quota must be a whole number, less than the total votes, and more than half of the total votes");
	}

	if (quorum === undefined) {
		quorum = 0;
	} else if (quorum % 1 !== 0 || quorum > totalVotes || quorum < 0) {
		return err("Quorum must be a whole number, from 0 up to the total votes of the system");
	}

	return ok({ players: playersMap, totalVotes: totalVotes, quota: quota, quorum: quorum });
}

/**
 * modifies a VotingSystem in place while holding the invariants
 * adds a player to the given system
 * trusts that Players weights are valid
 * updates the voting system's totalVotes property
 * 
 *
 * @param {Player} players the players to add to this system
 * @param {VotingSystem} votingSystem the voting system to add the player to
 *
 * @returns {Result<void, string>} ok: true when invariants are held or ok: false when they are broken
 */
export function addPlayer(toAdd: Player, votingSystem: VotingSystem, newQuota?: number, newQuorum?: number): Result<void, string> {
    return err('not implemented');
}

/**
 * modifies a VotingSystem in place while holding the invariants
 * changes a player's weight or name in the given system
 * trusts that Players weights are valid
 * updates the voting system's totalVotes property
 * 
 * 
 *
 * @param {Player} players the players to add to this system
 * @param {VotingSystem} votingSystem the voting system to add the player to
 *
 * @returns {Result<void, string>} ok: true when invariants are held or ok: false when they are broken
 */
export function changePlayer(toChange: Player['id'], votingSystem: VotingSystem, newName?: string, newWeight?: number, newQuota?: number, newQuorum?: number): Result<void, string> {
    return err('not implemented');
}

/**
 * modifies a VotingSystem in place while holding the invariants
 * removes a player to the given system
 * trusts that Players weights are valid
 * updates the voting system's totalVotes property
 * 
 *
 * @param {Player} players the players to add to this system
 * @param {VotingSystem} votingSystem the voting system to add the player to
 *
 * @returns {Result<void, string>} ok: true when invariants are held or ok: false when they are broken
 */
export function removePlayer(toRemove: Player['id'], votingSystem: VotingSystem, newQuota?: number, newQuorum?: number): Result<void, string> {
    return err('not implemented');
}

/**
 * One player's choice
 * options are ranked by the index in the ordered array
 * e.g. which fruit is best? 
 * ['apple', 'banana', 'orange',]
 * 1st, 2nd, 3rd
 */
type Choice = string[];

// finish this JSdoc style
type Choices = Map<Player['id'], Choice>; 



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
// type PreferenceSheet = {
// 	player: Player;
// 	choices: Map<string, number>;
// };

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
// type PreferenceTable = {
// 	system: VotingSystem;
// 	list: PreferenceSheet[];
// };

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
