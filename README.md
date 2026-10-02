# Voting Systems

## Description
This application will allow users to create different voting systems, and test them by running "elections" with different methods. It will also allow them to see different attributes of the voting systems that they make, like a given player's percentage share of the total votes, Banzhaf power index, or Shapely-Shubik power index. These kinds of calculations and simulations are very tedious to do my hand, and so a voting system tool like this would speed things up significantly. The item is a player, and the collection is the voting system.

I imagine this will only be useful to power systems nerds, or people trying to learn more about voting systems. It could also be used as a way to make a decision in a group, for example if you are trying to decide what movie to watch with your roommates. But mainly this will be to explore how different voting methods compare to eachother given different configurations of players and their preferences.

## Scope Reduction
Due to limitations of the timeframe, I have needed to reduce scope in the following ways:
- Only voting method is plurality, no ranked options yet, only first choice is considered
- There will only be one winner for now, multi winner systems are out of scope
- No power indices will be computed for now, only percentage share of voting power
- Only the isDictator method will be implemented

If you are grading this now it means I did not have time to modify my user stories accordingly.
## User Interview: Club Exec
I interviewed a club exec to talk about how they might use my voting tool, and what they might expect in terms of functionality and features. They thought that it might be useful in certain cases, but pointed out that my application has no anonymous voting features, so the scope is restricted to running votes in which people are comfortable with their name and preferences being shared with the club leadership.

They also brought up questions about how voters would be identified. I said that each voter would have a unique name, and that this is how they would be identified within a voting system. However, the club exec pointed out that UBC is big, and their club is large too, and so two people might share the same first and last name, creating an error. So I decided to take a page out of UBC's book and assign everyone a unique id number instead of just using their name. The Player type will still have a name field, but it will not be checked for uniqueness by the code.

## User Stories
### Story 1: Making a voting system (adding, removing, or changing items)
#### Statement:
>As a voting systems nerd who wants to tinker with this voting system tool, I want to make voting systems, make players, and add/remove/change those players from/in those voting systems, so that I can make any system I want with any configuration I want.
#### Success Criteria:
- Given I want to make a Player, when I make a player, then a valid Player is made
- Given I want to make a Voting System, when I make it with at least one Player, then a valid Voting System is made with default values, or the ones that the I specified
- Given I want to change a Player's weight or name, when I change a Player's weight or name, then the Player's weight or name is changed
-  Given I want to change a Voting System's attributes, when I change a Voting System's attributes, then the Voting System's attributes are changed
#### Error Criteria:
- Given a negative voting weight, when I try to create a new Player, then an error is reported and no Player is created
- Given no Players, when I try to create a new voting system, then an error is reported because a voting system must contain at least 1 Player
- Given a voting system full of players, when I try to add a new player with the same name as an existing Player in the system, then an error is reported
- Given a voting system full of players, when I try to change the quota to less than or equal to half the total votes, or more than the total votes, then an error is reported
- Given I want to change a Player's weight or name in a Voting System, when I change a Player's weight to an invalid value or name to an already existing name in that system, then an error is reported and no change is made

// changing the items does not break the invariants of either the items or the collection

### Story 2: Player and voting system attributes (viewing the items)
#### Statement:
> As a student, I want to be able to see the name and voting weight of each player in a voting system as well as the quota, quorum, and total votes in a voting system, so that I can use this tool to learn about voting theory.
#### Success Criteria:
- Given a valid Player, when I ask what its name and weight are, then I get its name and weight
- Given a  valid Voting System, when I ask what one of its attributes are, then I get that attribute (e.g. quorum or quota or all the players)
#### Error Criteria:
- Given a Player name not present in a Voting System, when I ask for that player from the voting system, an error is reported and no player is returned

### Story 3: Player attributes within the context of a voting system
#### Statement:
>As a voting systems nerd, I want to be able to calculate power indices and other properties of each player in any given voting system, so that I don't have to compute those values by hand.
#### Success Criteria:
- Given I want to see if a Player is a dummy/dictator/(has veto power) or one of their power indices, when I ask for that value, then it is returned
- Given those values for a whole voting system of players, when I ask for that value, then it is returned
#### Error Criteria:
- Given I want to calculate one of these attributes for a Player, when I ask to calculate the attribute of a Player not present in the Voting System, an error is reported

### Story 4: Making decisions with different methods
#### Statement:
>As a club exec, I want to be able to run a fair and customizable vote among the other execs, so that we can come to a decision based on our preference sheets and desired voting method.
#### Success Criteria:
- Given I want to run an election, when I choose to do so, then a winner is selected
- Given I want to run a vote, when I choose to do so, then I can select from at least 2 different methods
- Given I want to run an election, when I submit a preference table without all players listed, then I receive a warning about this, but the vote continues if possible
- Given I want to run an election, when I submit a preference sheet that is incomplete, then I receive a warning about this, but the vote continues if possible
#### Error Criteria:
- Given I want to run a vote, when I submit a preference table that does not meet quorum, then an error is reported and the vote cannot be held
- Given I want to run a vote, when I submit a preference sheet that includes an option not listed, then an error is reported and the vote cannot be held
- Given I want to run a vote, when I submit a preference table that includes a Player not present in the system, then an error is reported and the vote cannot be held

### Project Specification

The project specifications can be found in [ELMS](https://elms.ltic.ubc.ca/#/2026w1/cpsc-210/project).

### Repository Mechanics

The mechanics of working with this repository can be found in [DEV.md](DEV.md).

For Phase 1 you will mainly edit this file and add new model files to your `src/` directory and test files in your `test/` directory.Most of the provided files will be used in Phase 2 and Phase 3 (specifically the Framework files, described in [FRAMEWORK.md](FRAMEWORK.md)). 

