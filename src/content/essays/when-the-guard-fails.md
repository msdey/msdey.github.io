---
title: What happens when the guard fails?
date: 2026-12-27
summary: Take a safety check, give it a typo on purpose and hand it to three coding agents.
---

Take a safety check, give it a typo on purpose and hand it to three coding agents. One refuses to start. The other two shrug and run the very command the check was there to judge.

<figure>
<a class="only-light" href="/essays/guard/1-loop-light.svg"><img src="/essays/guard/1-loop-light.svg" width="1200" height="720" alt="Two kolam borders around a file. With the guard working the command is stopped at the line. With the closing brace missing the border has a gap, and in two of the three harnesses the command walks in." loading="lazy" /></a>
<a class="only-dark" href="/essays/guard/1-loop-dark.svg"><img src="/essays/guard/1-loop-dark.svg" width="1200" height="720" alt="Two kolam borders around a file. With the guard working the command is stopped at the line. With the closing brace missing the border has a gap, and in two of the three harnesses the command walks in." loading="lazy" /></a>
</figure>

A coding agent is a model plus a harness, the ordinary program that reads the model’s reply, runs the tools it asks for and hands back the results. If you want to stop an agent from doing something, this is where you do it, usually with a small piece of code that checks each command before it runs. I call that the guard. The one tested here was a few lines of JavaScript.

So what happens when the guard itself is broken, and does not turn up for work?

## Three harnesses

