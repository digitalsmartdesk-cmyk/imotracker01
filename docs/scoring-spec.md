# Scoring spec (illustrative, demo only)

These rules were written for the demo. They are **not validated** and must not be presented as clinical or psychometric results. The implementation is `strain()`, `computeResult()` and `levelOf()` in `src/app.js`.

## 1. Each answer becomes a "strain" value from 1 to 5

Higher means "this shows up more strongly". Question numbers below are 1-based (Q1 is index 0 in code).

- **Scale questions** (1 to 5): strain is the value, **except** Q6, Q9, Q12 and Q15, where the high end is the easier end, so strain is `6 - value`.
- **Frequency questions** (Never, Rarely, Sometimes, Often, Almost always = 1 to 5): strain is the value. Q2, Q8, Q10, Q13.
- **Agree/disagree** (Strongly disagree to Strongly agree = 1 to 5): strain is the value. Q14.
- **Choice questions** use a hand-written map, in the order the options appear:

| Q | Options and strain |
|---|---|
| Q3 (how it feels when others do better) | Motivated 1, Sad or discouraged 5, Jealous or resentful 4, Indifferent 2, Ashamed 5, A mix of motivated and bad 3 |
| Q5 (friends like something you don't) | Pretend to like it 5, Stay honest 1, Try it genuinely 2, Go quiet and avoid the topic 3, Feel left out and wish I liked it 4 |
| Q11 (someone mocks you in front of others) | Laugh it off 1, Say something back confidently 1, Go quiet and feel upset 4, Cry or feel very hurt 5, Tell a teacher or parent 2, Make fun of them back 3 |

- **Q16 (open text)** is not scored. It is shown to the parent verbatim, and an empty answer is allowed.

## 2. The 15 scored questions form five areas

| Area (parent-facing name) | Short label on radar | Questions |
|---|---|---|
| Comparing with others | Comparing | Q1, Q2, Q7 |
| Feelings about others' success | Others' success | Q3, Q14 |
| Marks, rank and competition | Marks & rank | Q4, Q12, Q13 |
| Fitting in with friends | Fitting in | Q5, Q6, Q8 |
| Belonging and teasing | Belonging | Q9, Q10, Q11, Q15 |

Every scored question is used exactly once.

## 3. Area average to a word

The area's strain is the average of its answered questions (3 if none answered).

| Average | Word | Band shown |
|---|---|---|
| below 2.5 | Light | 1 of 4 filled |
| 2.5 up to 3.5 | Some | 2 of 4 |
| 3.5 up to 4.25 | Marked | 3 of 4 |
| 4.25 and above | Strong | 4 of 4 |

All-3 answers therefore read as "Some". The bands use tints of one hue (no red, amber or green).

## 4. Report content

- One reading sentence per area and word (`READ` in `app.js`), using the child's name and gender-neutral "they/their".
- A summary sentence names the area that shows up most and the one that shows up least. If the strongest area is "Light", it says peer influence shows up lightly across all five.
- When an earlier report exists, the report adds a comparison sentence and marks the earlier word on each band with a dashed outline and a dashed line on the radar.
- "In their own words" shows the child's chosen answers to Q3, Q5, Q11 and Q13, and the Q16 text.
- "Two places to start talking" gives two prompts each for the two strongest areas (`STARTERS`).
- No overall score, percentage or age benchmark is shown anywhere.

## 5. Sanity checks that were run

- All lowest-strain answers give Light in all five areas; all highest give Strong in all five.
- The union of the five areas' questions is exactly Q1 to Q15 with no repeats.
- The seeded sample report reads: Comparing = Some, Others' success = Strong, Marks & rank = Marked, Fitting in = Some, Belonging = Some.

## 6. What to do before using this for real

Replace the maps and thresholds with ones validated for the age group and the Indian context, and have a child psychologist review the report wording and the response to high-strain answers.
