import { err, Option, ok, Result, warn } from "./result";

/**
 * A single player in a voting system
 *
 * INVARIANTS:
 * - weight % 1 === 0 && weight > 0
 */
export class Player {
    private id: string;
    private name: string;
    private weight: number;

    constructor (id: string, name: string = "Player", weight: number = 1) {
        this.id = id;
        this.name = name;

        if (weight <= 0) {
            throw new Error("A Player's weight must be > 0");
        }
        if (weight % 1 !== 0) {
            throw new Error("A Player's weight must be a whole number");
        }
        this.weight = weight;
    }
    getId(): string { return this.id; }
    getName(): string { return this.name; }
    getWeight(): number { return this.weight; }
}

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
 * - the id of each player is unique
 * - total votes >= quota > total_votes / 2
 * - 0 <= quorum <= total_votes
 * - quota and quorum are whole numbers
 * - an empty system has total votes, quota, and quorum equal to zero
 * - a non-empty system has positive total votes
 */
export class VotingSystem {
    private players = new Map<Player['id'], Player>();
    private totalVotes: number = 0;
    private quota: number;
    private quorum: number;

    constructor (playersArray: Player[], quota?: number, quorum?: number) {
        if (playersArray.length === 0) {
            if (quota === undefined) {
                quota = 0;
            } else if (quota !==0) {
                throw new Error("Quota must be a whole number, less than the total votes, and more than half of the total votes");
            }
            if (quorum === undefined) {
                quorum = 0;
            } else if (quorum !== 0) {
                throw new Error("Quorum must be a whole number, from 0 up to the total votes of the system");
            }
            this.quota = quota;
            this.quorum = quorum;
            return;
        }
        for (const player of playersArray) {
            if (this.players.has(player.getId())) {
                throw new Error("A VotingSystem must not contain duplicate Player ids");
            }
            this.players.set(player.getId(), player);
            this.totalVotes += player.getWeight();
        }
    
        if (quota === undefined) {
            quota = Math.floor(this.totalVotes / 2) + 1;
        } else if (quota % 1 !== 0 || quota > this.totalVotes || quota <= Math.floor(this.totalVotes / 2)) {
            throw new Error("Quota must be a whole number, less than the total votes, and more than half of the total votes");
        }
        if (quorum === undefined) {
            quorum = 0;
        } else if (quorum % 1 !== 0 || quorum > this.totalVotes || quorum < 0) {
            throw new Error("Quorum must be a whole number, from 0 up to the total votes of the system");
        }

        this.quota = quota;
        this.quorum = quorum;
    }
    getPlayers(): Map<Player['id'], Player> { return new Map(this.players); }
    getTotalVotes(): number { return this.totalVotes; }
    getQuota(): number { return this.quota; }
    getQuorum(): number { return this.quorum; }

    changeSettings(quota: number, quorum: number): Result<void, string> {
        if (this.totalVotes === 0) {
            return quota === 0 && quorum === 0
                ? ok(undefined)
                : err("An empty system must have quota and quorum set to 0");
        }
        try {
            this.safeChangeSystem(0, quota, quorum);
            return ok(undefined);
        } catch (error) {
            return err(String(error));
        }
    }

    /**
     * helper to safely update the quota and quorum given a weightToAdd to the totalVotes
     * trusts that weightToAdd is valid
     * checks that adding that nothing is violated with the new totalVotes and quota and quorum
     * if all good, updates the voting system's totalVotes property
     *
     * @throws errors if invariants are broken
     */
    private safeChangeSystem(weightChange: number, quota: number, quorum: number): void {
        let totalVotes = this.totalVotes + weightChange;

        if (quota % 1 !== 0 || quota > totalVotes || quota <= Math.floor(totalVotes / 2)) {
            throw new Error("Quota must be a whole number, less than the total votes, and more than half of the total votes");
        }
         if (quorum % 1 !== 0 || quorum > totalVotes || quorum < 0) {
            throw new Error("Quorum must be a whole number, from 0 up to the total votes of the system");
        }

        this.quota = quota;
        this.quorum = quorum;
        this.totalVotes = totalVotes;
    }

