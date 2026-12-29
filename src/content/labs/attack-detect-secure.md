---
order: 1
name: Attack, Detect, Secure
form: shield
summary: I attacked my own Linux servers on Azure, traced the attack in the logs, hardened the machines and attacked them again.
tools: Azure, KQL, Kali Linux, Nmap, Hydra, Nikto, Gobuster, Wazuh
figures:
  - ["2", target servers]
  - ["4", detection queries]
href: https://github.com/shadow-here/Attack-Detect-Secure-the-Environment
---

## The setup

Two Ubuntu servers on Microsoft Azure, set up on purpose with weak security. One accepted SSH logins and the other ran an Apache website. A separate Kali Linux machine played the attacker.

Both servers sent their system and login records to one central log store, where I could search them.

## The attack

1. Scanned the servers and found the open login and web services.
2. Tried passwords over and over against the login service.
3. Logged in with a valid password.
4. Took administrator rights.
5. Scanned the website for weak spots and hidden folders.

## Finding it in the logs

Four queries covered the main stages: failed logins, successful logins, use of administrator rights, and web scanning. This one counts failed passwords on each machine:

```
Syslog
| where SyslogMessage contains "Failed password"
| summarize FailedAttempts=count() by Computer
| order by FailedAttempts desc
```

## What I found

- **Basic attacks were enough.** Weak settings led to full control without any advanced trick.
- **The logs told the whole story.** Failed logins, the successful one, the use of admin rights and the web scan lined up into one sequence.
- **Severity labels hid it.** Most of the attack was recorded as routine information, so filtering by severity alone would have missed it.
- **Hardening helped.** Repeated attacks succeeded less often and left fewer security events in the logs.

## What I would do better

I didn't record numbers. There are no attempt counts, detection times or before-and-after figures, so "helped" is as far as I can go. Next time I would measure first, then harden.
