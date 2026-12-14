/* global module */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.QuizMasterTopicsPart1 = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  return [
    // =========================================================================
    // TOPIC 1: What is JavaScript?
    // =========================================================================
    {
      id: 'what-is-js',
      number: 1,
      title: 'What is JavaScript?',
      badge: 'Foundation',
      summary:
        'Understand what JavaScript does, how statements execute top-to-bottom, and how to print output using console.log().',
      cheatSheet: {
        concept:
          'HTML builds the structure of a webpage, CSS styles it, and JavaScript adds logic and interactivity. In Node.js or browser DevTools, console.log() prints messages so developers can see what their program is doing.',
        keyPoints: [
          'JavaScript executes line by line from top to bottom.',
          'console.log(...) prints text, numbers, or results to the console.',
          'Text values (strings) must be wrapped in quotes: "Hello" or \'Hello\'.',
          'Each instruction is called a statement and usually ends with a semicolon (;).',
        ],
        exampleCode: 'console.log("Welcome to JavaScript!");\nconsole.log(2026);',
      },
      questions: [
        {
          id: 't1-predict',
          type: 'predict',
          title: 'Top-to-Bottom Execution',
          prompt: 'What will be printed in the console when this code runs?',
          code: 'console.log("Step 1");\nconsole.log("Step 2");\nconsole.log(10 + 5);',
          expectedOutput: 'Step 1\nStep 2\n15',
          hint: 'JavaScript runs from top to bottom, one console.log per line. Numbers without quotes are calculated!',
          explanation:
            'JavaScript executes statements in order: first it prints "Step 1", then "Step 2", and finally calculates 10 + 5 and prints 15.',
        },
        {
          id: 't1-find-error',
          type: 'find-error',
          title: 'Fix the Broken Console Message',
          prompt:
            'This code should print "Hello Developer!" to the console, but it has a mistake. Find and fix the error.',
          buggyCode: 'console.log(Hello Developer!);',
          sampleSolution: 'console.log("Hello Developer!");',
          testCases: [
            {
              type: 'logs',
              expected: 'Hello Developer!',
              description: 'Prints "Hello Developer!"',
            },
          ],
          hint: 'Plain text (strings) must be inside quotes like "..." or \'...\'.',
          explanation:
            'Without quotes, JavaScript thinks "Hello" and "Developer" are variable names or keywords, causing a SyntaxError. Wrapping text in double or single quotes makes it a valid string.',
        },
        {
          id: 't1-fill-blank',
          type: 'fill-blank',
          title: 'Print a Message to the Console',
          prompt:
            'Fill in the blanks to print "JS is fun!" using JavaScript\'s built-in print command.',
          codeTemplate: '___0___.___1___("JS is fun!");',
          options: ['console', 'print', 'log', 'write'],
          correctAnswers: ['console', 'log'],
          optionFeedback: {
            print:
              'In browsers, window.print() opens the printer dialog! Use console.log() to print to the developer console.',
            write: 'document.write is an outdated DOM method, not the standard console logger.',
          },
          hint: 'Think of the two-word command developers always use to inspect values.',
          explanation:
            'console is the built-in debugging object, and .log() is its method for printing output to the console.',
        },
        {
          id: 't1-write-code',
          type: 'write-code',
          title: 'Your First Two JS Statements',
          description:
            'Write a JavaScript program that prints your role and favorite number across two lines.',
          requirements: [
            'Line 1: Print exactly "I am learning JavaScript"',
            'Line 2: Print the number 100',
          ],
          exampleOutput: 'I am learning JavaScript\n100',
          starterCode: '// Write your two console.log statements below\n',
          sampleSolution: 'console.log("I am learning JavaScript");\nconsole.log(100);',
          testCases: [
            {
              type: 'logs',
              expected: ['I am learning JavaScript', '100'],
              description: 'Outputs both required lines in exact order',
            },
          ],
          hint: 'Use two separate console.log() calls — one for the text in quotes, one for the number 100.',
          explanation:
            'Calling console.log() twice prints two separate lines in the order they appear in your code.',
        },
        {
          id: 't1-explain',
          type: 'explain',
          title: 'Why Quotes Matter in console.log',
          prompt:
            'How does JavaScript treat the two lines below differently, and what will be printed?',
          code: 'console.log("5 + 5");\nconsole.log(5 + 5);',
          keyConcepts: ['string', 'quotes', 'calculate', 'add', 'text', 'number'],
          options: [
            'Both lines print 10 because JavaScript always solves math inside console.log.',
            'Line 1 prints "5 + 5" as literal text because of quotes; Line 2 adds the numbers and prints 10.',
            'Line 1 causes an error because math cannot be inside quotes.',
            'Line 1 prints 55 and Line 2 prints 10.',
          ],
          correctIndex: 1,
          hint: 'Anything inside quotes is treated as plain characters, not a math expression.',
          explanation:
            'Quotes create a string (text), so "5 + 5" is printed literally as 5 + 5. Without quotes, 5 + 5 is a numeric expression, so JavaScript adds them to get 10.',
        },
      ],
    },

    // =========================================================================
    // TOPIC 2: Variables
    // =========================================================================
    {
      id: 'variables',
      number: 2,
      title: 'Variables',
      badge: 'Core',
      summary: 'Store, read, and update data using named containers called variables.',
      cheatSheet: {
        concept:
          'A variable is like a labeled box that stores a value in memory so you can reuse or update it later.',
        keyPoints: [
          'Declare a variable with let or const, followed by a name and = value.',
          'Variable names cannot start with a number or contain spaces (use camelCase like userName).',
          'You can change a let variable later without repeating the word let.',
          'Variables can be used inside console.log() or combined with other variables.',
        ],
        exampleCode:
          'let city = "Chennai";\nconsole.log(city);\ncity = "Madurai";\nconsole.log(city);',
      },
      questions: [
        {
          id: 't2-predict',
          type: 'predict',
          title: 'Updating a Variable',
          prompt: 'Predict the exact output printed by this code:',
          code: 'let score = 10;\nscore = 25;\nconsole.log(score);',
          expectedOutput: '25',
          hint: 'score starts at 10, then gets reassigned before console.log runs.',
          explanation:
            'First, score holds 10. On line 2, score = 25 replaces the old value with 25. Line 3 prints the latest value: 25.',
        },
        {
          id: 't2-find-error',
          type: 'find-error',
          title: 'Fix the Invalid Variable Name',
          prompt:
            'This code tries to store a user age and print it, but the variable name breaks JavaScript naming rules. Fix it so it prints 21.',
          buggyCode: 'let 1stAge = 21;\nconsole.log(1stAge);',
          sampleSolution: 'let firstAge = 21;\nconsole.log(firstAge);',
          testCases: [
            {
              type: 'logs',
              expected: '21',
              description: 'Prints 21 without syntax errors',
            },
          ],
          hint: 'Variable names in JavaScript can contain digits, but they CANNOT start with a digit.',
          explanation:
            'JavaScript variable names must start with a letter, underscore (_), or dollar sign ($). Starting with "1" triggers a SyntaxError. Renaming 1stAge to firstAge fixes it.',
        },
        {
          id: 't2-fill-blank',
          type: 'fill-blank',
          title: 'Store and Print a Name',
          prompt:
            'Complete the blanks so the variable studentName stores "Arun" and then gets printed.',
          codeTemplate: '___0___ studentName = "Arun";\nconsole.log(___1___);',
          options: ['let', 'studentName', '"studentName"', 'varName'],
          correctAnswers: ['let', 'studentName'],
          optionFeedback: {
            '"studentName"':
              'Putting quotes around studentName would print the word "studentName" instead of the value "Arun"!',
            varName: 'varName is not a JavaScript keyword.',
          },
          hint: 'Use a keyword to declare the variable, and pass the variable name WITHOUT quotes to console.log.',
          explanation:
            'let declares the variable studentName. Passing studentName without quotes to console.log reads the value stored inside it ("Arun").',
        },
        {
          id: 't2-write-code',
          type: 'write-code',
          title: 'Swap or Combine Variable Values',
          description:
            'Create two variables: firstName with value "Gavi" and role with value "Developer", then print them combined with a space.',
          requirements: [
            'Declare a variable named firstName equal to "Gavi"',
            'Declare a variable named role equal to "Developer"',
            'Print "Gavi Developer" using those variables',
          ],
          exampleOutput: 'Gavi Developer',
          starterCode: '// Declare firstName and role, then print "Gavi Developer"\n',
          sampleSolution:
            'let firstName = "Gavi";\nlet role = "Developer";\nconsole.log(firstName + " " + role);',
          testCases: [
            {
              type: 'logs',
              expected: 'Gavi Developer',
              description: 'Console prints "Gavi Developer"',
            },
            {
              type: 'expr',
              expr: 'firstName',
              expected: 'Gavi',
              description: 'Variable firstName equals "Gavi"',
            },
            {
              type: 'expr',
              expr: 'role',
              expected: 'Developer',
              description: 'Variable role equals "Developer"',
            },
          ],
          hint: 'Combine strings with a space using firstName + " " + role (or template literals `${firstName} ${role}`).',
          explanation:
            'Storing values in variables lets you combine them cleanly using + " " + or template strings.',
        },
        {
          id: 't2-explain',
          type: 'explain',
          title: 'Tracing Variable Reassignment',
          prompt: 'Why does the code below print 15 instead of 10?',
          code: 'let a = 5;\nlet b = a;\na = 15;\nconsole.log(a);',
          keyConcepts: ['copy', 'reassign', 'latest', 'overwrite', 'value'],
          options: [
            'Because b changes a to 15 automatically.',
            'Because a was reassigned to 15 on line 3, overwriting its previous value 5 before console.log(a).',
            'Because JavaScript adds 5 + 5 + 5 when a appears three times.',
            'Because let variables cannot be read twice.',
          ],
          correctIndex: 1,
          hint: 'Follow the value inside variable "a" line by line.',
          explanation:
            'Line 1 sets a to 5. Line 2 copies 5 into b. Line 3 overwrites a with 15. Line 4 logs a, which currently holds 15 (b still holds 5).',
        },
      ],
    },

    // =========================================================================
    // TOPIC 3: var, let, const & Scope
    // =========================================================================
    {
      id: 'scope',
      number: 3,
      title: 'var, let, const & Scope',
      badge: 'Scope',
      summary: 'Master the rules of var, let, and const, and understand global vs block scope.',
      cheatSheet: {
        concept:
          'Scope defines where a variable can be accessed. Modern JavaScript prefers const by default, let when the value needs to change, and avoids var because var ignores { } block boundaries.',
        keyPoints: [
          'const: Block-scoped, cannot be reassigned after creation.',
          'let: Block-scoped, can be reassigned, cannot be redeclared in the same block.',
          'var: Function-scoped (leaks out of if/for { } blocks) and can be redeclared.',
          'Variables inside { } with let/const stay trapped inside that block.',
        ],
        exampleCode:
          'const appName = "QuizMaster";\nlet level = 1;\nif (true) {\n  let secret = "inside";\n  console.log(appName, level, secret);\n}',
      },
      questions: [
        {
          id: 't3-predict',
          type: 'predict',
          title: 'Block Scope Shadowing',
          prompt: 'What will this code print to the console?',
          code: 'let x = 10;\nif (true) {\n  let x = 50;\n  console.log(x);\n}\nconsole.log(x);',
          expectedOutput: '50\n10',
          hint: 'The let x inside { } is a separate variable that only lives inside the if block!',
          explanation:
            'Because let is block-scoped, the inner `let x = 50` creates a brand-new variable only visible inside `{ }`. So the inner log prints 50, while the outer `x` remains 10.',
        },
        {
          id: 't3-find-error',
          type: 'find-error',
          title: 'Fix the Constant Reassignment Bug',
          prompt:
            'A developer wants `points` to start at 0 and increase to 10, then print 10. Fix the keyword error!',
          buggyCode: 'const points = 0;\npoints = 10;\nconsole.log(points);',
          sampleSolution: 'let points = 0;\npoints = 10;\nconsole.log(points);',
          testCases: [
            {
              type: 'logs',
              expected: '10',
              description: 'Prints 10 after updating points',
            },
          ],
          hint: 'Can you reassign a variable declared with const?',
          explanation:
            '`const` creates a constant binding that cannot be reassigned (doing so throws TypeError: Assignment to constant variable). Changing `const` to `let` allows updating `points` to 10.',
        },
        {
          id: 't3-fill-blank',
          type: 'fill-blank',
          title: 'Choose const vs let Properly',
          prompt:
            'Use the right declaration keyword: `pi` never changes, while `count` will be updated later.',
          codeTemplate:
            '___0___ pi = 3.14;\n___1___ count = 1;\ncount = 2;\nconsole.log(pi, count);',
          options: ['const', 'let', 'function', 'static'],
          correctAnswers: ['const', 'let'],
          optionFeedback: {
            static: 'static is for class methods, not variable declarations.',
            function: 'function declares a function, not a number variable.',
          },
          hint: 'Use const for fixed values and let for values that change.',
          explanation:
            'Best practice: use `const` for `pi` because 3.14 will not be reassigned, and `let` for `count` because it changes from 1 to 2.',
        },
        {
          id: 't3-write-code',
          type: 'write-code',
          title: 'Block Scope & Constant Practice',
          description:
            'Declare a constant `siteName` set to "GaviJS", and a block-scoped `let status = "Ready"` inside an `if (true)` block that prints `"GaviJS: Ready"`. Also declare `let status = "Done"` outside after the block and print it.',
          requirements: [
            'Use `const` for `siteName = "GaviJS"`',
            'Inside `if (true) { ... }`, declare `let status = "Ready"` and log `"GaviJS: Ready"`',
            'Outside the block, declare `let status = "Done"` and log `status`',
          ],
          exampleOutput: 'GaviJS: Ready\nDone',
          starterCode:
            'const siteName = "GaviJS";\n// Add your if (true) block and outer status below\n',
          sampleSolution:
            'const siteName = "GaviJS";\nif (true) {\n  let status = "Ready";\n  console.log(siteName + ": " + status);\n}\nlet status = "Done";\nconsole.log(status);',
          testCases: [
            {
              type: 'pattern',
              regex: /\bconst\s+siteName\b/,
              description: 'Uses const for siteName',
              expectedHint: 'const siteName = "GaviJS"',
            },
            {
              type: 'logs',
              expected: ['GaviJS: Ready', 'Done'],
              description: 'Prints "GaviJS: Ready" then "Done"',
            },
          ],
          hint: 'Outer `siteName` is visible inside the `if` block, while inner `let status` stays isolated inside `{ }`.',
          explanation:
            'Global/outer `const siteName` can be read inside the block, and because `let status` is block-scoped, having another `let status` outside causes no conflict.',
        },
        {
          id: 't3-explain',
          type: 'explain',
          title: 'Why var Leaks Out of Blocks',
          prompt: 'Why does `console.log(msg)` work outside the `if` block here without an error?',
          code: 'if (true) {\n  var msg = "Hello";\n}\nconsole.log(msg);',
          keyConcepts: ['var', 'function scope', 'block', 'leak', 'ignore'],
          options: [
            'Because `if` blocks have no scope in JavaScript at all.',
            'Because `var` is function-scoped (or global here), so it ignores `{ }` block boundaries unlike `let` and `const`.',
            'Because `console.log` can read private variables anywhere.',
            'Because `true` makes variables global.',
          ],
          correctIndex: 1,
          hint: 'Compare how `var` treats `{ }` versus how `let`/`const` treat `{ }`.',
          explanation:
            'Unlike `let` and `const` (which are block-scoped), `var` only respects function boundaries. Inside an `if` block outside any function, `var msg` leaks into the outer/global scope!',
        },
      ],
    },

    // =========================================================================
    // TOPIC 4: Data Types
    // =========================================================================
    {
      id: 'data-types',
      number: 4,
      title: 'Data Types',
      badge: 'Types',
      summary:
        'Differentiate strings, numbers, booleans, undefined, and null, and inspect types with typeof.',
      cheatSheet: {
        concept:
          'Every value in JavaScript has a type. Knowing the type tells you what operations work on it (math for numbers, text for strings, true/false logic for booleans).',
        keyPoints: [
          'String: Text wrapped in quotes ("42" is a string, NOT a number!).',
          'Number: Integers and decimals without quotes (42, 3.14).',
          'Boolean: Only two values — true or false (no quotes!).',
          'undefined: A variable declared with no value assigned yet.',
          'null: Intentionally empty value (quirk: typeof null returns "object").',
        ],
        exampleCode:
          'console.log(typeof "Hello");\nconsole.log(typeof 99);\nconsole.log(typeof true);',
      },
      questions: [
        {
          id: 't4-predict',
          type: 'predict',
          title: 'Check the typeof Values',
          prompt: 'Predict what each line prints to the console:',
          code: 'let price = "99";\nlet inStock = false;\nlet discount;\nconsole.log(typeof price);\nconsole.log(typeof inStock);\nconsole.log(typeof discount);',
          expectedOutput: 'string\nboolean\nundefined',
          hint: 'Look carefully at "99" — it has quotes around it! And discount has no value yet.',
          explanation:
            '"99" is wrapped in quotes so its type is "string". `false` (no quotes) is a "boolean". `discount` was declared without `=`, so its value and type are "undefined".',
        },
        {
          id: 't4-find-error',
          type: 'find-error',
          title: 'Fix the Accidental String Boolean',
          prompt:
            'This code intends `isLoggedIn` to be a boolean `true` so `typeof isLoggedIn` prints `"boolean"`, not `"string"`. Fix the bug!',
          buggyCode: 'let isLoggedIn = "true";\nconsole.log(typeof isLoggedIn);',
          sampleSolution: 'let isLoggedIn = true;\nconsole.log(typeof isLoggedIn);',
          testCases: [
            {
              type: 'logs',
              expected: 'boolean',
              description: 'typeof isLoggedIn prints "boolean"',
            },
          ],
          hint: 'Quotes turn anything—even true or false—into a string!',
          explanation:
            'Writing "true" with quotes makes it a 4-letter string. Removing the quotes makes `true` a real boolean value.',
        },
        {
          id: 't4-fill-blank',
          type: 'fill-blank',
          title: 'Inspect a Data Type',
          prompt: 'Fill in the blanks to check the data type of `42.5` and get `"number"`.',
          codeTemplate: 'let weight = ___0___;\nconsole.log(___1___ weight);',
          options: ['42.5', '"42.5"', 'typeof', 'type'],
          correctAnswers: ['42.5', 'typeof'],
          optionFeedback: {
            '"42.5"': 'Quotes would make weight a string instead of a number!',
            type: 'JavaScript uses the keyword `typeof`, not `type`.',
          },
          hint: 'Numbers have no quotes, and JavaScript uses a single-word operator to check types.',
          explanation:
            '42.5 without quotes is a number (both integers and decimals are "number" in JS), and `typeof` returns its type name as a string.',
        },
        {
          id: 't4-write-code',
          type: 'write-code',
          title: 'Build a Mini Type Checker',
          description:
            'Declare three variables (`name` as a string, `age` as a number, `isStudent` as a boolean) and print their `typeof` values on three separate lines.',
          requirements: [
            'Declare `name` as any string (e.g. "Priya")',
            'Declare `age` as any number (e.g. 20)',
            'Declare `isStudent` as a boolean (`true` or `false`)',
            'Print `typeof name`, `typeof age`, and `typeof isStudent` in that order',
          ],
          exampleOutput: 'string\nnumber\nboolean',
          starterCode: '// Declare name, age, isStudent and log their typeof\n',
          sampleSolution:
            'const name = "Priya";\nconst age = 20;\nconst isStudent = true;\nconsole.log(typeof name);\nconsole.log(typeof age);\nconsole.log(typeof isStudent);',
          testCases: [
            {
              type: 'logs',
              expected: ['string', 'number', 'boolean'],
              description: 'Prints string, number, boolean',
            },
          ],
          hint: 'Use quotes for `name`, bare digits for `age`, and `true` or `false` without quotes for `isStudent`.',
          explanation:
            'Each primitive data type in JavaScript reports its exact type name when checked with `typeof`.',
        },
        {
          id: 't4-explain',
          type: 'explain',
          title: 'undefined vs null',
          prompt:
            'Why do `a` and `b` have different meanings even though both represent "no value"?',
          code: 'let a;\nlet b = null;\nconsole.log(a);\nconsole.log(b);',
          keyConcepts: ['assigned', 'intentional', 'empty', 'undefined', 'null'],
          options: [
            'They are identical; JavaScript just creates random names.',
            '`a` is `undefined` because no value was assigned yet; `b` is `null` because the programmer intentionally set it to empty.',
            '`a` causes a crash and `b` prints 0.',
            '`null` means number zero, while `undefined` means empty string.',
          ],
          correctIndex: 1,
          hint: 'One happens automatically when you forget `=`; the other is written deliberately by you.',
          explanation:
            'JavaScript automatically assigns `undefined` to variables that have been declared without a value. `null` is explicitly assigned by developers to say "this variable is intentionally empty right now".',
        },
      ],
    },

    // =========================================================================
    // TOPIC 5: Arithmetic Operators
    // =========================================================================
    {
      id: 'arithmetic-operators',
      number: 5,
      title: 'Arithmetic Operators',
      badge: 'Math',
      summary:
        'Perform math with +, -, *, /, % (remainder), ** (power), and increment/decrement operators.',
      cheatSheet: {
        concept:
          'Arithmetic operators let you calculate totals, remainders, powers, and counters in JavaScript.',
        keyPoints: [
          '+, -, *, / do addition, subtraction, multiplication, and division.',
          '% (Modulo) returns the REMAINDER after division (e.g., 10 % 3 === 1). Very useful for even/odd checks!',
          '** raises to a power (2 ** 3 === 8).',
          'Watch out: "5" + 2 becomes "52" (string concatenation), not 7!',
        ],
        exampleCode: 'console.log(10 + 3);\nconsole.log(10 % 3);\nconsole.log(2 ** 4);',
      },
      questions: [
        {
          id: 't5-predict',
          type: 'predict',
          title: 'Modulo & Operator Precedence',
          prompt: 'What will these two console.log lines print?',
          code: 'console.log(17 % 5);\nconsole.log(2 + 3 * 4);',
          expectedOutput: '2\n14',
          hint: '% gives the remainder of 17 divided by 5. Also remember multiplication happens before addition!',
          explanation:
            '17 divided by 5 is 3 with a remainder of 2, so 17 % 5 is 2. For 2 + 3 * 4, multiplication runs first (3 * 4 = 12), then 2 + 12 = 14.',
        },
        {
          id: 't5-find-error',
          type: 'find-error',
          title: 'Fix the Average Calculation Bug',
          prompt:
            'This code should calculate the average of 10 and 20 (which is 15), but operator precedence makes it print 20! Fix it using parentheses.',
          buggyCode: 'let avg = 10 + 20 / 2;\nconsole.log(avg);',
          sampleSolution: 'let avg = (10 + 20) / 2;\nconsole.log(avg);',
          testCases: [
            {
              type: 'logs',
              expected: '15',
              description: 'Prints the true average 15',
            },
          ],
          hint: 'Division runs before addition unless you group the addition inside parentheses `( ... )`.',
          explanation:
            'Without parentheses, `20 / 2` runs first (10), then `10 + 10 = 20`. Wrapping `(10 + 20)` forces addition first: `30 / 2 = 15`.',
        },
        {
          id: 't5-fill-blank',
          type: 'fill-blank',
          title: 'Find the Remainder & Power',
          prompt:
            'Fill in the operators so line 1 prints the remainder of 9 divided by 2 (1), and line 2 prints 3 squared (9).',
          codeTemplate: 'console.log(9 ___0___ 2);\nconsole.log(3 ___1___ 2);',
          options: ['%', '**', '/', '*'],
          correctAnswers: ['%', '**'],
          optionFeedback: {
            '/': '9 / 2 gives 4.5 (quotient), not the remainder.',
            '*': '3 * 2 gives 6 (multiplication), not 3 to the power of 2.',
          },
          hint: 'Modulo uses the percent sign, and exponentiation uses two asterisks.',
          explanation:
            '`%` is the modulo (remainder) operator: 9 / 2 leaves remainder 1. `**` is the exponent operator: 3 ** 2 equals 9.',
        },
        {
          id: 't5-write-code',
          type: 'write-code',
          title: 'Shopping Bill Calculator',
          description:
            'Calculate the total bill for items costing `price = 250` with `quantity = 3` and `tax = 50`, then print the total.',
          requirements: [
            'Declare `price = 250`, `quantity = 3`, `tax = 50`',
            'Compute `total` as `(price * quantity) + tax`',
            'Print `total` (should be 800)',
          ],
          exampleOutput: '800',
          starterCode:
            'const price = 250;\nconst quantity = 3;\nconst tax = 50;\n// Compute total and print it\n',
          sampleSolution:
            'const price = 250;\nconst quantity = 3;\nconst tax = 50;\nconst total = price * quantity + tax;\nconsole.log(total);',
          testCases: [
            {
              type: 'logs',
              expected: '800',
              description: 'Prints total bill 800',
            },
            {
              type: 'expr',
              expr: 'total',
              expected: 800,
              description: 'Variable total equals 800',
            },
          ],
          hint: 'Multiply price * quantity and add tax, store in `total`, then console.log(total).',
          explanation:
            'Multiplication `250 * 3` equals 750, and adding `tax` (50) gives `total = 800`.',
        },
        {
          id: 't5-explain',
          type: 'explain',
          title: 'Why Does "5" + 3 Equal "53"?',
          prompt: 'Explain why line 1 prints "53" while line 2 prints 2:',
          code: 'console.log("5" + 3);\nconsole.log("5" - 3);',
          keyConcepts: ['string', 'concatenate', 'join', 'number', 'convert'],
          options: [
            'JavaScript randomly guesses whether to add or join.',
            'With `+`, if one side is a string, JS joins them into text ("53"). With `-`, JS only does math so it converts "5" to number 5 and subtracts to get 2.',
            'Both lines print strings because "5" is in quotes.',
            'Line 2 prints "5-3" as a string.',
          ],
          correctIndex: 1,
          hint: 'The `+` operator works for BOTH joining text and adding numbers; `-` ONLY works for numbers.',
          explanation:
            'In JavaScript, `+` triggers string concatenation whenever either operand is a string (`"5" + "3" = "53"`). `-` has no string meaning, so JS converts `"5"` to numeric `5` and computes `5 - 3 = 2`.',
        },
      ],
    },

    // =========================================================================
    // TOPIC 6: Assignment Operators
    // =========================================================================
    {
      id: 'assignment-operators',
      number: 6,
      title: 'Assignment Operators',
      badge: 'Shortcuts',
      summary: 'Use =, +=, -=, *=, /=, and %= to update variables cleanly in fewer keystrokes.',
      cheatSheet: {
        concept:
          'Compound assignment operators update a variable using its current value. For example, `score += 10` is a cleaner shorthand for `score = score + 10`.',
        keyPoints: [
          '= assigns a value from right to left.',
          '+= adds and stores back (works for numbers AND joining strings!).',
          '-=, *=, /=, %= subtract, multiply, divide, or take remainder and store back.',
          'Always use `let` (not `const`) for variables modified with += or -=.',
        ],
        exampleCode: 'let coins = 100;\ncoins += 50;\ncoins -= 20;\nconsole.log(coins);',
      },
      questions: [
        {
          id: 't6-predict',
          type: 'predict',
          title: 'Chained Assignment Updates',
          prompt: 'Trace `wallet` step by step and predict the final output:',
          code: 'let wallet = 100;\nwallet += 50;\nwallet -= 30;\nwallet *= 2;\nconsole.log(wallet);',
          expectedOutput: '240',
          hint: 'Apply each update in order: 100 -> +50 -> -30 -> *2.',
          explanation:
            'Start at 100. `+= 50` makes it 150. `-= 30` makes it 120. `*= 2` doubles 120 to 240.',
        },
        {
          id: 't6-find-error',
          type: 'find-error',
          title: 'Fix the Reversed += Operator',
          prompt:
            'The developer wanted to add 5 to `level` (printing 6), but wrote `=+` instead of `+=`. Fix the bug!',
          buggyCode: 'let level = 1;\nlevel =+ 5;\nconsole.log(level);',
          sampleSolution: 'let level = 1;\nlevel += 5;\nconsole.log(level);',
          testCases: [
            {
              type: 'logs',
              expected: '6',
              description: 'Prints 6 instead of 5',
            },
          ],
          hint: '`level =+ 5` means `level = (+5)` which overwrites 1 with +5! Swap the symbols.',
          explanation:
            '`=+` is NOT an assignment shortcut — it assigns positive 5 (`= +5`), wiping out 1. The compound addition operator is `+=` (`level += 5` -> 6).',
        },
        {
          id: 't6-fill-blank',
          type: 'fill-blank',
          title: 'Build a Greeting & Halve a Number',
          prompt:
            'Use compound assignment operators to append " World" to `msg` and divide `num` by 2.',
          codeTemplate:
            'let msg = "Hello";\nmsg ___0___ " World";\nlet num = 20;\nnum ___1___ 2;\nconsole.log(msg, num);',
          options: ['+=', '/=', '-=', '=='],
          correctAnswers: ['+=', '/='],
          optionFeedback: {
            '==': '`==` compares two values; it does not update a variable.',
            '-=': '`-=` subtracts; you cannot subtract strings or halve 20 to 10 with `-= 2`.',
          },
          hint: '`+=` also joins strings, and `/=` divides and stores the result.',
          explanation:
            '`msg += " World"` turns `msg` into `"Hello World"`, and `num /= 2` sets `num` to `20 / 2 = 10`.',
        },
        {
          id: 't6-write-code',
          type: 'write-code',
          title: 'Game Health Tracker',
          description:
            'Start with `let health = 100;`. The player takes 35 damage (`-=`), finds a +20 potion (`+=`), and then health is doubled (`*=`). Print the final health.',
          requirements: [
            'Start with `let health = 100`',
            'Use `-=` to subtract 35',
            'Use `+=` to add 20',
            'Use `*=` to multiply by 2',
            'Print the final health (170)',
          ],
          exampleOutput: '170',
          starterCode: 'let health = 100;\n// Apply -=, +=, *= and print health\n',
          sampleSolution:
            'let health = 100;\nhealth -= 35;\nhealth += 20;\nhealth *= 2;\nconsole.log(health);',
          testCases: [
            {
              type: 'pattern',
              regex: /-=/,
              description: 'Uses -= operator',
              expectedHint: 'health -= 35',
            },
            {
              type: 'pattern',
              regex: /\+=/,
              description: 'Uses += operator',
              expectedHint: 'health += 20',
            },
            {
              type: 'pattern',
              regex: /\*=/,
              description: 'Uses *= operator',
              expectedHint: 'health *= 2',
            },
            {
              type: 'logs',
              expected: '170',
              description: 'Prints final health 170',
            },
          ],
          hint: '100 - 35 = 65; 65 + 20 = 85; 85 * 2 = 170.',
          explanation:
            'Compound assignment operators keep code concise and readable when updating counters, scores, or totals.',
        },
        {
          id: 't6-explain',
          type: 'explain',
          title: 'How += Works Under the Hood',
          prompt: 'What happens internally when JavaScript runs `price += 10`?',
          code: 'let price = 40;\nprice += 10;\nconsole.log(price);',
          keyConcepts: ['current', 'add', 'store', 'price = price + 10', 'right'],
          options: [
            'It compares whether price equals 10.',
            'It reads the current value of `price` (40), adds 10 to get 50, and stores 50 back into `price`.',
            'It only prints 50 without changing `price`.',
            'It creates a second variable called `price10`.',
          ],
          correctIndex: 1,
          hint: 'Think of `x += y` as an exact shortcut for `x = x + y`.',
          explanation:
            '`price += 10` evaluates the right side with the current value (`40 + 10 = 50`) and assigns that new value back into `price`.',
        },
      ],
    },

    // =========================================================================
    // TOPIC 7: Comparison Operators
    // =========================================================================
    {
      id: 'comparison-operators',
      number: 7,
      title: 'Comparison Operators',
      badge: 'Compare',
      summary:
        'Compare values with ===, !==, >, <, >=, <= and understand why === is safer than ==.',
      cheatSheet: {
        concept:
          'Comparison operators compare two values and ALWAYS return a boolean (`true` or `false`).',
        keyPoints: [
          '=== (Strict Equal): Checks BOTH value AND data type (recommended!).',
          '== (Loose Equal): Converts types behind the scenes ("5" == 5 is true — risky!).',
          '!== (Strict Not Equal): Returns true if value OR type differs.',
          '>, <, >=, <= compare numbers (e.g., age >= 18).',
        ],
        exampleCode: 'console.log(5 === "5");\nconsole.log(5 == "5");\nconsole.log(18 >= 18);',
      },
      questions: [
        {
          id: 't7-predict',
          type: 'predict',
          title: 'Loose vs Strict Equality',
          prompt: 'Predict the boolean outputs of these three comparisons:',
          code: 'console.log(10 == "10");\nconsole.log(10 === "10");\nconsole.log(10 !== "10");',
          expectedOutput: 'true\nfalse\ntrue',
          hint: '== ignores type differences, while === and !== check both value AND type.',
          explanation:
            '`10 == "10"` converts "10" to 10, so it returns `true`. `10 === "10"` sees number vs string and returns `false`. `10 !== "10"` asks "are they NOT strictly equal?" which is `true`.',
        },
        {
          id: 't7-find-error',
          type: 'find-error',
          title: 'Fix Assignment Instead of Comparison',
          prompt:
            'This check should compare whether `pin` strictly equals `1234` and print `false`, but it accidentally overwrites `pin`! Fix it.',
          buggyCode: 'let pin = 9999;\nconsole.log(pin = 1234);',
          sampleSolution: 'let pin = 9999;\nconsole.log(pin === 1234);',
          testCases: [
            {
              type: 'logs',
              expected: 'false',
              description: 'Prints false without overwriting pin',
            },
            {
              type: 'expr',
              expr: 'pin',
              expected: 9999,
              description: 'pin stays 9999',
            },
          ],
          hint: 'One `=` assigns a value; three `===` compares values.',
          explanation:
            'Using single `=` inside `console.log(pin = 1234)` assigned 1234 to `pin` and printed 1234! Replacing `=` with `===` compares them and prints `false`.',
        },
        {
          id: 't7-fill-blank',
          type: 'fill-blank',
          title: 'Check Voting Age & Strict Match',
          prompt:
            'Fill in the blanks so `age` 18 passes the adult check (`true`) and `"5"` is NOT strictly equal to `5` (`true`).',
          codeTemplate: 'let age = 18;\nconsole.log(age ___0___ 18);\nconsole.log("5" ___1___ 5);',
          options: ['>=', '!==', '>', '==='],
          correctAnswers: ['>=', '!=='],
          optionFeedback: {
            '>': '18 > 18 is false because 18 is equal to 18, not strictly greater!',
            '===': '"5" === 5 is false because string !== number.',
          },
          hint: '18 should be included as adult ("greater than or equal to").',
          explanation:
            '`18 >= 18` is `true` because it includes 18. `"5" !== 5` is `true` because their types (string vs number) do not match.',
        },
        {
          id: 't7-write-code',
          type: 'write-code',
          title: 'Pass Mark & Exact Match Checker',
          description:
            'Given `let marks = 40;` and `let passMark = 40;`, print `true` if `marks` is greater than or equal to `passMark`, and on line 2 print the strict comparison of `marks === "40"`.',
          requirements: [
            'Keep `let marks = 40;` and `let passMark = 40;`',
            'Line 1: Print `marks >= passMark` (`true`)',
            'Line 2: Print `marks === "40"` (`false`)',
          ],
          exampleOutput: 'true\nfalse',
          starterCode: 'let marks = 40;\nlet passMark = 40;\n// Print both comparison results\n',
          sampleSolution:
            'let marks = 40;\nlet passMark = 40;\nconsole.log(marks >= passMark);\nconsole.log(marks === "40");',
          testCases: [
            {
              type: 'logs',
              expected: ['true', 'false'],
              description: 'Prints true then false',
            },
          ],
          hint: 'Use `>=` for the first console.log and `===` for the second.',
          explanation:
            '`40 >= 40` evaluates to `true`, while `40 === "40"` evaluates to `false` because 40 is a number and "40" is a string.',
        },
        {
          id: 't7-explain',
          type: 'explain',
          title: 'Why Developers Prefer === Over ==',
          prompt: 'Why do professional JavaScript developers recommend `===` instead of `==`?',
          code: 'console.log(0 == false);\nconsole.log(0 === false);',
          keyConcepts: ['type', 'coercion', 'bug', 'strict', 'safe'],
          options: [
            '`==` is slower by 10 seconds.',
            '`==` silently converts types (e.g. 0 == false is true), which causes hidden bugs; `===` checks both value and type cleanly.',
            '`===` only works on numbers, whereas `==` only works on strings.',
            '`==` cannot be used inside `if` statements.',
          ],
          correctIndex: 1,
          hint: 'Notice how `0 == false` returns `true` even though 0 is a number and false is a boolean.',
          explanation:
            'Loose equality `==` performs implicit type coercion (`0` becomes `false`, `""` becomes `false`, `"5"` becomes `5`), leading to surprising bugs. Strict equality `===` avoids coercion completely.',
        },
      ],
    },
  ];
});