    /**
     * modifies a VotingSystem in place while holding the invariants
     * adds a player to the given system
     * trusts that Players weights are valid
     * updates the voting system's totalVotes property
     *
     * @param {Player} players the players to add to this system
     * @throws errors if invariants are broken
     */
    addPlayer (toAdd: Player, quota?: number, quorum?: number): Result<void,string> {
        if (this.players.has(toAdd.getId())) {
            return err("A VotingSystem must not contain duplicate Player ids");
        }
        const newTotal = this.totalVotes + toAdd.getWeight();
        const defaultQuota = this.quota > Math.floor(newTotal / 2) && this.quota <= newTotal
            ? this.quota
            : Math.floor(newTotal / 2) + 1;
        const newQuota = quota ?? defaultQuota;
        const newQuorum = quorum ?? this.quorum;
        try {
            this.safeChangeSystem(toAdd.getWeight(), newQuota, newQuorum);
        } catch (error) {
            return err(String(error));
        }
        this.players.set(toAdd.getId(), toAdd);
        return ok(undefined);
    }

    /**
     * modifies a VotingSystem in place while holding the invariants
     * removes a player to the given system
     * trusts that Players weights are valid
     * updates the voting system's totalVotes property
     *
     * @param {Player} players the players to add to this system
     * @throws errors if invariants are broken
     */
    removePlayer (idToRemove: Player['id'], quota: number = this.quota, quorum: number = this.quorum): Result<void,string> {
        const playerToChange = this.players.get(idToRemove);
        if (playerToChange === undefined) {
            return err("Player not present in the VotingSystem");
        }
        if (this.players.size === 1) {
            if (quota !== 0 && quota !== this.quota) {
                return err("An empty system must have quota and quorum set to 0");
            }
            if (quorum !== 0 && quorum !== this.quorum) {
                return err("An empty system must have quota and quorum set to 0");
            }
            this.players.delete(idToRemove);
            this.totalVotes = 0;
            this.quota = 0;
            this.quorum = 0;
            return ok(undefined);
        }
        try {
            this.safeChangeSystem((playerToChange.getWeight())*(-1), quota, quorum);
        } catch (error) {
            return err(String(error));
        }
        this.players.delete(idToRemove);
        return ok(undefined);
    }

    /**
     * 
     * modifies a VotingSystem in place while holding the invariants
     * changes a player's weight or name in the given system
     * trusts that Players weights are valid
     * updates the voting system's totalVotes property
     * doesn't change quorum or quota if newWeight is left blank
     *
     * @param {Player} players the players to add to this system
     * @param {VotingSystem} votingSystem the voting system to add the player to
     *
     */
    changePlayer (idToChange: Player['id'], newWeight?: number, newName?: string, quota: number = this.quota, quorum: number = this.quorum): Result<void,string> {
        
        const playerToChange = this.players.get(idToChange);
        if (playerToChange === undefined) {
            return err("Player not present in the VotingSystem");
        }

        if (newWeight !== undefined) {
            if (newWeight <= 0) {
                return err("A Player's weight must be > 0");
            }
            if (newWeight % 1 !== 0) {
                return err("A Player's weight must be a whole number");
            }
            try {
                this.safeChangeSystem((newWeight - playerToChange.getWeight()), quota, quorum);
            } catch (error) {
                return err(String(error));
            }
        }

        this.players.set(idToChange, new Player(
            idToChange,
            newName ?? playerToChange.getName(),
            newWeight ?? playerToChange.getWeight(),
        ));
        return ok(undefined);
    }

    // finds and returns the player object in this voting system with the given player id
    getPlayer (id: Player['id']): Result<Player, string> {
        const toFind = this.players.get(id);
        if (toFind === undefined) {
            return err("Player not present in the VotingSystem");
        }
        return ok(toFind);
    }

