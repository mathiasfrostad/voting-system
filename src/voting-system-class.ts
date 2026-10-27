
/**
 * A single player in a voting system
 *
 * INVARIANTS:
 * - weight % 1 === 0 && weight > 0
 */
class Player {
    id: string;
    name: string;
    weight: number;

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
 * - a voting system must contain at least one player
 * - the id of each player is unique
 * - total votes >= quota > total_votes / 2
 * - 0 <= quorum <= total_votes
 * - quota and quorum are whole numbers
 * - total_votes = the total votes of all players, must be positive and non-zero
 */
class VotingSystem {
    players = new Map<Player['id'], Player>();
    totalVotes: number = 0;
    quota: number;
    quorum: number;

    constructor (playersArray: Player[], quota?: number, quorum?: number) {
        if (playersArray.length <= 0) {
            throw new Error("A VotingSystem must contain at least 1 Player");
        }
        for (const player of playersArray) {
            if (this.players.has(player.id)) {
                throw new Error("A VotingSystem must not contain duplicate Player ids");
            }
            this.players.set(player.id, player);
            this.totalVotes += player.weight;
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

        if (quota % 1 !== 0 || quota > this.totalVotes || quota <= Math.floor(this.totalVotes / 2)) {
            throw new Error("Quota must be a whole number, less than the total votes, and more than half of the total votes");
        }
         if (quorum % 1 !== 0 || quorum > this.totalVotes || quorum < 0) {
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
    addPlayer (toAdd: Player, quota: number = this.quota, quorum: number = this.quorum): void {
        if (this.players.has(toAdd.id)) {
            throw new Error("A VotingSystem must not contain duplicate Player ids");
        }
        this.safeChangeSystem(toAdd.weight, quota, quorum);
        this.players.set(toAdd.id, toAdd);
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
    removePlayer(idToRemove: Player['id'], quota: number = this.quota, quorum: number = this.quorum): void {
        const playerToChange = this.players.get(idToRemove);
        if (playerToChange === undefined) {
            throw new Error("Player not present in the VotingSystem");
        }
        if (this.players.size <= 1) {
            throw new Error("A VotingSystem must contain at least 1 Player");
        }
        this.safeChangeSystem((this.totalVotes - playerToChange.weight), quota, quorum);
        this.players.delete(idToRemove);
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
    changePlayer(idToChange: Player['id'], newWeight?: number, newName?: string, quota: number = this.quota, quorum: number = this.quorum): void {
        
        const playerToChange = this.players.get(idToChange);
        if (playerToChange === undefined) {
            throw new Error("Player not present in the VotingSystem");
        }

        if (newWeight !== undefined) {
            if (newWeight <= 0) {
                throw new Error("A Player's weight must be > 0");
            }
            if (newWeight % 1 !== 0) {
                throw new Error("A Player's weight must be a whole number");
            }
            this.safeChangeSystem((newWeight - playerToChange.weight), quota, quorum);
        }

        this.players.set(idToChange, new Player(
            idToChange,
            newName ?? playerToChange.name,
            newWeight ?? playerToChange.weight,
        ));

    }

}