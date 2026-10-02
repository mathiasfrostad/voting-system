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
 * - total votes >= quota > total_votes / 2 
 * - 0 <= quorum <= total_votes
 * - quota and quorum are whole numbers
 * - total_votes = the total votes of all players, must be positive and non-zero
 */
type VotingSystem = {
    players: Map<string, Player>; // string is player name, maps to the Player object
    totalVotes: number;
	quota: number;
	quorum: number;
};

/**
 * Creates a new Player while holding the Player invariant
 *
 * @param {string} name the Player's name
 * @param {number} weight the Player's voting weight
 * 
 * @returns {Result<Player, string>} ok: true when weight > 0 or ok: false when weight <= 0
 */
export function makePlayer(name: string, weight: number): Result<Player, string> {
    if (weight <= 0){
        return err("A Player's weight must be > 0");
    }
    return ok({name: name, weight: weight});
};

/**
 * Creates a new Voting System while holding the invariants, trusts that Players are valid
 *
 * @param {Player[]} players the players to add to this system
 * @param {number | undefined} quota the quota of the voting system, defaults to just above 50% of total votes
 * @param {number | undefined} quorum the quorum of the voting system, defaults to 0
 * 
 * @returns {Result<Player, string>} ok: true when invariants are held or ok: false when they are broken
 */
export function makeVotingSystem(playersArray: Player[], quota?: number, quorum?: number): Result<VotingSystem, string> {
    if (playersArray.length <= 0) {
        return err("A VotingSystem must contain at least 1 Player");
    }
    let totalVotes: number = 0;
    const playersMap: Map<string, Player> = new Map();
    for (const player of playersArray) {
        if (playersMap.has(player.name)) {
            return err("A VotingSystem must not contain duplicate Player names");
        }
        playersMap.set(player.name, player)
    }

    if (quota === undefined) {
        quota = Math.floor(totalVotes/2) + 1;
    } else if (quota % 1 !== 0 || quota > totalVotes || quota <= Math.floor(totalVotes/2)) {
        return err("Quota must be a whole number, less than the total votes, and more than half of the total votes");
    }

    if (quorum === undefined) {
        quorum = 0;
    } else if (quorum % 1 !== 0 || quorum > totalVotes || quorum < 0) {
        return err("Quorum must be a whole number, from 0 up to the total votes of the system");
    }

    return ok({players: playersMap, totalVotes: totalVotes, quota: quota, quorum: quorum});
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
	system: VotingSystem;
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
	system: VotingSystem;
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