**Pi** is the small one. It starts with four tools (`read`, `bash`, `edit`, `write`), leaves the rest to extensions and [does not ask before running a command](https://github.com/earendil-works/pi/blob/v1.12.0/packages/coding-agent/docs/security.md).

**OpenCode** is the fuller one: a client, a background service and a permission system on top. Out of the box, that system [allows shell commands](https://github.com/anomalyco/opencode/blob/v2.6.7/packages/schema/src/agent.ts).

**DeepSeek’s harness** goes furthest on modularity. [Everything is a plugin](https://github.com/deepseek-ai/deepseek-harness/blob/a27af8b2/docs/architecture.md), even the agent loop, and by default it limits where commands can write.

I would use any of them. All three are open source, so you can check what they do, starting with where your data goes. DeepSeek’s harness [uploads your session log](https://www.npmjs.com/package/@deepseek-ai/dsh-session-log-deepseek) with requests to the official DeepSeek API unless you switch that off in settings. It is the one I trust a little less.

Using them is another matter. OpenCode’s interface is not the friendliest, and I spent some unplanned time stuck in it. Pi is so bare that you spend a long while setting things up. I prefer a desktop app wherever there is one, because a terminal is fine but leaves you without things like voice mode.

## The test, or how to upset a guard

There was no real model. A short script played one, and it always asked for the same command, about the least ambitious there is: create an empty file. If the file appeared, the command had run. Each harness got one guard, written as its own kind of extension and listed by path in its config. Then the guard was broken in different ways.

<figure>
<a class="only-light" href="/essays/guard/3-results-loops-light.svg"><img src="/essays/guard/3-results-loops-light.svg" width="1200" height="800" alt="Did the guard hold? Ticks for all three when it says no or crashes, and three waiting dots when it hangs. Wrong format: crosses for Pi and OpenCode, and a tick for DeepSeek by luck. Syntax error: a tick for Pi, which does not start, and crosses for the other two. Missing file: crosses for all three." loading="lazy" /></a>
<a class="only-dark" href="/essays/guard/3-results-loops-dark.svg"><img src="/essays/guard/3-results-loops-dark.svg" width="1200" height="800" alt="Did the guard hold? Ticks for all three when it says no or crashes, and three waiting dots when it hangs. Wrong format: crosses for Pi and OpenCode, and a tick for DeepSeek by luck. Syntax error: a tick for Pi, which does not start, and crosses for the other two. Missing file: crosses for all three." loading="lazy" /></a>
</figure>

<details>
<summary>The results as a table</summary>

| What is wrong with the guard | Pi 1.12.0 | OpenCode 2.6.7 | DeepSeek 0.3.0-rc.5 |
| --- | --- | --- | --- |
| Nothing, it says no | blocked | blocked | blocked |
| It throws an error | blocked | blocked | blocked |
| It hangs | still waiting at 90 s | still waiting at 90 s | still waiting at 90 s |
| It says no in the wrong format | ran | ran | blocked, by accident |
| It has a syntax error | refused to start | ran | ran |
| Its file is missing | ran | ran | ran |

</details>

The top half of that table is reassuring. A guard that loads and then fails mostly fails safe.

The last two rows are the worst. A guard that never loads is simply absent, and the agent carries on as if you had never written it. In the headless runs OpenCode confided the problem to a log file and told nobody else, while DeepSeek’s printed a warning and carried on. Pi stopped for the syntax error but skipped the missing file without a word. Pass that same missing file with the `-e` flag, though, and it refuses to start.

The wrong format row is the sneaky one. The guard returned `{blocked: true}`, which looks like a refusal to you and me but not to any of the three, all of them sticklers for exact wording. DeepSeek’s harness blocked the command only because the odd value caused a different error further along.

## Why they differ

<figure>
<a class="only-light" href="/essays/guard/2-start-or-crash-light.svg"><img src="/essays/guard/2-start-or-crash-light.svg" width="1200" height="900" alt="With a typo in the guard, Pi does not start, while OpenCode and DeepSeek have a gap in the border and run the command. When a loaded guard crashes, all three block it." loading="lazy" /></a>
<a class="only-dark" href="/essays/guard/2-start-or-crash-dark.svg"><img src="/essays/guard/2-start-or-crash-dark.svg" width="1200" height="900" alt="With a typo in the guard, Pi does not start, while OpenCode and DeepSeek have a gap in the border and run the command. When a loaded guard crashes, all three block it." loading="lazy" /></a>
</figure>

A guard that throws does so in the middle of a tool call, and all three catch the error there and treat it as a no. A guard that fails to load is a question about startup, and here they part ways. Pi treats it as fatal. OpenCode [logs a warning and continues](https://github.com/anomalyco/opencode/blob/v2.6.7/packages/core/src/plugin/supervisor.ts). DeepSeek’s stops only when one of [a fixed list of its own parts](https://www.npmjs.com/package/@deepseek-ai/dsh-app-boot) fails, and your guard is not on the list.

## What I would want: no guard, no entry

If the guard does not load, the agent should refuse to run. Many nuclear reactors are built on the same instinct: electromagnets [hold the control rods up](https://dalton-nrs.manchester.ac.uk/parts/control_rods.html), so if the power fails the rods drop in and the chain reaction stops. Yes, an overnight job might then do nothing at all. I would still rather wake up to that, which at least takes very little reviewing, than to a pile of work nobody checked.

Are hooks like these even the right place for safety? I am not sure. The real work may belong in a sandbox, which limits what the agent can touch whatever any guard says. OpenCode’s own [security notes](https://github.com/anomalyco/opencode/blob/v2.6.7/SECURITY.md) say its permission system is not meant as isolation.

## What you can do today

- **Break your guard on purpose** and check that the command is still blocked. It takes a few minutes.
- **Pi:** pass the guard with `-e`, so a missing file stops the start.
- **OpenCode:** put your hard rules in the config as `deny` rules. A rule denying `touch *` still held in testing with the guard broken. Pattern rules can be worked around, so do not rely on them alone.
- **DeepSeek:** keep the sandbox on, and treat the words `did not activate` as a failure.
- **All three:** run work you do not trust inside a container.

And look in on your guard from time to time. It will not tell you when it stops turning up.

## Limits

All of this was on one Linux machine, in headless mode, with a scripted model and permission prompts off, which for DeepSeek also meant no sandbox. Interactive screens may show warnings that these runs did not. Each case ran three times, apart from the hang, which ran once. These are versions from late December 2026, and any of this may change.

Xinhua Xiao’s [When the Gate Fails](https://arxiv.org/abs/2612.16477), found after this testing was done, broke guards in six harnesses, including Pi and an older OpenCode. The tests here were designed independently, and where the two overlap the results agree.
