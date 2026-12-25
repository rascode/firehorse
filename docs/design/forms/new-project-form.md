# New project form: what it needs from Firehorse

Reference screen: "New project sidecar (Firehorse pieces)" in the Helm shell canvas (Concepts page). It is the New project form rebuilt from Firehorse classes. Reference markup is in [new-project-form.html](new-project-form.html).

Behavior reference is Radix first, shadcn second. Look stays Firehorse. Accessibility comes first: every field has a label, errors tie to their field, focus and keyboard follow the Radix patterns.

## Live pieces the form already uses

| Need | Piece |
| --- | --- |
| Name, Description | Fields FLD-1, with a note on the label row (`fh-field__value`) |
| Two fields side by side | Form body FBD (`fh-form__row`, two columns from 30rem) |
| Area | Segment toggle SEG-2.2 |
| Status, Priority, Progress from, Template | Select (`fh-select`) |
| Budget | Money input FLD-5.1 |
| Team, Agents on it, Tags | Tag field TAG-1.1 |
| Footer | Section footer SFT-1.2 with Action rail ACR |

## Held pieces the form still needs

These are `hold` in `data/release.json`. Nothing here turns them on.

| Held piece | Where the form needs it | Stand-in used today |
| --- | --- | --- |
| Values (VAL) date picker, VAL-7.9 | Start date, Due date | Browser date input. The full calendar (CAL) is moving to the free package in a separate change. |
| Values (VAL) option with dot, VAL-1.1 | Status, Priority | Plain select without the dot |
| Entity picker (ENT) | Owner, Reviewer, Parent goal, Objective, Client | Plain select without avatar or icon |
| Values (VAL) avatar stack, VAL-3.7 | Team | Chips |
| Form section (SFM) | Basics, Timing, Where it fits, People, Size and tracking, Tags | `fieldset` with a `legend` |

## Gap in a live piece

- Tag field: `.fh-tags__add` is a round dashed plus with no words. The canvas has a worded "Add tag" and "Add agent" pill.

## Not in this form

- Fields lever (show, hide, reorder fields) has no Firehorse piece.
- Key fields (KEY) stay in Firehorse Pro.
