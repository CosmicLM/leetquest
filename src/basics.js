// "Start here": the few things you need to read the code in this app. One idea per card.
// pic: rows of drawings. q: the right answer comes first.
const cells = (list, on = -1, name = '') => `<div class="var"><h4>${name}</h4><div class="cells" style="--n:${list.length}">${list.map((v, i) => `<div class="slot"><b class="cell ${i === on ? 'on' : ''}">${v}</b><small>${i}</small></div>`).join('')}</div></div>`;
export const basics = [
  { title: 'Code is a list of orders', text: ['The computer reads from top to bottom, one line at a time.', 'It does exactly what each line says. Nothing more.'], code: ['apples = 3', 'apples = 5'],
    q: 'It reads both lines. How many apples at the end?', options: ['5', '3', '8'], why: 'The second line puts a 5 in the box. The 3 is gone.' },
  { title: 'A name is a box', text: ['“apples” is a name. Think of a box with a label on it.', 'The = sign means: put this in the box.', '+= means: add to what is already in the box.'], code: ['apples = 3', 'apples += 1'],
    q: 'What is in the box now?', options: ['4', '3', '1'], why: '3 was in the box, and we added 1.' },
  { title: 'A list is a row of boxes', text: ['Many values in a row are called a list.', 'Each box has a place number. Careful: counting starts at 0, not at 1.', 'nums[2] means: look in the list nums, at place 2.'], pic: cells([1, 3, 4, 8], 2, 'nums'), code: ['nums = [1, 3, 4, 8]'],
    q: 'What is nums[0]?', options: ['1', '3', '0'], why: 'Place 0 is the first box. There is a 1 in it.' },
  { title: 'if: only when it is true', text: ['The line below “if” only runs when the question is true.', 'It is moved a bit to the right. That shows it belongs to the if.'], code: ['age = 10', 'if age > 5:', '    print("big")'],
    q: 'age is 10. Does it write “big”?', options: ['Yes, 10 is more than 5', 'No, it skips that line'], why: '> means “is more than”. 10 is more than 5, so the line runs.' },
  { title: 'while: do it again and again', text: ['The lines below “while” run again and again, as long as the question is true.', 'This is called a loop.'], code: ['n = 3', 'while n > 0:', '    n = n - 1'],
    q: 'How often does the last line run?', options: ['3 times', '1 time', 'Forever'], why: 'n goes from 3 to 2, to 1, to 0. Then “n > 0” is not true any more, so it stops.' },
  { title: 'for: once for each thing', text: ['“for” takes the things in a list one after another.', 'Each time, x is the next one.'], pic: cells([4, 7, 2], 0, 'nums'), code: ['total = 0', 'for x in nums:', '    total += x'],
    q: 'What is total at the end?', options: ['13', '3', '2'], why: '4 + 7 + 2 = 13. The loop added each one.' },
  { title: 'A function is a machine', text: ['You put something in, and something comes out.', '“def” builds the machine and gives it a name.', '“return” is what comes out.'], code: ['def double(n):', '    return n * 2'],
    q: 'You put in 4. What comes out of double(4)?', options: ['8', '4', '2'], why: 'The * sign means times. 4 times 2 is 8.' },
];
