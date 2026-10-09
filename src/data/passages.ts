// Part 7 passage text. In the original CBT the images are empty frames (e-mail windows,
// web pages, memos) and the passage text was drawn on top of them. Each region below is a
// pixel box inside the image's natural size where the text belongs.
//
// Explicit <br> line breaks keep "paragraph X, line Y" references in the questions valid
// (Q174, Q182, Q187, Q193). Region text scales with the image, so wrapping stays stable.

export interface PassageRegion {
  x: number;
  y: number;
  w: number;
  h: number;
  html: string;
  /** Font-size multiplier for long texts in small boxes (default 1). */
  scale?: number;
}

export type PassageLayout =
  | { kind: "overlay"; regions: PassageRegion[] }
  | { kind: "article"; html: string; columns?: 2 };

const pos = (n: number) => `<b class="pos">—[${n}]—</b>`;

/** "Questions 147-148 refer to the following ___." (Parts 6 and 7) */
export const REFERS: Record<string, string> = {
  "094": "announcement",
  "095": "information",
  "096": "notice",
  "097": "article",
  "099": "Web page",
  "100": "online comments",
  "101": "e-mail",
  "102": "notice",
  "103": "article",
  "104": "information",
  "105": "text-message chain",
  "106": "e-mail",
  "107": "online chat discussion",
  "108": "article",
  "109": "e-mails",
  "110": "memo and e-mail",
  "111": "advertisement, form, and e-mail",
  "112": "e-mails and gift certificate",
  "113": "e-mails and information",
};

