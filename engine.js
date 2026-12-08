/* The study logic. No DOM here, and "today" is always passed in, so it can be tested.
   - A word is learned in a session by climbing: meet → pick the meaning → fill the sentence → type it.
   - Each later day it is due, one typed recall moves it up a box. A miss sends it back to box 1.
   - "Mastered" = box 3: recalled in three separate sessions on separate days. */
(function () {
  const INTERVALS = [0, 1, 3, 7, 14, 30];
  const MASTERED = 3;
  const MAX_REVIEWS = 12;
  const NEW_PER_SESSION = 6;
  const SESSION_CAP = 14;

  const dayNum = (date) => Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  const freshState = () => ({ v: 1, sets: [1, 2, 3], testDate: "", words: {} });
  const rec = (state, id) => state.words[id] || { box: 0, due: 0, last: 0, misses: 0 };

  // Days until the next review. A test date squeezes the gaps so there are still a few reviews before it.
  function interval(box, from, testDay) {
    let gap = INTERVALS[box];
    if (testDay && testDay > from) {
      const left = testDay - from;
      gap = Math.min(gap, Math.max(1, Math.floor(left / 3)));
      if (from + gap >= testDay && left > 1) gap = left - 1;
    }
    return gap;
  }

  function dueDay(r, testDay) {
    if (testDay && testDay > r.last) return Math.min(r.due, r.last + interval(r.box, r.last, testDay));
    return r.due;
  }

  function shuffle(list, rand = Math.random) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function plan(words, state, today, testDay) {
    const pool = words.filter((w) => state.sets.includes(w.set));
    const due = [], fresh = [];
    let mastered = 0, learned = 0, next = 0;
    for (const w of pool) {
      const r = rec(state, w.id);
      if (!r.box) { fresh.push(w); continue; }
      learned++;
      if (r.box >= MASTERED) mastered++;
      const d = dueDay(r, testDay);
      if (d <= today) due.push(w);
      else if (!next || d < next) next = d;
    }
    due.sort((a, b) => rec(state, a.id).box - rec(state, b.id).box || rec(state, a.id).last - rec(state, b.id).last);
    return { pool, due, fresh, mastered, learned, next };
  }

  // New words, keeping look-alikes out of the same batch.
  function pickNew(fresh, n) {
    const picked = [];
    for (const w of fresh) {
      if (picked.length >= n) break;
      if (!picked.some((p) => p.near.includes(w.w))) picked.push(w);
    }
    for (const w of fresh) {
      if (picked.length >= n) break;
      if (!picked.includes(w)) picked.push(w);
    }
    return picked;
  }

  function item(w, review, early) {
    return { id: w.id, stage: review ? "type" : "meet", review, early: !!early, missed: false };
  }

  function mix(a, b) {
    const out = [];
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      if (a[i]) out.push(a[i]);
      if (b[i]) out.push(b[i]);
    }
    return out;
  }

  /* kind: "daily" (due + some new), "extra" (practise ahead of schedule), or a list of words to drill. */
  function buildSession(words, state, today, testDay, kind = "daily", rand = Math.random) {
    const p = plan(words, state, today, testDay);
    let queue = [];
    if (Array.isArray(kind)) {
      queue = shuffle(kind, rand).map((w) => {
        const r = rec(state, w.id);
        return item(w, r.box > 0, r.box > 0 && dueDay(r, testDay) > today);
      });
    } else if (kind === "extra") {
      const weakest = p.pool
        .filter((w) => rec(state, w.id).box > 0)
        .sort((a, b) => rec(state, a.id).box - rec(state, b.id).box || rec(state, a.id).last - rec(state, b.id).last)
        .slice(0, MAX_REVIEWS);
      queue = shuffle(weakest, rand).map((w) => item(w, true, true));
    } else {
      const reviews = p.due.slice(0, MAX_REVIEWS);
      const fresh = pickNew(p.fresh, Math.max(0, Math.min(NEW_PER_SESSION, SESSION_CAP - reviews.length)));
      queue = mix(fresh.map((w) => item(w, false)), shuffle(reviews, rand).map((w) => item(w, true)));
    }
    return { queue, total: queue.length, done: [], missedIds: [] };
  }

  const NEXT = { meet: "mc", mc: "blank", blank: "type" };

  const insert = (queue, it, gap) => queue.splice(Math.min(gap, queue.length), 0, it);

  /* Records the answer to the item at the front of the queue and reschedules it. */
  function answer(session, state, today, testDay, correct, usedHint = false) {
    const it = session.queue.shift();
    if (it.stage === "meet") {
      it.stage = "mc";
      insert(session.queue, it, 2);
      return it;
    }
    if (correct && usedHint && it.stage === "type") {
      insert(session.queue, it, 3);
    } else if (correct) {
      if (it.stage === "type") finish(session, state, today, testDay, it);
      else {
        it.stage = NEXT[it.stage];
        insert(session.queue, it, it.stage === "type" ? 4 : 3);
      }
    } else {
      it.missed = true;
      if (!session.missedIds.includes(it.id)) session.missedIds.push(it.id);
      if (it.review) lapse(state, it.id, today);
      it.stage = it.stage === "type" ? (it.review ? "mc" : "blank") : "mc";
      insert(session.queue, it, 3);
    }
    return it;
  }

  function finish(session, state, today, testDay, it) {
    const r = { ...rec(state, it.id) };
    session.done.push(it.id);
    // Practising ahead of schedule doesn't count as a spaced recall.
    if (it.early && !it.missed) return;
    if (!it.review) r.box = 1;
    else if (!it.missed && today > r.last) r.box = Math.min(INTERVALS.length - 1, r.box + 1);
    r.last = today;
    r.due = today + interval(r.box, today, testDay);
    state.words[it.id] = r;
  }

  function lapse(state, id, today) {
    const r = rec(state, id);
    if (!r.box) return;
    state.words[id] = { box: 1, due: today, last: today, misses: r.misses + 1 };
  }

  /* Four choices. Look-alikes only appear once the word is already learned, and only in
     meaning questions, so a sentence never has two defensible answers. */
  function options(word, words, state, type, batch = [], rand = Math.random) {
    const usable = words.filter((w) => w.id !== word.id && w.w !== word.twin);
    const learned = rec(state, word.id).box > 0;
    const picked = [];
    if (type === "mc" && learned) {
      picked.push(...shuffle(usable.filter((w) => word.near.includes(w.w)), rand).slice(0, 2));
    }
    const rest = usable.filter((w) => !word.near.includes(w.w) && !picked.includes(w));
    const samePos = shuffle(rest.filter((w) => w.p === word.p), rand);
    const otherPos = shuffle(rest.filter((w) => w.p !== word.p), rand);
    // Words already met (or in this round) come first, so the answer isn't the only familiar one.
    const met = (w) => rec(state, w.id).box > 0 || batch.includes(w.id);
    const ranked = [...samePos, ...otherPos].sort((a, b) => met(b) - met(a) || (b.p === word.p) - (a.p === word.p));
    for (const w of ranked) {
      if (picked.length >= 3) break;
      picked.push(w);
    }
    return shuffle([word, ...picked], rand);
  }

  const norm = (s) => s.toLowerCase().replace(/[^a-z]/g, "");

  // Edit distance where swapping two neighbouring letters counts as one slip.
  function distance(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d[a.length][b.length];
  }

  const target = (sentence) => (sentence.match(/\[([^\]]+)\]/) || [])[1] || "";

  function grade(input, word, words) {
    const said = norm(input);
    if (!said) return "wrong";
    const ok = [word.w, target(word.s), target(word.x)].filter(Boolean).map(norm);
    if (ok.includes(said)) return "right";
    if (word.twin && norm(word.twin) === said) return "twin";
    if (words.some((w) => norm(w.w) === said)) return "wrong";
    const slack = norm(word.w).length >= 9 ? 2 : 1;
    return ok.some((t) => t[0] === said[0] && distance(said, t) <= slack) ? "typo" : "wrong";
  }

  const api = { INTERVALS, MASTERED, dayNum, freshState, rec, interval, dueDay, shuffle, plan, pickNew, buildSession, answer, lapse, options, grade, target, norm };
  if (typeof module !== "undefined") module.exports = api;
  else window.Engine = api;
})();