    // returns the vote share of the given player id in this system
    // rounded to 1 decimal place and formatted as a string
    getVoteShare (id: Player['id']): Result<string, string> {
        const toFind = this.getPlayer(id);
        if (toFind.ok === false) {
            return err(toFind.error);
        }
        return ok(((toFind.value.getWeight() / this.totalVotes) * 100).toFixed(1));
    }

    // determines if the given player id is a dictator in this voting system
    // true if they can pass any resolution they want
    // false if they need anyone else in the voting system
    isDictator (id: Player['id']): Result<boolean, string> {
        const toFind = this.getPlayer(id);
        if (toFind.ok === false) {
            return err(toFind.error);
        }
        return ok(toFind.value.getWeight() >= this.quota && toFind.value.getWeight() >= this.quorum);
    }

    /**
     * Runs an election with the selected method.
     *
     * @returns the winning choice, or an error for invalid ballots, a tie,
     *   an unmet quorum, or a voting method that is not implemented yet
     */
    runVote(method: SupportedMethods, ballots: Ballots, allowedChoices: Ballot): Result<string, string> {
        if (allowedChoices.length === 0 || new Set(allowedChoices).size !== allowedChoices.length) {
            return err("Allowed choices must be a non-empty list without duplicates");
        }

        try {
            const submittedVotes = [...ballots.keys()].reduce((total, id) => {
                const playerResult = this.getPlayer(id);
                if (!playerResult.ok) {
                    throw new Error("Player not present in the VotingSystem");
                }
                return total + playerResult.value.getWeight();
            }, 0);
            if (submittedVotes < this.quorum) {
                return err("Quorum not met: submitted voting power is below quorum");
            }
            if (ballots.size === 0) {
                return err("No ballots to count");
            }
            if (method !== "plurality") {
                return err("Voting method is not implemented: " + method);
            }

            const preferenceTable = makePreferenceTable(this, ballots, allowedChoices);
            return ok(plurality(preferenceTable, allowedChoices, this.quota));
        } catch (error) {
            return err(error instanceof Error ? error.message : String(error));
        }
    }

    hasVeto () {
        
    }

    banzhafPI () {

    }

    shapleyShubikPI () {

    }

}

/**
 * One player's ballot: options ranked best-first by position in the array.
 * 
 * e.g. which fruit is best?
 * ['apple', 'banana', 'orange']
 *  1st,     2nd,      3rd
 */
export type Ballot = string[];

/**
 *  a hashmap of ballots, with Player.id as the key and their ballot as the value
 * 
 * e.g. which fruit is best?
 * {
 *      { "Player1": ['apple', 'banana', 'orange'] },
 *      { "Player2": ['banana', 'apple', 'orange'] },
 * }
 */
export type Ballots = Map<Player['id'],Ballot>;

/**
 * One column in a preference table
 * 
 * e.g. which fruit is best?
 * { count: 27, ballot: ['apple', 'banana', 'orange'] }
 * or
 * { count: 3, ballot: ['orange', 'apple', 'banana'] }
 */
export type PreferenceColumn = {
    count: number,
    ballot: Ballot,
}

/**
 * A preference table with all the needed information 
 * to run votes with many different voting methods
 * 
 * table: A hash map with the ballot.join(",") as the keys, and PreferenceColumn as the value
 * 
 * e.g. which fruit is best?
 * {
 *  { "apple,banana,orange": { count: 27, ballot: ['apple', 'banana', 'orange'] }},
 *  { "orange,apple,banana": { count: 3, ballot: ['orange', 'apple', 'banana'] }},
 * }
 */
type PreferenceTable = Map<string, PreferenceColumn>;

export type SupportedMethods = "plurality" | "irv" | "condorcet" | "borda";

