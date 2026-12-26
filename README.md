# Freedom Homecare — Website

A simple, tasteful static website for **Freedom Homecare**, owned and operated in
Prescott, Arizona. It provides hospice support and daily living assistance
for elderly adults and others who need that kind of care.

**No build step.** Plain HTML, CSS, and JavaScript — anyone can open, edit, and
maintain it. It works on any computer and can be hosted free on GitHub Pages.

## Project structure

```
freedom-homecare/
├── index.html          ← the whole site (single page)
├── css/styles.css      ← all styling
├── js/main.js          ← mobile menu + the request form
└── images/hero.svg     ← homepage illustration
```

## Viewing the site locally

Just open `index.html` in a browser — no server needed.

## The request form (sales funnel)

The "Request Care" form is a guided 3-step form:

1. **Who needs care?** — who it's for, type of care, city, timeline
2. **Details** — their situation, preferred schedule, budget range, how they heard about us
3. **Contact info** — name, relationship, phone, email, preferred contact method

### Owner email: already set

Form submissions email the owner at **freedomhomecareaz@gmail.com** using
[FormSubmit.co](https://formsubmit.co) — free, no account or key. The address
lives in **one place**, at the top of `js/main.js`:

```js
const OWNER_EMAIL = "freedomhomecareaz@gmail.com";
```

**One-time activation still needed:** submit one test request from the live
site. FormSubmit will email that inbox an activation link — the owner clicks it
once to confirm, and from then on every form submission arrives in her inbox,
including the visitor's name, phone, and email so she can reply directly.

To change the address later, edit that one line in `js/main.js` (and
re-activate at the new address the same way).

### Changing form text, services, or colours

- **Words/services:** edit `index.html` directly.
- **Colours:** edit the variables at the top of `css/styles.css` (`--sage-deep`, etc.).
- **Form questions:** edit the matching `<fieldset>` in `index.html`. Keep the
  `name` attributes in sync with `collectLead()` in `js/main.js` if you rename fields.

## Putting this on GitHub (so any PC can work on it)

You need [Git](https://git-scm.com) and the [GitHub CLI](https://cli.github.com)
(or just use the GitHub website: *Add file → Upload files*).

```bash
cd freedom-homecare
git init
git add .
git commit -m "Freedom Homecare website — first version"
gh repo create freedom-homecare --public --source=. --push
```

To work on it from another PC afterwards:

```bash
git clone https://github.com/<username>/freedom-homecare.git
cd freedom-homecare
# edit files, then:
git add . && git commit -m "Describe your change" && git push
```

### Optional: free live hosting with GitHub Pages

1. On the GitHub repo page: **Settings → Pages**
2. Source: **Deploy from a branch**, branch `main`, folder `/ (root)`
3. The site will be live at `https://<username>.github.io/freedom-homecare/`

## Notes for maintainers

- Keep the site simple and fast: no frameworks, no build tools.
- Don't publish phone numbers, emails, licence numbers, or credentials that
  haven't been confirmed by the owner.
- Test the form after any change to `js/main.js` (walk through all 3 steps,
  and submit with `OWNER_EMAIL` set to a test inbox).
