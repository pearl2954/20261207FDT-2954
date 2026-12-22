# FDT Post-Battle Feedback

## Form routing (keep these workflows separate)

- **Post-Battle Feedback responder:** https://forms.gle/2mndm8Fg8iTwPeCcA
- **Existing Team Registration form:** embedded in the `Team registration` section of `index.html`; it is intentionally a different form and must not be replaced by the feedback URL.

The post-battle CTA has one source of truth: `POST_BATTLE_FEEDBACK_URL` in the final script block of `index.html`. Do not duplicate the feedback URL in `href`, `data-*` attributes, or an iframe. The CTA opens the responder form in a new tab. There is currently no feedback iframe, so players cannot accidentally submit feedback through a stale embedded form.

## Apps Script note

`Code.gs` currently targets Form ID `1MfdQdLQW1LbELaWvEpJzM4Ac4-GTobPjuM2jh9V53s4` and contains the existing multilingual team-registration / roster workflow. It is intentionally unchanged by this website-only feedback-link update. Do not change `ACTIVE_FORM_ID` to the feedback form unless the Apps Script is separately redesigned and verified for the feedback questionnaire. This prevents breaking the existing registration trigger and roster pipeline.

The feedback short URL could not be resolved from this environment, so the destination's underlying Form ID and its response-processing trigger have not been independently verified. Before launch, open the short URL as an owner and confirm that it is the intended 10-language post-battle questionnaire and that its own response destination / translation automation is active.

## Artwork

`FDT-Post-Battle-Victory.png` is used as the post-battle victory hero artwork.

## Deploy

Upload the updated project files to the same GitHub Pages repository, preserving the existing project structure and media assets. For this fix, the changed files are `index.html` and this README. The Apps Script project is not modified.


## Post-battle feedback landing page update (22 Dec 2026)

- The public page is now focused on Post-Battle Feedback. Team Registration, deployment roster/team directory, and operational deadline sections have been removed from the page.
- The hero countdown now ends at 00:00 Taiwan time at the end of Sunday 27 December 2026 (2026-12-27T16:00:00Z).
- The countdown displays the deadline in Asia/Taipei time.
