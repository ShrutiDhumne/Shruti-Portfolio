/**
 * Puts calls booked on the portfolio site into Shruti's Google Calendar, each with a Google Meet link.
 * Google then emails the invite to the visitor.
 *
 * It runs in Shruti's own Google account: script.google.com, project "Portfolio website: book a call".
 * Visitors can see which times are taken, never what they are taken by, and can book one that is free.
 *
 * After a change here, paste it there, then: Deploy, Manage deployments, Edit, New version, Deploy.
 * That way the address stays the same.
 */

/** The same hours as src/lib/call.ts. If you change one, change the other. */
const CALL = { minutes: 30, days: [1, 2, 3, 4, 5], from: 10, to: 20, notice: 12, weeks: 4 };
/** Anyone can reach this script, so it can't be used to fill the calendar or to send invites to strangers all day. */
const MOST = { perDay: 10, perPerson: 3 };

const MIN = 60000, DAY = 1440 * MIN, INDIA = 330 * MIN; // India is 5:30 ahead all year

/** The site asks which times are taken. */
function doGet() {
  return answer(() => ({ ok: true, busy: busy(Date.now(), Date.now() + (CALL.weeks * 7 + 1) * DAY) }));
}

/** The site books a time: { at, name, email, about, zone }. With check: true it does everything except add the call. */
function doPost(e) {
  return answer(() => {
    const v = JSON.parse(e.postData.contents);
    const at = Number(v.at), name = tidy(v.name, 60), email = String(v.email || '').trim().toLowerCase();
    if (!name || email.length > 120 || !/^[^\s@,;:<>"()]+@[^\s@,;:<>"()]+\.[^\s@,;:<>"().]{2,}$/.test(email)) return { ok: false, why: 'details' };
    if (!offered(at)) return { ok: false, why: 'taken' };
    const lock = LockService.getScriptLock();
    lock.waitLock(15000); // two people can't get the same time
    try {
      if (busy(at, at + CALL.minutes * MIN).length) return { ok: false, why: 'taken' };
      const today = 'booked ' + new Date(Date.now() + INDIA).toISOString().slice(0, 10);
      const store = PropertiesService.getScriptProperties(), count = JSON.parse(store.getProperty(today) || '[]');
      if (count.length >= MOST.perDay || count.filter((x) => x === email).length >= MOST.perPerson) return { ok: false, why: 'limit' };
      if (v.check) return { ok: true, check: true };
      add(at, name, email, tidy(v.about, 800), zoneOf(v.zone));
      store.deleteAllProperties().setProperty(today, JSON.stringify(count.concat(email)));
      return { ok: true };
    } finally { lock.releaseLock(); }
  });
}

function add(at, name, email, about, timeZone) {
  const time = (ms) => ({ dateTime: new Date(ms).toISOString(), timeZone }); // the invite shows the visitor's own time
  Calendar.Events.insert({
    summary: 'Call: ' + name + ' and Shruti',
    description: ['Booked on Shruti’s portfolio site.', about && 'What it’s about: ' + about, 'To move or cancel it, answer this invite.'].filter(Boolean).join('\n\n'),
    start: time(at), end: time(at + CALL.minutes * MIN),
    attendees: [{ email, displayName: name }],
    guestsCanInviteOthers: false,
    conferenceData: { createRequest: { requestId: Utilities.getUuid(), conferenceSolutionKey: { type: 'hangoutsMeet' } } },
  }, 'primary', { conferenceDataVersion: 1, sendUpdates: 'all' });
}

/** When the calendar is busy, as [from, to] in milliseconds. Only the times leave the calendar. */
function busy(from, to) {
  const all = Calendar.Freebusy.query({ timeMin: new Date(from).toISOString(), timeMax: new Date(to).toISOString(), items: [{ id: 'primary' }] }).calendars;
  const mine = all[Object.keys(all)[0]];
  if (mine.errors && mine.errors.length) throw new Error(JSON.stringify(mine.errors));
  return (mine.busy || []).map((b) => [Date.parse(b.start), Date.parse(b.end)]);
}

/** Is it one of the times the site offers? */
function offered(at) {
  const now = Date.now(), d = new Date(at + INDIA), m = d.getUTCHours() * 60 + d.getUTCMinutes() - CALL.from * 60;
  return at % MIN === 0 && at >= now + CALL.notice * 60 * MIN && at <= now + (CALL.weeks * 7 + 1) * DAY
    && CALL.days.includes(d.getUTCDay()) && m >= 0 && m % CALL.minutes === 0 && m + CALL.minutes <= (CALL.to - CALL.from) * 60;
}

/** Plain words only: no code, and no links that Google would then send on in Shruti's name. The form keeps the original. */
function tidy(x, most) {
  return String(x || '').replace(/[<>\u0000-\u0009\u000b-\u001f]/g, ' ').replace(/(https?:\/\/|www\.)\S+|\b[\w-]+(\.[\w-]+)*\.(?!(?:js|ts|py)\b)[a-z]{2,}(\/\S*)?/gi, '(link)').trim().slice(0, most);
}

function zoneOf(z) {
  try { new Intl.DateTimeFormat('en', { timeZone: String(z) }); return String(z); } catch (err) { return 'Asia/Kolkata'; }
}

function answer(work) {
  let out;
  try { out = work(); } catch (err) { console.error(err); out = { ok: false, why: 'error' }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
