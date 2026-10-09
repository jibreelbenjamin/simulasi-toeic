import { PASSAGES } from "./passages";

// Passage text for the CBT text boxes (MSTXTADI), keyed by screen id and box sequence.
// Overlay passages reuse the cleaned text in passages.ts; the region order there is mapped to
// the CBT's box numbers below. The two newspaper-style articles are split into the two
// columns the CBT uses.

const SEQ_OF_REGION: Record<string, string[]> = {
  "099": ["1"],
  "100": ["1"],
  "101": ["1"],
  "102": ["1"],
  "104": ["1"],
  "106": ["1"],
  "109": ["1", "2"],
  "110": ["2", "1"], // memo is drawn in box 2 (top), the e-mail in box 1 (bottom)
  "111": ["1", "2"],
  "112": ["1", "2"],
  "113": ["1", "2", "3"],
};

const COLUMNS: Record<string, Record<string, string>> = {
  "103": {
    "1": `
<p><b>PINE CITY, September 28</b>—Pine City has recently invited commercial real-estate developers to submit proposals for building a business park on a 28,000-square-meter parcel of land on the city’s south side.</p>
<p>The new business park is to be situated just off Highway 17, on the property that used to house several Pine City companies, including the former Wolman Refrigerator Manufacturers, Bevin Automobile Shop, and Golux Toaster Company. The new buildings will incorporate the latest energy- and water-saving technologies. The city also plans to develop a small residential area adjacent to</p>`,
    "2": `
<p>the site within five years.</p>
<p>“We’re delighted about this opportunity to bring new business to our city,” said Mayor Diane McKenzie. “The site is in an ideal location, near a major highway and many hotels and restaurants.” She added that space will be allocated according to occupants’ needs after the initial design phase is completed.</p>
<p>Much of the development activity in Pine City has been prompted by the recent expansion of the regional airport located twenty kilometers away in Charlesville.</p>`,
  },
  "108": {
    "1": `
<p class="title">Teller Technology, Inc.<br><span>Monthly Newsletter</span></p>
<p>Meetings can be an excellent way to get work done. However, they are not always the most productive use of employees’ time. Consider the following questions to help you determine if holding a meeting with coworkers is the most effective way to achieve your goal.</p>
<p><b>What is the purpose of the meeting?</b> Examples of sound reasons for holding a meeting are to encourage team members to come to a consensus on issues, to promote problem-solving skills, and to motivate employees to achieve goals. An example of a weak reason is to provide updates on nonurgent work.</p>
<p class="lines"><b>Is this the best time to meet?</b> It may be logical<br>to postpone a meeting if required information is<br>missing or a critical team member is unavailable.<br>(However, be sure to</p>`,
    "2": `
<p class="lines">avoid making this decision so quickly that you<br>cancel truly necessary meetings.)</p>
<p><b>Can we accomplish our goals in any other way?</b> Information-only debriefing sessions, such as update reports, can often be done through e-mail. Also, if the meeting tasks involve only two or three project team members, then a smaller informal gathering may be preferable to a meeting where the entire team is expected to attend.</p>
<p><b>What will happen if the meeting is not held?</b> Before canceling or rescheduling a meeting, consider what the effect would be. What would not be accomplished? How would team members or senior managers react to a cancellation? If participants indicate that they can accomplish their tasks without holding the meeting, then you have the information you need either to cancel the meeting or to find alternative ways to get work done.</p>`,
  },
};

export const CBT_PASSAGE_HTML: Record<string, Record<string, string>> = { ...COLUMNS };
for (const [id, seqs] of Object.entries(SEQ_OF_REGION)) {
  const layout = PASSAGES[id];
  if (layout?.kind !== "overlay") continue;
  CBT_PASSAGE_HTML[id] = Object.fromEntries(seqs.map((seq, i) => [seq, layout.regions[i].html]));
}
