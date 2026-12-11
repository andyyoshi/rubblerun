# RubbleRun — company site

Published at **https://andyyoshi.github.io/rubblerun/**

`index.html` is the single-file site: hero, story, the robot with a leg
simulator, mission, comparison, impact, build photographs, plan, funding,
order form, order book, brand, team.

```
index.html      the site (self-contained except the photographs)
img/            five photographs of the prototype
v1/             the previous version of the site, still online at /v1/
preview.png     screenshot of the hero
```

## Editing

The file carries its own styles and scripts, so most changes are text edits in
`index.html`. Two things are still placeholders:

- the team email address, searched in the script as `TEAM_EMAIL`
- individual team photographs (the cards show initials AY, ZZ, BH, MF, SZ)

Attendance of the photographs: `img/` holds five images taken on a bench. They
are the working prototype, unretouched.

## Publishing

```sh
git add -A && git commit -m "message" && git push
```

GitHub Pages rebuilds in about a minute.

## A custom domain

`rubblerun.com` needs to be bought first (about $10–15 a year from any
registrar). After that: add a file named `CNAME` containing `rubblerun.com`,
point an A record at 185.199.108.153 and the three matching addresses, and add a
CNAME for `www`. Until then the github.io address is the real one.