export const PASSAGES: Record<string, PassageLayout> = {
  "099": {
    kind: "overlay",
    regions: [
      {
        x: 16, y: 166, w: 810, h: 270, scale: 1.1,
        html: `
<p>We stand behind our energy-efficient products with our Safety Plus Program to ensure your comfort and peace of mind. This trusted and affordable plan is like an extended warranty, offering protection for any heating appliance or system you purchased within the last year through Bair Energy. Replacement parts and labor costs are completely covered by this program. So if your heating system breaks down, we’ll send a technician to your home anytime, day or night.</p>
<p>Enrollment with convenient monthly payments is available to you once you register your product with us online at www.bairenergy.com/register. The price varies by length of plan selected. To learn more, contact one of the many Bair Energy stores. Please visit the Contact Us page on our site to see if we have a store near you.</p>`,
      },
    ],
  },
  "100": {
    kind: "overlay",
    regions: [
      {
        x: 16, y: 145, w: 810, h: 313, scale: 1.04,
        html: `
<p>I’ve been to several Samuelsons, but this one stands out above the rest. In fact, I haven’t been to many places that take such pride in providing excellent customer service and quality cuisine. The cook even steamed the vegetables lightly upon my request—they stayed crunchy, which is the way I like them. I walked into the Wheelerville Samuelsons with a hearty appetite and left feeling completely satisfied.</p>
<p>If there is any downside to this establishment, it is the parking situation. It was quite tricky to make a left turn from Cherokee Road into the Samuelsons’ parking area because of the narrow driveway entrance. The parking area itself is fairly small, and the day I visited it was quite overcrowded. If you visit, consider parking on Muldrow Avenue and walking over to Samuelsons.</p>
<p>Overall, this location is truly incredible. I am looking forward to visiting again.</p>
<p class="sig">Alfred Beecher</p>`,
      },
    ],
  },
  "101": {
    kind: "overlay",
    regions: [
      {
        x: 31, y: 189, w: 771, h: 447, scale: 1.1,
        html: `
<p>Dear Mr. Petrov,</p>
<p>I am contacting you regarding our weekly delivery to Maddox Market. ${pos(1)} Unfortunately, the manufacturer’s shipment of Soaking Suds laundry detergent to our warehouse has been delayed due to flooding that has blocked off Highway 30. As a result, we are out of stock until their next scheduled shipment on Friday. ${pos(2)} I apologize for the inconvenience. However, we have a full inventory of Diamond Shine laundry detergent. Many customers have given this brand a favorable review. It is also less expensive. If you wish, I can bring an equivalent amount of Diamond Shine along with your other cleaning and grocery products on Wednesday. ${pos(3)} Please let me know by tomorrow if this solution is acceptable to you, and I will adjust your bill accordingly.</p>
<p>Thank you for understanding. ${pos(4)} I do not anticipate any further problems for next week’s delivery.</p>
<p>Sincerely,</p>
<p class="sig">Hiro Abe, Delivery Coordinator<br>Trustwell Suppliers</p>`,
      },
    ],
  },
  "102": {
    kind: "overlay",
    regions: [
      {
        x: 40, y: 140, w: 785, h: 250, scale: 1.25,
        html: `
<p class="title">Clothing Returns</p>
<ul>
<li>Items may be returned for store credit within ten days of purchase. Returns must be accompanied by your original receipt.</li>
<li>Returned items must be in an unworn, unused condition.</li>
<li>Sales of discounted items are final. Absolutely no returns or refunds.</li>
</ul>`,
      },
    ],
  },
  "103": {
    kind: "article",
    columns: 2,
    html: `
<p><b>PINE CITY, September 28</b>—Pine City has recently invited commercial real-estate developers to submit proposals for building a business park on a 28,000-square-meter parcel of land on the city’s south side.</p>
<p>The new business park is to be situated just off Highway 17, on the property that used to house several Pine City companies, including the former Wolman Refrigerator Manufacturers, Bevin Automobile Shop, and Golux Toaster Company. The new buildings will incorporate the latest energy- and water-saving technologies. The city also plans to develop a small residential area adjacent to the site within five years.</p>
<p>“We’re delighted about this opportunity to bring new business to our city,” said Mayor Diane McKenzie. “The site is in an ideal location, near a major highway and many hotels and restaurants.” She added that space will be allocated according to occupants’ needs after the initial design phase is completed.</p>
<p>Much of the development activity in Pine City has been prompted by the recent expansion of the regional airport located twenty kilometers away in Charlesville.</p>`,
  },
  "104": {
    kind: "overlay",
    regions: [
      {
        x: 5, y: 5, w: 854, h: 461, scale: 1.22,
        html: `
<p class="title">Custodial Service</p>
<p>The custodial services department of Tegland Vacation Resort employs approximately 50 staff members who are responsible for cleaning all the public areas in our buildings, as well as the guest rooms and the individual staff offices in the business area.</p>
<ul>
<li>Public areas, such as bathrooms, lounges, activity rooms, and other customer areas, are cleaned daily.</li>
<li>Guest rooms are cleaned to accommodate our guests’ occupancy schedules. Scheduling for guest rooms is explained in detail on page 6 of this employee manual.</li>
<li>Staff offices are cleaned every Friday. Custodians will vacuum floors and empty wastebaskets. Individual employees are responsible for watering office plants and keeping personal areas clean and uncluttered.</li>
<li>Custodial staff are available on an on-call basis for public areas that need immediate attention.</li>
</ul>`,
      },
    ],
  },
  "106": {
    kind: "overlay",
    regions: [
      {
        x: 24, y: 149, w: 771, h: 402,
        html: `
<p>Dear Ms. Kensington,</p>
<p>On Saturday, 4 May, Mukunga Medical Center will be hosting a Health Fair to promote healthful lifestyles and to inform the public about the array of services we offer. ${pos(1)}</p>
<p>All Mukunga staff members are invited to lend their expertise to support our outreach effort. As head nutritionist, you are asked to consider staffing an information booth to highlight healthy eating habits. ${pos(2)} There is a separate need for staff willing to mingle with our guests and field general questions about our services. ${pos(3)}</p>
<p>Depending on employee participation, we may need to ask additional workers to participate or ask workers to take several one-hour shifts or even to serve in more than one capacity. ${pos(4)} Please respond by Friday, 5 April, and indicate your preferred level of involvement.</p>
<p>Sincerely,</p>
<p class="sig">Joseph Kitavi<br>Events Coordinator<br>Mukunga Medical Center</p>`,
      },
    ],
  },
  "108": {
    kind: "article",
    columns: 2,
    html: `
<p class="title">Teller Technology, Inc.<br><span>Monthly Newsletter</span></p>
<p>Meetings can be an excellent way to get work done. However, they are not always the most productive use of employees’ time. Consider the following questions to help you determine if holding a meeting with coworkers is the most effective way to achieve your goal.</p>
<p><b>What is the purpose of the meeting?</b> Examples of sound reasons for holding a meeting are to encourage team members to come to a consensus on issues, to promote problem-solving skills, and to motivate employees to achieve goals. An example of a weak reason is to provide updates on nonurgent work.</p>
<p class="lines"><b>Is this the best time to meet?</b> It may be logical<br>to postpone a meeting if required information is<br>missing or a critical team member is unavailable.<br>(However, be sure to avoid making this decision<br>so quickly that you cancel truly necessary<br>meetings.)</p>
<p><b>Can we accomplish our goals in any other way?</b> Information-only debriefing sessions, such as update reports, can often be done through e-mail. Also, if the meeting tasks involve only two or three project team members, then a smaller informal gathering may be preferable to a meeting where the entire team is expected to attend.</p>
<p><b>What will happen if the meeting is not held?</b> Before canceling or rescheduling a meeting, consider what the effect would be. What would not be accomplished? How would team members or senior managers react to a cancellation? If participants indicate that they can accomplish their tasks without holding the meeting, then you have the information you need either to cancel the meeting or to find alternative ways to get work done.</p>`,
  },
  "109": {
    kind: "overlay",
    regions: [
      {
        x: 20, y: 130, w: 670, h: 366, scale: 0.94,
        html: `
<p>Dear Dr. Everett:</p>
<p>Thank you for choosing Feldt Hotel Bonn. As you requested, eleven rooms have been reserved for your group. Because you will be participating in the International Tourism Association Conference to be held here at the hotel in October, your group is receiving a special rate of €88 per night, per room.</p>
<p>Our records show an arrival date of 3 October and a departure date of 9 October for all members of your group. The reservation is held under your name. Please note the reservation number AY7610, which you need to reference for any communication with us regarding your stay.</p>
<p>We know your group will enjoy our luxurious hotel. In addition to our spacious manicured grounds, outdoor pool, and state-of-the-art facilities, we also offer a variety of dining options. The Tilia Café, located near the lobby, offers casual fare. If you are interested in dining in Lindenbaum, our popular five-star restaurant, advance reservations are highly recommended.</p>
<p>We look forward to seeing you in October. Thank you for choosing Feldt Hotel Bonn.</p>
<p class="sig">The staff at Feldt Hotel Bonn</p>`,
      },
      {
        x: 28, y: 695, w: 669, h: 264, scale: 1.03,
        html: `
<p>To whom it may concern,</p>
<p>My confirmation number is AY7610, and I am writing to clarify some errors in my booking confirmation. I requested twelve rooms, not eleven. In addition, although the rest of my group will be checking in on the eve of the conference, I will not be arriving until 4 October.</p>
<p>The above information was indicated on my original request. Please make applicable changes to the reservation and notify me when the corrections have been completed.</p>
<p>Thank you for your prompt attention to this matter.</p>
<p class="sig">Dr. Ben Everett</p>`,
      },
    ],
  },
  "110": {
    kind: "overlay",
    regions: [
      {
        x: 39, y: 72, w: 711, h: 474, scale: 0.94,
        html: `
<p class="sig">Date: January 5<br>From: Kiera Fleming, Vice President of Information Resources<br>To: All employees<br>Subject: File safety</p>
<p>Organizing and storing documents is a large part of our job here at Eged<br>Legal Associates. To simplify and automate this aspect of our work, we<br>have purchased Docu-Find, a new tool for backing up and restoring files.</p>
<p>In addition to improving electronic backups, Docu-Find retains deleted<br>files and previous versions of files for up to 30 days. This will be especially<br>useful for us because we often need to retrieve files containing sensitive<br>corporate information, a process that, as you know, can take a long time.<br>By backing up and restoring files regularly with Docu-Find, we will spend<br>less time searching for files, and we will be able to use this software<br>securely both in the office and remotely from our travel laptops.</p>
<p>Docu-Find will be available for download beginning on Monday,<br>January 10. The software is easy to use and takes only a few minutes to<br>install. For more information, or for assistance, please contact Juan<br>Perreira at extension 5819 or jperreira31@egedelegalassoc.com.</p>`,
      },
      {
        x: 21, y: 710, w: 726, h: 235,
        html: `
<p>Dear Mr. Perreira,</p>
<p>I am writing to you from a computer at a shared workstation to ask for help recovering a crucial file that is (or was) on my computer. Unfortunately I spilled water on my laptop earlier this morning, and now I cannot access any files. I installed the Docu-Find program on the second day that it was available, so the file I need should be stored on the company’s database. However, I am uncertain about how to retrieve it. I would greatly appreciate it if you could please help me with this matter.</p>
<p>Sincerely,</p>
<p class="sig">Maribel Diaz</p>`,
      },
    ],
  },
  "111": {
    kind: "overlay",
    regions: [
      {
        x: 18, y: 7, w: 718, h: 349,
        html: `
<p class="title">Press Assist—Now YOU can Get the Facts!</p>
<div class="cols">
<p>Press Assist enables established<br>media professionals to connect<br>with experts in a given subject<br>area. With access to more than<br>50,000 experts in a wide variety<br>of fields, we make finding sources<br>quick and easy. Just submit a<br>query outlining the topic area<br>you are covering and the expertise<br>you are looking for. Then wait for<br>verified professionals to contact<br>you. It’s as simple as that!</p>
<div><p>All our sources go through a<br>rigorous evaluation process to<br>ensure they are reputable within<br>their field. Additionally, we know<br>that tight deadlines mean there is<br>no time to waste. That’s why your<br>queries are distributed to experts<br>as soon as they are posted by you.</p>
<p><b>Want to give Press Assist a try?<br>Sign up now at PressAssist.com.</b></p></div>
</div>`,
      },
      {
        x: 21, y: 1220, w: 698, h: 267, scale: 0.96,
        html: `
<p>Dear Ms. Jacobi,</p>
<p>I received your query yesterday, and I can certainly offer some insight into the Pahler restoration. I was hired by city officials to conduct a formal Environmental Impact Assessment (EIA) of the project and the surrounding area. In doing so, I identified several issues to consider and suggested alternate ways of implementing the proposed project to minimize potential negative effects. City officials are still debating the proposal, so I’m not sure if they’ve addressed the issues yet. I attached a copy of the EIA report. Feel free to contact me with any questions.</p>
<p>Sincerely,</p>
<p class="sig">Cipriano Alvarez<br>555-0112</p>`,
      },
    ],
  },
  "112": {
    kind: "overlay",
    regions: [
      {
        x: 27, y: 153, w: 726, h: 271, scale: 0.96,
        html: `
<p>I bought a pair of Macklevox designer sunglasses last month at my neighbourhood Jaculina Designs store. Just two weeks after the purchase, one of the hinges became stuck, and in trying to repair this, one of the hinged arms on the side of the frame snapped in half. There must be something wrong with the material used in the frame because it seemed to break quite easily. I still have my receipt from store number 38 and I would like to know if I could have the sunglasses replaced.</p>
<p>In the past I have had good experience with your products. For example, the Englewood sunglasses I bought from your store several years ago are still in excellent condition. And the sun hat I purchased there is of superior quality.</p>
<p>I look forward to hearing from you.</p>
<p class="sig">Anika Kulkarni</p>`,
      },
      {
        x: 26, y: 629, w: 727, h: 287, scale: 0.91,
        html: `
<p>I am sorry to hear about your Macklevox sunglasses. We have received a number of<br>similar complaints about this and other products from that vendor, so we have<br>recently discontinued that line. While I cannot offer you an exact replacement, I am<br>sending you a gift certificate equal to the amount you paid for the sunglasses, to be<br>used at any of our partner stores in the London area.</p>
<p>You may be interested in the latest designs from Englewood or from Soluller, whose designer glasses are rated tops in consumer magazines.</p>
<p>I will be assisting staff next week at the Heathcliff Road store where you purchased the defective sunglasses. If you happen to visit this store at that time, please introduce yourself so I may personally thank you for your business.</p>
<p class="sig">Niall Devlin<br>Customer Service Representative, Jaculina Designs</p>`,
      },
    ],
  },
  "113": {
    kind: "overlay",
    regions: [
      {
        x: 22, y: 145, w: 714, h: 482, scale: 1.03,
        html: `
<p>Dear Ms. Epstein,</p>
<p>It was a pleasure speaking with you earlier today. The following is a personalized list of products that we recommend for you. If you need additional advice, I can send out one of our interior designers, who would be glad to help you pick the floor that best matches your style and needs.</p>
<table>
<thead><tr><th>Brand</th><th>Product</th><th>Price per square foot</th><th>Availability</th></tr></thead>
<tbody>
<tr><td>Celebrive</td><td>Walden Hickory</td><td>$8.00</td><td>Back Order (5-day delay)</td></tr>
<tr><td>Gregersen</td><td>Tambory Oak</td><td>$7.70</td><td>In stock</td></tr>
<tr><td>Dradiva</td><td>Bear Pine</td><td>$5.50</td><td>In stock</td></tr>
<tr><td>Stackett</td><td>Desert Beech</td><td>$4.70</td><td>Back Order (5-day delay)</td></tr>
</tbody>
</table>
<p>Be sure to view photographs of each product at our online showroom, www.crantzfloors.com/products. We are official dealers for each of these brands, and we are certified to install them. Once a technician has measured the space, we will provide you with a complete estimate for the job.</p>
<p>Sincerely,</p>
<p class="sig">Lee Borden<br>Crantz Floors</p>`,
      },
      {
        x: 60, y: 745, w: 670, h: 158, scale: 0.97,
        html: `
<p>Celebrive flooring products wear well in busy areas with heavy foot traffic and have superior moisture-resistant properties. Apart from durability, a wide array of wood designs, colors, and textures has made our products a top choice for homes and small businesses, as well as for extensive retail spaces and office buildings. When installed by Celebrive-certified technicians, all our products come backed by a ten-year warranty covering full replacement costs in the event of damage, regardless of cause.</p>`,
      },
      {
        x: 23, y: 1099, w: 726, h: 163, scale: 0.92,
        html: `
<p>Thank you for your e-mail. Both the table of products and the pictures were extremely helpful. While I would love to be able to use the beautiful Tambory Oak product, the cost is prohibitive, so I may go with the Bear Pine instead. I would like to schedule an appointment to have the area measured as soon as possible; could you help me set that up?</p>
<p>Thank you,</p>
<p class="sig">Julia Epstein</p>`,
      },
    ],
  },
};