/**
 * Makes a preference table based on the votingSystem, ballots, and allowedChoices
 * This method will be strict and fragile for now, perhaps we can make it more felxible later
 * for example allow it do deal with bad ballots or missing players or ties etc.
 *
 * @param {VotingSystem} votingSystem the voting system to use
 * @param {Ballots} ballots the ballots of each player in the voting system, containing their prefernces on each option
 * @param {Ballot} allowedChoices the options that players are allowed to rank
 * 
 * @returns {PreferenceTable} a complete preference table of all players' ballots
 * @throws errors, I don't know if this is a good design decision or not
 * 
 */
function makePreferenceTable(votingSystem: VotingSystem, ballots: Ballots, allowedChoices: Ballot): PreferenceTable {
    const table =  new Map<string,PreferenceColumn>();

    for (const [playerID, ballot] of ballots) {
        if (!isAllowed(ballot, allowedChoices)) {
            throw new Error("Invalid ballot found");
        }
        const playerResult = votingSystem.getPlayer(playerID);
        if (playerResult.ok === false) {
            throw new Error("Player not present in the VotingSystem");
        }
        const player = playerResult.value;
        const key = ballot.join(",")
        const column = table.get(key) ?? { count: 0, ballot: ballot};
        column.count += player.getWeight();
        table.set(key, column);
    }
    return table;
}

function isAllowed (ballot: Ballot, allowedChoices: Ballot): boolean {
    if (ballot.length !== allowedChoices.length) {
        return false;
    }
    const arr1 = ballot.toSorted();
    const arr2 = allowedChoices.toSorted();

    for (let i=0; i<ballot.length; i++) {
        if (arr1[i] !== arr2[i]) {
            return false;
        }
    }
    return true;
}

// todo: enforce quorum?
/**
 * takes a preference table and decides the winner based on plurality rules
 * only considers the first choices, the option with the most first choices is the winner
 *
 * @param {PreferenceTable} preferenceTable a complete preference table of all players' ballots
 * 
 * @returns {string} the winner of the election
 */
function plurality (preferenceTable: PreferenceTable, allowedChoices: Ballot, quota: number): string {
    const totals = new Map<string,number>();
    for (const choice of allowedChoices) {
        totals.set(choice, 0);
    }
    for (const [key, column] of preferenceTable) {
        if (!isAllowed(column.ballot, allowedChoices)) {
            throw new Error("Invalid ballot found");
        }
        const firstChoice = column.ballot[0];
        let tally = totals.get(firstChoice) ?? 0;
        totals.set(firstChoice, tally + column.count);
    }
    let winner: string | undefined;
    let max = -1;
    let tied = false;

    for (const [choice, tally] of totals) {
        if (tally > max) {
            max = tally;
            winner = choice;
            tied = false;
        } else if (tally === max) {
            tied = true;
        }
    }
    if (tied || winner === undefined) {
        throw new Error("Tie");
    }
    if (allowedChoices.length === 2 && max < quota) {
        throw new Error("Quota not met");
    }

    return winner;
}

/**
 * takes a preference table and decides the winner based on condorcet rules
 *
 * @param {PreferenceTable} preferenceTable a complete preference table of all players' ballots
 * 
 * @returns {string} the winner of the election
 */
function condorcet (preferenceTable: PreferenceTable, allowedChoices: Ballot): string {
    return '';
}

/**
 * takes a preference table and decides the winner based on borda count rules
 *
 * @param {PreferenceTable} preferenceTable a complete preference table of all players' ballots
 * 
 * @returns {string} the winner of the election
 */
function borda (preferenceTable: PreferenceTable, allowedChoices: Ballot): string {
    return '';
}

/**
 * takes a preference table and decides the winner based on instant runoff ranking rules
 *
 * @param {PreferenceTable} preferenceTable a complete preference table of all players' ballots
 * 
 * @returns {string} the winner of the election
 */
function irv (preferenceTable: PreferenceTable, allowedChoices: Ballot): string {
    return '';
}