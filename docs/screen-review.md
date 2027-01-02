# Reviewing a screen, a sound or a test

For an agent that did not write the change. `npm run ready` holds much of this already, so these are the parts that no test can see. Report what you
checked, what you found and what you could not check. What a child reads, sees or hears has its own list: `docs/content-review.md`.

1. **What was asked for.** If the request could mean two things that would look different to a child, the owner was asked first.
2. **One thing at a time.** A line ends before the next one starts, and a picture that gives the answer comes after the voice has finished.
   Speech starts from a finished tap (`click`), because an iPad blocks it on touch-down.
3. **Help belongs to what was missed.** It goes away once the child is past that part, and it does not look like the outline around a
   button chosen with a keyboard.
4. **Choosing what is already chosen changes nothing**, such as the same grade or the same child.
5. **Labels cannot be misread.** "Level 1 · 10 books" was read as one number. Show the label to someone who has not seen it.
   Letters a child reads are all in the reading font, so *a* and *g* keep one shape.
6. **On a real iPad**, ask the owner to try what Safari's engine here cannot show for sure, such as sound from the home screen, dragging, and
   coming back after a lock. `docs/try-on-ipad.md` has the list: add what this change needs.
7. **A new test can fail.** Break the code once and see it fail. A test must not take its answer from the code it checks.
   It reads a wrong tile from the screen and never names it, because spare letters change.
8. **No test got weaker in silence.** Name in the pull request every test that was removed or loosened, and why.
9. **Documents do not count.** Write the command that counts, not a number that goes out of date.
10. **It ends.** Everything a child can start comes to a clear end, shows how much is left, and goes on only if they choose to.
11. **Every state shows on the evening colors**: right, wrong, hinted, lit, chosen by keyboard and switched off, and a black animal wherever creatures are
    shown. Look at each. The tests see letters and large bright areas, and not rings, borders or pictures.
12. **A button that stays may be about something new.** `src/ui/doubleTaps.ts` holds back every button that has just appeared, so that the second
    tap of a double tap does nothing there. It cannot see a button that stays while its meaning changes, such as Next in a story, or one
    that moves under the finger. One that wobbles after a miss asks `isSameMiss`, so that a double tap is one miss. The others need a new `key`, or `data-showing` with what they are about.
    React also keeps a button when another takes its place in the same spot of the page. And a `key` that changes while a child is still
    answering holds back a button they need.
13. **What was there before still makes sense.** Name each older rule and screen this change touches, and say whether it still makes sense. Search for each new style's class name too: a screen that already uses it would change. One grade always had to
    stay on, until letters made that rule wrong and nobody went back to it.
14. **The tests play the build you changed.** A run that was cut off leaves its server behind, and the next run plays the old build. Run `ps aux | grep "vite preview"` first,
    and stop one that is yours.
15. **Everything that is one of a kind is compared with the others.** Put two chapters, lessons or stories side by side, one with an odd and one with an even number of pages: titles and buttons stand in the same place.
    When a new kind of thing joins the record's stories, sentences or patterns, run `RUNS=1 DAYS=60 npm run pretend-children` too, because no test plays it.
