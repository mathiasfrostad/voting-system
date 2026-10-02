# Voting Systems

## Description

This application will allow users to create different voting systems, and test them by running "elections" with different methods. It will also allow them to see different attributes of the voting systems that they make, like a given player's percentage share of the total votes, Banzhaf power index, or Shapely-Shubik power index. These kinds of calculations and simulations are very tedious to do my hand, and so a voting system tool like this would speed things up significantly. The item is a player, and the collection is the voting system.

I imagine this will only be useful to power systems nerds, or people trying to learn more about voting systems. It could also be used as a way to make a decision in a group, for example if you are trying to decide what movie to watch with your roomates. But mainly this will be to explore how different voting methods compare to eachother given different configurations of players and their preferences.

## User Interview: Student
- What have I learned?
- What have I changed

## User Stories
### Story 1: Making a voting system (adding, removing, or changing items)
#### Statement:
>As a user of this voting system tool, I want to make voting systems, make players, and add/remove/change those players from/in those voting systems, so that I can make any system I want with any configuration I want.
#### Success Criteria:
- Given I want to make a Player, when I make a player, then a valid Player is made
- Given I want to make a Voting System, when I make it with at least one Player, then a valid Voting System is made with default values, or the ones that the I specified
- Given a user that wants to change a Player's weight or name, when they change a Player's weight or name, then the Player's weight or name are changed
-  Given a user that wants to change a Voting System's attributes, when they change a Player's weight or name, then the Player's weight or name are changed
#### Error Criteria:
- Given a negative voting weight, when I try to create a new Player, then an error is reported and no Player is created
- Given no Players, when I try to create a new voting system, then an error is reported because a voting system must contain at least 1 Player
- Given a voting system full of players, when I try to add a new player with the same name as an existing Player in the system, then an error is reported
- Given a voting system full of players, when I try to change the quota to less than or equal to half the total votes, or more than the total votes, then an error is reported
- Given a user that wants to change a Player's weight or name in a Voting System, when they change a Player's weight to an invalid value or name to an already existing name in that system, then an error is reported and no change is made

### Story 2: Player and voting system attributes (viewing the items)
#### Statement:
> As a student, I want to be able to see the name and voting weight of each player in a voting system as well as the quota, quorum, and total votes in a voting system, so that I can use this tool to learn about voting theory.
#### Success Criteria:
Given/When/Then criteria for the story working as intended. Each is a specific, checkable condition: Given states the preconditions and Then the postconditions.
- Given a valid Player, when the user asks what its name and weight are, then they get its name and weight
- Given a  valid Voting System, when the user asks what one of its attributes are, then they get its name and weight
#### Error Criteria:
- 

### Story 3: Player attributes within a voting system
#### Statement:
>As a voting systems nerd, I want to be able to calculate power indices of each player in any given voting system, so that I don't have to compute those values by hand.
#### Success Criteria:
Given/When/Then criteria for the story working as intended. Each is a specific, checkable condition: Given states the preconditions and Then the postconditions.
#### Error Criteria:
at least one Given/When/Then criterion for an error outcome.

### Story 4: Making decisions with different methods
#### Statement:
>As a user, I want to be able to run a vote among a group of people, so that we can come to a decision based on our preference sheets and desired voting method.
#### Success Criteria:
Given/When/Then criteria for the story working as intended. Each is a specific, checkable condition: Given states the preconditions and Then the postconditions.
#### Error Criteria:
at least one Given/When/Then criterion for an error outcome.

### Project Specification

The project specifications can be found in [ELMS](https://elms.ltic.ubc.ca/#/2026w1/cpsc-210/project).

### Repository Mechanics

The mechanics of working with this repository can be found in [DEV.md](DEV.md).

For Phase 1 you will mainly edit this file and add new model files to your `src/` directory and test files in your `test/` directory.Most of the provided files will be used in Phase 2 and Phase 3 (specifically the Framework files, described in [FRAMEWORK.md](FRAMEWORK.md)). 

