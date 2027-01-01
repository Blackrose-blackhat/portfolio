---
title: "Building Mochi, a Desktop Pet That Asks Before It Acts"
date: "2027-01-01"
description: "A 3D pet for macOS that remembers your work and operates your Mac, and the rules in code that decide what it may touch."
---

![Mochi shoots a thread along the edge of a window, swings under it and swings back](/blog-assets/building-mochi/swing.gif)

Mochi is a small coral fur-ball that stands on the top edge of whatever window I'm working in. When I switch windows, it runs along the edge and leaps to the next one.

It also does two useful things. It remembers what I was working on, so I can ask "what was I doing before lunch?". And it can operate the Mac: open an app, find the tab with that song in it, message a colleague that I'm running late.

The first part makes people smile. The second part should make you nervous. Most of the interesting work was in earning the right to do it.

## The problem with an assistant that has hands

An assistant that only talks can be wrong, and you shrug. An assistant that types and clicks can be wrong in someone else's inbox.

The usual answer is a careful prompt: *never press a payment button, always ask before sending*. But a prompt is a request. The model reads it next to everything else, including text on the screen that somebody else wrote. I didn't want "please don't" to be the only thing between a web page and my bank.

So in Mochi the model can ask for an action, and ordinary code decides whether it happens.

## Four groups

Every action falls into a group, and the group depends on **what it would touch**, not on how the request was worded.

- **Looking**, always allowed: what's open, what's playing, reading the calendar.
- **Harmless doing**, done at once: opening an app, switching tabs, play and pause.
- **Acting**, only after a yes: typing, clicking, sending mail, moving a ticket.
- **Never**, not even with a yes: passwords, payment buttons, terminals, security settings.

Before it clicks, Mochi checks the real button: which app it's in, the title of the window, what kind of control it is and what its label says. A password field is refused because macOS says it is one. A button labelled "Place order" is refused because of its label.

```mermaid
flowchart TD
    A["You ask"] --> B["Model proposes a step"]
    B --> C["Code looks at the target"]
    C --> D{"Which group?"}
    D -->|Looking or harmless| E["Do it"]
    D -->|Acting| F["Read the plan back"]
    D -->|Never| G["Refuse"]
    F -->|Yes| H["Check again, then do it"]
    F -->|No| I["Drop it"]
```

The "never" check runs first, every time, even after a yes. Saying yes to "message Daniel" can't turn into permission to press something else that's off limits.

Terminals are on the never list for a simple reason. In most apps, typed text is just text. In a terminal, typed text runs.

## There is only one keyboard

This one is easy to miss. If Mochi is halfway through typing a message and I switch to another app, its next keystrokes land wherever I just went.

So it remembers which app it last left in front. If something else is there when the next step begins, it takes that as me moving on. It stops typing, doesn't drag its own app back, and asks whether to carry on. A half-written message is never sent.

## Knowing when you've finished talking

You can say "Mochi" and just speak. The hard part is knowing when to stop listening.

A short pause cuts people off mid-thought. A long one makes every answer feel slow. Mochi waits about two seconds of silence, and stretches that to about 3.6 when the sentence clearly isn't over: when it ends in "to", "and" or "um". Hindi joiners like "aur", "ki" and "matlab" count too.

## Remembering, privately

Mochi logs which windows were in focus and the text in them, to a SQLite database with full-text search. A question like "what was I working on this morning?" pulls the matching entries and hands only those to the model. It takes about three seconds.

A log like that is worth protecting:

- **It stays on the Mac.** Matching entries leave only when I ask a question.
- **Some things are never read.** Password fields, password managers, banking sites and private windows.
- **Forgetting is real.** Deleted text is scrubbed from the file, not just unlinked.

It learns habits the same way. When a request works, it saves the route: which app, what it looked for, what it clicked. It never saves the words it typed. Next time, "message Maya" goes through the same app that "message Daniel" did.

## Staying out of the way

A pet that heats up your laptop gets deleted in a day, so Mochi aims to stay under 1% of one processor core.

The trick is to do nothing. A calm pet isn't redrawn at all. Its breathing is an animation handed to the system, and the 3D scene only draws when the pose changes. Sitting on one window with the wake word on, it measured between 0.6% and 0.95%.

The poses aren't drawn either. The body is 22 stacked shells of fur, and springs push it into running, leaping, landing flat or falling asleep.

## From the phone

![Pairing a phone with a code, then a chat where Mochi reads its plan back and waits for a yes](/blog-assets/building-mochi/phone.png)

A paired phone can talk to Mochi over a private network. The Mac does the work and nothing is copied to the phone.

The rules get stricter here. At my desk I can turn the read-back off. From the phone I can't, because nobody is watching the screen.

## What I learned

The personality and the safety turned out to be the same problem. People forgive a small creature that asks "shall I go ahead?". They don't forgive one that surprises them.

And if something must never happen, don't ask the model nicely. Put it in code, where you can test it.

Mochi isn't public yet. I'm still working on it.
