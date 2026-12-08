// Run with: node --test test/
const test = require("node:test");
const assert = require("node:assert");
const E = require("../engine.js");
const { WORDS } = require("../words.js");

const DAY = 20800;

function runSession(state, today, testDay, kind, wrongFor = () => false) {
  const session = E.buildSession(WORDS, state, today, testDay, kind);
  let steps = 0;
  while (session.queue.length) {
    const it = session.queue[0];
    E.answer(session, state, today, testDay, !wrongFor(it, steps));
    assert.ok(++steps < 500, "session never ends");
  }
  return session;
}

test("all 60 words are complete and each sentence marks its word", () => {
  assert.strictEqual(WORDS.length, 60);
  assert.strictEqual(new Set(WORDS.map((w) => w.id)).size, 60);
  for (const w of WORDS) {
    for (const k of ["w", "p", "m", "c", "s", "x", "a"]) assert.ok(w[k], w.w + " lacks " + k);
    assert.ok(["root", "trick"].includes(w.h[0]), w.w);
    assert.ok(E.target(w.s), w.w + " sentence has no [word]");
    assert.ok(E.target(w.x), w.w + " example has no [word]");
    const stem = E.norm(w.w).slice(0, 5);
    assert.ok(!E.norm(w.m).includes(stem), w.w + " meaning gives the word away");
    for (const s of [w.s, w.x]) {
      assert.ok(!E.norm(s.replace(/\[[^\]]+\]/g, "")).includes(stem), w.w + " appears outside the brackets: " + s);
    }
    for (const n of w.near) assert.ok(WORDS.some((o) => o.w === n), "unknown near word " + n);
  }
});

test("a new batch never holds two look-alikes", () => {
  const state = E.freshState();
  for (let day = DAY; day < DAY + 20; day++) {
    const s = E.buildSession(WORDS, state, day, 0);
    const fresh = s.queue.filter((i) => !i.review).map((i) => WORDS.find((w) => w.id === i.id));
    if (E.plan(WORDS, state, day, 0).fresh.length > 20) {
      for (const a of fresh) for (const b of fresh) assert.ok(!a.near.includes(b.w), a.w + " with " + b.w);
    }
    runSession(state, day, 0, "daily");
  }
});

test("mastery takes three sessions on separate days", () => {
  const state = E.freshState();
  runSession(state, DAY, 0, "daily");
  const id = Object.keys(state.words)[0];
  assert.strictEqual(state.words[id].box, 1);
  runSession(state, DAY, 0, "extra");
  assert.strictEqual(state.words[id].box, 1, "same-day practice must not count");
  runSession(state, DAY + 1, 0, "daily");
  assert.strictEqual(state.words[id].box, 2);
  assert.strictEqual(state.words[id].due, DAY + 4);
  runSession(state, DAY + 4, 0, "daily");
  assert.strictEqual(state.words[id].box, 3);
});

test("a missed review drops to box 1 and is due the next day", () => {
  const state = E.freshState();
  const word = WORDS[0];
  state.words[word.id] = { box: 4, due: DAY, last: DAY - 14, misses: 0 };
  let missed = false;
  runSession(state, DAY, 0, [word], () => (missed ? false : (missed = true)));
  assert.strictEqual(state.words[word.id].box, 1);
  assert.strictEqual(state.words[word.id].due, DAY + 1);
  assert.strictEqual(state.words[word.id].misses, 1);
});

test("a word missed today cannot move up the same day", () => {
  const state = E.freshState();
  const word = WORDS[0];
  state.words[word.id] = { box: 2, due: DAY, last: DAY - 3, misses: 0 };
  E.lapse(state, word.id, DAY);
  runSession(state, DAY, 0, [word]);
  assert.strictEqual(state.words[word.id].box, 1);
  assert.strictEqual(state.words[word.id].due, DAY + 1);
  runSession(state, DAY + 1, 0, "daily");
  assert.strictEqual(state.words[word.id].box, 2);
});

test("a test date squeezes gaps and still leaves reviews before the test", () => {
  const testDay = DAY + 10;
  const state = E.freshState();
  state.sets = [1];
  const seen = {};
  for (let day = DAY; day < testDay; day++) {
    for (let n = 0; n < 3; n++) {
      const s = runSession(state, day, testDay, "daily");
      for (const id of s.done) (seen[id] = seen[id] || new Set()).add(day);
      if (!E.plan(WORDS, state, day, testDay).due.length) break;
    }
  }
  const counts = WORDS.filter((w) => w.set === 1).map((w) => (seen[w.id] || new Set()).size);
  assert.ok(Math.min(...counts) >= 3, "fewest study days for a word: " + Math.min(...counts));
  for (const r of Object.values(state.words)) assert.ok(r.due <= testDay + 30);
});

test("adding a test date later pulls reviews forward", () => {
  const r = { box: 5, due: DAY + 30, last: DAY, misses: 0 };
  assert.ok(E.dueDay(r, DAY + 6) <= DAY + 2);
  assert.strictEqual(E.dueDay(r, 0), DAY + 30);
});

test("typed answers forgive slips but not other words", () => {
  const find = (n) => WORDS.find((w) => w.w === n);
  assert.strictEqual(E.grade("avant garde", find("Avant-garde"), WORDS), "right");
  assert.strictEqual(E.grade("Belied", find("Belie"), WORDS), "right");
  assert.strictEqual(E.grade("ephemreal", find("Ephemeral"), WORDS), "typo");
  assert.strictEqual(E.grade("validate", find("Substantiate"), WORDS), "twin");
  assert.strictEqual(E.grade("exploit", find("Exhort"), WORDS), "wrong");
  assert.strictEqual(E.grade("", find("Exhort"), WORDS), "wrong");
});

test("choices are four distinct words with no second right answer", () => {
  const state = E.freshState();
  for (const w of WORDS) state.words[w.id] = { box: 2, due: DAY, last: DAY, misses: 0 };
  for (const w of WORDS) {
    for (const type of ["mc", "blank"]) {
      const o = E.options(w, WORDS, state, type);
      assert.strictEqual(new Set(o.map((x) => x.id)).size, 4);
      assert.ok(o.includes(w));
      assert.ok(!o.some((x) => x.w === w.twin));
      if (type === "blank") assert.ok(!o.some((x) => w.near.includes(x.w)));
    }
  }
});
