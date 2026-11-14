# RubbleRun — company site

The Conrad Challenge company website: hero, problem, robot, a live mechanism
animation, the measured evidence, the build photos, the team and contact.

```
site/
  index.html        the page
  css/site.css      styling
  js/leg.js         the live five-bar animation
  js/site.js        nav, scroll reveal, counters, lightbox, parallax
  img/              seven photographs of the prototype
```

Open `index.html` directly, or serve the folder:

```sh
python3 -m http.server 8080
```

## Three things to edit before submitting

1. **Team roles.** Four cards read `role to be assigned`. Replace the
   `<span>` line and delete the `<div class="role-pending">` in each card.
2. **Email.** `team@example.com` appears once in the contact section and in the
   `mailto:` link. Put a real address there.
3. **Category.** The contact list says `Safety & Security`. Change it if you
   pick a different Conrad category.

## What the animation is

`js/leg.js` runs the same forward kinematics as the robot: two crank angles go
in, the axle position comes out of the circle intersection. Three modes:

| Mode | What it shows |
|---|---|
| Ride height | the crank sweeping 21° to 100°, which lifts the body from 100 mm to 180 mm |
| Fore and aft | the cranks offsetting, carrying the axle along the chassis with the dotted path |
| Uneven ground | two legs on a scrolling bumpy floor, the body held level, each leg solving to the floor under its own wheel |

Because it is the real linkage, the numbers in the readout are real: nothing is
keyframed animation.

## Evidence numbers

Every figure on the page comes from the paper's trials:

- slope pitch mean between −0.64° and +0.22°, four runs at 5/10/15/20°
- obstacle pitch excursion 101.11°, 63% above the steepest slope
- detection 85.3% at 1–5 m, 44.0% at 10–20 m, 300 attempts
- buzzer 55.2 dB at 20 m

If a number changes in the paper, change it in `index.html` too.

## Deploying

GitHub Pages, same as the booth page: push the `site/` folder to a repository
and turn Pages on. No build step, no CDN, no external fonts, so it works from a
USB stick as well as from a URL.

The mission-control dashboard lives one folder up, in `../web/`. If you want it
reachable from the site, copy `web/` into `site/mission-control/` and add a link
in the nav.
