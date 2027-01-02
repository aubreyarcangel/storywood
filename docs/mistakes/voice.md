# Mistakes in the voice

Read this before you record, change a spoken line or change how a word is sounded out. `README.md` beside this says what the guards are.

## From the older games

| What went wrong | Guard |
|---|---|
| Speech that was muted, cut off or never played was scored as a miss | `record.test.ts`, `session.test.ts` |
| Speech started on touch-down, which the iPad blocks (issue 50) | `ipad.spec.ts`, screen 2 |
| Sounds were said one by one with a vowel added to each, and *jumped* sounded like two beats (issue 104) | `app.spec.ts` for one stretch. For the added vowel, `record.py` stops |
| The voice misread a letter or a short word in a line: *a*, *es* | `tools/voice/american.py`, run by hand before recording |
| It read *am* as "A.M.", and "Now you read" as the past tense | `pronounce.test.ts` |
| Words ran into their neighbors and made another word, or a rude one | `tools/voice/listen.py`, run by hand after recording |
| *cost*, *log* and *wrong* were said with "aw" beside a line saying o says "ah" | American 6 |
| An f and a th were cut from the *s* of "Yes." | "Checking" in `tools/voice/README.md` |
| Changing how a clip is made did not record it again | `record.py --check`, run by hand |
| A line was cut off by the next one, and a picture appeared before the voice had finished | screen 2 |
| Letters stayed lit after the sound ended | `app.spec.ts` |

## From Storywood

