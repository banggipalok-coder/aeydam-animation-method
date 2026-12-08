# Resumable long renders

## Plan the render before starting it

- Estimate the total frames and the seconds per frame from a short timed sample before committing to a full render.

- Treat any render expected to run over 30 minutes as interruptible, because the machine can restart or the process can be killed long before it finishes.

- Run one heavy render at a time on a small machine, since parallel renders share few CPUs and slow each other several times over.

- Show the user a stills contact sheet and get approval before the long render, so hours are not spent rendering shots that need changes.

## Persist every frame or shot

- Render to a numbered image sequence in the workspace, one file per frame, instead of a single video file that is only written at the very end.

- Keep frames, logs and progress state in the workspace and never only in a temporary folder, because a restart can wipe temporary storage.

- Write each frame to disk as soon as it finishes, so an interruption loses at most the frame in progress.

- Record the total frame count, the frame range and the output folder in a small state file beside the frames.

- Encode the finished image sequence to video with ffmpeg only after every frame exists, then add audio and run quality checks on the encoded file.

## Resume instead of restarting

- Check which numbered frames already exist before rendering, and skip them so a resumed job continues where it stopped.

- Verify a sample of existing frames is readable and matches the current scene before reusing them, and re-render only missing or corrupt frames.

- Never restart a long render from frame zero after an interruption when saved frames can be reused.

- Respect a user pause by stopping cleanly and leaving the saved frames and state file in place for a later resume.

## Report progress honestly

- Compute the time estimate from the recent frame rate, such as the last 60 frames, rather than the average since the start.

- Report frames done out of the total, the measured rate and the estimated finish, and say plainly when another job is slowing the render.

- Notify the user proactively when the render finishes or dies, instead of waiting for them to ask for progress.

- Confirm the final video file exists and passes basic checks for duration, resolution and frozen or black frames before saying it is done.

## Available connectors

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Alternatives for better results

- Split a long render into per shot sequences when shots may need individual fixes, so one bad shot does not force a full re-render.

- Lower the resolution or sample count for a timing test first when the frame rate is unknown, then scale the estimate to full quality.

- Queue competing heavy jobs one after another overnight instead of running them in parallel when the user does not need them immediately.
