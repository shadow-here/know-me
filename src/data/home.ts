// The words on the home page, plus contact details used on every page.
// Projects, labs, poems and brews live in src/content, one file each.

export const me = {
  name: ['Annepu', 'Sagar'],
  email: 'sagar.annepu.edu@gmail.com',
  linkedin: 'https://www.linkedin.com/in/a-sagar-716b04215',
  github: 'https://github.com/shadow-here',
  instagram: 'https://www.instagram.com/sagar.sire/',
  resume: '/annepu-sagar-resume.pdf',
};

export const intro = {
  headline: 'I ran two startups in college. Now I help a founder build theirs.',
  about:
    "I work in the founder's office at Off_Loop, across research, product, strategy and fundraising. I also build and attack my own security labs, and I'm a final-year computer science student in Bhilai, India.",
};

export const principles = [
  {
    title: "Start before I'm asked",
    text: 'When I see a problem worth solving, I research it, build an answer and show it to the person who can use it.',
    proof: 'I built a retention system for Laiqa and cold-emailed it to a founder. We talked for an hour.',
    href: '/work/retention-system/',
  },
  {
    title: 'Make the vague concrete',
    text: 'I take a loose idea and turn it into a plan people can act on: what to build first, who it is for, and how it pays for itself.',
    proof: 'HomeForge, taken from an idea to a marketplace that earned revenue in its first two months.',
    href: '/work/homeforge/',
  },
  {
    title: 'Read widely, explain simply',
    text: 'I do the deep reading so nobody else has to, then hand over the one page that matters.',
    proof: '50+ research papers and datasets turned into one guide a beginner can follow, at Off_Loop.',
    href: '/work/off-loop/',
  },
  {
    title: 'Cut before adding',
    text: 'Deciding what to leave out keeps a product honest, affordable and easy to explain.',
    proof: "In FamilyGraph I built a trait predictor, then left it out because it couldn't be accurate.",
    href: '/work/familygraph/',
  },
  {
    title: 'Learn from the loss',
    text: 'When something fails, I work out why and use the answer on the next attempt.',
    proof: "Our presentation let us down at HackIndia's 2024 national final. We fixed it, and won in 2025.",
    href: '/work/tracevera/',
  },
  {
    title: 'Attack it, then fix it',
    text: 'I look for how something breaks before someone else finds out.',
    proof: 'My Azure lab: attacked, hardened, then attacked again.',
    href: '/security/attack-detect-secure/',
  },
];

export const certificate = {
  subject: 'Threat Hunting, Digital Forensics and Governance Risk Compliance',
  by: 'Coding Spoon',
  date: '24 June 2026',
  href: 'https://credsverse.com/credentials/8fcef06d-7489-4727-9d7a-b31bf1171a3d',
};

export const security = {
  steps: [
    ['Attack', 'Scan, guess passwords, log in, take admin rights.'],
    ['Detect', 'Find every step in the central logs with four queries.'],
    ['Harden', 'Tighten logins, close ports, restrict access.'],
    ['Attack again', 'Repeat it, and compare the logs.'],
  ],
  more: [
    {
      name: 'Cloud Server Hardening',
      text: 'Locked down a Google Cloud server step by step: key-only logins, no root access, a firewall, automatic bans after failed logins, and an audit log.',
      tools: 'Google Cloud, Ubuntu, SSH, UFW, Fail2ban, auditd',
      href: 'https://github.com/shadow-here/Cloud-Server-Hardening',
    },
    {
      name: 'Ethical Hacking Project',
      text: 'Tested a deliberately weak practice machine in a private network, from first scan to taking control, then wrote up how to fix each hole.',
      tools: 'Kali Linux, Nmap, Metasploit, John the Ripper, Metasploitable 2',
      href: 'https://github.com/shadow-here/Ethical-Hacking-Project',
    },
  ],
};

export const wins = [
  ["BGI'25 Global Hackathon", 'Winner', ''],
  ["HackIndia Ignite'25, National", 'Winner', 'With FamilyGraph, in the SingularityNET track'],
  ['CodeUtsava 9.0, NIT Raipur', 'Winner', 'With Sahara, blood pressure care for elderly patients'],
  ["HackIndia Spark'25", 'Winner', 'SingularityNET track'],
  ["HackIndia Spark'24", '1st runner-up', 'Web3 track'],
];
