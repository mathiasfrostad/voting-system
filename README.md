# Voting Systems

## Description
This application will allow users to create different voting systems, and test them by running "elections". It will also allow them to see different attributes of the voting systems that they make, like a given player's percentage share of the total votes. These kinds of calculations and simulations are very tedious to do my hand, and so a voting system tool like this would speed things up significantly. The item is a player, and the collection is the voting system.

I imagine this will only be useful to power systems nerds, or people trying to learn more about voting systems. It could also be used as a way to make a decision in a group, for example if you are trying to decide what movie to watch with your roommates. But mainly this will be to explore how different voting methods compare to eachother given different configurations of players and their preferences.

## User Interview: Club Exec
I interviewed a club exec to talk about how they might use my voting tool, and what they might expect in terms of functionality and features. They thought that it might be useful in certain cases, but pointed out that my application has no anonymous voting features, so the scope is restricted to running votes in which people are comfortable with their name and preferences being shared with the club leadership.

They also brought up questions about how voters would be identified. I said that each voter would have a unique name, and that this is how they would be identified within a voting system. However, the club exec pointed out that UBC is big, and their club is large too, and so two people might share the same first and last name, creating an error. So I decided to take a page out of UBC's book and assign everyone a unique id number instead of just using their name. The Player type will still have a name field, but it will not be checked for uniqueness by the code.

## User Stories
### Story 1: Create and edit a voting system (adding, removing, or changing items)

#### Statement

> As a voting systems nerd, I want to create voting systems and players and add, remove, or change players and system settings, so that I can build any configuration I want to tinker with.

#### Success Criteria

* Given the application starts with no players, when I view the voting system, then the always-existing system is empty with zero total votes, quota, and quorum, ready for players to be added later.
* Given two members with clearly valid positive weights, for example Alice with weight 3 and Bob with weight 2, when I create those players and build a system from them without picking quota or quorum, then the system is created containing both members, with a total reflecting their combined weights and a quota that is more than half of that total and at most the total.
* Given a small working system, for example Alice (weight 3) and Bob (weight 2), when I add a new member with a fresh id and a clearly valid weight, for example Cara with weight 4, then the system lists the newcomer alongside the existing members and stays usable.
* Given a system with three members, when I remove one of them, then that member is no longer listed and the remaining members still form a usable system.
* Given a system with one member, when I remove that member, then the system becomes empty with zero total votes, quota, and quorum.
* Given a member with weight 2 in a working system, when I change their weight to a larger clearly valid value such as 5, then asking for that member reports the new weight and the system's total reflects the change.
* Given a system whose total is 9, when I set its quota to a clearly valid value such as 6 and its quorum to a clearly valid value such as 4, then the system reports the new quota and quorum.

#### Error Criteria

* Given a clearly invalid negative weight such as -1, when I try to make a player with that weight, then an error is reported and no player is created. (Weight 0 is intentionally left unspecified so later phases may allow or reject it.)
* Given a system already containing a member with some id, when I try to add a different member reusing that same id, then an error is reported.
* Given a system whose total is 5, when I try to set its quota to a clearly invalid value such as 1 (far below half) or to anything above the total, then an error is reported. (Exact boundary handling around half of the total is intentionally left to the implementation.)
* Given a system whose total is 5, when I try to set its quorum to a clearly invalid value such as a negative number or anything above the total, then an error is reported.

### Story 2: View players and system settings (viewing the items)

#### Statement

> As a student, I want to see each player's name and weight and each system's quota, quorum, total votes, and player list, so that I can learn how voting systems are put together.

#### Success Criteria

* Given a member such as Alice with weight 3, when I look up what was stored for her, then I see her name and weight back.
* Given a working system built from members with weights 3 and 2, when I ask for its settings, then I see its quota, its quorum, and a total reflecting the combined weights.
* Given a system built from two known members, when I ask who is in it, then I get back both members with their names and weights, in any order.
* Given a system containing a known member, when I look that member up by their id, then I get back their name and weight.

#### Error Criteria

* Given a system and an id that was never added to it, when I look up that id, then an error is reported and no member is returned.

