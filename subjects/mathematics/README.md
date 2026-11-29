# Mathematics

## The course (units 1–7)

Slide decks in `lessons/C*.html`, each an `<article class="lesson deck">` holding one
`<section class="slide" id="...">` per slide. `assets/scenes/deck.js` shows one slide at a time
(→ / ← keys, dots, "One page" mode); any element with `data-step` is revealed one press at a time,
which is how "Predict first" questions (`<p class="q">`) hold back their answers. Colour a term in
TeX with `\htmlClass{k-acc}{...}` (also `k-data`, `k-good`, `k-alt`, `k-bad`) to match its picture.
Scenes live in `assets/scenes/course-*.js`; `00-kit.js` adds dragging and arrows to `window.Learn`.
The course map is `pages/course.html`; it lists the planned decks C11–C16. Unit 4 (C07–C10, chance)
uses the scenes in `assets/scenes/course-chance.js`, whose names start with `ch-`: scene names are
shared by every page of the subject, so give each new scene file its own prefix.

## The problem book (units "Ladder" and "Topics")

The subject starts with practice: problem sets in `lessons/` (hand-written HTML, each an
`<article class="lesson problems">`), listed in `lessons.json`. The site gathers them into the
problem book at `/mathematics/problems/`, together with the named classics and key books in
`problems/index.json` (see [principles/problem-books.md](../../principles/problem-books.md)).

- Interactive figures live in `assets/scenes/` and register with the shared engine
  `assets/learn.js`. `assets/learn.js` and `assets/ml.css` are symlinks to the machine-learning
  copies, so every subject's hand-written pages look and behave the same.
- Problems are tagged key, warm-up, core and hard. Keep about five key problems per set.
- Lessons for each topic will come later; the problem sets stay as their practice.
