/* The screens. Study rules live in engine.js, words in words.js. */
(function () {
  const E = window.Engine;
  const { WORDS, SETS } = window.VOCAB;
  const BY_ID = new Map(WORDS.map((w) => [w.id, w]));
  const KEY = "vocabmax";
  const view = document.getElementById("view");

  let canSave = true;
  let state = load();
  let session = null;
  let keys = () => {};

  // ---------- storage ----------
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return clean(JSON.parse(raw));
    } catch (err) {
      canSave = false;
    }
    return clean({});
  }
  function clean(data) {
    const base = E.freshState();
    const out = { ...base, notes: {}, ...data };
    out.sets = (Array.isArray(out.sets) ? out.sets : base.sets).filter((n) => SETS.some((s) => s.id === n));
    if (!out.sets.length) out.sets = SETS.map((s) => s.id);
    if (!out.words || typeof out.words !== "object") out.words = {};
    if (!/^\d{4}-\d\d-\d\d$/.test(out.testDate)) out.testDate = "";
    return out;
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      canSave = true;
    } catch (err) {
      canSave = false;
      toast("This browser is blocking saving, so progress will be lost when you close the page.");
    }
  }

  // ---------- helpers ----------
  const today = () => E.dayNum(new Date());
  const testDay = () => {
    if (!state.testDate) return 0;
    const [y, m, d] = state.testDate.split("-").map(Number);
    return E.dayNum(new Date(y, m - 1, d));
  };
  const plural = (n, word) => n + " " + word + (n === 1 ? "" : "s");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const marked = (s) => esc(s).replace(/\[([^\]]+)\]/g, "<mark>$1</mark>");
  // Hide the word, and hide whether it takes "a" or "an".
  const blanked = (s) => esc(s)
    .replace(/\b([Aa])n? (?=\[)/g, "$1(n) ")
    .replace(/\[[^\]]+\]/g, '<span class="gap"><span class="sr">blank</span></span>');

  function acting(word, tag = "h2", still = false) {
    if (still) return `<${tag} class="word" style="--len:${word.w.length}">${esc(word.w)}</${tag}>`;
    const letters = [...word.w];
    const n = letters.length;
    const spans = letters.map((ch, i) =>
      `<span style="--i:${i};--n:${n};--side:${i < n / 2 ? -1 : 1};--odd:${i % 2 ? 1 : -1};--mid:${(1 - Math.abs(i - (n - 1) / 2) / (n / 2)).toFixed(2)}">${esc(ch)}</span>`
    ).join("");
    return `<${tag} class="word act-${word.a}" style="--len:${n}" data-replay title="Click to replay"><span class="sr">${esc(word.w)}</span><span aria-hidden="true">${spans}</span></${tag}>`;
  }

  // The class definition, with any form of the word itself hidden.
  function classClue(word) {
    const stem = E.norm(word.w).slice(0, 6);
    return word.c.replace(/[A-Za-z-]+/g, (t) => (E.norm(t).startsWith(stem) ? "___" : t));
  }

  function hookHTML(word) {
    const mine = state.notes[word.id];
    const kind = word.h[0] === "root" ? "Word history" : "Memory trick";
    return `<div class="hook">${mine ? `<p><b>Your trick</b> ${esc(mine)}</p>` : ""}<p><b>${kind}</b> ${esc(word.h[1])}</p></div>`;
  }

  function detail(word, { sentences = true } = {}) {
    return `<p class="meaning">${esc(word.c)}</p>
      <p class="easy">In plain words: ${esc(word.m)}</p>
      ${hookHTML(word)}
      ${sentences ? `<p class="sentence">${marked(word.s)}</p>` : ""}
      ${word.note ? `<p class="note"><b>Don't mix up</b> ${esc(word.note)}</p>` : ""}
      <p class="sentence classex">${marked(word.x)}</p>`;
  }

  const pips = (box) => {
    const n = Math.min(box, E.MASTERED);
    const label = !box ? "not started" : box >= E.MASTERED ? "mastered" : "learning, step " + n + " of " + E.MASTERED;
    return `<span class="pips" data-n="${n}"><i></i><i></i><i></i><span class="sr">${label}</span></span>`;
  };

  let toastTimer;
  function toast(text) {
    const el = document.getElementById("toast");
    el.textContent = text;
    el.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("on"), 4000);
  }

  function setFilter() {
    return `<fieldset class="sets"><legend>Lists</legend>${SETS.map((s) =>
      `<label><input type="checkbox" value="${s.id}" ${state.sets.includes(s.id) ? "checked" : ""}><span>${esc(s.name)}</span></label>`
    ).join("")}</fieldset>`;
  }
  function wireSets(rerender) {
    view.querySelectorAll(".sets input").forEach((box) => box.addEventListener("change", () => {
      const picked = [...view.querySelectorAll(".sets input:checked")].map((b) => Number(b.value));
      if (!picked.length) {
        box.checked = true;
        toast("Keep at least one list switched on.");
        return;
      }
      state.sets = picked;
      save();
      rerender();
      view.querySelector(`.sets input[value="${box.value}"]`)?.focus();
    }));
  }
  const pool = () => WORDS.filter((w) => state.sets.includes(w.set));

  // ---------- Today ----------
  function renderToday() {
    const t = today();
    const p = E.plan(WORDS, state, t, testDay());
    const planned = E.buildSession(WORDS, state, t, testDay()).queue;
    const nReview = planned.filter((i) => i.review).length;
    const nNew = planned.length - nReview;
    const daysLeft = testDay() ? testDay() - t : null;

    let head, sub, button;
    if (planned.length) {
      head = [nReview ? plural(nReview, "review") : "", nNew ? plural(nNew, "new word") : ""].filter(Boolean).join(" + ");
      sub = p.learned
        ? (p.due.length > nReview ? `${p.due.length} are due. This round takes the ${nReview} weakest.` : "Next round, picked from what you're closest to forgetting.")
        : `${plural(p.pool.length, "word")} to go. You'll start with ${nNew}.`;
      button = `<button class="btn primary" data-start="daily">Start studying</button>`;
    } else {
      head = "Caught up";
      const gap = p.next - t;
      sub = `Nothing is due. The next review is ${gap === 1 ? "tomorrow" : "in " + gap + " days"}. Waiting is part of how it sticks.`;
      button = `<button class="btn primary" data-start="extra">Practise anyway</button>`;
    }

    let pace = "";
    if (daysLeft !== null) {
      if (daysLeft < 0) pace = "That date has passed. Clear it or pick the next one.";
      else if (daysLeft === 0) pace = "Test day. One quick round, then trust it.";
      else if (p.fresh.length) pace = `Learn about ${Math.ceil(p.fresh.length / Math.max(1, daysLeft - 2))} new words a day to meet all ${p.pool.length} with time to review.`;
      else pace = "Every word has been introduced. Keep clearing reviews.";
    }

    view.innerHTML = `
      <header class="top"><h1>Today</h1>${setFilter()}</header>
      ${canSave ? "" : `<p class="alert">This browser is blocking saving, so progress will be lost when you close the page.</p>`}
      <section class="now">
        <div><h2>${head}</h2><p>${sub}</p></div>
        ${button}
      </section>
      <dl class="kpis">
        <div><dt>Due now</dt><dd>${p.due.length}</dd></div>
        <div><dt>Not started</dt><dd>${p.fresh.length}</dd></div>
        <div><dt>Learning</dt><dd>${p.learned - p.mastered}</dd></div>
        <div><dt>Mastered</dt><dd>${p.mastered}<small> of ${p.pool.length}</small></dd></div>
      </dl>
      <section class="panel testdate">
        <label for="testdate">Test date</label>
        <input id="testdate" type="date" value="${esc(state.testDate)}">
        <p>${pace || "Add it and reviews get squeezed so every word comes around again before the test."}</p>
      </section>
      <section class="panel">
        <h2>Your words</h2>
        <p class="legend">${pips(0)} not started ${pips(1)} learning ${pips(3)} mastered</p>
        ${SETS.filter((s) => state.sets.includes(s.id)).map((s) => `
          <h3>${esc(s.name)}</h3>
          <ul class="map">${WORDS.filter((w) => w.set === s.id).map((w) => {
            const box = E.rec(state, w.id).box;
            return `<li><a href="#words/${w.id}">${esc(w.w)}${pips(box)}</a></li>`;
          }).join("")}</ul>`).join("")}
      </section>
      <details class="panel why">
        <summary>Why it studies this way</summary>
        <ul>
          <li><b>You pull the answer out of memory.</b> Self-testing and spacing were the two techniques rated most useful in a large review of study methods (<a href="https://www.nature.com/articles/s44159-022-00089-1" target="_blank" rel="noopener">background</a>).</li>
          <li><b>It comes back on later days.</b> In one study, recalling items once on three separate days beat three recalls in one sitting, 68% to 26% a week later (<a href="https://journals.sagepub.com/doi/full/10.1177/09637214221100484" target="_blank" rel="noopener">successive relearning</a>). That is why "mastered" takes three days here.</li>
          <li><b>The gaps fit your test date.</b> The best gap between reviews grows with how long you need to remember (<a href="https://pubmed.ncbi.nlm.nih.gov/19076480/" target="_blank" rel="noopener">Cepeda 2008</a>). The exact numbers used here are a sensible rule of thumb, not from the study.</li>
          <li><b>Look-alikes start apart.</b> Learning very similar words together can cause mix-ups (<a href="https://www.cambridge.org/core/product/F58BA8D70385603B9C42E408BFCB8A10" target="_blank" rel="noopener">research is mixed</a>).</li>
          <li><b>Hooks are a helper.</b> Memory tricks help some people at first, with weaker evidence for the long run. The reviews do the heavy lifting.</li>
        </ul>
      </details>
      <section class="panel backup">
        <h2>Your progress</h2>
        <p>Saved in this browser only. Export a copy to move it to another device.</p>
        <div class="row">
          <button class="btn" id="export">Export</button>
          <label class="btn">Import<input class="sr" type="file" id="import" accept=".json,application/json"></label>
          <button class="btn quiet" id="reset">Reset progress</button>
        </div>
      </section>
      <dialog id="confirm">
        <form method="dialog">
          <h2>Reset all progress?</h2>
          <p>This erases what you've learned and your own memory tricks on this browser. It can't be undone.</p>
          <div class="row"><button class="btn" value="no">Keep it</button><button class="btn danger" value="yes">Erase progress</button></div>
        </form>
      </dialog>`;

    wireSets(renderToday);
    view.querySelector("[data-start]").addEventListener("click", (ev) => start(ev.currentTarget.dataset.start));
    view.querySelector("#testdate").addEventListener("change", (ev) => {
      state.testDate = ev.target.value;
      save();
      renderToday();
    });
    view.querySelector("#export").addEventListener("click", () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: "application/json" }));
      a.download = "vocabmax-progress.json";
      a.click();
      URL.revokeObjectURL(a.href);
    });
    view.querySelector("#import").addEventListener("change", async (ev) => {
      try {
        const data = JSON.parse(await ev.target.files[0].text());
        if (data.v !== 1 || typeof data.words !== "object") throw new Error("shape");
        state = clean(data);
        save();
        renderToday();
        toast("Progress imported.");
      } catch (err) {
        toast("That file isn't a vocabmax progress export. Nothing was changed.");
      }
    });
    const dialog = view.querySelector("#confirm");
    view.querySelector("#reset").addEventListener("click", () => {
      dialog.returnValue = "";
      dialog.showModal();
    });
    dialog.addEventListener("close", () => {
      if (dialog.returnValue !== "yes") return;
      state = clean({ sets: state.sets, testDate: state.testDate });
      save();
      renderToday();
      toast("Progress erased.");
    });
    keys = (ev) => {
      if (ev.key === "Enter" && ev.target === document.body) view.querySelector("[data-start]").click();
    };
  }

  // ---------- Learn ----------
  function start(kind) {
    session = E.buildSession(WORDS, state, today(), testDay(), kind);
    if (!session.queue.length) {
      session = null;
      toast("Nothing to practise yet.");
      return;
    }
    if (location.hash === "#learn") renderLearn();
    else location.hash = "learn";
  }

  function submit(correct, hint) {
    E.answer(session, state, today(), testDay(), correct, hint);
    save();
    renderLearn();
  }

  function renderLearn() {
    if (!session) {
      location.replace("#today");
      return;
    }
    if (!session.queue.length) return renderDone();
    const it = session.queue[0];
    const word = BY_ID.get(it.id);
    const done = session.done.length;
    const title = { meet: "New word", mc: "Pick the meaning", blank: "Fill the gap", type: it.review ? "Review: type the word" : "Type the word" }[it.stage];

    view.innerHTML = `
      <header class="bar">
        <a class="btn quiet" href="#today">End</a>
        <progress max="${session.total}" value="${done}" aria-label="Words finished"></progress>
        <span class="num">${done}/${session.total}</span>
      </header>
      <article class="card" data-stage="${it.stage}">
        <h1 class="stage">${title}</h1>
        <div id="body"></div>
      </article>`;
    const body = view.querySelector("#body");
    ({ meet, mc: choose, blank: choose, type: typeIt })[it.stage](body, word, it);
  }

  function meet(body, word) {
    body.innerHTML = `
      ${acting(word)}
      <p class="pos">${word.p === "adj" ? "adjective" : word.p}</p>
      <p class="sentence big">${marked(word.s)}</p>
      <div id="reveal"><p class="ask">Guess what it means, then check.</p></div>
      <div class="row end"><button class="btn primary" id="go">Show meaning</button></div>`;
    const go = body.querySelector("#go");
    let shown = false;
    go.addEventListener("click", () => {
      if (shown) return submit(true);
      shown = true;
      body.querySelector("#reveal").innerHTML = detail(word, { sentences: false });
      go.textContent = "Got it";
    });
    go.focus({ preventScroll: true });
    keys = (ev) => {
      if (ev.key === " " && ev.target === document.body) {
        ev.preventDefault();
        go.click();
      }
    };
  }

  function choose(body, word, it) {
    const blank = it.stage === "blank";
    const opts = E.options(word, WORDS, state, it.stage, session.queue.map((i) => i.id));
    const sentence = Math.random() < 0.5 && word.w !== "Wrought" ? word.x : word.s;
    body.innerHTML = `
      ${blank ? `<p class="sentence big">${blanked(sentence)}</p>` : acting(word, "h2", true)}
      <ol class="choices">${opts.map((o, i) =>
        `<li><button data-id="${o.id}"><kbd>${i + 1}</kbd><span>${esc(blank ? o.w : o.m)}</span></button></li>`
      ).join("")}</ol>
      <div id="feedback" aria-live="polite"></div>`;
    const buttons = [...body.querySelectorAll(".choices button")];
    let answered = false;
    buttons.forEach((b) => b.addEventListener("click", () => {
      if (answered) return;
      answered = true;
      const right = b.dataset.id === word.id;
      buttons.forEach((x) => {
        x.disabled = true;
        if (x.dataset.id === word.id) x.dataset.mark = "right";
      });
      if (!right) b.dataset.mark = "wrong";
      feedback(body, word, right, "");
    }));
    keys = (ev) => {
      const n = Number(ev.key);
      if (!answered && n >= 1 && n <= buttons.length) buttons[n - 1].click();
    };
  }

  function typeIt(body, word) {
    body.innerHTML = `
      <p class="prompt">${esc(classClue(word))}</p>
      <p class="easy">${esc(word.m)}</p>
      <p class="pos">${word.p === "adj" ? "adjective" : word.p}</p>
      <form class="answer" autocomplete="off">
        <label class="sr" for="typed">The word</label>
        <input id="typed" type="text" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Type the word">
        <button class="btn primary">Check</button>
      </form>
      <div class="row help"><button class="btn quiet" id="hint">Hint</button><button class="btn quiet" id="skip">I don't know</button></div>
      <p class="hintline" aria-live="polite"></p>
      <div id="feedback" aria-live="polite"></div>`;
    const input = body.querySelector("#typed");
    const line = body.querySelector(".hintline");
    let hint = false, answered = false;
    function reveal(result, said) {
      answered = true;
      input.readOnly = true;
      body.querySelectorAll("form button, .help button").forEach((b) => (b.disabled = true));
      const right = result === "right" || result === "typo";
      line.textContent = "";
      const extra = result === "typo" ? `Close enough, but check the spelling: ${word.w}.`
        : !right && said ? `You typed “${said}”.` : "";
      feedback(body, word, right, extra, hint, !right && !!said);
    }
    body.querySelector("form").addEventListener("submit", (ev) => {
      ev.preventDefault();
      if (answered) return;
      const said = input.value.trim();
      if (!said) return input.focus();
      const result = E.grade(said, word, WORDS);
      if (result === "twin") {
        line.textContent = `${word.twin} is a close cousin. This clue wants the other one.`;
        input.select();
        return;
      }
      reveal(result, said);
    });
    body.querySelector("#hint").addEventListener("click", () => {
      hint = true;
      line.textContent = `Starts with “${word.w.slice(0, 2)}”, ${word.w.length} characters.`;
      input.focus();
    });
    body.querySelector("#skip").addEventListener("click", () => reveal("wrong", ""));
    input.focus({ preventScroll: true });
    keys = () => {};
  }

  function feedback(body, word, right, extra, hint = false, canOverride = false) {
    const box = body.querySelector("#feedback");
    box.className = "feedback " + (right ? "right" : "wrong");
    box.innerHTML = `
      <p class="verdict">${right ? "✓ Right" : "✗ Not this time"}${right && hint ? " (with a hint, so it comes back once more)" : ""}</p>
      ${extra ? `<p>${esc(extra)}</p>` : ""}
      ${acting(word, "p")}
      ${detail(word)}
      <div class="row end">
        ${canOverride ? `<button class="btn quiet" id="override">I was right</button>` : ""}
        <button class="btn primary" id="next">Continue</button>
      </div>`;
    const next = box.querySelector("#next");
    next.addEventListener("click", () => submit(right, hint));
    box.querySelector("#override")?.addEventListener("click", () => submit(true, hint));
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: "nearest" });
  }

  function renderDone() {
    const missed = session.missedIds.map((id) => BY_ID.get(id));
    const p = E.plan(WORDS, state, today(), testDay());
    const count = session.done.length;
    const more = E.buildSession(WORDS, state, today(), testDay()).queue.length;
    view.innerHTML = `
      <article class="card">
        <h1 class="stage">Round done</h1>
        <p class="prompt">${plural(count, "word")} finished${missed.length ? `, ${missed.length} took more than one try` : ", all first try"}.</p>
        <p>${p.due.length ? plural(p.due.length, "word") + " still due." : "Come back tomorrow: recalling these after a night away is what makes them stick."}</p>
        ${missed.length ? `<ul class="missed">${missed.map((w) => `<li><b>${esc(w.w)}</b><strong>${esc(w.c)}</strong><span>${esc(w.m)}</span><span>${esc(w.h[1])}</span></li>`).join("")}</ul>` : ""}
        <div class="row end">
          <a class="btn" href="#today">Back to Today</a>
          ${more ? `<button class="btn primary" id="more">Another round</button>` : ""}
        </div>
      </article>`;
    view.querySelector("#more")?.addEventListener("click", () => start("daily"));
    keys = () => {};
  }

  // ---------- Flashcards ----------
  // A round is a list of cards and one true/false mark per card already sorted.
  let flipped = false, meaningFirst = false;

  function newDeck(ids, round) {
    state.deck = { key: state.sets.join(), ids, marks: [], round };
    flipped = false;
    save();
  }

  function currentDeck() {
    const d = state.deck;
    const usable = d && d.key === state.sets.join() && Array.isArray(d.ids) && d.ids.length && d.ids.every((id) => BY_ID.has(id))
      && Array.isArray(d.marks) && d.marks.length <= d.ids.length;
    if (!usable) newDeck(pool().map((w) => w.id), 1);
    return state.deck;
  }

  function renderCards() {
    const deck = currentDeck();
    const at = deck.marks.length;
    const know = deck.marks.filter(Boolean).length;
    const dont = at - know;
    const finished = at === deck.ids.length;
    const word = finished ? null : BY_ID.get(deck.ids[at]);

    const again = (id) => {
      renderCards();
      view.querySelector("#" + id)?.focus({ preventScroll: true });
    };
    const mark = (knew) => {
      deck.marks.push(knew);
      flipped = false;
      save();
      // Focus lands on the card, so Space flips the next one instead of pressing a button again.
      again(deck.marks.length === deck.ids.length ? "redo" : "card");
    };
    const undo = () => {
      if (!deck.marks.length) return;
      deck.marks.pop();
      flipped = false;
      save();
      again("card");
    };

    const head = `<header class="top"><h1>Flashcards</h1>${setFilter()}</header>`;

    if (finished) {
      const left = deck.ids.filter((_, i) => !deck.marks[i]).map((id) => BY_ID.get(id));
      view.innerHTML = `${head}
        <article class="card">
          <p class="stage">Round ${deck.round} done</p>
          <h2 class="prompt">${left.length ? `You knew ${know} of ${deck.ids.length}.` : deck.round === 1 ? `You knew all ${deck.ids.length}.` : "That's every one of them."}</h2>
          ${left.length ? `<ul class="missed">${left.map((w) => `<li><b>${esc(w.w)}</b><strong>${esc(w.c)}</strong><span>${esc(w.m)}</span></li>`).join("")}</ul>` : ""}
          <div class="row end">
            <button class="btn quiet" id="undo">Undo last</button>
            <button class="btn ${left.length ? "" : "primary"}" id="${left.length ? "restart" : "redo"}">Start over with all cards</button>
            ${left.length ? `<button class="btn primary" id="redo">Redo the ${left.length} you don't know</button>` : ""}
          </div>
        </article>`;
      const restart = () => {
        newDeck(pool().map((w) => w.id), 1);
        again("card");
      };
      wireSets(renderCards);
      view.querySelector("#undo").addEventListener("click", undo);
      view.querySelector("#restart")?.addEventListener("click", restart);
      view.querySelector("#redo").addEventListener("click", () => {
        if (!left.length) return restart();
        newDeck(E.shuffle(left.map((w) => w.id)), deck.round + 1);
        again("card");
      });
      keys = (ev) => {
        if (ev.key === "z" || ev.key === "Backspace") undo();
      };
      return;
    }

    const showWord = meaningFirst === flipped;
    view.innerHTML = `${head}
      <div class="row tools">
        <button class="btn" id="shuffle">Shuffle</button>
        <button class="btn" id="direction" aria-pressed="${meaningFirst}">Meaning first</button>
        <button class="btn quiet" id="undo" ${at ? "" : "disabled"}>Undo</button>
        <span class="num">${deck.round > 1 ? `Round ${deck.round} · ` : ""}${at + 1} of ${deck.ids.length}</span>
      </div>
      <div class="tally num" aria-live="polite">
        <span class="no">✗ Don't know ${dont}</span>
        <progress max="${deck.ids.length}" value="${at}" aria-label="Cards sorted"></progress>
        <span class="yes">Know ${know} ✓</span>
      </div>
      <div class="table"><article class="card flash" id="card" tabindex="-1">
        ${showWord
          ? `${acting(word)}<p class="pos">${word.p === "adj" ? "adjective" : word.p}</p>${flipped ? `<p class="sentence big">${marked(word.s)}</p>` : ""}`
          : flipped ? detail(word) : `<p class="prompt">${esc(classClue(word))}</p><p class="easy">${esc(word.m)}</p>`}
      </article>
      <div class="deck">
        <button class="btn dont" id="dont">✗ Don't know</button>
        <button class="btn" id="flip">Flip</button>
        <button class="btn know" id="know">✓ Know</button>
      </div></div>
      <p class="hintline">Space or click flips. ← don't know, → know, Z undoes. This doesn't change your review schedule.</p>`;

    const flip = (id) => {
      flipped = !flipped;
      again(id);
    };
    wireSets(renderCards);
    view.querySelector("#flip").addEventListener("click", () => flip("flip"));
    view.querySelector("#card").addEventListener("click", () => flip("card"));
    view.querySelector("#dont").addEventListener("click", () => mark(false));
    view.querySelector("#know").addEventListener("click", () => mark(true));
    view.querySelector("#undo").addEventListener("click", undo);
    view.querySelector("#shuffle").addEventListener("click", () => {
      deck.ids = [...deck.ids.slice(0, at), ...E.shuffle(deck.ids.slice(at))];
      flipped = false;
      save();
      again("shuffle");
    });
    view.querySelector("#direction").addEventListener("click", () => {
      meaningFirst = !meaningFirst;
      flipped = false;
      again("direction");
    });
    keys = (ev) => {
      if (ev.target.matches("input, textarea") || ev.repeat) return;
      if (ev.key === "ArrowRight") mark(true);
      else if (ev.key === "ArrowLeft") mark(false);
      else if (ev.key === "z" || ev.key === "Backspace") undo();
      else if (ev.key === " " && !ev.target.matches("button, a")) {
        ev.preventDefault();
        flip("card");
      }
    };
  }

  // ---------- Practice test ----------
  let quiz = null;

  function renderTest() {
    keys = () => {};
    if (!quiz) {
      const n = pool().length;
      view.innerHTML = `
        <header class="top"><h1>Practice test</h1>${setFilter()}</header>
        <section class="panel">
          <p class="prompt">No hints and no answers until you hand it in.</p>
          <p>Uses your class definitions and examples, like the real thing. Words you get wrong go back into your reviews; blank ones don't.</p>
          <div class="row">
            ${[10, 20].filter((c) => c < n).map((c) => `<button class="btn" data-count="${c}">${c} questions</button>`).join("")}
            <button class="btn primary" data-count="${n}">All ${n}</button>
          </div>
        </section>`;
      wireSets(renderTest);
      view.querySelectorAll("[data-count]").forEach((b) => b.addEventListener("click", () => {
        const picked = E.shuffle(pool()).slice(0, Number(b.dataset.count));
        quiz = picked.map((word, i) => {
          const type = ["mc", "blank", "type"][i % 3];
          return { word, type, opts: type === "type" ? [] : E.options(word, WORDS, state, type) };
        });
        renderTest();
        window.scrollTo(0, 0);
      }));
      return;
    }
    view.innerHTML = `
      <header class="top"><h1>Practice test</h1><button class="btn quiet" id="cancel">Cancel test</button></header>
      <form id="quiz" autocomplete="off">
        ${quiz.map((q, i) => `
          <fieldset class="panel q" data-q="${i}">
            <legend class="sr">Question ${i + 1}</legend>
            <p class="qn num">${i + 1} of ${quiz.length}</p>
            <p class="ask">${q.type === "mc" ? `What does <b>${esc(q.word.w)}</b> mean?` : q.type === "blank" ? blanked(q.word.w === "Wrought" ? q.word.s : q.word.x) : esc(classClue(q.word))}</p>
            ${q.type === "type"
              ? `<input type="text" name="q${i}" aria-label="Type the word" placeholder="Type the word" autocapitalize="off" autocorrect="off" spellcheck="false">`
              : `<div class="choices">${q.opts.map((o) => `<label><input type="radio" name="q${i}" value="${o.id}"><span>${esc(q.type === "mc" ? classClue(o) : o.w)}</span></label>`).join("")}</div>`}
            <p class="result"></p>
          </fieldset>`).join("")}
        <div class="row end"><button class="btn primary">Hand it in</button></div>
      </form>`;
    const form = view.querySelector("#quiz");
    view.querySelector("#cancel").addEventListener("click", () => {
      quiz = null;
      renderTest();
    });
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const data = new FormData(form);
      const missed = [];
      let blanks = 0;
      quiz.forEach((q, i) => {
        const given = (data.get("q" + i) || "").toString();
        const result = q.type === "type" ? E.grade(given, q.word, WORDS) : given === q.word.id ? "right" : "wrong";
        const empty = !given.trim();
        const ok = !empty && result !== "wrong";
        const box = form.querySelector(`[data-q="${i}"]`);
        box.classList.add(ok ? "right" : empty ? "blank" : "wrong");
        box.querySelectorAll("input").forEach((x) => (x.disabled = true));
        box.querySelector(".result").innerHTML = ok
          ? `✓ ${result === "right" ? "Right" : `Counted. The word on the list is <b>${esc(q.word.w)}</b>`}`
          : `${empty ? "Not answered." : "✗"} It's <b>${esc(q.word.w)}</b>: <b>${esc(q.word.c)}</b> (${esc(q.word.m)})`;
        if (!ok) {
          missed.push(q.word);
          if (empty) blanks++;
          else E.lapse(state, q.word.id, today());
        }
      });
      save();
      const score = quiz.length - missed.length;
      const summary = document.createElement("section");
      summary.className = "now";
      summary.tabIndex = -1;
      summary.innerHTML = `<div><h2>${score} of ${quiz.length}</h2><p>${missed.length ? `${missed.length - blanks} wrong, ${blanks} left blank. They are marked below.` : "Clean sweep."}</p></div>
        <div class="row">${missed.length ? `<button class="btn primary" id="drill">Drill those ${missed.length}</button>` : ""}<button class="btn" id="again">New test</button></div>`;
      form.before(summary);
      form.querySelector(".row.end").remove();
      view.querySelector("#cancel").remove();
      summary.querySelector("#drill")?.addEventListener("click", () => {
        quiz = null;
        start(missed);
      });
      summary.querySelector("#again").addEventListener("click", () => {
        quiz = null;
        renderTest();
        window.scrollTo(0, 0);
      });
      window.scrollTo(0, 0);
      summary.focus({ preventScroll: true });
    });
  }

  // ---------- All words ----------
  let query = "";

  function renderWords(openId) {
    keys = (ev) => {
      if (ev.key === "/" && !ev.target.matches("input, textarea")) {
        ev.preventDefault();
        view.querySelector("#search").focus();
      }
    };
    if (openId) query = "";
    view.innerHTML = `
      <header class="top"><h1>All words</h1>${setFilter()}</header>
      <input id="search" class="search" type="search" aria-label="Search words and meanings" placeholder="Search words or meanings ( / )" value="${esc(query)}">
      <div id="list"></div>`;
    const list = view.querySelector("#list");
    function fill() {
      const q = query.trim().toLowerCase();
      const found = WORDS.filter((w) => (state.sets.includes(w.set) || w.id === openId) && (!q || (w.w + " " + w.m + " " + w.c).toLowerCase().includes(q)));
      if (!found.length) {
        list.innerHTML = `<div class="empty"><p>No word or meaning contains “${esc(query)}” in the lists you have switched on.</p><button class="btn" id="clear">Clear search</button></div>`;
        list.querySelector("#clear").addEventListener("click", () => {
          query = "";
          view.querySelector("#search").value = "";
          fill();
        });
        return;
      }
      list.innerHTML = found.map((w) => `
        <details class="entry" data-id="${w.id}" ${w.id === openId ? "open" : ""}>
          <summary><b>${esc(w.w)}</b><span class="both"><strong>${esc(w.c)}</strong><small>${esc(w.m)}</small></span>${pips(E.rec(state, w.id).box)}</summary>
          <div class="inside"></div>
        </details>`).join("");
      list.querySelectorAll(".entry").forEach((entry) => {
        const open = () => {
          const inside = entry.querySelector(".inside");
          if (!entry.open || inside.childElementCount) return;
          const w = BY_ID.get(entry.dataset.id);
          inside.innerHTML = `${acting(w, "p")}${detail(w)}
            <label class="mine">Your own memory trick<textarea rows="2" placeholder="A picture, a person, an inside joke. Your own often sticks best.">${esc(state.notes[w.id] || "")}</textarea></label>`;
          inside.querySelector("textarea").addEventListener("input", (ev) => {
            const v = ev.target.value.trim();
            if (v) state.notes[w.id] = v;
            else delete state.notes[w.id];
            save();
          });
        };
        entry.addEventListener("toggle", open);
        open();
      });
    }
    wireSets(() => renderWords());
    view.querySelector("#search").addEventListener("input", (ev) => {
      query = ev.target.value;
      fill();
    });
    fill();
    if (openId) list.querySelector(`[data-id="${CSS.escape(openId)}"]`)?.scrollIntoView({ block: "center" });
  }

  // ---------- routing ----------
  function route() {
    const [name, arg] = decodeURIComponent(location.hash.slice(1)).split("/");
    const screens = { today: renderToday, learn: renderLearn, cards: renderCards, test: renderTest, words: () => renderWords(arg) };
    const key = screens[name] ? name : name ? "missing" : "today";
    document.body.dataset.screen = key;
    document.querySelectorAll("[data-nav]").forEach((a) => {
      if (a.dataset.nav === (key === "learn" ? "today" : key)) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    window.scrollTo(0, 0);
    if (key === "missing") {
      keys = () => {};
      view.innerHTML = `<div class="empty"><h1>No page by that name</h1><p>The word you want is probably in the list.</p><a class="btn primary" href="#today">Go to Today</a></div>`;
      return;
    }
    screens[key]();
  }

  document.addEventListener("keydown", (ev) => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (document.querySelector("dialog[open]")) return;
    if (ev.key === "Escape" && document.body.dataset.screen === "learn") {
      location.hash = "today";
      return;
    }
    // A held Enter would skip straight past the feedback.
    if (ev.repeat && ev.key === "Enter") return ev.preventDefault();
    keys(ev);
  });
  view.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-replay]");
    if (el) el.replaceWith(el.cloneNode(true));
  });
  window.addEventListener("hashchange", route);
  route();
})();
