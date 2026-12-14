/* global module */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.QuizMasterHomework = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  return [
    // TOPIC 1: What is JavaScript?
    {
      id: 'hw-t1-a',
      topicNumber: 1,
      topicTitle: 'What is JavaScript?',
      level: 'Core',
      title: 'Welcome Banner Printer',
      scenario:
        'You are creating a startup terminal greeting for a student portal. Write a JavaScript program from scratch on your laptop that prints a 3-line welcome receipt to the console.',
      requirements: [
        'Create a file named welcome.js on your laptop.',
        'Line 1: Print "=== Student Portal ==="',
        'Line 2: Print your full name.',
        'Line 3: Print "Status: Ready to Code!"',
      ],
      sampleInput: 'No input variables required',
      expectedOutput: '=== Student Portal ===\nArun Kumar\nStatus: Ready to Code!',
    },
    {
      id: 'hw-t1-b',
      topicNumber: 1,
      topicTitle: 'What is JavaScript?',
      level: 'Challenge',
      title: 'Daily Agenda Console Card',
      scenario:
        'Display your daily study schedule in the console using separate statements so each task prints in exact top-to-bottom order.',
      requirements: [
        'Print a header line: "Today Study Plan"',
        'Print 3 numbered tasks on separate lines.',
        'Print the total number of study hours (as a number, not inside quotes) on the last line.',
      ],
      sampleInput: 'No input variables required',
      expectedOutput:
        'Today Study Plan\n1. Revise Variables\n2. Practice Loops\n3. Show Output to Tutor\n2',
    },

    // TOPIC 2: Variables
    {
      id: 'hw-t2-a',
      topicNumber: 2,
      topicTitle: 'Variables',
      level: 'Core',
      title: 'Coffee Shop Order Label',
      scenario:
        'A cafe billing app stores the customer name, drink name, and cup price in variables before printing a formatted order slip.',
      requirements: [
        'Create variables: customerName, drinkName, and price.',
        'Print a single formatted summary line using those variables.',
        'Update drinkName and price to a new item and print the updated order line.',
      ],
      sampleInput: 'customerName = "Karthik", drinkName = "Filter Coffee", price = 40',
      expectedOutput:
        'Order for Karthik: Filter Coffee - Rs.40\nUpdated Order for Karthik: Cold Coffee - Rs.90',
    },
    {
      id: 'hw-t2-b',
      topicNumber: 2,
      topicTitle: 'Variables',
      level: 'Challenge',
      title: 'Seat Swap Between Two Passengers',
      scenario:
        'Two train passengers, seatA ("Ravi") and seatB ("Meena"), want to exchange their seats. Swap the values stored in seatA and seatB using a third variable.',
      requirements: [
        'Declare seatA = "Ravi" and seatB = "Meena".',
        'Print both seats before swapping.',
        'Use a temporary variable (temp) to swap their values without typing the names again.',
        'Print both seats after swapping.',
      ],
      sampleInput: 'seatA = "Ravi", seatB = "Meena"',
      expectedOutput: 'Before: Ravi, Meena\nAfter: Meena, Ravi',
    },

    // TOPIC 3: var, let, const & Scope
    {
      id: 'hw-t3-a',
      topicNumber: 3,
      topicTitle: 'var, let, const & Scope',
      level: 'Core',
      title: 'Restaurant GST & Live Table Bill',
      scenario:
        'In a restaurant billing system, the restaurant name and tax percentage must never change accidentally, while the table bill keeps changing as items are added.',
      requirements: [
        'Declare restaurantName and taxRate using const.',
        'Declare tableBill using let starting at 300, then update it to 550.',
        'Print the restaurant name, tax rate, and updated table bill.',
      ],
      sampleInput: 'restaurantName = "Spice Hub", taxRate = 5, tableBill = 300 -> 550',
      expectedOutput: 'Spice Hub | Tax: 5% | Current Bill: 550',
    },
    {
      id: 'hw-t3-b',
      topicNumber: 3,
      topicTitle: 'var, let, const & Scope',
      level: 'Challenge',
      title: 'VIP Room Block Scope Demo',
      scenario:
        'Demonstrate why let protects inner block data from overwriting outer data in a hotel system.',
      requirements: [
        'Outside an if (true) block, declare let roomStatus = "Public Lobby".',
        'Inside an if (true) block, declare a block-scoped let roomStatus = "VIP Lounge" and print it.',
        'After the block ends, print roomStatus again to prove the outer value stayed safe.',
      ],
      sampleInput: 'Outer: "Public Lobby", Inner: "VIP Lounge"',
      expectedOutput: 'Inside block: VIP Lounge\nOutside block: Public Lobby',
    },

    // TOPIC 4: Data Types
    {
      id: 'hw-t4-a',
      topicNumber: 4,
      topicTitle: 'Data Types',
      level: 'Core',
      title: 'User Profile Type Inspector',
      scenario:
        'Before saving a form to a database, a developer prints both the value and its JavaScript data type for every field.',
      requirements: [
        'Create 5 variables: fullName (string), age (number), isVerified (boolean), middleName (undefined), and couponCode (null).',
        'Print each variable name, its value, and its typeof result.',
      ],
      sampleInput: 'fullName = "Divya", age = 22, isVerified = true',
      expectedOutput:
        'fullName: Divya -> string\nage: 22 -> number\nisVerified: true -> boolean\nmiddleName: undefined -> undefined\ncouponCode: null -> object',
    },
    {
      id: 'hw-t4-b',
      topicNumber: 4,
      topicTitle: 'Data Types',
      level: 'Challenge',
      title: 'Fix the String vs Number Price Bug',
      scenario:
        'An e-commerce cart receives itemPrice = "250" (as a string) and deliveryFee = 50 (as a number). Show what happens when you add them directly vs converting itemPrice to a Number first.',
      requirements: [
        'Declare let itemPrice = "250"; and let deliveryFee = 50;',
        'Log the wrong joined output (itemPrice + deliveryFee) with a label.',
        'Convert itemPrice using Number(itemPrice), add deliveryFee, and log the true numeric total (300) and its typeof.',
      ],
      sampleInput: 'itemPrice = "250", deliveryFee = 50',
      expectedOutput: 'Wrong string join: 25050 (string)\nCorrect numeric total: 300 (number)',
    },

    // TOPIC 5: Arithmetic Operators
    {
      id: 'hw-t5-a',
      topicNumber: 5,
      topicTitle: 'Arithmetic Operators',
      level: 'Core',
      title: 'Grocery Store Bill & Split Pay',
      scenario:
        'Three roommates buy groceries together: 2 kg rice at Rs.60/kg, 3 liters milk at Rs.45/liter, and snacks for Rs.95. Calculate the total bill and each person share.',
      requirements: [
        'Use arithmetic operators (*, +, /) to compute totalBill and perPersonShare.',
        'Print both values clearly labeled in the console.',
      ],
      sampleInput: 'rice = 2 * 60, milk = 3 * 45, snacks = 95, friends = 3',
      expectedOutput: 'Total Bill: 350\nEach Person Pays: 116.66666666666667',
    },
    {
      id: 'hw-t5-b',
      topicNumber: 5,
      topicTitle: 'Arithmetic Operators',
      level: 'Challenge',
      title: 'Chocolate Box Remainder Calculator',
      scenario:
        'A factory packs 12 chocolates per box. Given 100 chocolates, calculate how many full boxes can be packed and how many leftover chocolates remain.',
      requirements: [
        'Store totalChocolates = 100 and perBox = 12.',
        'Calculate leftover chocolates using the modulo (%) operator.',
        'Calculate full boxes using (totalChocolates - leftover) / perBox.',
        'Print both Full Boxes and Leftover Chocolates.',
      ],
      sampleInput: 'totalChocolates = 100, perBox = 12',
      expectedOutput: 'Full Boxes: 8\nLeftover Chocolates: 4',
    },

    // TOPIC 6: Assignment Operators
    {
      id: 'hw-t6-a',
      topicNumber: 6,
      topicTitle: 'Assignment Operators',
      level: 'Core',
      title: 'Mobile Wallet Transaction Log',
      scenario:
        'Simulate a digital wallet starting with Rs.500 as the user receives cashback, pays for lunch, and splits a cab fare.',
      requirements: [
        'Start with let balance = 500;',
        'Add Rs.150 cashback using += and print balance.',
        'Pay Rs.220 for lunch using -= and print balance.',
        'Halve the remaining balance using /= 2 and print final balance.',
      ],
      sampleInput: 'Start: 500 -> +150 -> -220 -> /2',
      expectedOutput: 'After cashback: 650\nAfter lunch: 430\nFinal balance: 215',
    },
    {
      id: 'hw-t6-b',
      topicNumber: 6,
      topicTitle: 'Assignment Operators',
      level: 'Challenge',
      title: 'RPG Player Score Multiplier',
      scenario:
        'Track a game player score across 4 events using ONLY compound assignment operators (+=, -=, *=, %=).',
      requirements: [
        'Start with let score = 20;',
        'Defeat boss: add 80 (+=)',
        'Hit trap: subtract 15 (-=)',
        'Double XP round: multiply by 2 (*=)',
        'Print the final score after all updates.',
      ],
      sampleInput: 'Start: 20 -> +80 -> -15 -> *2',
      expectedOutput: 'Final Player Score: 170',
    },

    // TOPIC 7: Comparison Operators
    {
      id: 'hw-t7-a',
      topicNumber: 7,
      topicTitle: 'Comparison Operators',
      level: 'Core',
      title: 'Roller Coaster Height & Age Check',
      scenario:
        'An amusement park ride requires a rider to be at least 12 years old and at least 140 cm tall. Print boolean checks for a visitor.',
      requirements: [
        'Declare let age = 12; and let heightCm = 138;',
        'Compute let isOldEnough = age >= 12;',
        'Compute let isTallEnough = heightCm >= 140;',
        'Print both results to the console.',
      ],
      sampleInput: 'age = 12, heightCm = 138',
      expectedOutput: 'Age OK: true\nHeight OK: false',
    },
    {
      id: 'hw-t7-b',
      topicNumber: 7,
      topicTitle: 'Comparison Operators',
      level: 'Challenge',
      title: 'Strict OTP Security Verification',
      scenario:
        'A user types OTP "0451" from a text input, while the server expects numeric 451. Show why strict equality (===) prevents false matches.',
      requirements: [
        'Declare const enteredOtp = "0451"; and const expectedOtp = 451;',
        'Print the result of enteredOtp == expectedOtp (loose check).',
        'Print the result of enteredOtp === expectedOtp (strict check).',
        'Print whether they are strictly different using !==.',
      ],
      sampleInput: 'enteredOtp = "0451", expectedOtp = 451',
      expectedOutput: 'Loose (==): true\nStrict (===): false\nNot Equal (!==): true',
    },

    // TOPIC 8: Logical Operators
    {
      id: 'hw-t8-a',
      topicNumber: 8,
      topicTitle: 'Logical Operators',
      level: 'Core',
      title: 'Exam Hall Entry Gate',
      scenario:
        'A student can enter the exam hall ONLY if they have their hall ticket AND their college ID card, AND they are NOT late.',
      requirements: [
        'Declare booleans: hasHallTicket = true, hasIdCard = true, isLate = false.',
        'Use && and ! to compute let canEnter = ...;',
        'Print canEnter, then test changing hasIdCard = false and log again.',
      ],
      sampleInput: 'hasHallTicket = true, hasIdCard = true, isLate = false',
      expectedOutput: 'Allowed to enter: true\nWithout ID card: false',
    },
    {
      id: 'hw-t8-b',
      topicNumber: 8,
      topicTitle: 'Logical Operators',
      level: 'Challenge',
      title: 'Free Delivery Eligibility Rule',
      scenario:
        'An online store gives free delivery if cartTotal >= 499 OR the user is a Prime member, provided their address is NOT out of zone.',
      requirements: [
        'Declare cartTotal = 320, isPrime = true, isOutOfZone = false.',
        'Compute let getsFreeDelivery = (cartTotal >= 499 || isPrime) && !isOutOfZone;',
        'Print getsFreeDelivery and test with isPrime = false as well.',
      ],
      sampleInput: 'cartTotal = 320, isPrime = true, isOutOfZone = false',
      expectedOutput: 'Free Delivery (Prime): true\nFree Delivery (Non-Prime): false',
    },

    // TOPIC 9: Comments
    {
      id: 'hw-t9-a',
      topicNumber: 9,
      topicTitle: 'Comments',
      level: 'Core',
      title: 'Documented Salary Slip Script',
      scenario:
        'Write a clean salary calculation script where every business rule is explained with meaningful comments for future teammates.',
      requirements: [
        'Start with a multi-line comment (/* ... */) listing File Name, Author, and Purpose.',
        'Declare basicSalary = 30000 and bonus = 4500.',
        'Add single-line comments (//) explaining WHY each deduction or bonus exists (not just repeating variable names).',
        'Calculate netSalary = basicSalary + bonus - 2000 and print it.',
      ],
      sampleInput: 'basicSalary = 30000, bonus = 4500, tax = 2000',
      expectedOutput: 'Net Monthly Salary: 32500',
    },
    {
      id: 'hw-t9-b',
      topicNumber: 9,
      topicTitle: 'Comments',
      level: 'Challenge',
      title: 'Comment-Out Debugging Exercise',
      scenario:
        'Copy a broken shipping fee snippet that resets total to 0, disable only the buggy line using a comment instead of deleting it, and add a // BUG note explaining why.',
      requirements: [
        'Start with total = 899, buggy line total = 0;, and tax = 50.',
        'Comment out total = 0; with a clear explanation comment.',
        'Print final total = 949.',
      ],
      sampleInput: 'total = 899, tax = 50',
      expectedOutput: 'Final Checkout Total: 949',
    },

    // TOPIC 10: Functions
    {
      id: 'hw-t10-a',
      topicNumber: 10,
      topicTitle: 'Functions',
      level: 'Core',
      title: 'BMI & Currency Converter Functions',
      scenario:
        'Build a reusable function convertUsdToInr(usdAmount) that converts US Dollars to Indian Rupees using a fixed rate of 84.',
      requirements: [
        'Define function convertUsdToInr(usdAmount) that returns usdAmount * 84.',
        'Do NOT hardcode console.log inside the function — use return.',
        'Call the function 3 times with 10, 25, and 100 and print the returned values.',
      ],
      sampleInput: 'convertUsdToInr(10), convertUsdToInr(25), convertUsdToInr(100)',
      expectedOutput: '840\n2100\n8400',
    },
    {
      id: 'hw-t10-b',
      topicNumber: 10,
      topicTitle: 'Functions',
      level: 'Challenge',
      title: 'Ride Fare Estimator Function',
      scenario:
        'A cab app charges a base fare of Rs.40 plus Rs.15 per kilometer. Write a function calculateCabFare(km) that returns the total fare.',
      requirements: [
        'Define function calculateCabFare(km) returning 40 + (km * 15).',
        'Test it with 4 km and 12 km and print formatted output for both rides.',
      ],
      sampleInput: 'calculateCabFare(4), calculateCabFare(12)',
      expectedOutput: '4 km ride: Rs.100\n12 km ride: Rs.220',
    },

    // TOPIC 11: If Else
    {
      id: 'hw-t11-a',
      topicNumber: 11,
      topicTitle: 'If Else',
      level: 'Core',
      title: 'Student Grade Evaluator',
      scenario:
        'Create a function getGrade(marks) that converts numeric marks (0 to 100) into a college grade.',
      requirements: [
        'If marks < 0 or marks > 100 -> return "Invalid Marks"',
        '90 to 100 -> return "Grade A"',
        '75 to 89 -> return "Grade B"',
        '50 to 74 -> return "Grade C"',
        'Below 50 -> return "Needs Improvement"',
        'Test with 95, 78, 42, and 105.',
      ],
      sampleInput: 'getGrade(95), getGrade(78), getGrade(42), getGrade(105)',
      expectedOutput: 'Grade A\nGrade B\nNeeds Improvement\nInvalid Marks',
    },
    {
      id: 'hw-t11-b',
      topicNumber: 11,
      topicTitle: 'If Else',
      level: 'Challenge',
      title: 'Electricity Bill Slab Calculator',
      scenario:
        'Write a function calculateEB(units) using tiered electricity rates: first 100 units are Free (Rs.0); units 101-300 cost Rs.4/unit; units above 300 cost Rs.6/unit.',
      requirements: [
        'Handle negative units by returning "Invalid Units".',
        'Calculate exact tiered cost using if / else if / else.',
        'Test with 80 units, 250 units, and 400 units and print all 3 results.',
      ],
      sampleInput: 'calculateEB(80), calculateEB(250), calculateEB(400)',
      expectedOutput: '80 units: Rs.0\n250 units: Rs.600\n400 units: Rs.1400',
    },

    // TOPIC 12: For Loop
    {
      id: 'hw-t12-a',
      topicNumber: 12,
      topicTitle: 'For Loop',
      level: 'Core',
      title: 'Multiplication Table Generator',
      scenario:
        'Write a function printTable(num) that prints the multiplication table of any number from 1 up to 10.',
      requirements: [
        'Use a for loop running from i = 1 to i <= 10.',
        'Print each line in the format: "7 x 1 = 7".',
        'Call printTable(7) and show the full output.',
      ],
      sampleInput: 'printTable(7)',
      expectedOutput: '7 x 1 = 7\n7 x 2 = 14\n...\n7 x 10 = 70',
    },
    {
      id: 'hw-t12-b',
      topicNumber: 12,
      topicTitle: 'For Loop',
      level: 'Challenge',
      title: 'Savings Goal Accumulator',
      scenario:
        'A student saves Rs.100 in Week 1, Rs.200 in Week 2, Rs.300 in Week 3, increasing by Rs.100 each week. Write a loop to compute total savings after N weeks.',
      requirements: [
        'Define function totalSavings(weeks).',
        'Use a for loop from week = 1 to weeks, adding week * 100 to a total variable.',
        'Print weekly progress inside the loop and return the final total.',
        'Test with totalSavings(5).',
      ],
      sampleInput: 'totalSavings(5)',
      expectedOutput:
        'Week 1 Saved: 100 | Total: 100\nWeek 2 Saved: 200 | Total: 300\nWeek 3 Saved: 300 | Total: 600\nWeek 4 Saved: 400 | Total: 1000\nWeek 5 Saved: 500 | Total: 1500',
    },
  ];
});
