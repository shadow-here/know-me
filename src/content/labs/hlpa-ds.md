---
order: 2
name: HLPA-DS honeypot
form: hive
summary: Decoy services in a closed lab that attract attackers, record what they do and alert an analyst.
tools: Python, Node.js, Express, React, MongoDB, Cowrie, OpenCanary, Docker
figures:
  - ["3", decoy types]
  - ["10", detection rules]
  - ["53", automated tests]
href: https://github.com/shadow-here/HLPA-DS
todo: [Team members and my part in the project]
---

## The idea

A honeypot is a fake target. Nobody has a good reason to touch it, so any visit is worth a look. This system runs several and turns what happens into alerts a person can investigate.

It was an academic major project. It adds to a firewall and monitoring; it doesn't replace them.

## The decoys

- **Login decoy.** A fake SSH and Telnet service that records commands.
- **Common services.** Fake FTP, database, remote desktop and Git services.
- **Web decoy.** A made-up admin page and a set of fake open ports.

## What it detects

Ten rules, each written so an analyst can see why it fired. They cover:

- repeated failed logins, and guesses across many accounts
- port, service and web path probing
- suspicious commands and unusually fast activity
- matches with a local list of known bad signs
- a decoy reaching outside the lab, or going silent
- a visitor coming back after being contained

## Keeping it safe

A decoy that gets taken over must not become a way in.

- The decoy network has no route out. If a connection ever succeeds, the system raises a critical alert.
- Only one component can start or stop decoys.
- Passwords typed into a decoy are never stored, only a fingerprint that can't be reversed.
- An emergency script stops every decoy at once.

## Testing

35 tests cover the detection side and 18 cover the API. Made-up log records exercise the rules, so it can be demonstrated without real attack traffic.
