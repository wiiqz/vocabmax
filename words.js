/* All the vocabulary. To add a list, add a new entry to SETS (see CLAUDE.md).
   m = easy meaning (shown as the quiz prompt, so it must not give the word away)
   c = the class definition, word for word
   h = memory hook: ["root", ...] is real word history, ["trick", ...] is only a sound or picture trick
   s = a sentence, x = the class example. [brackets] mark the word, which gets blanked in quizzes
   a = how the word "acts out" its meaning on screen */
(function () {
  const SETS = [
    {
      id: 1,
      name: "1st six weeks",
      words: [
        { w: "Ambivalent", p: "adj", m: "feeling two opposite ways at once", c: "having mixed or conflicting feelings", h: ["root", "AMBI means both, as in ambidextrous (both hands). You feel both ways."], s: "I'm [ambivalent] about graduating: half of me is cheering and half of me wants to stay.", x: "She felt [ambivalent] about moving: excited for the job, sad to leave friends.", a: "sway" },
        { w: "Avant-garde", p: "adj", m: "weird, new and ahead of everyone else, especially in art", c: "new, experimental, and ahead of its time (especially in the arts)", h: ["root", "French for 'advance guard': the soldiers who march out in front of everyone."], s: "Her [avant-garde] outfit made of bubble wrap confused everyone, until the whole school copied it a year later.", x: "The [avant-garde] exhibit featured sculptures made of circuit boards.", a: "lead" },
        { w: "Belie", p: "verb", m: "to give the wrong impression and hide the truth", c: "to give a false impression of; to hide or contradict", h: ["root", "There's a LIE inside be-LIE. Your face tells a lie about what's really going on."], s: "Her calm voice [belied] the fact that her hands were shaking under the desk.", x: "His relaxed smile [belied] how nervous he really was.", a: "mask" },
        { w: "Blithe", p: "adj", m: "happily not caring, even when you should", c: "cheerfully carefree; casually indifferent to something serious", h: ["trick", "Blithe sounds like BLISS: blissfully unbothered."], s: "With [blithe] confidence, he skipped studying and hummed his way into the final.", x: "He gave a [blithe] wave and ignored the storm warnings.", a: "float" },
        { w: "Crass", p: "adj", m: "rude and gross, with zero sensitivity", c: "crude, insensitive, and lacking refinement", h: ["root", "From Latin crassus, 'thick'. A thick-headed, clumsy thing to say."], s: "Asking how much money she got right after the funeral was incredibly [crass].", x: "The comedian’s [crass] joke about the tragedy drew boos.", a: "slam" },
        { w: "Dichotomy", p: "noun", m: "a split into two total opposites", c: "a division into two sharply opposed parts", h: ["root", "DI means two and TOM means cut: cut in two."], s: "My room shows a clear [dichotomy]: one half spotless, the other half a disaster zone.", x: "The essay explores the [dichotomy] between duty and desire.", a: "split" },
        { w: "Disavow", p: "verb", m: "to publicly say 'that has nothing to do with me'", c: "to deny any responsibility for or support of", h: ["root", "To AVOW is to openly claim something. DIS-avow is to openly un-claim it."], s: "The second the prank went wrong, every one of his friends [disavowed] the plan.", x: "The candidate [disavowed] the offensive ad made by his supporters.", a: "push" },
        { w: "Discerning", p: "adj", m: "good at telling quality or truth apart from junk", c: "showing good judgment or insight", h: ["root", "Latin discernere, 'to sift apart'. You can sift the good from the bad."], s: "A [discerning] shopper can spot the fake sneakers from across the store.", x: "A [discerning] reader notices when an author’s tone shifts.", a: "focus" },
        { w: "Ephemeral", p: "adj", m: "gone almost as soon as it arrives", c: "lasting a very short time", h: ["root", "Greek ephemeros, 'lasting only a day'."], s: "A Snapchat is [ephemeral]: look once and it vanishes.", x: "Viral trends are [ephemeral]: popular one week, forgotten the next.", a: "fade" },
        { w: "Epigram", p: "noun", m: "a short, clever one-liner worth quoting", c: "a short, witty, memorable saying", h: ["root", "EPI (on) + GRAM (writing): a line short enough to carve on a stone."], s: "She ends every speech with an [epigram] short enough to fit on a T-shirt.", x: "Oscar Wilde’s [epigram] “I can resist everything except temptation” is often quoted.", a: "snap" },
        { w: "Equanimity", p: "noun", m: "staying cool and level-headed under pressure", c: "calmness and composure, especially under stress", h: ["root", "EQU (even) + ANIM (mind): an even mind."], s: "The Wi-Fi died mid-submission, and he handled it with the [equanimity] of a monk.", x: "She took the bad news with surprising [equanimity].", a: "settle" },
        { w: "Fortuitous", p: "adj", m: "happening by pure chance, usually in your favor", c: "happening by chance, often luckily", h: ["root", "From Latin for 'chance', the same family as FORTUNE."], s: "It was [fortuitous] that the one chapter I read was the only one on the quiz.", x: "Running into the recruiter at the coffee shop was [fortuitous].", a: "land" },
        { w: "Magnanimous", p: "adj", m: "big-hearted and forgiving, even toward a rival", c: "generous and forgiving, especially toward a rival or someone less powerful", h: ["root", "MAGN (great) + ANIM (spirit): a great spirit."], s: "After winning, she was [magnanimous] enough to share the trophy photo with the team she beat.", x: "The [magnanimous] winner praised her opponent’s campaign.", a: "grow" },
        { w: "Pacifist", p: "noun", m: "someone who is against war and violence, always", c: "a person who believes war and violence are unjustifiable", h: ["root", "PAC means peace. A PACIfier brings peace to a baby."], s: "My uncle is such a [pacifist] that he won't even play paintball.", x: "As a [pacifist], he refused to fight in any war.", a: "settle" },
        { w: "Paternalistic", p: "adj", m: "bossing people around 'for their own good'", c: "controlling people “for their own good” and limiting their freedom", h: ["root", "PATER means father: acting like a strict dad toward grown adults."], s: "The [paternalistic] app locks adults out after 9 p.m. because it thinks they need sleep.", x: "The [paternalistic] rule decided what workers could buy.", a: "press" },
        { w: "Reverent", p: "adj", m: "full of quiet, deep respect", c: "showing deep respect", h: ["root", "Same family as REVERE and Reverend."], s: "He held the signed jersey in a [reverent] silence, as if it might break.", x: "The crowd grew [reverent] and silent as the flag was lowered.", a: "bow" },
        { w: "Saccharine", p: "adj", m: "so sweet and mushy it's a little sickening", c: "overly sweet or sentimental", h: ["root", "Saccharin is the artificial sweetener: fake, too much sweetness."], s: "The card was so [saccharine], with its puppies and glitter hearts, that I felt a cavity forming.", x: "The movie’s [saccharine] ending felt too sweet to believe.", a: "sweet" },
        { w: "Staunch", p: "adj", m: "rock-solid loyal and not budging", c: "loyal, firm, and committed", h: ["trick", "STAUNCH sounds like STAND: they stand by you no matter what."], s: "Even after ten losing seasons, my dad is a [staunch] fan.", x: "She was a [staunch] defender of free speech her whole career.", a: "firm" },
        { w: "Substantiate", p: "verb", m: "to back up a claim with real proof", c: "to provide evidence that proves something is true", h: ["root", "Give your claim some SUBSTANCE."], s: "You say your dog ate it? [Substantiate] that with a chewed corner.", x: "You must [substantiate] your claim with evidence from the text.", a: "build" },
        { w: "Validate", p: "verb", m: "to check and confirm it's right, or to show someone their feelings count", c: "to prove or confirm that something is accurate; to recognize as worthwhile", h: ["root", "Make it VALID, like getting a parking ticket stamped."], s: "One 'that really does sound hard' from a friend can [validate] how you feel.", x: "The lab ran a second trial to [validate] its results.", a: "stamp" }
      ]
    },
    {
      id: 2,
      name: "2nd six weeks",
      words: [
        { w: "Acquiesce", p: "verb", m: "to give in quietly, even though you don't really want to", c: "to accept or agree reluctantly, without protest", h: ["root", "QUIES means quiet: you go quiet and give in."], s: "After the fortieth 'please', Mom sighed and [acquiesced] to the puppy.", x: "Tired of arguing, the parents [acquiesced] to a later curfew.", a: "bow" },
        { w: "Belligerent", p: "adj", m: "looking for a fight (as a noun: a side in a war)", c: "hostile and aggressive; (as a noun) a nation or person at war", h: ["root", "BELLI means war, as in rebel."], s: "The [belligerent] goose charged anyone who came near the pond.", x: "The [belligerent] customer shouted at every employee.", a: "slam" },
        { w: "Callous", p: "adj", m: "cold toward other people's pain", c: "showing cruel disregard for others’ feelings", h: ["root", "A CALLUS is hard, numb skin. A callous person has a hard, numb heart."], s: "It was [callous] to laugh while she was crying over her lost cat.", x: "His [callous] response to her grief shocked everyone.", a: "firm" },
        { w: "Censure", p: "verb", m: "to officially call someone out for doing wrong (also a noun)", c: "to formally express strong disapproval of (also a noun)", h: ["trick", "A CENSOR judges what's bad. To censure is to judge you out loud, on the record."], s: "The student council voted to [censure] the treasurer for spending the dance money on pizza.", x: "The Senate voted to [censure] the member for misconduct.", a: "stamp" },
        { w: "Conciliatory", p: "adj", m: "trying to make peace and cool things down", c: "intended to make peace or calm someone down", h: ["root", "Same family as reCONCILE: to bring people back together."], s: "He showed up with a [conciliatory] box of donuts the morning after the argument.", x: "The manager’s [conciliatory] tone calmed the angry customer.", a: "gather" },
        { w: "Despondency", p: "noun", m: "feeling so low that you've lost hope", c: "low spirits caused by loss of hope", h: ["trick", "De-SPOND: sunk DOWN to the bottom of a POND."], s: "He lay face-down on the carpet in total [despondency] after his save file was erased.", x: "After the third rejection, he sank into [despondency].", a: "sag" },
        { w: "Dubious", p: "adj", m: "doubtful, or sketchy enough to cause doubt", c: "doubtful; questionable or suspicious", h: ["root", "Same family as DOUBT."], s: "The gas station sushi looked [dubious], so I put it back.", x: "The ad made [dubious] claims about “miracle” results.", a: "tilt" },
        { w: "Equivocal", p: "adj", m: "vague on purpose, so it could mean either thing", c: "unclear or open to more than one interpretation, often on purpose", h: ["root", "EQUI (equal) + VOC (voice): two voices at equal volume, so which one do you believe?"], s: "'I might come, we'll see' is the most [equivocal] RSVP of all time.", x: "The senator gave an [equivocal] answer that could be read either way.", a: "sway" },
        { w: "Euphony", p: "noun", m: "words that sound beautiful together", c: "a pleasing, harmonious sound of words", h: ["root", "EU (good) + PHON (sound): good sound."], s: "Say 'mellow yellow meadow' out loud and enjoy the [euphony].", x: "The poet chose words for their [euphony] as much as their meaning.", a: "wave" },
        { w: "Feign", p: "verb", m: "to fake a feeling or condition", c: "to pretend", h: ["root", "Related to FEINT, the fake move in sports."], s: "He [feigned] a cough so convincingly that he almost believed he was sick.", x: "She [feigned] surprise even though she knew about the party.", a: "mask" },
        { w: "Inherent", p: "adj", m: "built in: part of what the thing is", c: "existing as a natural, permanent part of something", h: ["root", "IN + HERE (stick): it's stuck inside and can't come out."], s: "Getting wet is an [inherent] part of washing a very large dog.", x: "Risk is [inherent] in starting a business.", a: "gather" },
        { w: "Invective", p: "noun", m: "a stream of nasty, insulting words", c: "insulting, abusive language", h: ["trick", "IN-VECT: venom injected IN with words."], s: "The comment section was pure [invective]: nothing but name-calling.", x: "The debate collapsed into personal [invective].", a: "slam" },
        { w: "Paucity", p: "noun", m: "way too little of something", c: "a scarcity; too small an amount", h: ["root", "PAUC means few."], s: "There was a tragic [paucity] of fries: three, in the whole box.", x: "The [paucity] of evidence led the jury to acquit.", a: "thin" },
        { w: "Pragmatic", p: "adj", m: "focused on what actually works", c: "practical and realistic rather than idealistic", h: ["root", "Greek pragma, 'a thing done'. A pragmatic person cares about getting it done."], s: "Dreaming of a robot butler is fun, but the [pragmatic] move is to wash your own dishes.", x: "Rather than wait for a perfect plan, she took a [pragmatic] approach.", a: "mono" },
        { w: "Pretentious", p: "adj", m: "showing off to seem fancier or smarter than you are", c: "trying to seem more important, smart, or cultured than one is", h: ["root", "It's built on PRETEND: pretending to be a big deal."], s: "Ordering water in a fake French accent is a bit [pretentious].", x: "He used [pretentious] vocabulary to sound smarter than he was.", a: "raise" },
        { w: "Prosaic", p: "adj", m: "plain, boring, nothing special", c: "dull, ordinary, and unimaginative", h: ["root", "Like PROSE with no poetry in it."], s: "I expected a secret passage behind the door, but found something far more [prosaic]: a mop.", x: "The exciting trailer hid a [prosaic], forgettable film.", a: "mono" },
        { w: "Protuberant", p: "adj", m: "bulging out", c: "bulging or sticking out", h: ["root", "PRO (forward) + TUBER (a swelling, like a potato): swelling forward."], s: "The cartoon character's [protuberant] belly popped the buttons off his shirt.", x: "The frog’s [protuberant] eyes sit high on its head.", a: "bulge" },
        { w: "Supercilious", p: "adj", m: "acting like you're above everyone, with a sneer", c: "behaving as if superior to others; scornful", h: ["root", "Latin supercilium means eyebrow. Picture one smug, raised eyebrow."], s: "The cat gave me a [supercilious] stare, as if I were the pet.", x: "The [supercilious] waiter sneered at our order.", a: "raise" },
        { w: "Vindictive", p: "adj", m: "out to get payback", c: "wanting revenge", h: ["root", "VINDICT comes from the Latin for revenge."], s: "In a [vindictive] move, my sister changed the Wi-Fi password after I ate her leftovers.", x: "The [vindictive] ex-employee leaked company secrets.", a: "slam" },
        { w: "Wrought", p: "adj", m: "carefully shaped; or, as a verb, caused (often damage)", c: "shaped or made, often with care (wrought iron); as a verb form, “caused”", h: ["root", "An old past tense of WORK: worked iron, or 'worked' damage."], s: "Someone with a lot of patience made that curly [wrought]-iron fence.", x: "The storm [wrought] havoc on the coast.", a: "build" }
      ]
    },
    {
      id: 3,
      name: "3rd six weeks (final)",
      words: [
        { w: "Abscond", p: "verb", m: "to sneak off fast, often with something that isn't yours", c: "to leave secretly and quickly, often to escape arrest or with something stolen", h: ["root", "ABS (away) + condere (to hide): go away and hide."], s: "The raccoon [absconded] with an entire rotisserie chicken.", x: "The cashier [absconded] with the day’s earnings.", a: "leave" },
        { w: "Aesthetic", p: "adj", m: "about beauty and how things look", c: "relating to beauty or the appreciation of art and beauty", h: ["trick", "You already use it: 'that's so aesthetic' means it looks beautiful."], s: "She arranges her desk for purely [aesthetic] reasons: nothing is useful, everything is pretty.", x: "The architect cared about the building’s [aesthetic] appeal as much as its function.", a: "wave" },
        { w: "Colloquial", p: "adj", m: "casual, how people actually talk", c: "informal; the language of everyday conversation", h: ["root", "COL (together) + LOQU (speak): how we speak when we hang out together."], s: "'No cap, that's fire' is far too [colloquial] for a college essay.", x: "Her [colloquial] phrasing (“y’all,” “kinda”) made the speech feel like a chat.", a: "sweet" },
        { w: "Cynical", p: "adj", m: "sure that everyone has a selfish motive", c: "distrustful of people’s motives; believing people act mainly out of self-interest", h: ["root", "Greek kynikos, 'like a dog': picture a dog growling at every friendly hand."], s: "My [cynical] friend thinks free samples are a plot to steal your soul.", x: "After years of broken promises, voters grew [cynical] about every new pledge.", a: "tilt" },
        { w: "Deleterious", p: "adj", m: "harmful, causing damage", c: "harmful or damaging", h: ["trick", "Sounds like DELETE: it deletes your health. (Not the real root, just handy.)"], s: "Dropping your phone in soup has a [deleterious] effect on it.", x: "Lack of sleep has a [deleterious] effect on memory.", a: "erode" },
        { w: "Didactic", p: "adj", m: "trying to teach you a lesson, sometimes preachy", c: "intended to teach, often a moral lesson; can feel preachy", h: ["root", "Greek didaskein, 'to teach'."], s: "The cartoon turned [didactic] when the squirrel stopped to explain why sharing matters.", x: "The fable’s [didactic] ending spells out the moral.", a: "step" },
        { w: "Diatribe", p: "noun", m: "a long, angry rant attacking something", c: "a bitter, harshly critical verbal attack", h: ["trick", "DIE-a-TRIBE: a rant so harsh it could wipe out a tribe."], s: "He launched into a ten-minute [diatribe] about pineapple on pizza.", x: "The columnist’s [diatribe] against the policy spared no one.", a: "slam" },
        { w: "Disillusion", p: "noun", m: "the letdown when something isn't as great as you believed", c: "disappointment from discovering something is not as good as you believed (also: disillusionment)", h: ["root", "DIS (remove) + ILLUSION: the magic trick gets exposed."], s: "Seeing the mascot take off its head and light a cigarette caused instant [disillusion].", x: "His [disillusion] with the music industry began on his first tour.", a: "sag" },
        { w: "Emphatic", p: "adj", m: "said with force, leaving no doubt", c: "expressed forcefully and clearly", h: ["root", "Same family as EMPHASIS."], s: "The toddler's answer to broccoli was an [emphatic] 'NO'.", x: "She gave an [emphatic] “No!” when asked if she would quit.", a: "stamp" },
        { w: "Esoteric", p: "adj", m: "only the insiders get it", c: "understood by only a small group with specialized knowledge", h: ["root", "Greek eso, 'inside': knowledge for the inner circle."], s: "Their jokes about 14th-century cheese law are a bit [esoteric].", x: "The lecture was full of [esoteric] references only specialists recognized.", a: "gather" },
        { w: "Exhort", p: "verb", m: "to urge someone hard to do something", c: "to strongly urge or encourage someone to do something", h: ["trick", "EX-HORT: push them EXtra HARD to do it."], s: "Standing on a chair, she [exhorted] the whole cafeteria to vote for her.", x: "The coach [exhorted] the team to give everything in the final quarter.", a: "push" },
        { w: "Exploit", p: "verb", m: "to take unfair advantage, or to squeeze full use out of something", c: "to use someone or something unfairly for your own advantage; also, to make full use of", h: ["trick", "A game EXPLOIT: using a glitch to your own advantage."], s: "My brother [exploits] my fear of spiders to get the front seat.", x: "The company [exploited] loopholes to avoid paying taxes.", a: "press" },
        { w: "Feasible", p: "adj", m: "actually doable", c: "possible and practical to do", h: ["root", "From French faisable, 'do-able'."], s: "Eating one pizza is [feasible]; eating nine is not.", x: "With two days left, finishing the mural was no longer [feasible].", a: "build" },
        { w: "Mercurial", p: "adj", m: "mood flips without warning", c: "changing mood suddenly and unpredictably", h: ["root", "Like MERCURY, the liquid metal that slides around and won't stay put."], s: "Our [mercurial] cat purrs, bites, then purrs again within four seconds.", x: "Her [mercurial] boss was cheerful at nine and furious by ten.", a: "flip" },
        { w: "Pedantic", p: "adj", m: "nitpicking tiny details to show off what you know", c: "overly concerned with minor details and rules; showing off learning", h: ["trick", "PED-ANT: someone peddling facts about every single ANT."], s: "'Actually, it's fewer, not less,' said the most [pedantic] guest at the party.", x: "The [pedantic] critic cared more about commas than the novel’s ideas.", a: "step" },
        { w: "Poignant", p: "adj", m: "so moving it stings a little", c: "deeply moving; causing a sharp feeling of sadness or regret", h: ["root", "From an old word for 'to prick', the same family as POINT. It pricks your heart."], s: "Finding my late grandpa's reading glasses, still marking his page, was [poignant].", x: "The soldier’s last letter home was especially [poignant].", a: "prick" },
        { w: "Premise", p: "noun", m: "the starting idea everything else is built on", c: "an idea assumed to be true that an argument or story is built on", h: ["root", "PRE (before) + MISE (sent): the idea sent out first."], s: "The [premise] of the movie is simple: what if dogs ran the government?", x: "The argument rests on the [premise] that everyone has equal access to information.", a: "build" },
        { w: "Punctilious", p: "adj", m: "super careful about every detail and manner", c: "extremely careful about details and correct behavior", h: ["root", "PUNCT means point: they mind every little point, like punctuation."], s: "The [punctilious] waiter measured the gap between fork and plate with a ruler.", x: "The [punctilious] host checked every place setting twice.", a: "step" },
        { w: "Reportorial", p: "adj", m: "written like a news journalist: just the facts", c: "relating to reporters or reporting; factual and objective in style", h: ["root", "It has REPORT right in it."], s: "She described the food fight in a calm, [reportorial] voice: who, what, where, how much pudding.", x: "The article’s [reportorial] style laid out facts without opinion.", a: "mono" },
        { w: "Synonymous", p: "adj", m: "meaning the same, or so linked that one makes you think of the other", c: "having the same or nearly the same meaning; closely associated with", h: ["root", "SYN (together) + ONYM (name): two names that go together."], s: "In our house, Sunday is [synonymous] with pancakes.", x: "For many fans, New Orleans is [synonymous] with jazz.", a: "gather" }
      ]
    }
  ];

  // Words that are easy to mix up. They are not introduced together, and later get quizzed against each other.
  const CONFUSABLE = [
    ["Ambivalent", "Equivocal", "Dubious"],
    ["Equanimity", "Magnanimous", "Equivocal"],
    ["Substantiate", "Validate"],
    ["Crass", "Callous", "Blithe"],
    ["Diatribe", "Invective", "Censure"],
    ["Epigram", "Ephemeral"],
    ["Pedantic", "Punctilious", "Didactic", "Pretentious"],
    ["Pretentious", "Supercilious"],
    ["Exhort", "Exploit"],
    ["Prosaic", "Pragmatic", "Premise"],
    ["Despondency", "Disillusion"]
  ];

  const NOTES = {
    Ambivalent: "Ambivalent is how you FEEL (both ways). Equivocal is how you TALK (vague).",
    Equivocal: "Equivocal is how you TALK (vague). Ambivalent is how you FEEL (both ways).",
    Substantiate: "Substantiate = bring the proof. Validate = confirm it checks out, or tell someone their feelings count.",
    Validate: "Validate = confirm it checks out, or tell someone their feelings count. Substantiate = bring the proof.",
    Crass: "Crass is gross and tactless. Callous is cold to someone's pain.",
    Callous: "Callous is cold to someone's pain. Crass is gross and tactless.",
    Diatribe: "A diatribe is one long attacking rant. Invective is the insulting language itself.",
    Invective: "Invective is the insulting language itself. A diatribe is one long attacking rant.",
    Pedantic: "Pedantic nitpicks to show off (annoying). Punctilious is just extremely careful.",
    Punctilious: "Punctilious is extremely careful. Pedantic nitpicks to show off (annoying).",
    Didactic: "Didactic wants to teach you a lesson. Pedantic wants to correct your details.",
    Pretentious: "Pretentious pretends to be impressive. Supercilious looks down on you.",
    Supercilious: "Supercilious looks down on you. Pretentious pretends to be impressive.",
    Exhort: "Exhort = urge. Exploit = use unfairly.",
    Exploit: "Exploit = use unfairly. Exhort = urge."
  };

  // Typing one of a pair for the other's clue is a near miss, not a fail.
  const TWINS = [["Substantiate", "Validate"], ["Diatribe", "Invective"]];

  const WORDS = [];
  for (const set of SETS) {
    for (const e of set.words) {
      const near = new Set();
      for (const g of CONFUSABLE) if (g.includes(e.w)) g.forEach((x) => x !== e.w && near.add(x));
      const twin = TWINS.find((t) => t.includes(e.w));
      WORDS.push({
        ...e,
        id: set.id + ":" + e.w.toLowerCase(),
        set: set.id,
        near: [...near],
        twin: twin ? twin.find((x) => x !== e.w) : null,
        note: NOTES[e.w] || ""
      });
    }
  }

  const data = { WORDS, SETS: SETS.map((s) => ({ id: s.id, name: s.name })) };
  if (typeof module !== "undefined") module.exports = data;
  else window.VOCAB = data;
})();
