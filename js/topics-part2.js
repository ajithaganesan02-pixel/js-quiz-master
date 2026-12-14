/* global module */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.QuizMasterTopicsPart2 = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  return [
    // =========================================================================
    // TOPIC 8: Logical Operators
    // =========================================================================
    {
      id: 'logical-operators',
      number: 8,
      title: 'Logical Operators',
      badge: 'Logic',
      summary:
        'Combine conditions using && (AND), || (OR), and ! (NOT) to build smart decision rules.',
      cheatSheet: {
        concept: 'Logical operators combine multiple true/false checks into a single decision.',
        keyPoints: [
          '&& (AND): Returns true ONLY if BOTH sides are true.',
          '|| (OR): Returns true if AT LEAST ONE side is true.',
          '! (NOT): Flips true to false, and false to true.',
          'Think of && like "Need ticket AND ID" and || like "Pay with Cash OR Card".',
        ],
        exampleCode:
          'let hasTicket = true;\nlet hasId = false;\nconsole.log(hasTicket && hasId);\nconsole.log(hasTicket || hasId);\nconsole.log(!hasId);',
      },
      questions: [
        {
          id: 't8-predict',
          type: 'predict',
          title: 'AND, OR, NOT Truth Check',
          prompt: 'Predict all three outputs in order:',
          code: 'let a = true;\nlet b = false;\nconsole.log(a && b);\nconsole.log(a || b);\nconsole.log(!b);',
          expectedOutput: 'false\ntrue\ntrue',
          hint: '&& needs both true; || needs one true; ! flips false to true.',
          explanation:
            '`true && false` is `false` because both are not true. `true || false` is `true` because one is true. `!false` flips `false` to `true`.',
        },
        {
          id: 't8-find-error',
          type: 'find-error',
          title: 'Fix the Broken Range Check',
          prompt:
            'This code should check if `score` (85) is between 50 and 100 and print `true`. Fix the logical operator error!',
          buggyCode: 'let score = 85;\nconsole.log(score >= 50 & score <= 100);',
          sampleSolution: 'let score = 85;\nconsole.log(score >= 50 && score <= 100);',
          testCases: [
            {
              type: 'pattern',
              regex: /&&/,
              description: 'Uses logical AND (&&)',
              expectedHint: 'score >= 50 && score <= 100',
            },
            {
              type: 'logs',
              expected: 'true',
              description: 'Prints true for score 85',
            },
          ],
          hint: 'Single `&` is a bitwise operator! Logical AND requires TWO ampersands.',
          explanation:
            'In JavaScript, logical AND is written with two ampersands `&&`. Using a single `&` converts booleans to numbers 1/0 (printing `1` instead of `true`!).',
        },
        {
          id: 't8-fill-blank',
          type: 'fill-blank',
          title: 'Login & Weekend Rules',
          prompt:
            'Fill in the blanks: a user enters if they have an email AND password; free entry applies on Saturday OR Sunday.',
          codeTemplate:
            'let canLogin = hasEmail ___0___ hasPass;\nlet isWeekend = isSat ___1___ isSun;',
          options: ['&&', '||', '!', '==='],
          correctAnswers: ['&&', '||'],
          optionFeedback: {
            '!': '`!` flips a single boolean; it cannot join two conditions.',
            '===':
              '`===` checks if both booleans are equal, not whether both are true or one is true.',
          },
          hint: 'Login requires BOTH; weekend needs EITHER Saturday or Sunday.',
          explanation:
            '`&&` ensures both `hasEmail` and `hasPass` are true. `||` checks if at least one of `isSat` or `isSun` is true.',
        },
        {
          id: 't8-write-code',
          type: 'write-code',
          title: 'Movie Discount Eligibility',
          description:
            'A customer gets a discount if `age < 12` OR `age >= 60`, AND they must NOT be banned (`!isBanned`). Given `age = 65` and `isBanned = false`, compute `getsDiscount` and print it.',
          requirements: [
            'Keep `let age = 65;` and `let isBanned = false;`',
            'Compute `let getsDiscount = (age < 12 || age >= 60) && !isBanned;`',
            'Print `getsDiscount` (`true`)',
          ],
          exampleOutput: 'true',
          starterCode:
            'let age = 65;\nlet isBanned = false;\n// Calculate getsDiscount and print it\n',
          sampleSolution:
            'let age = 65;\nlet isBanned = false;\nlet getsDiscount = (age < 12 || age >= 60) && !isBanned;\nconsole.log(getsDiscount);',
          testCases: [
            {
              type: 'pattern',
              regex: /\|\|/,
              description: 'Uses || for age check',
              expectedHint: 'age < 12 || age >= 60',
            },
            {
              type: 'pattern',
              regex: /&&/,
              description: 'Uses && with !isBanned',
              expectedHint: '&& !isBanned',
            },
            {
              type: 'expr',
              expr: 'getsDiscount',
              expected: true,
              description: 'getsDiscount evaluates to true',
            },
            {
              type: 'logs',
              expected: 'true',
              description: 'Prints true',
            },
          ],
          hint: 'Use parentheses around `(age < 12 || age >= 60)` before combining with `&& !isBanned`.',
          explanation:
            '65 >= 60 is `true`, so `(age < 12 || age >= 60)` is `true`. `!isBanned` flips `false` to `true`. `true && true` results in `true`.',
        },
        {
          id: 't8-explain',
          type: 'explain',
          title: 'How Short-Circuiting Works',
          prompt: 'Why does `console.log("Checked")` NOT run in the expression below?',
          code: 'let ready = false;\nlet result = ready && (console.log("Checked"), true);\nconsole.log(result);',
          keyConcepts: ['short-circuit', 'false', 'stop', 'skip', 'both'],
          options: [
            'Because console.log cannot be placed inside parentheses.',
            'Because `&&` stops early (short-circuits) as soon as the left side `ready` is `false` — the overall result is already guaranteed to be `false`.',
            'Because `result` turns `ready` into `true`.',
            'Because JavaScript skips `console.log` when inside a variable.',
          ],
          correctIndex: 1,
          hint: 'If the first half of an AND (`&&`) is already `false`, can the whole AND ever be `true`?',
          explanation:
            'In `A && B`, if `A` is `false`, JavaScript skips evaluating `B` completely (called short-circuiting) because `false && anything` is always `false`.',
        },
      ],
    },

    // =========================================================================
    // TOPIC 9: Comments
    // =========================================================================
    {
      id: 'comments',
      number: 9,
      title: 'Comments',
      badge: 'Clarity',
      summary:
        'Write single-line (//) and multi-line (/* */) comments to document code and temporarily disable lines.',
      cheatSheet: {
        concept:
          'Comments are notes written for humans inside your code. JavaScript completely ignores comments when running your program.',
        keyPoints: [
          '// starts a single-line comment until the end of that line.',
          '/* ... */ creates a multi-line comment spanning one or many lines.',
          'Developers use comments to explain WHY code does something or to temporarily pause a line while debugging.',
          'Never leave secrets or messy dead code in comments.',
        ],
        exampleCode:
          '// Calculate yearly bonus\nlet bonus = 500;\n/* Print final bonus\n   to the console */\nconsole.log(bonus);',
      },
      questions: [
        {
          id: 't9-predict',
          type: 'predict',
          title: 'Which Lines Actually Run?',
          prompt: 'Predict what prints when comments are ignored by JavaScript:',
          code: 'let x = 10;\n// x = 50;\n/* x = 100;\nconsole.log("Hidden"); */\nconsole.log(x);',
          expectedOutput: '10',
          hint: 'Lines inside // and /* ... */ are skipped completely by JavaScript.',
          explanation:
            '`// x = 50;` is commented out, and `/* x = 100; console.log("Hidden"); */` is inside a multi-line comment. Only `let x = 10;` and `console.log(x);` execute, printing `10`.',
        },
        {
          id: 't9-find-error',
          type: 'find-error',
          title: 'Fix the Unclosed Multi-line Comment',
          prompt:
            'This program should print "Ready!", but the multi-line comment accidentally swallowed the rest of the file! Fix the comment.',
          buggyCode: '/* Program start\nNote: prints status\nconsole.log("Ready!");',
          sampleSolution: '/* Program start\nNote: prints status */\nconsole.log("Ready!");',
          testCases: [
            {
              type: 'logs',
              expected: 'Ready!',
              description: 'Prints "Ready!" after closing comment properly',
            },
          ],
          hint: 'Every `/*` multi-line comment MUST be closed with `*/`!',
          explanation:
            'Without the closing `*/`, JavaScript treated `console.log("Ready!");` as part of the comment (or threw a SyntaxError for an unterminated comment). Closing it with `*/` lets the log statement run.',
        },
        {
          id: 't9-fill-blank',
          type: 'fill-blank',
          title: 'Single-Line vs Multi-Line Syntax',
          prompt:
            'Add a single-line comment above `total` and close the multi-line comment properly.',
          codeTemplate:
            '___0___ Compute total price\nlet total = 200;\n/* Debug note:\n   check later ___1___\nconsole.log(total);',
          options: ['//', '*/', '/*', '#'],
          correctAnswers: ['//', '*/'],
          optionFeedback: {
            '#': '`#` is used for comments in Python/Bash, NOT JavaScript!',
            '/*': '`/*` opens a multi-line comment; use `*/` to close one.',
          },
          hint: 'Two forward slashes start a single-line comment; star-slash ends a multi-line comment.',
          explanation:
            '`//` comments out a single line, and `*/` closes a multi-line `/*` comment block.',
        },
        {
          id: 't9-write-code',
          type: 'write-code',
          title: 'Document & Debug Using Comments',
          description:
            'Add a single-line comment explaining the calculation, comment out the buggy line `price = 0;` so `price` stays `150`, and print `price`.',
          requirements: [
            'Include at least one `//` comment',
            'Keep `let price = 150;` active',
            'Disable `price = 0;` using a comment instead of deleting it',
            'Print `price` (output must be 150)',
          ],
          exampleOutput: '150',
          starterCode: 'let price = 150;\nprice = 0;\nconsole.log(price);\n',
          sampleSolution:
            '// Base item price in INR\nlet price = 150;\n// price = 0;\nconsole.log(price);',
          testCases: [
            {
              type: 'pattern',
              regex: /\/\/|\/\*/,
              description: 'Contains at least one JS comment',
              expectedHint: '// comment',
            },
            {
              type: 'logs',
              expected: '150',
              description: 'Prints 150 because price = 0 is commented out',
            },
          ],
          hint: 'Put `//` right in front of `price = 0;` and add a helpful `//` note at the top.',
          explanation:
            'Commenting out `// price = 0;` prevents it from executing while keeping it visible for debugging.',
        },
        {
          id: 't9-explain',
          type: 'explain',
          title: 'What Makes a Good Developer Comment?',
          prompt:
            'Look at the two comments below. Why is Comment B much better practice than Comment A?',
          code: '// Comment A: Set taxRate to 0.18\nlet taxRate = 0.18;\n\n// Comment B: Standard 18% GST required for invoice totals\nlet gstRate = 0.18;',
          keyConcepts: ['why', 'what', 'intent', 'reason', 'human'],
          options: [
            'Comment B executes faster in the browser.',
            'Comment A just repeats what the code already clearly says; Comment B explains WHY the 0.18 value exists.',
            'Comment A causes a syntax error because it has numbers.',
            'Good code should never explain why.',
          ],
          correctIndex: 1,
          hint: 'Anyone reading `let taxRate = 0.18` can see WHAT it sets — what do they NOT know without context?',
          explanation:
            'Good comments explain the "why" (business rule, edge case, or intent), not the obvious "what" that the code already shows.',
        },
      ],
    },

    // =========================================================================
    // TOPIC 10: Functions
    // =========================================================================
    {
      id: 'functions',
      number: 10,
      title: 'Functions',
      badge: 'Reuse',
      summary:
        'Write reusable blocks of code with function declarations, parameters, return values, and function calls.',
      cheatSheet: {
        concept:
          'A function is a reusable recipe: you define it once with input parameters, and call it as many times as you need.',
        keyPoints: [
          'Define with `function name(param1, param2) { ... }`',
          'Call (run) it with parentheses: `name(arg1, arg2)`',
          '`return value;` sends the result back to the caller and immediately exits the function.',
          'console.log() only prints to screen; `return` actually gives back a value you can store or reuse!',
        ],
        exampleCode:
          'function double(num) {\n  return num * 2;\n}\nconsole.log(double(5));\nconsole.log(double(12));',
      },
      questions: [
        {
          id: 't10-predict',
          type: 'predict',
          title: 'Parameters & Return Value',
          prompt: 'What will be printed when `multiply` is called twice?',
          code: 'function multiply(a, b) {\n  return a * b;\n}\nlet x = multiply(3, 4);\nconsole.log(x);\nconsole.log(multiply(5, 2));',
          expectedOutput: '12\n10',
          hint: 'Replace `a` and `b` with the arguments passed in each call.',
          explanation:
            'First call `multiply(3, 4)` returns `12`, which is stored in `x` and logged. Second call `multiply(5, 2)` returns `10` directly to `console.log`.',
        },
        {
          id: 't10-find-error',
          type: 'find-error',
          title: 'Fix the Missing return Statement',
          prompt:
            'The `square(n)` function should return `n * n` so `console.log(square(6))` prints `36`, NOT `undefined`. Fix the bug!',
          buggyCode: 'function square(n) {\n  let ans = n * n;\n}\nconsole.log(square(6));',
          sampleSolution:
            'function square(n) {\n  let ans = n * n;\n  return ans;\n}\nconsole.log(square(6));',
          testCases: [
            {
              type: 'expr',
              expr: 'square(6)',
              expected: 36,
              description: 'square(6) returns 36',
            },
            {
              type: 'expr',
              expr: 'square(5)',
              expected: 25,
              description: 'square(5) returns 25',
            },
            {
              type: 'logs',
              expected: '36',
              description: 'Prints 36',
            },
          ],
          hint: 'Functions without a `return` statement automatically return `undefined`!',
          explanation:
            'Computing `let ans = n * n` inside the function keeps `ans` trapped locally. Adding `return ans;` sends `36` back to whoever called `square(6)`.',
        },
        {
          id: 't10-fill-blank',
          type: 'fill-blank',
          title: 'Create and Call a Greeting Function',
          prompt:
            'Complete the function `greet` so it takes `name` and returns `"Hi, " + name`, then call it with `"Ravi"`.',
          codeTemplate:
            '___0___ greet(name) {\n  ___1___ "Hi, " + name;\n}\nconsole.log(greet("Ravi"));',
          options: ['function', 'return', 'console.log', 'def'],
          correctAnswers: ['function', 'return'],
          optionFeedback: {
            def: '`def` is Python syntax! JavaScript uses `function`.',
            'console.log':
              'If you put `console.log` inside without `return`, `greet("Ravi")` returns `undefined` to the outer `console.log`!',
          },
          hint: 'Use the JS keyword to declare a function, and send the string back with `return`.',
          explanation:
            '`function` defines `greet`, and `return "Hi, " + name;` hands the greeting string back to `console.log(greet("Ravi"))`.',
        },
        {
          id: 't10-write-code',
          type: 'write-code',
          title: 'Write a Rectangle Area Function',
          description:
            'Write a function named `getArea` that accepts two parameters `width` and `height`, returns `width * height`, and logs `getArea(5, 4)`.',
          requirements: [
            'Define `function getArea(width, height)`',
            'Return `width * height` (do not hardcode 20!)',
            'Call `console.log(getArea(5, 4))` to print `20`',
          ],
          exampleOutput: '20',
          starterCode: '// Define function getArea(width, height) and test it\n',
          sampleSolution:
            'function getArea(width, height) {\n  return width * height;\n}\nconsole.log(getArea(5, 4));',
          testCases: [
            {
              type: 'expr',
              expr: 'getArea(5, 4)',
              expected: 20,
              description: 'getArea(5, 4) returns 20',
            },
            {
              type: 'expr',
              expr: 'getArea(10, 3)',
              expected: 30,
              description: 'getArea(10, 3) returns 30',
            },
            {
              type: 'logs',
              expected: '20',
              description: 'Console prints 20',
            },
          ],
          hint: 'Use `return width * height;` inside `function getArea(width, height) { ... }`.',
          explanation:
            'Using parameters `width` and `height` makes `getArea` reusable for any rectangle dimensions!',
        },
        {
          id: 't10-explain',
          type: 'explain',
          title: 'Code After return Never Runs',
          prompt: 'Why does `"Step 2"` never appear in the console output?',
          code: 'function test() {\n  console.log("Step 1");\n  return "Done";\n  console.log("Step 2");\n}\nconsole.log(test());',
          keyConcepts: ['return', 'exit', 'stop', 'unreachable', 'immediately'],
          options: [
            'Because console.log can only run once inside a function.',
            'Because `return` immediately exits the function and hands back "Done", so any lines after `return` are skipped.',
            'Because "Step 2" has a syntax error.',
            'Because `test()` ran backwards.',
          ],
          correctIndex: 1,
          hint: 'Think of `return` as the exit door of a function.',
          explanation:
            'As soon as JavaScript hits `return "Done"`, the function stops executing immediately and returns `"Done"` to the caller. `"Step 2"` is unreachable.',
        },
      ],
    },

    // =========================================================================
    // TOPIC 11: If Else
    // =========================================================================
    {
      id: 'if-else',
      number: 11,
      title: 'If Else',
      badge: 'Branching',
      summary: 'Control program flow using if, else if, and else so your code makes decisions.',
      cheatSheet: {
        concept: 'An `if / else` chain lets your program choose ONE path based on conditions.',
        keyPoints: [
          '`if (condition) { ... }` runs only if condition is true.',
          '`else if (otherCondition) { ... }` checks another option if previous ones were false.',
          '`else { ... }` is the fallback when none of the above were true.',
          'Order matters! Put stricter/higher conditions (like `>= 90`) BEFORE broader ones (`>= 50`).',
        ],
        exampleCode:
          'let temp = 32;\nif (temp > 30) {\n  console.log("Hot");\n} else if (temp >= 20) {\n  console.log("Pleasant");\n} else {\n  console.log("Cold");\n}',
      },
      questions: [
        {
          id: 't11-predict',
          type: 'predict',
          title: 'Trace the else-if Ladder',
          prompt: 'Which message will be printed for `marks = 78`?',
          code: 'let marks = 78;\nif (marks >= 90) {\n  console.log("Grade A");\n} else if (marks >= 75) {\n  console.log("Grade B");\n} else if (marks >= 50) {\n  console.log("Grade C");\n} else {\n  console.log("Fail");\n}',
          expectedOutput: 'Grade B',
          hint: 'JavaScript stops at the FIRST matching branch and skips all the rest.',
          explanation:
            '`78 >= 90` is false, so JS checks the next branch: `78 >= 75` is true! It prints `"Grade B"` and skips `"Grade C"` and `"Fail"`.',
        },
        {
          id: 't11-find-error',
          type: 'find-error',
          title: 'Fix the Even/Odd Check Bug',
          prompt:
            'This code should print `"Even"` when `num` is `8` and `"Odd"` otherwise, but it has a syntax/logic error in the `if` condition. Fix it!',
          buggyCode:
            'let num = 8;\nif (num % 2 = 0) {\n  console.log("Even");\n} else {\n  console.log("Odd");\n}',
          sampleSolution:
            'let num = 8;\nif (num % 2 === 0) {\n  console.log("Even");\n} else {\n  console.log("Odd");\n}',
          testCases: [
            {
              type: 'logs',
              expected: 'Even',
              description: 'Prints "Even" for num = 8',
            },
          ],
          hint: 'Inside `if (...)`, you must compare with `===`, not assign with `=`.',
          explanation:
            '`num % 2 = 0` is an Invalid left-hand side assignment (SyntaxError)! Using `===` (`num % 2 === 0`) properly checks if the remainder is zero.',
        },
        {
          id: 't11-fill-blank',
          type: 'fill-blank',
          title: 'Complete the Traffic Light Check',
          prompt:
            'Fill in the keywords so `"red"` stops, `"yellow"` slows down, and anything else goes.',
          codeTemplate:
            'let light = "yellow";\n___0___ (light === "red") {\n  console.log("Stop");\n} ___1___ (light === "yellow") {\n  console.log("Slow");\n} ___2___ {\n  console.log("Go");\n}',
          options: ['if', 'else if', 'else', 'for'],
          correctAnswers: ['if', 'else if', 'else'],
          optionFeedback: {
            for: '`for` creates a loop, not a conditional branch.',
          },
          hint: 'Start with `if`, chain a second condition with `else if`, and finish with fallback `else`.',
          explanation:
            'An `if -> else if -> else` ladder handles mutually exclusive choices cleanly.',
        },
        {
          id: 't11-write-code',
          type: 'write-code',
          title: 'Write a Number Sign Classifier',
          description:
            'Write a function `checkNumber(n)` that returns `"Positive"` if `n > 0`, `"Negative"` if `n < 0`, and `"Zero"` otherwise. Log `checkNumber(-4)`.',
          requirements: [
            'Define `function checkNumber(n)`',
            'Return `"Positive"`, `"Negative"`, or `"Zero"` accurately',
            'Print `checkNumber(-4)` (`"Negative"`)',
          ],
          exampleOutput: 'Negative',
          starterCode:
            'function checkNumber(n) {\n  // Write your if / else if / else here\n}\nconsole.log(checkNumber(-4));\n',
          sampleSolution:
            'function checkNumber(n) {\n  if (n > 0) {\n    return "Positive";\n  } else if (n < 0) {\n    return "Negative";\n  } else {\n    return "Zero";\n  }\n}\nconsole.log(checkNumber(-4));',
          testCases: [
            {
              type: 'expr',
              expr: 'checkNumber(10)',
              expected: 'Positive',
              description: 'checkNumber(10) returns "Positive"',
            },
            {
              type: 'expr',
              expr: 'checkNumber(-4)',
              expected: 'Negative',
              description: 'checkNumber(-4) returns "Negative"',
            },
            {
              type: 'expr',
              expr: 'checkNumber(0)',
              expected: 'Zero',
              description: 'checkNumber(0) returns "Zero"',
            },
            {
              type: 'logs',
              expected: 'Negative',
              description: 'Prints "Negative"',
            },
          ],
          hint: 'Check `n > 0`, then `else if (n < 0)`, then `else` returning `"Zero"`.',
          explanation:
            'Separating positive, negative, and zero into three mutually exclusive branches handles every number accurately.',
        },
        {
          id: 't11-explain',
          type: 'explain',
          title: 'Why Order Matters in else-if',
          prompt: 'Why does this code wrongly print `"Pass"` even though `score` is `95`?',
          code: 'let score = 95;\nif (score >= 50) {\n  console.log("Pass");\n} else if (score >= 90) {\n  console.log("Topper");\n}',
          keyConcepts: ['first', 'order', 'true', 'skip', '90'],
          options: [
            'Because `95 >= 90` is false in JavaScript.',
            'Because `95 >= 50` is checked first and is already `true`, so JavaScript runs `"Pass"` and never reaches `else if (score >= 90)`.',
            'Because `else if` only runs when `if` is true.',
            'Because `console.log` cannot print "Topper".',
          ],
          correctIndex: 1,
          hint: '95 is greater than 50! What happens once the very first `if` is true?',
          explanation:
            'In an `if / else if` chain, only the FIRST true branch runs. Since `95 >= 50` is true, JS never even checks `score >= 90`. Always put `>= 90` before `>= 50`!',
        },
      ],
    },

    // =========================================================================
    // TOPIC 12: For Loop
    // =========================================================================
    {
      id: 'for-loop',
      number: 12,
      title: 'For Loop',
      badge: 'Loops',
      summary:
        'Repeat tasks cleanly using for (start; condition; step) without copying and pasting code.',
      cheatSheet: {
        concept:
          'A `for` loop repeats a block of code a specific number of times using a counter variable (usually `i`).',
        keyPoints: [
          'Part 1 (`let i = 1`): Runs ONCE at the start to initialize the counter.',
          'Part 2 (`i <= 5`): Checked BEFORE every round — loop keeps running while true.',
          'Part 3 (`i++`): Runs AFTER every round to update the counter.',
          'Always make sure the loop moves toward ending so you avoid infinite loops!',
        ],
        exampleCode: 'for (let i = 1; i <= 3; i++) {\n  console.log("Count:", i);\n}',
      },
      questions: [
        {
          id: 't12-predict',
          type: 'predict',
          title: 'Sum Inside a For Loop',
          prompt: 'Trace `i` and `sum` on each round, then predict the final output:',
          code: 'let sum = 0;\nfor (let i = 1; i <= 4; i++) {\n  sum += i;\n}\nconsole.log(sum);',
          expectedOutput: '10',
          hint: 'i takes values 1, 2, 3, 4. Add them up: 0 + 1 + 2 + 3 + 4.',
          explanation:
            'The loop runs for `i = 1, 2, 3, 4`. `sum` becomes `0 -> 1 -> 3 -> 6 -> 10`. After `i` becomes 5, `5 <= 4` is false, loop ends, and `console.log(sum)` prints `10`.',
        },
        {
          id: 't12-find-error',
          type: 'find-error',
          title: 'Fix the Off-by-One Loop',
          prompt:
            'This loop is supposed to print numbers `1`, `2`, `3`, `4`, `5` (five lines), but currently stops at `4`! Fix the condition.',
          buggyCode: 'for (let i = 1; i < 5; i++) {\n  console.log(i);\n}',
          sampleSolution: 'for (let i = 1; i <= 5; i++) {\n  console.log(i);\n}',
          testCases: [
            {
              type: 'logs',
              expected: ['1', '2', '3', '4', '5'],
              description: 'Prints 1 through 5 inclusive',
            },
          ],
          hint: 'Look at `< 5`: when `i` reaches 5, is `5 < 5` true or false?',
          explanation:
            '`i < 5` stops before 5 (`1, 2, 3, 4`). Changing `<` to `<=` (`i <= 5`) includes 5 so it prints `1` through `5`.',
        },
        {
          id: 't12-fill-blank',
          type: 'fill-blank',
          title: 'Countdown Loop from 3 to 1',
          prompt: 'Complete the loop to print `3`, `2`, `1` in countdown order.',
          codeTemplate: 'for (let i = 3; i ___0___ 1; ___1___) {\n  console.log(i);\n}',
          options: ['>=', 'i--', 'i++', '<='],
          correctAnswers: ['>=', 'i--'],
          optionFeedback: {
            'i++': '`i++` counts UP (3, 4, 5...) which would cause an infinite loop with `i >= 1`!',
            '<=': '`3 <= 1` is immediately false, so the loop would never run even once.',
          },
          hint: 'Starting at 3 and ending at 1 means `i` must stay >= 1 and decrease by 1 each round.',
          explanation:
            'Starting at `i = 3`, continuing while `i >= 1`, and decrementing with `i--` prints `3`, `2`, `1`.',
        },
        {
          id: 't12-write-code',
          type: 'write-code',
          title: 'Print Even Numbers from 2 to 10',
          description:
            'Write a `for` loop that prints all even numbers from `2` up to `10` (`2`, `4`, `6`, `8`, `10`) on separate lines.',
          requirements: ['Use a `for` loop', 'Print 2, 4, 6, 8, 10 (each on its own line)'],
          exampleOutput: '2\n4\n6\n8\n10',
          starterCode: '// Write a for loop printing 2, 4, 6, 8, 10\n',
          sampleSolution: 'for (let i = 2; i <= 10; i += 2) {\n  console.log(i);\n}',
          testCases: [
            {
              type: 'pattern',
              regex: /\bfor\s*\(/,
              description: 'Uses a for loop',
              expectedHint: 'for (...) { ... }',
            },
            {
              type: 'logs',
              expected: ['2', '4', '6', '8', '10'],
              description: 'Prints 2, 4, 6, 8, 10',
            },
          ],
          hint: 'You can either start at `i = 2` with `i += 2`, OR loop `1..10` and check `if (i % 2 === 0)`.',
          explanation:
            'Starting at `2` and stepping by `i += 2` while `i <= 10` directly visits `2, 4, 6, 8, 10`.',
        },
        {
          id: 't12-explain',
          type: 'explain',
          title: 'Anatomy of a For Loop Execution',
          prompt: 'In `for (let i = 0; i < 2; i++)`, in what exact order do the parts run?',
          code: 'for (let i = 0; i < 2; i++) {\n  console.log(i);\n}',
          keyConcepts: ['once', 'condition', 'body', 'increment', 'repeat'],
          options: [
            'It runs `i++` first, then checks `i < 2`, then sets `let i = 0`.',
            '`let i = 0` runs ONCE at start -> checks `i < 2` -> runs loop body -> runs `i++` -> checks `i < 2` again.',
            'It skips `let i = 0` until the loop finishes.',
            'It runs the body twice before checking `i < 2`.',
          ],
          correctIndex: 1,
          hint: 'Remember: initialization happens once; condition happens BEFORE the body; increment happens AFTER the body.',
          explanation:
            'Step 1: `i = 0` (once). Step 2: check `0 < 2` (true) -> log `0` -> `i++` (`i` becomes 1). Step 3: check `1 < 2` (true) -> log `1` -> `i++` (`i` becomes 2). Step 4: check `2 < 2` (false) -> exit loop.',
        },
      ],
    },

    // =========================================================================
    // TOPIC 13: Combined JavaScript Practice
    // =========================================================================
    {
      id: 'combined-practice',
      number: 13,
      title: 'Combined JavaScript Practice',
      badge: 'Mastery',
      summary:
        'Put everything together—variables, scope, operators, functions, if/else, and for loops—to solve real developer tasks!',
      cheatSheet: {
        concept:
          'Real software combines all the fundamentals together: functions organize logic, variables hold state, loops repeat work, and if/else makes smart choices.',
        keyPoints: [
          'Break a big problem into small steps: Input -> Loop/Condition -> Return Output.',
          'Keep loop totals inside `let` variables declared BEFORE the loop starts.',
          'Use `===`, `&&`, `||`, and `%` inside `if` checks inside loops.',
          'Test your function with multiple inputs, not just one!',
        ],
        exampleCode:
          'function countEvens(limit) {\n  let count = 0;\n  for (let i = 1; i <= limit; i++) {\n    if (i % 2 === 0) {\n      count += 1;\n    }\n  }\n  return count;\n}\nconsole.log(countEvens(6));',
      },
      questions: [
        {
          id: 't13-predict',
          type: 'predict',
          title: 'Function + Loop + If/Else Combo',
          prompt: 'Trace every iteration carefully and predict what `mystery(5)` prints:',
          code: 'function mystery(limit) {\n  let total = 0;\n  for (let i = 1; i <= limit; i++) {\n    if (i % 2 !== 0) {\n      total += i;\n    }\n  }\n  return total;\n}\nconsole.log(mystery(5));',
          expectedOutput: '9',
          hint: '`i % 2 !== 0` means ODD numbers between 1 and 5 (1, 3, 5). Add them up!',
          explanation:
            'The loop checks `i = 1, 2, 3, 4, 5`. Only odd numbers (`1, 3, 5`) pass `i % 2 !== 0`, so `total` adds `1 + 3 + 5 = 9`.',
        },
        {
          id: 't13-find-error',
          type: 'find-error',
          title: 'Fix the Resetting Total Bug',
          prompt:
            'This function `sumTo(n)` should return the sum of `1` to `n` (`sumTo(4)` should return `10`), but a scope/placement bug makes it return `4`! Fix it.',
          buggyCode:
            'function sumTo(n) {\n  for (let i = 1; i <= n; i++) {\n    let total = 0;\n    total += i;\n    if (i === n) {\n      return total;\n    }\n  }\n}\nconsole.log(sumTo(4));',
          sampleSolution:
            'function sumTo(n) {\n  let total = 0;\n  for (let i = 1; i <= n; i++) {\n    total += i;\n  }\n  return total;\n}\nconsole.log(sumTo(4));',
          testCases: [
            {
              type: 'expr',
              expr: 'sumTo(4)',
              expected: 10,
              description: 'sumTo(4) returns 10',
            },
            {
              type: 'expr',
              expr: 'sumTo(5)',
              expected: 15,
              description: 'sumTo(5) returns 15',
            },
            {
              type: 'logs',
              expected: '10',
              description: 'Prints 10',
            },
          ],
          hint: 'Look at where `let total = 0;` is placed! It resets to 0 on EVERY iteration of the loop.',
          explanation:
            'Because `let total = 0` was inside the `for` loop, it wiped out `total` every round and only kept the last `i`. Moving `let total = 0;` BEFORE the `for` loop and `return total;` AFTER the loop fixes it!',
        },
        {
          id: 't13-fill-blank',
          type: 'fill-blank',
          title: 'Complete the Fizz-Style Checker',
          prompt:
            'Fill in the blanks so numbers divisible by 3 AND 5 return `"Star"`, otherwise return the number itself.',
          codeTemplate:
            'function checkStar(n) {\n  if (n % 3 === 0 ___0___ n % 5 === 0) {\n    ___1___ "Star";\n  }\n  return n;\n}\nconsole.log(checkStar(15));',
          options: ['&&', 'return', '||', 'break'],
          correctAnswers: ['&&', 'return'],
          optionFeedback: {
            '||': '`||` would return "Star" for 3 or 5 alone, not requiring BOTH 3 and 5.',
            break: '`break` exits loops/switches, not functions — use `return`.',
          },
          hint: 'Require BOTH conditions with `&&`, and exit the function with `"Star"`.',
          explanation:
            '`n % 3 === 0 && n % 5 === 0` is only true for multiples of both 3 and 5 (like 15), and `return "Star";` returns `"Star"` immediately.',
        },
        {
          id: 't13-write-code',
          type: 'write-code',
          title: 'Build a Pass Counter Function',
          description:
            'Write a function `countMultiplesOf3(limit)` that uses a `for` loop from `1` to `limit` (inclusive), counts how many numbers are divisible by `3` (`i % 3 === 0`), and returns that count. Print `countMultiplesOf3(10)`.',
          requirements: [
            'Define `function countMultiplesOf3(limit)`',
            'Use a `for` loop from `1` to `limit` and an `if` check with `% 3 === 0`',
            'Return the final count (for 10: 3, 6, 9 -> returns 3)',
            'Call `console.log(countMultiplesOf3(10))`',
          ],
          exampleOutput: '3',
          starterCode: '// Combine function + let counter + for loop + if + modulo\n',
          sampleSolution:
            'function countMultiplesOf3(limit) {\n  let count = 0;\n  for (let i = 1; i <= limit; i++) {\n    if (i % 3 === 0) {\n      count += 1;\n    }\n  }\n  return count;\n}\nconsole.log(countMultiplesOf3(10));',
          testCases: [
            {
              type: 'pattern',
              regex: /\bfor\s*\(/,
              description: 'Uses a for loop',
              expectedHint: 'for (let i = 1; i <= limit; i++)',
            },
            {
              type: 'expr',
              expr: 'countMultiplesOf3(10)',
              expected: 3,
              description: 'countMultiplesOf3(10) returns 3 (3, 6, 9)',
            },
            {
              type: 'expr',
              expr: 'countMultiplesOf3(15)',
              expected: 5,
              description: 'countMultiplesOf3(15) returns 5 (3, 6, 9, 12, 15)',
            },
            {
              type: 'expr',
              expr: 'countMultiplesOf3(2)',
              expected: 0,
              description: 'countMultiplesOf3(2) returns 0',
            },
            {
              type: 'logs',
              expected: '3',
              description: 'Console prints 3',
            },
          ],
          hint: 'Initialize `let count = 0;` before the loop, increment `count += 1` inside `if (i % 3 === 0)`, and `return count;` after the loop.',
          explanation:
            'This classic accumulator pattern combines functions, `let` scope, `for` loops, `%` arithmetic, `===` comparison, and `if` branching—the core building blocks of real software!',
        },
        {
          id: 't13-explain',
          type: 'explain',
          title: 'Trace a Complete Mini Program',
          prompt: 'Why does `calculateBonus(3)` return `150`?',
          code: 'function calculateBonus(years) {\n  let bonus = 0;\n  for (let y = 1; y <= years; y++) {\n    if (y >= 2) {\n      bonus += 75;\n    }\n  }\n  return bonus;\n}\nconsole.log(calculateBonus(3));',
          keyConcepts: ['skip', 'year 1', 'year 2', 'year 3', '75', '150'],
          options: [
            'Because 3 * 50 equals 150.',
            'Year 1 fails `y >= 2` so nothing is added; Year 2 adds 75 and Year 3 adds 75, totaling 150.',
            'Because `bonus` starts at 75.',
            'Because the loop stops at `y = 2`.',
          ],
          correctIndex: 1,
          hint: 'Check what happens on `y = 1`, `y = 2`, and `y = 3` inside `if (y >= 2)`.',
          explanation:
            'Round 1 (`y = 1`): `1 >= 2` is false, `bonus` stays 0. Round 2 (`y = 2`): `2 >= 2` is true, `bonus` becomes 75. Round 3 (`y = 3`): `3 >= 2` is true, `bonus` becomes 150. Then `return bonus` returns 150.',
        },
      ],
    },
  ];
});
