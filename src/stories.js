// Every lesson opens with an everyday picture before any code words appear.
export const stories = {
  constraints: ['You have to find one name in a phone book.', 'With 10 names, just read them all. With a billion names, reading them all takes far too long.', 'So first ask: how big is it? Then pick a way that is fast enough.'],
  window: ['You look at a long train through a small window.', 'Slide the window to the right and one new car comes in. If it gets too full, one car leaves on the left.', 'You never go back to the start. You only slide.'],
  'two-pointers': ['Things in a shop stand in a row, cheapest to most expensive. You want two that cost exactly 7 together.', 'Try the cheapest with the most expensive. Too much? Put the expensive one back. Too little? Put the cheap one back.', 'Every try removes one thing for good, so you finish fast.'],
  'binary-search': ['I think of a number from 1 to 100. You guess, and I say “higher” or “lower”.', 'You guess 50 first, because either answer throws away half of the numbers.', 'After 7 guesses at most, you have it.'],
  'hash-map': ['You need two people whose ages add up to 10. A 4 year old walks in.', 'You need a 6. Do you ask everyone again? No. You look at your guest list.', 'Write down everyone who comes in. Then one look at the list is enough.'],
  'prefix-sum': ['Your step counter shows the total since Monday: 2,000, then 5,000, then 9,000.', 'How many steps after Tuesday? You do not count again. You subtract: 9,000 - 5,000.', 'Keep the running total, and any part of it is one subtraction.'],
  bfs: ['Drop a stone in a lake. The ring reaches everything 1 step away, then 2 steps, then 3.', 'So the first time the ring touches a place, that was the shortest way there.', 'You explore the same way: everything near first, then farther out.'],
  dfs: ['You are in a maze. Follow one path until it ends.', 'Dead end? Walk back to the last crossing and take another path.', 'Leave a mark everywhere you go, so you never walk in circles.'],
  heap: ['Your trophy shelf has room for 3. You want to keep your best 3.', 'A new trophy comes. Put it on the shelf, then throw out the worst of the four.', 'So you only ever need to know one thing: which is the worst one here?'],
  'monotonic-stack': ['Every day asks: how long until a warmer day?', 'Days without an answer wait in a pile. When a warm day comes, it answers all the colder days on top.', 'Those days leave the pile. The others keep waiting.'],
  intervals: ['Your calendar has meetings from 1 to 3 and from 2 to 6. They overlap, so you are busy from 1 to 6.', 'Put the meetings in order of when they start.', 'Then each one either touches the one before it, or starts a new busy block.'],
  backtracking: ['You are packing a bag and want to see every possible way to pack it.', 'Put something in and see what can follow. Then take it out again and try something else.', 'Put in, look, take out. That is all it does.'],
  dp: ['How many ways are there up a staircase, taking 1 or 2 stairs at a time?', 'To reach stair 4, you came from stair 3 or from stair 2. So you add up the ways to those two.', 'Solve the small stairs, write the answers down, and use them for the big ones.'],
  'fast-slow': ['Two runners start together. One is twice as fast.', 'On a straight road the fast one just reaches the end. On a round track, it catches the slow one from behind.', 'So if they meet again, the road is a circle.'],
  'reverse-list': ['People stand in a line. Each one points at the next person.', 'You want everyone to point the other way.', 'Before someone turns around, remember who they pointed at. Otherwise you lose the rest of the line.'],
  greedy: ['One room, and many people want it. You want to fit in as many meetings as you can.', 'Always give it to the one who is finished first. Then the room is free again as soon as possible.', 'One simple rule, again and again. But first you must be sure the rule is safe.'],
  topological: ['Socks before shoes. Trousers before belt. What order works?', 'Start with something that needs nothing before it. Do it and cross it off.', 'Now something else is ready. Repeat until you are dressed.'],
  'union-find': ['At a party, everyone starts alone. Then people make friends, two at a time.', 'Every group has one leader. When two groups meet, one leader follows the other.', 'Are two people in the same group? Just check whether they have the same leader.'],
  trie: ['Your phone guesses the word while you type.', 'All words that start with “co” share the same first steps, like one road that splits later.', 'So you walk letter by letter, and only see words that still fit.'],
  bits: ['A room full of light switches. Press a switch twice and it is back where it was.', 'Now every number presses its switches. Numbers that come twice undo themselves.', 'Only the number that came once leaves its lights on.'],
};

// Tap a dotted word to see what it means.
const G = [
  ['sorted', 'In order, smallest first.'], ['lists?', 'Values in a row, like [1, 3, 4].'], ['positions?', 'The place in the row. Counting starts at 0, so the first place is 0.'],
  ['pointers?', 'A name for one place in the row. It is like a finger on a value.'], ['target', 'The number you are trying to reach.'], ['window', 'The part of the row you are looking at right now.'],
  ['queue', 'A waiting line. The first one in is the first one out.'], ['stack|pile', 'A pile. You can only take the one on top.'], ['min-heap|heap', 'A box that always hands you the smallest value first.'],
  ['nodes?', 'One dot in the picture. It holds a value and points to others.'], ['neighbours?', 'A dot you can reach in one move.'], ['table', 'Pairs you can look up, like name and phone number.'],
  ['root', 'The first dot, where everything starts.'], ['None', 'Python’s word for “nothing here”.'], ['XOR', 'Compare on and off switches. Same gives 0, different gives 1.'], ['bits?', 'One on or off switch inside a number: 1 or 0.'],
  ['mask', 'A number that hides all the switches except one.'], ['n²', 'n times n. For 1,000 things that is a million steps.'], ['n log n', 'A little more than n steps. This is how long putting things in order takes.'],
  ['loop', 'Lines that repeat.'], ['linked list', 'Dots in a chain. Each one only knows the next one.'], ['stretch|unbroken run', 'Neighbours in a row, with nothing skipped.'], ['running total', 'The sum of everything so far.'],
  ['subsets?', 'Some of the things, or all, or none.'], ['overlap', 'Share some of the same time.'], ['prefix', 'How a word begins.'], ['dp\\[i\\]', 'The saved answer for size i.'], ['p\\[i\\]', 'The sum of everything before place i.'], ['boss(?:es)?', 'The leader of a group. Same leader means same group.'],
].sort((a, b) => b[0].length - a[0].length);
const FIND = new RegExp(`(?<![\\w-])(?:${G.map(([w]) => `(${w})`).join('|')})(?![\\w-])`, 'gi');
/** Takes text that is already safe HTML and marks the first use of each known word. */
export const explain = (html) => {
  const seen = new Set();
  return html.replace(/<[^>]*>|[^<]+/g, (part) => (part[0] === '<' ? part : part.replace(FIND, (word, ...groups) => {
    const n = groups.slice(0, G.length).findIndex((g) => g !== undefined);
    if (seen.has(n)) return word;
    seen.add(n);
    return `<button type="button" class="word" data-w="${n}">${word}</button>`;
  })));
};
export const meaning = (n) => G[n][1];