### Story 3: Vote share and dictator check (derived operation)

#### Statement

> As a voting systems nerd, I want to see each player's percentage share of the votes and whether a player is a dictator, so that I do not have to compute those values by hand.

#### Success Criteria

* Given a system with members holding weights 3 and 2, when I ask for the heavier member's share, then I get about three-fifths of the vote (around 60%, however the tool displays shares).
* Given that same system, when I ask for every member's share, then the shares together account for the whole vote and the heavier member's share is larger than the lighter member's.
* Given a system where one member alone holds enough weight to meet quota, when I ask whether that member is a dictator, then the answer is yes.
* Given a system where no member alone holds enough weight to meet quota, for example weights 3 and 2 with a quota of 4, when I ask whether any member is a dictator, then the answer is no for every member.

#### Error Criteria

* Given a system and an id that was never added to it, when I ask for that member's share or dictator status, then an error is reported.

### Story 4: Run a plurality election with one winner (derived operation)

#### Statement

> As a club exec, I want to run a plurality vote where only each voter's first choice counts and there is a single winner, so that we can come to a decision quickly.

#### Success Criteria

* Given a system with a heavier voter and a lighter voter, for example Alice with weight 3 and Bob with weight 2, and ballots where Alice ranks apple first (with banana lower) and Bob ranks banana first (with apple lower), when I run a plurality election, then apple wins, because only first choices count and weights matter.
* Given ballots where every voter also ranks extra options below their first choice, when I run a plurality election, then the winner is the same as if those lower choices were absent.
* Given a system whose quorum is easily met by the ballots cast, when I run a plurality election, then an election result with a single winner is produced.
* Given an election with exactly two allowed choices, when the winner's weighted first-choice total reaches the system quota and the quorum is met, then that winner is returned.

#### Error Criteria

* Given a system with a high quorum and ballots from far too few voters to meet it, when I run a plurality election, then an error is reported and no winner is returned.
* Given a system with exactly two allowed choices where neither choice reaches quota, when I run a plurality election, then an error is reported and no winner is returned.
* Given any working system, when I run a plurality election including a ballot from a voter who is not a member of the system, then an error is reported and no winner is returned.
* Given ballots where the top two options are evenly tied for first place, when I run a plurality election, then the election reports a single winner or reports that no single winner exists, but it never returns two winners. (How ties are handled is left to the implementation; handling of ballots with no usable first choice is likewise left unspecified.)

### Story 5: Saving State
#### Statement
> As a user, I want the voting system and its players saved so my work is not lost if the server restarts.
#### Success Criteria
* Given a running server, when I create, update, or remove a player or change system settings, then the accepted change is saved to the server.
* Given a save file containing the voting system, when I restart the server, then the saved state remains available after startup.
#### Error Criteria
* Given a save file that cannot be written, when I try to change the system, then the server reports a 500 error and the change is not applied.

### Story 6: Loading and Restoring State
#### Statement
> As a user, I want my previously saved voting system to be loaded and restored so I can pick up where I left off after a server restart.
#### Success Criteria
* Given a save file with a voting system containing players, when the server starts, then the players are restored with the same id, name, and weight.
* Given a save file for an empty voting system, when the server starts, then the system is restored empty with zero total votes, quota, and quorum.
* Given no save file at all, when the server starts, then the system starts empty and I can add players normally.
#### Error Criteria
* Given a save file that is not valid JSON or violates a voting-system invariant, when the server starts, then the error is reported, the invalid data is refused, and the system starts empty.

### Story 7: Veto Power
#### Statement
> As a user, I want to be able to calculate if a given player has veto power in this system.
#### Success Criteria
* Given a voting system in which a player has veto power, when I ask if they have veto power, then the result is true.
* Given a voting system in which a player does not have veto power, when I ask if they have veto power, then the result is false.
#### Error Criteria
* Given a player id that is not in the system, when I ask whether they have veto power, then an error is reported.

### Story 8: Borda Count
#### Statement
> As a user, I want to be able to run an election with the Borda count method.
#### Success Criteria
* Given a voting system with players and their ballots on a set of choices, when the Borda count is run, then a winner is determined.
#### Error Criteria
* Given a tie, when the Borda count is run, then no winner is returned.

