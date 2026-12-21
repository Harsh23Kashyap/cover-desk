# Cover Desk interface review

The existing porcelain-and-steel design and short tradeoff question are retained. The change makes the saved-evidence review safer to operate; it does not change cover ranking, cost arithmetic or the reported result.

| Pillar | Score / 4 | Evidence and limits |
|---|---:|---|
| Copy | 3 | The question, explicit operation counts and lack of runtime evidence are clear. Existing wording retained; the text-size action now has a descriptive visible label. |
| Visuals | 3 | Signature relation lanes and saved counter chart retained. The font control moved into the header rather than covering data. Phone, tablet and desktop opening/desk captures include both themes. |
| Color | 3 | Existing palette retained. Stable stopped-state automated checks have no violations in either theme. Complete manual figure contrast and assistive review remain open. |
| Typography | 3 | Local display/body fonts retained with optional display to avoid blocking text. Descriptive font control has a matching accessible label. A correctly frozen computed-font enlargement check shows no page overflow. Native zoom is untested. |
| Spacing | 3 | Existing desktop workspace and phone stacking retained. Header controls wrap; no page overflow at 390, 768 and 1,440px. The legacy spacing scale has exceptions. |
| Experience | 3 | Undo is disabled until a reversible action exists. Active playback stops on live reduced-motion changes, editor opening and policy changes. Named editor, keyboard table regions and meaningful slider value added. |

Total: 18 / 24. This is a scoped interface review, not a general usability study or manual screen-reader certification.

## Confirmed defects and repairs

- Undo previously replaced a note with an empty string before any Clear or editor Apply. It now restores one valid prior action and then disables itself.
- Active playback continued after reduced motion was enabled and in the editor. Both now stop it; static Next prefix remains available.
- The note editor lacked an accessible name. Its heading/description are now associated and the textarea receives initial focus.
- Case controls were a complementary landmark inside main content. They are now a named controls region, preserving the fieldsets.
- Original lab evidence identified a missing root favicon and the icon-only font button label mismatch. A source-styled icon and matching visible/accessibility text address those requests. Later lab diagnostics remain separately recorded.

## Evidence

- Scientific seals, independent bag outputs and all 1,152 counter values pass unchanged. Public projection checker verifies 96 bundles and 2,304 policy/prefix projections.
- Actual browser sweep checks all 96 cases, all three policies and eight prefixes: 2,304 lane/key/cover/intersection comparisons. All 288 saved-output previews match. Ninety-six actual JSON downloads match selected input and all three saved records.
- Final layout/control guard: three widths, both themes, live reduced-motion change, named pausing editor, protected initial Undo and enlarged HTML text. Zero automated accessibility violations in the stable tested states.
- Recovery: index 404 followed by explicit page reload, corrupt case integrity rejection and Retry, invalid cost inputs, two cost scopes with downloaded arithmetic checks, persisted note/reload, Clear/Undo, editor Cancel/Apply and denied-storage note export all pass.

## Test limits and corrections

The first enlargement harness doubled inherited fonts progressively; its huge overflow reading was a harness defect. The corrected harness snapshots computed sizes before applying a single doubling. The initial animation frames had contrast failures from faded text. The final lane transition keeps text fully opaque and retains the short positional motion; the palette itself is unchanged. Stable checks wait for the finite movement to finish. Stable screenshots use software rendering to avoid a capture-compositor duplication artifact.

No spoken-reader, native OS motion, native browser zoom, exhaustive cross-browser or production-runtime claim. The diagram remains a saved-input membership sample, not an execution trace. The fixed-order control saves the same indexed rows; no speedup was established. Hosted bytes and dated performance reports are recorded separately.

Copy and code review found no filler comments or unnecessary prose to remove in the introduced changes. Existing source attribution and research limitations remain intact.

A separate doubled-font check at all three widths found a genuine 39px phone overflow after the first publication. A follow-up constrains the desk grid and allows pattern buttons to wrap within their tracks. The earlier hosted checks and artifact are retained separately; final three-width enlargement and hosted proof must pass on the follow-up head.

The movement-only lane transition avoids the earlier low-opacity text frames. This is an animation readability repair, not a new color palette or a scientific result.
