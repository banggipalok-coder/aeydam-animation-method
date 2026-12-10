# Animation Render Truth Gate

## Prove the actual render path

- Inspect the entry point, imports, dependencies, render command, logs, and generated frames before naming the engine or method that produced an animation.

- Classify every tool and skill as installed, available, tested, applied, or actually rendered, and claim only the highest level the evidence proves.

- Treat an installed package, a title card, a proof still, or a successful import as evidence of availability only, never as evidence that the production output used it.

- Record the source files, renderer, command, frame range, and output path beside each benchmark so another session can reproduce the claim.

- Correct the claim immediately when the code shows a fallback path, and name the fallback plainly instead of describing the intended path.

- Give every concurrent frame its own mesh and render buffers, and clear shadow maps and leftover geometry between shots so one frame cannot leak ghosts into another.

## Lock the reference and scale before full production

- Extract reference frames and build a contact sheet before judging quality, then define the passing traits for composition, scale, layers, environment, lighting, camera, motion, typography, captions, and audio.

- Learn the reference method without copying its identity, characters, logos, wording, or exact shot sequence.

- Approve one representative still or one short test shot before a full render whenever character quality, rig quality, or scene construction is still uncertain.

- Compare the test and reference side by side at the size the user will actually view, including a phone sized view for vertical video.

- Compare each recurring character side by side with the approved master before rendering, checking hair silhouette and parting first, then face, outfit, and body proportions.

- Lock each character to a fixed world height and record the intended framing band for every shot before rendering. Use the project standard when one exists, and otherwise start from wide shots near 18 to 24 percent of frame height and medium shots near 28 to 38 percent.

- Create close ups by moving the camera, never by enlarging the speaking actor or shrinking the others. Reject free per shot actor heights that make scale change while the background stays still.

- Keep full production on hold when the test remains visibly below the reference, and fix the method or assets before producing more episodes or variants.

- Produce and approve one episode or video before building a batch buffer on the same engine. A later episode inherits nothing from an unapproved earlier one.

## Inspect the finished file in motion

- Extract frames from the actual exported MP4 for every shot, covering at least the start, middle, and end, plus consecutive frames wherever anything moves fast or crosses another object.

- Treat stills and contact sheets as a first pass only. Motion defects such as doubling, blinking, disappearing, backwards travel, and passing through other objects are invisible in a single still.

- Build sequential frame strips for every shot from the exported MP4 and inspect them in time order before assigning any score. Use a dense enough strip to see each gesture begin, hold, and end, and add consecutive frames around every contact, turn, entrance, exit, and render chunk boundary.

- Treat frame counts, frame difference metrics, and clean automated audits as diagnostics only. A clean numeric audit never proves that hands, faces, props, or gestures look right in sequence.

- Check travel direction, lane or path logic, collisions, ghost copies, leftover shadows, and geometry from earlier shots in every motion sequence.

- Check for truly separated layers, working pivots, contact shadows, believable occlusion, connected hands and feet, consistent identity, and supporting characters that can act rather than slide as flat sprites.

- Inspect enlarged crops of every visible hand and held prop at phone scale and larger. Confirm one hand per arm, the thumb on the anatomically correct side, a connected wrist and forearm, fingers that wrap the prop, and contact that stays attached through the whole gesture.

- Inspect enlarged crops of faces, feet, and crowd members in every shot. Reject reversed or doubled limbs, blob hands, identical crowd faces, scary proportions, floating feet, and limbs that bend against their joint direction.

- Check signs, text, mirrors, and reflections in the exported frames. Reject slanted signs, mirrored faces that differ from the approved master, unreadable text, and props that are oversized for the hand or body holding them.

- Watch each gesture cycle for glitching, freezing, snapping back, repeating the same movement without story reason, and drifting between render chunks. A defect repeated across scenes is a pipeline defect, so fix the shared rig or renderer instead of patching one shot.

- Build horizons, skylines, roads, and room depth as integrated world geometry with matching light and perspective. Reject pasted looking overlays and bounded sets that visibly end inside the frame.

- Measure each main character height as a percentage of frame height in the extracted frames and compare it with the intended band for that shot. Record the numbers beside the QC result.

- Measure HUD and title alignment from the rendered pixels, including centre alignment and spacing, instead of trusting layout values in code.

- Check local shot timing, anticipation, coherent poses, object interaction, purposeful camera movement, and transitions that follow the action.

- Reserve sine motion for genuinely periodic movement such as breathing or a repeating gait, and drive story actions from timed poses and events.

- Check the opening hook, visual change cadence, voice synchronization, caption readability, sound design, and ending against the reference rather than against internal taste alone.

- Reject flattened artwork, fake parallax, crop zoom presented as camera work, and static environments when the reference standard requires real depth and movement.

## Decide and report honestly

- Treat quality scores, similarity scores, frame counts, passing unit tests, and the existence of an MP4 as diagnostics, never as a visual pass by themselves.

- Anchor every score to the last user approved episode or reference and name what visibly improved. Never raise a score because an episode is later in a sequence or because canon and technical checks are complete.

- Never anchor a score to a target the user set. When the honest score is below the approved floor or the requested target, report the lower score and the remaining defects instead of rounding up to the target.

- Cap the score below the approved floor when any fatal visual defect remains, including wrong identity, broken scale, pasted overlays, ghost geometry, wrong travel direction, a bounded empty environment, reversed or doubled or blob hands, a broken prop grip, glitching or frozen gesture cycles, and crowd anatomy the user would read as scary or wrong.

- Report each gate as passed or failed with the evidence path, the remaining visual gaps, and the next root fix. Name the sequential strips and enlarged anatomy crops behind every score claim.

- Call work ready, final, or publishable only after the actual render path, the reference comparison, the character height measurements, and the full MP4 motion inspection all pass.

- Recheck the exact exported file that will be published, not an earlier render, and confirm the published copy matches it before announcing publication.

- Retract the score at once when the user catches a defect after a QC claim, then audit every shot and every sibling episode built on the same engine rather than only the frames the user marked.

- Preserve approved assets and run regression checks after each fix so a repair in one scene does not quietly break identity, rigging, or earlier scenes.

- Fix routine defects autonomously within the authorization already given, and reserve user approval for the agreed visual gate or a real change in direction.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Build one excellent five second shot before a full episode when the reference standard is high and the pipeline is unproven.

- Study an example package in isolation, verify what its code actually renders, then rewrite the learned method in original production code.

- Split a failing benchmark into character, environment, camera, and audio tests so the weakest layer can be repaired without rebuilding everything.

- Reuse a user approved episode engine as the starting point for the next episode, then prove the upgrade in extracted frames instead of rebuilding on an unproven path.
