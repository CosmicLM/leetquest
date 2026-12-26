// The sentence shown under each clip, for someone who has never studied programming.
// One list per clip. The number of sentences must match public/media/captions.json, which holds the timing.
export const nick = {
  constraints: 'Is my plan fast enough?', window: 'A frame that slides along', 'two-pointers': 'Two fingers moving inward', 'binary-search': 'Throw away half each time', 'hash-map': 'Write down what you saw',
  'prefix-sum': 'Keep a running total', bfs: 'Nearest places first', dfs: 'One path to its end', heap: 'Keep only the best few', 'monotonic-stack': 'Wait for something bigger', intervals: 'Join times that overlap',
  backtracking: 'Try it, then undo it', dp: 'Build on smaller answers', 'fast-slow': 'A fast and a slow runner', 'reverse-list': 'Turn the arrows around', greedy: 'Best choice right now', topological: 'What has to come first', 'union-find': 'Who is in which group', trie: 'Words that share a start', bits: 'On and off switches',
};
export const simple = {
  constraints: [
    ['We look for one number in a long row. First we check how long the row can be.', 'It can hold a billion numbers. That is huge.', 'A computer does about 100 million small steps in one second. Remember that.'],
    ['Plan 1: compare every number with every other one. That is far too many steps.', 'Plan 2: put them in order first. Better, but it still takes minutes.', 'Plan 3: look at each number once. About 10 seconds.', 'Plan 4: throw away half each time. Only 30 steps! This plan wins.'],
    ['When are we allowed to throw away half?', 'Here is the helpful fact: the numbers are in order, smallest first.', 'So one look in the middle tells you which half to forget.'],
    ['Before you start, check what you believed.', 'If the numbers are not in order, throwing away half gives a wrong answer.', 'The same number may be there twice. Then ask: which one do they want?', 'Time is not the only limit. Space can run out too.'],
  ],
  window: [
    ['Here is a row of letters. Find the longest part with only 2 different letters.', 'The letters must sit next to each other, like a b a.', 'You may not skip any. When you read “next to each other”, think of a sliding frame.'],
    ['We put a frame on the row. L is its left edge and R is its right edge.', 'We count the letters inside the frame. That is all we need to remember.'],
    ['Make the frame bigger: move R. Now b is inside too. Two different letters: fine.', 'Move R again. An a comes in. Still only two different letters.', 'Move R again. A c comes in. Three different letters: not allowed!', 'So make the frame smaller from the left. One a leaves, but another a is still inside.', 'Still three. The b leaves too. Now two different letters again: fine.'],
    ['When the frame is allowed, measure it. It is 2 long. The best so far is 3.', 'One more c comes in. Now 3 long, as good as the best.', 'One more c. Now 4 long. That is the new best!', 'Finished. The answer is 4. Both edges only ever moved to the right.'],
  ],
  'two-pointers': [
    ['We want two numbers that make 7 when you add them.', 'Look: the numbers are in order. The more you go right, the bigger they get. That will help us.'],
    ['Put your left finger, L, on the smallest number.', 'Put your right finger, R, on the biggest number.'],
    ['Add the two: 1 + 8 = 9. We want 7, so that is too much.', '8 is too much even with the smallest number. So 8 can never work. Move R to the left.', 'Add again: 1 + 4 = 5. That is too little.', '1 is too little even with the biggest number we have left. So 1 can never work. Move L to the right.'],
    ['Add again: 3 + 4 = 7. That is it! We can stop.', 'If the two fingers meet, no two numbers make 7.', 'Sometimes you need all the pairs. Then skip a number that is the same as the one before.'],
  ],
  'binary-search': [
    ['A machine is working on a job. On which day is it finished for the first time?', 'The first days say no. The later days say yes.', 'Once it is yes, it stays yes. It never goes back to no. That will help us.'],
    ['We cannot see the answers. Each time we check a day, it costs us time.', 'We look for the first yes. It is somewhere between lo and hi. Those are just names for the two ends.'],
    ['Check the day in the middle. That is day 4.', 'Is it finished on day 4? No.'],
    ['Day 4 is no, so days 1, 2 and 3 are no too. Forget all of them. Move lo to 5.', 'Check the new middle: day 6. Yes!', 'Day 6 could be the first yes, so we keep it. Forget the days after it.', 'Check the new middle: day 5. No. So move lo to 6.', 'Only day 6 is left. That is the answer. We checked 3 days, not 8.'],
  ],
  'hash-map': [
    ['We want two numbers that make 10 when you add them.', 'We are at 4. Which number would help? Only 6, because 4 + 6 = 10.', 'So at every number, ask: did I already see the one I need?'],
    ['We keep a notebook called “seen”. Finding something in it is very fast.', 'We write down each number and its place in the row. Places are counted from 0.'],
    ['At 4 we need a 6. The notebook is still empty, so no.', 'Now write down the 4. First look, then write.', 'Next is 7. We need a 3. It is not in the notebook, so write down 7.', 'Next is 2. We need an 8. Not there, so write down 2.'],
    ['Next is 6. We need a 4.', 'Look in the notebook: there is a 4, at place 0. Found it!', 'The answer is place 0 and place 3.', 'We walked along the row only once. We only needed a notebook.'],
  ],
  'prefix-sum': [
    ['We want to add up any part of the row, without adding it again every time.', 'So we keep a running total. p is the row of totals: each one adds up everything before it.', 'At the beginning we have added nothing, so the first total is 0.'],
    ['Start with 0. Add 2. The total is now 2.', 'Add −1. The total is now 1.', 'Add 3. The total is now 4.'],
    ['What do the last two numbers make together?', 'Take the total at the end: 4.', 'Take away the part we do not want: 2. That leaves 2.', 'Check it: −1 + 3 = 2. Right! We only had to subtract once.'],
    ['New question: how many parts of the row add up to 2?', 'At each total, look back. Was there an earlier total that is exactly 2 less?', 'The total is 2. Was there a 0 before? Yes. So we found one part: just the 2.', 'The total is 1. Was there a −1 before? No.', 'The total is 4. Was there a 2 before? Yes. So we found another part: −1 and 3.', 'We found two parts. Write down the old totals, and looking back is quick.'],
  ],
  bfs: [
    ['The dots are places and the lines are roads. What is the shortest way from S to G?', 'Every road is the same length. This way of searching only works when that is true.'],
    ['We use a waiting line, like in a shop. Whoever comes first goes first. S starts.', 'Mark S, so it never gets in line twice. S is 0 roads away.'],
    ['S goes first. It leads to 1 and 2. They are 1 road away. They get in line.', 'Now it is the turn of 1. It leads to 3, which is 2 roads away.', 'Now it is the turn of 2. It leads to 4, which is also 2 roads away.', 'See? All the near places were finished before any place farther away.'],
    ['Now it is the turn of 3. It leads to G! That is 3 roads away.', 'The first time you reach G is always the shortest way. So you can stop.', 'If you want to visit every place, keep going until the line is empty.'],
  ],
  dfs: [
    ['We want to visit every place we can reach from A.', 'We follow one road all the way to its end. Only then do we try another road.', 'A, B and C make a circle. If we are not careful, we walk around forever.'],
    ['We are at A. First, leave a mark there.', 'The mark means: I was here already.'],
    ['From A, go to B and mark it.', 'Do not go back yet. Go farther: from B to C.', 'C has a road to A, but A has a mark. So we do not go there. No walking in circles!'],
    ['Nothing new at C. So go one step back, to B.', 'B still has a road to D. Go there. D is a dead end.', 'Go back to B, then back to A.', 'A still has a road to E. Go there.', 'Go back. There is nothing left to visit. Finished!'],
  ],
  heap: [
    ['Points come in one by one. What is the 3rd highest?', 'We only keep the best 3. When a 4th one comes, the lowest has to leave.', 'So we always need to know: which one is the lowest right now?'],
    ['We keep them in a special pile, called a heap. The lowest is always at the top. Put in 5.', 'Put in 2. It starts at the bottom.', '2 is lower than 5, so they trade places. Now 2 is at the top.', 'Put in 9. The top is still 2, the lowest of the three.'],
    ['Put in 7. Now we have four. That is one too many.', 'The top one leaves: 2. The last one, 7, moves up into the gap.', '5 is lower than 7, so they trade places. Now 5 is at the top.', 'Put in 8. Four again.', 'The top one leaves: 5. The 8 moves up into the gap.', '7 is lower than 8, so they trade places. Now 7 is at the top.'],
    ['All the points came in. We kept the best three: 7, 8 and 9.', 'The lowest of the best three is the 3rd highest. That is 7, right at the top.', 'What if there are only 2 numbers? Then there is no 3rd highest. Always check that.'],
  ],
  'monotonic-stack': [
    ['Each number is how warm a day was. How many days until a warmer day comes?', 'Days that have no answer yet wait on a pile.', 'The first day is 60. There is no warmer day yet, so it waits.'],
    ['The next day is 62.', 'Look at the top of the pile. Is 62 warmer than 60? Yes!'],
    ['So the first day waited 1 day. It has its answer and leaves the pile.', 'Now 62 waits on the pile.', 'The next day is 58. That is colder than 62, so nobody leaves. 58 waits on top.', 'The next day is 71. Warmer than 58! So 58 waited 1 day and leaves.', 'Look again: 71 is warmer than 62 too. So 62 waited 2 days and leaves.'],
    ['The pile is empty now. 71 goes on it and waits.', 'There are no more days. Nothing warmer came after 71, so it gets a 0.', 'Every day goes on the pile once and leaves at most once. That is why this is fast.'],
  ],
  intervals: [
    ['Each bar has a start and an end, like a meeting. We want to join bars that overlap.', 'First question: one ends at 3 and the next starts at 3. Does that count as overlapping?', 'In this task, yes. Touching is enough.'],
    ['Put the bars in order. The one that starts first goes first.', 'Now we only ever have to compare a bar with the one just before it.'],
    ['Take the first bar: from 1 to 3.', 'The next one starts at 2. Our bar goes to 3, so they overlap. Make our bar longer: to 6.', 'The next one starts at 5. Our bar goes to 6, so they overlap. Make it longer: to 8.'],
    ['The next one starts at 10. Our bar ends at 8. There is a gap.', 'So our bar is finished. Start a new one.', 'The answer: one bar from 1 to 8, and one from 10 to 12.'],
  ],
  backtracking: [
    ['You have the numbers 1, 2 and 3. Write down every way to pick some of them. Picking none counts too.', 'We keep one list of what we picked. It is called “path”. It starts empty.', 'After you pick a number, you may only pick numbers that come after it.'],
    ['Pick 1. Now our list is: 1.', 'Now only 2 or 3 can follow. That way we never write the same pick twice, like 1, 2 and 2, 1.'],
    ['Pick 2 as well. Our list is: 1, 2.', 'Pick 3 as well. Our list is: 1, 2, 3. There is nothing left to pick.', 'So go back: take the 3 out again.', 'Nothing else to try here. Take the 2 out as well.', 'Now pick 3. Our list is 1, 3. This only works because we took the 2 out.', 'Take the 3 out, then the 1. The list is empty again.'],
    ['Do the same starting with 2, and then with 3.', 'Write down the list at every stop. That gives 8 different ways.', 'Write down a copy. The list itself keeps changing.', 'Say the numbers may not add up to more than 3. At 1, 2 we already have 3, so do not go farther.'],
  ],
  dp: [
    ['You walk up the stairs, 1 or 2 at a time. How many different ways lead to stair 4?', 'We write one number for each stair: how many ways lead there. That row is called dp.', 'Always say it in words first: “This number means how many ways lead to this stair.”'],
    ['How can you get onto stair 4? Look at the last step.', 'You may come from stair 3, with one small step.', 'Or from stair 2, with one big step. There is no other way.', 'So: the ways to stair 3, plus the ways to stair 2.'],
    ['Each number needs the two before it. So we have to know the first two.', 'Stair 0: 1 way, you just stand there. Stair 1: also 1 way, one small step.', 'Stair 2: 1 + 1 = 2 ways.', 'Stair 3: 2 + 1 = 3 ways.', 'Stair 4: 3 + 2 = 5 ways.'],
    ['The answer: 5 ways lead to stair 4.', 'We only had to add once for each stair. That is quick, even for many stairs.', 'You only ever need the last two numbers. You may forget the older ones.'],
  ],
  'fast-slow': [
    ['Follow the arrows. Do they end somewhere, or do they go around in a circle?', 'Two runners start on the first dot.', 'Each turn, the slow one moves 1 dot and the fast one moves 2.'],
    ['Slow is on C. Fast is on E.', 'Slow moves to D. Fast goes around the circle, to C.', 'Slow moves to E, and fast does too. They meet!', 'In a circle, fast comes 1 dot closer every turn. So it always catches slow.', 'Without a circle, fast would just reach the end. They would never meet.'],
    ['Where does the circle begin? Put slow back on the first dot.', 'Now both move 1 dot at a time.', 'They meet on C. That is where the circle begins.', 'This trick can also find the middle: when fast is at the end, slow is in the middle.'],
    ['Now try very short rows. There, fast can run off the end.', 'Nothing in the row: there is no dot to stand on. So no circle.', 'One dot: fast cannot move 2. Stop. No circle.', 'Two dots: fast runs off the end. Slow is on B. No circle.', 'So before every move, check that there are really two more dots for fast.'],
  ],
  'reverse-list': [
    ['The arrows go from A to B to C. We want them to go from C to B to A.', '“curr” is the dot we are working on. We start at A.', '“prev” is the part we already turned around. So far that is nothing.'],
    ['The arrow from A is the only way to find B. If we lose it, B is gone.', 'So first remember B. We call it “next”.'],
    ['Now turn the arrow of A around. Then move on to B.', 'Move on: A is finished, and B is the dot we work on.', 'The same again: remember C, turn the arrow of B around, move on.', 'One last time: turn the arrow of C around.'],
    ['There are no dots left, so we stop.', 'The last dot was C. So C is now the first one.', 'Follow the arrows: C, B, A. All turned around!', 'What if there are no dots at all? Then the answer is also nothing. That works.'],
  ],
  greedy: [
    ['There is one room and five meetings. How many fit, if they may not overlap?', 'Our rule: always take the meeting that ends first.', 'They are in order of when they end. A ends first, so we take A.'],
    ['The room is free again from 3. That is all we have to remember.', 'B starts at 2. The room is still busy. Skip it.', 'C starts at 4. The room is free. Take it. Now it is busy until 6.', 'D starts at 5. Still busy. Skip it.', 'E starts at 7. Free! Take it. That makes three meetings.'],
    ['Is our rule really good? Say a friend starts with B instead, and then takes E.', 'Replace the friend’s first meeting with A.', 'A ends first, so E still fits after it.', 'It never gets worse. So starting with A is always safe.'],
    ['Now a rule that sounds good but is not: take the shortest meeting first.', 'Y is the shortest. But it blocks X and Z. Only 1 meeting fits.', 'With X and Z you get 2. So this rule is wrong.', 'Before you trust a simple rule, look for an example that breaks it.'],
  ],
  topological: [
    ['Here are four courses. In what order can you take them?', 'An arrow from A to B means: do A before B.', 'D has two arrows coming in. So you need B and C before D.'],
    ['For each course, count the arrows coming in. That is how many things it still needs.', 'A has 0 arrows coming in. It needs nothing, so you can start with it.'],
    ['Take A. Its arrows are gone. Now B and C need nothing either.', 'Take B. D still needs one more thing.', 'Take C. Now D needs nothing.', 'Take D. Finished!'],
    ['We took all 4. That is a good order.', 'Now add a bad arrow: D before B. Start again.', 'Take A, then C.', 'Now we are stuck. B waits for D, and D waits for B.', 'We only took 2 of the 4. That tells us: some wait for each other in a circle.'],
  ],
  'union-find': [
    ['People become friends, two at a time. Who is in which group?', 'At first everyone is alone. Everyone is the boss of their own group.'],
    ['A and B become friends. We ask each one: who is your boss?', 'Nobody is above A. So A is its own boss.', 'B is its own boss too. Two bosses, so they are two groups.'],
    ['Join the groups: B now follows A.', 'C and D become friends. D now follows C.', 'B and D become friends. Go up to the bosses: B follows A, and D follows C.', 'Two different bosses. So C now follows A. It is one big group.', 'Tip: let the small group follow the big one. Then the way up stays short.'],
    ['A and D become friends. Go up from D: to C, then to A.', 'Make a shortcut: let D follow A directly. Next time is faster.', 'A and D have the same boss. They were in the same group already.', 'So nothing changes. E is still alone, so there are 2 groups.'],
  ],
  trie: [
    ['We store the words “code” and “coda”, so we can find them quickly.', 'We start with one empty dot. Every word starts there.'],
    ['Put in “code”. There is no c yet, so make one.', 'Then make an o, a d and an e.', 'Now “coda”. The c, o and d are already there. Just walk along them.', 'Only the a is missing. Make it.'],
    ['Mark the dot where a word ends.', 'The d has no mark. So “cod” is only the beginning of a word, not a whole word.'],
    ['Is “cod” in there? Walk to c, o, d. The way is there.', 'But d has no mark. So “cod” is not one of our words.', 'Is “coda” in there? The way is there, and the last dot has a mark. Yes!', 'Is “cat” in there? After c there is no a. So no, and we can stop right away.'],
  ],
  bits: [
    ['A computer stores a number as a row of switches: 1 is on, 0 is off. XOR compares two rows. Same gives 0, different gives 1.', 'Compare a number with itself. Everything is the same, so everything becomes 0.', 'Compare a number with 0. Nothing changes.', 'So two equal numbers wipe each other out. A number that is alone stays.'],
    ['Here are 4, 1 and 4. Which number is alone?', 'Start with 0. All switches are off.', 'Put in 4. One switch goes on.', 'Put in 1. Another switch goes on.', 'Put in 4 again. Its switch goes off again.', 'What is left is 1. That is the number that was alone.'],
    ['Another trick: is one certain switch of the number 5 on?', 'Make a helper number where only that switch is on.', 'Compare them. A switch only stays on if it is on in both.', 'The result is not 0. So the switch is on.'],
    ['This last part is extra. You can skip it for now.', 'Moving all switches to the right is like halving the number.', 'In some languages, like Java, a number only has room for 32 switches. In Python it can grow.', 'Java also has a special way to move switches. Python does not.', 'So try a number below 0 in the language you use.'],
  ],
};
