/**
 * The projects on the site.
 *
 * Two rules:
 *  1. Every claim about what a product does, or what Shruti did on it, has to be
 *     true of the real project. If you can't point at the code, leave it out.
 *  2. Product names, people, companies and figures in the screens are invented.
 *     Never swap in a real name, logo, number or screenshot.
 *
 * The videos and stills come from /studio. Their timings and captions are in
 * clips.json, which `node render.mjs --voices` writes.
 */

export type Project = {
  slug: string;
  name: string;
  /** What it is, in one short line. It's on the door. */
  line: string;
  /** Same accent as the film. */
  color: string;
  /** The job people used to do by hand. */
  replaces: string;
  /** What you get instead. */
  result: string;
  lede: string;
  part: string;
  steps: string[];
  hard: { title: string; text: string }[];
  stack: string[];
  numbers?: { value: string; label: string }[];
  /** Alt text for the poster and the two extra screens, in that order. */
  shots: [string, string, string];
};

export const projects: Project[] = [
  {
    slug: "sales-call-tracker",
    name: "Sales Call Tracker",
    line: "Shows what really happened on every sales call.",
    color: "#0f7a5a",
    replaces: "Working out who showed up",
    result: "Every sales call, with proof of what happened.",
    lede: "A sales team books dozens of calls, and everyone remembers them differently. The tracker checks the calendar, the meeting room, the recording and the payment, then says what happened on each one.",
    part: "I took over an older tracker in October 2026 and built the live version: the data feed, the call checks and the new dashboard.",
    steps: [
      "Every 15 minutes it copies new bookings, payments, signed contracts and team messages into one database.",
      "Every hour it looks at each finished call: who joined, for how long, and what was said and paid.",
      "It gives the call an answer, such as closed, moved or no-show, and keeps the proof next to it.",
      "A manager can change any answer. The change is saved with who made it and why.",
      "It then compares its answers with the report each salesperson typed that evening.",
    ],
    hard: [
      { title: "Two sources that disagree", text: "A report says the call happened and the meeting room says nobody came. Each clash needed a written rule, agreed with the sales manager, about which source wins." },
      { title: "People who join as “iPhone”", text: "Not everyone types their name. If someone unnamed is in the room and no other lead is booked near that time, it’s treated as the lead." },
      { title: "Changing rules without breaking old numbers", text: "More than 2,300 automated tests cover the counting, so a new rule can’t quietly change last month." },
    ],
    stack: ["TypeScript", "Next.js", "Postgres", "Claude API", "Zoom, Slack and Google Calendar APIs"],
    shots: [
      "A call record with four pieces of proof and a stamp that says closed.",
      "A salesperson’s report next to the proof, with one wrong number circled.",
      "Team totals for booked, showed up, closed and cash, with a bar for each salesperson.",
    ],
  },
  {
    slug: "ad-attribution-platform",
    name: "Ad Attribution Platform",
    line: "Shows which ad led to each sale.",
    color: "#b86e00",
    replaces: "Guessing which ad made the sale",
    result: "Every sale, traced back to its ad.",
    lede: "Ad platforms mark their own homework. This one follows each visitor from the first click to the payment, so a team can see which ad the money really came from.",
    part: "I designed it and wrote nearly all of it: the tracking script, the matching, the reports and the browser extension.",
    steps: [
      "One line of script goes on the site. It notes each visit and the ad it came from.",
      "When someone leaves an email or a phone number, their visits on every device join up into one person.",
      "Payments come straight from the checkout and attach to that person.",
      "It pulls in what each ad cost, and puts real sales next to it.",
    ],
    hard: [
      { title: "Knowing it’s the same person", text: "Someone clicks on a phone and pays on a laptop. It matches by cookie, then email, then phone, and never mixes people from two projects." },
      { title: "Showing it where people already look", text: "A Chrome extension puts its numbers inside the ad manager, right beside the platform’s own." },
      { title: "Staying quick", text: "The heavy sums run inside the database, so reports still open fast as visits pile up." },
    ],
    stack: ["Python", "FastAPI", "Supabase", "JavaScript", "Stripe webhooks", "Facebook Marketing API", "Google Ads", "Chrome extension"],
    shots: [
      "A table of ads comparing what the ad platform claims with the sales that really happened.",
      "One buyer’s path across a phone and a laptop, from seeing the ad to paying.",
      "The routes people take from each ad, through two pages, to a payment.",
    ],
  },
  {
    slug: "operations-command-center",
    name: "Operations Command Center",
    line: "Turns messages from every app into one task list.",
    color: "#1f6fd1",
    replaces: "Checking every app before breakfast",
    result: "All your apps, one list, nothing missed.",
    lede: "Requests hide in chat, email, messages, calls and the calendar. This reads them all in one place, spots what someone is waiting on, and turns it into a task once you say yes.",
    part: "I built all of it, from the database to the last button.",
    steps: [
      "It connects to chat, email, messages, calls and calendars, and collects what’s new as it comes in. More apps can be connected the same way.",
      "Simple rules pick out likely requests. Every 30 minutes an AI check reads those and keeps the real ones.",
      "Anything it’s less than 60% sure about is set aside.",
      "You accept, edit or merge. It becomes a numbered task with a person and a date.",
      "You can answer chat messages right there, and they go out from your own account.",
    ],
    hard: [
      { title: "Not crying wolf", text: "People ignore a list full of false alarms. Every suggestion shows how sure it is and the message it came from." },
      { title: "Keeping private things private", text: "Each person has their own login, app keys are stored encrypted, and anything that looks like a password is removed before text reaches the AI." },
    ],
    stack: ["TypeScript", "Next.js", "Postgres", "Claude API", "Slack, Gmail, Telegram and Google Calendar APIs"],
    shots: [
      "A suggested task with the message it came from, and buttons to accept, edit or dismiss.",
      "A task board with the new task at the top of the open column.",
      "One inbox of messages, with the ones waiting on a reply marked.",
    ],
  },
  {
    slug: "customer-journey-portal",
    name: "Customer Journey Portal",
    line: "Follows a customer from first message to payment.",
    color: "#c44d17",
    replaces: "Matching payments to messages by hand",
    result: "From the first message to money in.",
    lede: "A sale starts as a direct message and ends as a payment, with a form and a call in between. The portal ties all four to one person, so the whole path can be counted.",
    part: "I’ve been its main developer since May 2026.",
    numbers: [
      { value: "28", label: "jobs that run on a timer" },
      { value: "58", label: "database tables" },
      { value: "3,086", label: "automated tests" },
    ],
    steps: [
      "Messages, applications, calls and payments flow in from the tools the team already uses.",
      "Handles, names and emails are matched, so four records become one person. Anything unmatched waits in a review list.",
      "To claim a sale, a salesperson points to the messages or the call behind it.",
      "AI reviews each sales call, scores it out of 30 and quotes the moment it means.",
      "A PDF report goes out every day.",
    ],
    hard: [
      { title: "One buyer, four names", text: "The handle in a message rarely matches the name on the card. Getting that link right is what makes every other number true." },
      { title: "A score people trust", text: "Every point the AI gives comes with a quote and a time stamp, so anyone can go and check it." },
    ],
    stack: ["TypeScript", "Next.js", "Supabase", "Claude API", "MCP server"],
    shots: [
      "One customer’s page, with four matched names and a timeline ending in a payment.",
      "A funnel narrowing from 1,240 messages to 31 payments.",
      "A call review scoring 24 out of 30, with one quote picked out.",
    ],
  },
  {
    slug: "company-knowledge-assistant",
    name: "Company Knowledge Assistant",
    line: "Answers the team’s questions and shows its sources.",
    color: "#5b46d0",
    replaces: "Asking the founder, again",
    result: "One place that knows, and says how it knows.",
    lede: "Most of a company’s answers live in one person’s head. The assistant turns calls, chats and documents into pages, answers questions from them, and shows where each answer came from.",
    part: "A teammate built the shared engine underneath. I built the sign-in, who can see what, the live sources, the regular checks and the dashboard.",
    steps: [
      "Calls, chats and documents are connected once and keep feeding it.",
      "Every three hours it reads what’s new and updates the pages.",
      "You ask in plain words. The answer names its sources.",
      "If nobody has written it down, it says so and adds it to the open questions.",
      "Other AI assistants can ask it too, over MCP.",
    ],
    hard: [
      { title: "Admitting it doesn’t know", text: "A confident wrong answer is worse than none. No source means no answer, and the question goes on a list for a person." },
      { title: "Not telling everyone everything", text: "Answers respect what each person may see. With “Answer as”, an owner can check exactly what somebody else would get." },
    ],
    stack: ["TypeScript", "Next.js", "Supabase", "Clerk", "Claude API", "MCP"],
    shots: [
      "An answer about refunds with three sources, one opened to show the quote.",
      "A question it can’t answer, added to the open questions.",
      "A page about refunds where 30 days has been crossed out and replaced with 45.",
    ],
  },
  {
    slug: "coach-scheduling-portal",
    name: "Coach Scheduling Portal",
    line: "Plans the month’s sessions and finds stand-ins.",
    color: "#0b7580",
    replaces: "Chasing coaches for dates",
    result: "The month plans itself.",
    lede: "Someone had to ask every coach, every month, which sessions they could take. The portal fills the calendar from a pattern, asks each coach, and finds a stand-in when one says no.",
    part: "I built most of it: the schedule, the swaps, the calendar sync and the reports.",
    steps: [
      "You set the pattern once: which days, what kind of session, and who takes turns.",
      "It fills the month, either in turn or always with the same coach.",
      "Each coach sees their dates and says yes or no.",
      "A no goes to the next coach who is free.",
      "Dates sit in Google Calendar as tentative, and turn firm when the coach accepts.",
    ],
    hard: [
      { title: "Two calendars that must agree", text: "A date that’s declined, moved or handed over has to change in the portal and in the coach’s own calendar, every time." },
      { title: "One tool, two views", text: "Coaches see their own dates. Managers see the whole month and the totals." },
    ],
    stack: ["TypeScript", "Next.js", "Supabase", "Clerk", "Google Calendar API"],
    shots: [
      "A month filled with sessions, each showing who is taking it.",
      "A phone where a coach accepts two dates and turns down a third.",
      "The finished month, with every coach’s own calendar updated.",
    ],
  },
  {
    slug: "automatic-ads",
    name: "Automatic Ads",
    line: "Turns a short brief into a finished video ad.",
    color: "#b5316b",
    replaces: "Briefing an editor for every ad",
    result: "One short brief in, a finished ad out.",
    lede: "You give it a few lines about the business. It writes the script, makes each scene, adds a voice and puts the video together. The film shows that pipeline with a made-up product.",
    part: "I built the pipeline from end to end.",
    numbers: [{ value: "100+", label: "videos in progress at once" }],
    steps: [
      "A short brief describes the business and the ad it needs.",
      "A language model writes the script and splits it into scenes.",
      "Each scene is made as video, and the voice is recorded by AI.",
      "The pieces are joined into one finished ad.",
    ],
    hard: [
      { title: "Things fail halfway", text: "Every step saves where it got to. If one scene fails, only that scene runs again." },
      { title: "A hundred at a time", text: "Each step runs in the background without blocking the others, so more than 100 videos can move along side by side." },
    ],
    stack: ["Python", "FastAPI", "Supabase", "OpenAI Sora 2", "OpenRouter", "ElevenLabs", "Pydantic"],
    shots: [
      "Three finished scenes of a coffee mug ad, each marked ready.",
      "The finished ad playing on a phone.",
      "More than a hundred ads in progress, each with its own progress bar.",
    ],
  },
  {
    slug: "compliance-screening-system",
    name: "Compliance Screening System",
    line: "Checks 2,000 names against a government list.",
    color: "#4c7a12",
    replaces: "Looking up 2,000 names, every month",
    result: "Two thousand lookups, done by 7:15.",
    lede: "Some companies have to check all their staff against a government list every month. This does it alone on the 1st, saves a PDF for each person, and sends the folder when it’s done.",
    part: "I built most of it.",
    numbers: [{ value: "2,000", label: "names every month" }, { value: "75 min", label: "from start to finish" }],
    steps: [
      "At 6:00 on the 1st of the month, a timer on the server wakes it up.",
      "It reads the staff list and looks up each name, two seconds apart.",
      "Every result is saved as a PDF in that month’s folder.",
      "The staff board is updated for each lookup that worked.",
      "The folder link goes to the team.",
    ],
    hard: [
      { title: "Never claiming a check that didn’t happen", text: "If a lookup fails, that person’s record is left alone. Nobody is marked as checked by mistake." },
      { title: "Going gently", text: "It’s a public website, so it asks for one name at a time and waits in between." },
    ],
    stack: ["Node.js", "Puppeteer", "Google Drive API", "AWS EC2"],
    shots: [
      "A list of names being checked, next to a clock and a counter.",
      "A folder for March with one PDF for every person.",
      "A staff board where one failed lookup keeps its old date.",
    ],
  },
];