## Final Design

In my voting system backend model there are 2 main classes, the Player class (items), and the VotingSystem class (collection). The main methods involve the classic setters and getters, however these were much more complicated to design than I anticipated because of the voting system invariants I promised to enforce. A big issue I ended up running into over and over again was trying to change the system by adding, deleting, or editing a player, and the model would (correctly) throw an error. For example if I had a system containing 1 player with a voting weight of 3 and a quota of 2, and I tried to add a new player, the total votes of the system would go past 4, which would violate the invariant that quota has to be more than half of the total votes. The same issue would cause a system lock in for deleting and editing players as well. 

The solution was to allow the user to modify the quota and quorum of the system at the same time as adding/editing/deleting the players, which made the logic of those methods somewhat more complicated. The other methods like isDictator and HasVeto are simpler. They live inside the VotingSystem class, because you can't tell if a player is a dictator without comparing their votes to other people in the system. Conversely, while running a vote (runVote()) lives inside the VotingSystem class, the functions that it calls like makePreferenceTable() and borda() are standalone functions, because you can theoretically run them without any of my Player or VotingSystem classes at all. They just depend on predefined types (which perhaps should have been interfaces) that carry only the information needed to run a generic election, like the Ballot type, and PreferenceTable type.

In browser.ts the VotingSystemPage class handles the page state and UI. The VotingSystemPage class makes calls to api.ts, which sends the requests to the backend model via routes.ts. The functions in routes.ts use the AppService from service.ts to access the current backend VotingSystem model. AppService also handles persistence, and translates errors into HTTP responses. The VotingSystemPage then passes data to the functions in the files within src/view/ to make and change the html elements that the user sees. 

One strength of the design is that different voting methods are very easily added. All you have to do is add the new method to a switch statement inside a routing "runVote()" function, then add the new method name to SupportedMethods type and the SUPPORTED_METHODS array (all in the model file btw). Because preference tables are used, all the information needed to run any voting method is passed to the model, so no changes to the arguments are necessary. No change to the API is needed either; the frontEnd will update accordingly, and you'll be able to run your new method no problem.

Another strength is that the VotingSystem class centralizes player and system invariants into one spot. The api handlers don't bother validating the data they receive against the invariants, they just translate errors from the backend model into http responses, which avoids code duplication, and allows us much more ease and flexibility. If we want to change the invariants, we just have to worry about doing it in one spot. State restoration also constructs a new VotingSystem, so saved data is checked against the same invariants.

One weakness is that the user is relied upon to make and manage the player id. This is an unnecessary implementation detail that could be abstracted away from them completely, thereby preventing any duplicate id errors. Abstracting player id would also allow us more implementation freedom in the future, in case we wanted to change how Player id's are managed. Also because the functions and methods rely on the Players' id to tell them apart, and we rely on user input to make the id's, there is some potential risk that unusual strings could break the code (e.g. `player1"` or `ben]`).

Another weakness is that some voting methods (like the Condorcet method) are specifically designed in certain situations to return a winner who did not receive a majority of the votes. And since I have the quota set strictly greater than totalVotes/2, a resolution without a majority will never pass. This isn't a huge design flaw because each voting method handles quota separately (leading to some code duplication), but it does mean that when adding new features, the system will perhaps behave in unexpected ways for the user. This could be fixed by separating each method’s winner calculation from the policy for accepting an election result, and making quota and tie handling explicit for each method. That would keep method-specific ranking logic apart from system-level outcome rules.

## Demo Video

Here is my demo video: (https://youtu.be/cnT3ZZEVwZw)

## Project Specification

The project specifications can be found in [ELMS](https://elms.ltic.ubc.ca/#/2026w1/cpsc-210/project).

### Repository Mechanics

The mechanics of working with this repository can be found in [DEV.md](DEV.md).

For Phase 1 you will mainly edit this file and add new model files to your `src/` directory and test files in your `test/` directory.Most of the provided files will be used in Phase 2 and Phase 3 (specifically the Framework files, described in [FRAMEWORK.md](FRAMEWORK.md)). 