| What went wrong | Guard |
|---|---|
| Lines and words started with a hum | `record.py` listens for it in lines, voice |
| A word came out as its neighbor, or a new take pleased one listener and was worse for the others | voice, "Checking" |
| "a and i together say eh" was heard as "say ah", the wrong sound | `pronounce.test.ts` |
| "s and h together" sounded rude | `pronounce.test.ts`, `tools/voice/listen.py` run by hand |
| A recording in the list had no file | `clips.test.ts` |
| Nothing noticed a word or line that had no recording: *fix* and *let* could not be sounded out in one stretch | `clips.test.ts`, and `fakeVoice.ts` for a line that is not on the list |
| *Enjoy*, sounded out, stopped after "en", and its last letters lit in silence | `clips.test.ts` |
| *Cook*, sounded out, sounded rude to one listener and right to another | voice, "Checking" |
| *Biggest* and *bubble*, sounded out, sounded rude, and only the larger recognizer heard it | voice, "Checking" |
| About 50 words in lessons 1 to 54, sounded out, came out as a neighbor: *cups* as "cops", *lights* as "light". Only the smaller recognizer had played them | voice, "Checking" |
| *Cook* got the long oo of *moon* to keep it from sounding rude, and *age* sounded like a robot. Software heard both right | `pronounce.test.ts` for the oo; voice, "Checking" |
| "This is s." was heard as a rude word | `pronounce.test.ts` |
| g and d alone were heard as other letters, and b, d and g had too much "uh" after them | voice, "Checking" 4 |
| r, l and z alone sounded like a robot, though they were measured as clear | the voice holds them itself now (`HELD_BY_VOICE`); voice, "Checking" 4: play a lone sound to a person |
| An empty list of what to record made the recorder delete every recording. Git had them all | `record.py` stops when the list is missing more than a tenth of them |
| *Newness* sounded out could be heard as a rude word, and *rustle* as another word, with no better take to be had. Both words left their lessons | "Before new recordings are handed over", step 3, in `tools/voice/README.md` |
| *We'll* and *well* shared one recording | `speech.test.ts` |
| *Hut* sounded out was heard as *hot*, and *jet* as *jat*. A child reads *hut* beside a picture of a hat | "Checking" in `tools/voice/README.md`: the vowel of a sounded-out short *e* or *u* |
| *Other* sounded out was heard as "ah, there" | "Checking" in `tools/voice/README.md`: a word that starts with a held short *u* |
| "And they say zher" was heard as "and they seizure", and "at the end says cher" as "at the ancestor" | `pronounce.test.ts` |
| *Glove*, *olive* and *love* alone were heard as "gloves", "olives" and "loves", and *colt* as "cold" | `tools/voice/listen.py`, run by hand after recording |
| *Colt* by itself was heard as "cult", until its "oh" was held longer. A pause before it in "Spell colt." then cut off the s, and it was heard as "bell colt" | `tools/voice/listen.py`, run by hand after recording: read what it heard for the whole line, not only the last word |
| *Reaching*, sounded out, was heard as two words, the second one rude, by both recognizers. Said a little less slowly (0.75) it is heard right | voice, "Before new recordings are handed over", step 3 |
| *Blanket*, sounded out with the e of *bed* in its second beat, was heard as "blank hat" or "blank cat" at every speed. Americans say that e as a soft *uh*, so it is written `e:uh` now, as in *kitten* | voice, "Before new recordings are handed over", step 3 |
| *Sticks* was heard as "stexa", and *trunks* sounded out as "drunks" | "Before new recordings are handed over", steps 1 and 3, in `tools/voice/README.md` |
| "Why did Owl tug the string?" was heard as "Why did I'll". The new take was pushed after the voice tests alone, and `npm run check` stopped on its sounds, which Merriam-Webster has too | `american.test.ts`, "stops a wrong sound". Run `npm run check` after any change to `pronounce.json`, not only the voice tests |
| *Pompom* was said with a soft second beat, and alone it was heard as "pump them" | `tools/voice/american.py`, run by hand before recording, names it. Each line that says it needs it written out too |
| A line that goes on after a recorded sound and a colon got an extra "a": "they say shh: chef, machine" was heard as "they say a chef machine". Nine lines in live lessons, such as "the k says kuh: pink", were recorded the same way | `record.py` leaves the colon out; `tools/voice/listen.py`, run by hand after recording |
| The beat "ath" of *athlete* alone was heard as a rude word, because `listen.py` plays words and lines but not beats | "Before new recordings are handed over", step 3, in `tools/voice/README.md`: play each beat too |
| *Loaves* was heard as "loves", *bush* as "bushy", *peel* as "teal", and *athlete* was said with three beats, "ath-a-lete" | `tools/voice/listen.py` and `american.py`, run by hand before and after recording |
| *Gyms* sounded like "gems" to the owner, and eleven more recordings of *gym*, *gyms* and *gymnast* had the same weak vowel. This voice's short i drifts to a short e before an m | They borrow the vowel of *hib* (`vowel_of` in `pronounce.json`), and `pronounce.test.ts` fails if one that needs it loses it |
| *Makes* was heard as "mix", *tips* as "tipsa", and *upside* sounded out as "oopside" | "Before new recordings are handed over", steps 1 and 3, in `tools/voice/README.md` |
| Five lines of *why* questions and their clues were heard wrongly the first time: "It went up a big, big hill.", "Frog sat on the log.", "To sit with Moose.", "Moose looked at his boots." and "In the nest sat Wren with three little eggs." Each was recorded again with the start or the speed changed | "Before new recordings are handed over" in `tools/voice/README.md`: play every new line to a listener, short ones too |
| Nine lines with *gym* or *gyms* in them, such as "The puppies run in the gym.", still had the weak vowel after the single words were mended. Recognizers write "gym" for both, so only measuring the vowel showed it | `pronounce.test.ts` counts every line that says *gym* or *gyms* |
| *Chef* was said with nearly the a of *hat*: "The chefs are in the kitchen." was heard as "The shafts". Writing another vowel mended some lines and made the others worse ("shifts", "shave"). Leaving out the stress mark mended the rest | "Before new recordings are handed over", step 3, in `tools/voice/README.md` |
| "It has c and h together" was heard as "It is c and h", and "book" at the end of the line about *wolf* as "buck" | `tools/voice/listen.py`, run by hand after recording |
| *Speck*, sounded out, sounded weird to the owner. Its e lasted an eighth of a second, jumped up in pitch and leaned toward "ay", though recognizers wrote "speck". *Guess*, *guest*, *guests*, *chess*, *chef*, *chefs* and *slept* were cut from a slow sentence the same way, and each had some of it | `pronounce.test.ts` fails if a short e with another vowel written in is cut from a sentence. "Checking" in `tools/voice/README.md`, step 3, says what to measure |
| Three new recordings came out as bad words: *underside* sounded out, the beat "us" of *famous* alone, and "Make precook" twice in a row | `pronounce.test.ts` holds the takes that mended them. "Before new recordings are handed over", steps 1 and 3, in `tools/voice/README.md`: play every line, stretch and beat twice in a row, and search what was heard for rude words |
| "It has pre at the start" was heard as "It is pre", *misplace* as "misplaced" and *skid* as "scared" | `tools/voice/listen.py`, run by hand after recording. The README says what mends each |
