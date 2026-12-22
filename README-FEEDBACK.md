# FDT Post-Battle Feedback

The portal includes a dedicated victory-themed feedback section.

## Google Form
- Editor: https://docs.google.com/forms/d/1MfdQdLQW1LbELaWvEpJzM4Ac4-GTobPjuM2jh9V53s4/edit
- Responder: https://docs.google.com/forms/d/1MfdQdLQW1LbELaWvEpJzM4Ac4-GTobPjuM2jh9V53s4/viewform

The feedback CTA in `index.html` opens the responder URL in a new tab.
`Code.gs` now targets this form ID while retaining the existing 10-language configuration and English response-normalization/translation workflow.

## Artwork
`FDT-Post-Battle-Victory.png` is the supplied Screenshot 2026-12-22 183830 image, used as the post-battle victory hero artwork.

## Deploy
Upload the updated project files to the same GitHub Pages repository, preserving the existing project structure and media assets. If the Apps Script project is deployed separately, verify its installable form-submit trigger is attached to this form and its linked response spreadsheet before relying on automated processing.
