// NeetCode 75 / 150 / 250 catalog.
//
// catalog.json holds all 250 problems (Blind 75 subset of NeetCode 150
// subset of NeetCode 250) with original, detailed statements, 3 examples,
// hints, starter code, and list membership in `lists`. Statements are
// written in our own words; each problem links to LeetCode for reference.
//
// The original 25 workspace problems keep their ids (so saved progress,
// notes, code, and sketches survive) and their real in-browser tests via
// CORE below. New catalog problems have no built-in tests yet; the UI
// says so and points at the examples / LeetCode sync instead.
import catalog from "./catalog.json";

export const PATTERNS = [
  "Arrays & Hashing",
  "Two Pointers",
  "Sliding Window",
  "Stack",
  "Binary Search",
  "Linked List",
  "Trees",
  "Heap / Priority Queue",
  "Backtracking",
  "Tries",
  "Graphs",
  "Advanced Graphs",
  "1-D Dynamic Programming",
  "2-D Dynamic Programming",
  "Greedy",
  "Intervals",
  "Math & Geometry",
  "Bit Manipulation"
];

export const LISTS = [
  { value: 75, label: "NeetCode 75" },
  { value: 150, label: "NeetCode 150" },
  { value: 250, label: "NeetCode 250" },
];

// slug -> legacy id + tested function signature + real tests.
const CORE = {
  "two-sum": {
    "id": "two-sum",
    "functionName": "twoSum",
    "starter": "function twoSum(nums, target) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          [
            2,
            7,
            11,
            15
          ],
          9
        ],
        "expected": [
          0,
          1
        ]
      },
      {
        "args": [
          [
            3,
            2,
            4
          ],
          6
        ],
        "expected": [
          1,
          2
        ]
      },
      {
        "args": [
          [
            3,
            3
          ],
          6
        ],
        "expected": [
          0,
          1
        ]
      }
    ]
  },
  "contains-duplicate": {
    "id": "contains-duplicate",
    "functionName": "containsDuplicate",
    "starter": "function containsDuplicate(nums) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          [
            1,
            2,
            3,
            1
          ]
        ],
        "expected": true
      },
      {
        "args": [
          [
            1,
            2,
            3,
            4
          ]
        ],
        "expected": false
      },
      {
        "args": [
          []
        ],
        "expected": false
      }
    ]
  },
  "valid-anagram": {
    "id": "valid-anagram",
    "functionName": "isAnagram",
    "starter": "function isAnagram(s, t) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          "listen",
          "silent"
        ],
        "expected": true
      },
      {
        "args": [
          "rat",
          "car"
        ],
        "expected": false
      },
      {
        "args": [
          "aacc",
          "ccac"
        ],
        "expected": false
      }
    ]
  },
  "group-anagrams": {
    "id": "group-anagrams",
    "functionName": "groupAnagrams",
    "starter": "function groupAnagrams(words) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          [
            "eat",
            "tea",
            "tan",
            "ate",
            "nat",
            "bat"
          ]
        ],
        "expected": [
          [
            "ate",
            "eat",
            "tea"
          ],
          [
            "bat"
          ],
          [
            "nat",
            "tan"
          ]
        ]
      },
      {
        "args": [
          [
            ""
          ]
        ],
        "expected": [
          [
            ""
          ]
        ]
      },
      {
        "args": [
          [
            "a"
          ]
        ],
        "expected": [
          [
            "a"
          ]
        ]
      }
    ]
  },
  "top-k-frequent-elements": {
    "id": "top-k-frequent",
    "functionName": "topKFrequent",
    "starter": "function topKFrequent(nums, k) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          [
            1,
            1,
            1,
            2,
            2,
            3
          ],
          2
        ],
        "expected": [
          1,
          2
        ]
      },
      {
        "args": [
          [
            1
          ],
          1
        ],
        "expected": [
          1
        ]
      },
      {
        "args": [
          [
            4,
            4,
            5,
            5,
            5,
            6
          ],
          2
        ],
        "expected": [
          4,
          5
        ]
      }
    ]
  },
  "valid-palindrome": {
    "id": "valid-palindrome",
    "functionName": "isPalindrome",
    "starter": "function isPalindrome(s) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          "A man, a plan, a canal: Panama"
        ],
        "expected": true
      },
      {
        "args": [
          "race a car"
        ],
        "expected": false
      },
      {
        "args": [
          " "
        ],
        "expected": true
      }
    ]
  },
  "two-sum-ii-input-array-is-sorted": {
    "id": "two-sum-sorted",
    "functionName": "twoSumSorted",
    "starter": "function twoSumSorted(nums, target) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          [
            2,
            7,
            11,
            15
          ],
          9
        ],
        "expected": [
          1,
          2
        ]
      },
      {
        "args": [
          [
            2,
            3,
            4
          ],
          6
        ],
        "expected": [
          1,
          3
        ]
      },
      {
        "args": [
          [
            -1,
            0
          ],
          -1
        ],
        "expected": [
          1,
          2
        ]
      }
    ]
  },
  "container-with-most-water": {
    "id": "container-most-water",
    "functionName": "maxArea",
    "starter": "function maxArea(height) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          [
            1,
            8,
            6,
            2,
            5,
            4,
            8,
            3,
            7
          ]
        ],
        "expected": 49
      },
      {
        "args": [
          [
            1,
            1
          ]
        ],
        "expected": 1
      },
      {
        "args": [
          [
            4,
            3,
            2,
            1,
            4
          ]
        ],
        "expected": 16
      }
    ]
  },
  "best-time-to-buy-and-sell-stock": {
    "id": "best-time-stock",
    "functionName": "maxProfit",
    "starter": "function maxProfit(prices) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          [
            7,
            1,
            5,
            3,
            6,
            4
          ]
        ],
        "expected": 5
      },
      {
        "args": [
          [
            7,
            6,
            4,
            3,
            1
          ]
        ],
        "expected": 0
      },
      {
        "args": [
          [
            2,
            4,
            1
          ]
        ],
        "expected": 2
      }
    ]
  },
  "longest-substring-without-repeating-characters": {
    "id": "longest-substring",
    "functionName": "lengthOfLongestSubstring",
    "starter": "function lengthOfLongestSubstring(s) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          "abcabcbb"
        ],
        "expected": 3
      },
      {
        "args": [
          "bbbbb"
        ],
        "expected": 1
      },
      {
        "args": [
          "pwwkew"
        ],
        "expected": 3
      },
      {
        "args": [
          ""
        ],
        "expected": 0
      }
    ]
  },
  "longest-repeating-character-replacement": {
    "id": "character-replacement",
    "functionName": "characterReplacement",
    "starter": "function characterReplacement(s, k) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          "ABAB",
          2
        ],
        "expected": 4
      },
      {
        "args": [
          "AABABBA",
          1
        ],
        "expected": 4
      },
      {
        "args": [
          "AAAA",
          0
        ],
        "expected": 4
      }
    ]
  },
  "valid-parentheses": {
    "id": "valid-parentheses",
    "functionName": "isValidParentheses",
    "starter": "function isValidParentheses(s) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          "()[]{}"
        ],
        "expected": true
      },
      {
        "args": [
          "(]"
        ],
        "expected": false
      },
      {
        "args": [
          "([)]"
        ],
        "expected": false
      },
      {
        "args": [
          "{[]}"
        ],
        "expected": true
      }
    ]
  },
  "evaluate-reverse-polish-notation": {
    "id": "evaluate-rpn",
    "functionName": "evalRPN",
    "starter": "function evalRPN(tokens) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          [
            "2",
            "1",
            "+",
            "3",
            "*"
          ]
        ],
        "expected": 9
      },
      {
        "args": [
          [
            "4",
            "13",
            "5",
            "/",
            "+"
          ]
        ],
        "expected": 6
      },
      {
        "args": [
          [
            "10",
            "6",
            "9",
            "3",
            "+",
            "-11",
            "*",
            "/",
            "*",
            "17",
            "+",
            "5",
            "+"
          ]
        ],
        "expected": 22
      }
    ]
  },
  "daily-temperatures": {
    "id": "daily-temperatures",
    "functionName": "dailyTemperatures",
    "starter": "function dailyTemperatures(temperatures) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          [
            73,
            74,
            75,
            71,
            69,
            72,
            76,
            73
          ]
        ],
        "expected": [
          1,
          1,
          4,
          2,
          1,
          1,
          0,
          0
        ]
      },
      {
        "args": [
          [
            30,
            40,
            50,
            60
          ]
        ],
        "expected": [
          1,
          1,
          1,
          0
        ]
      },
      {
        "args": [
          [
            30,
            60,
            90
          ]
        ],
        "expected": [
          1,
          1,
          0
        ]
      }
    ]
  },
  "binary-search": {
    "id": "binary-search",
    "functionName": "binarySearch",
    "starter": "function binarySearch(nums, target) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          [
            -1,
            0,
            3,
            5,
            9,
            12
          ],
          9
        ],
        "expected": 4
      },
      {
        "args": [
          [
            -1,
            0,
            3,
            5,
            9,
            12
          ],
          2
        ],
        "expected": -1
      },
      {
        "args": [
          [
            5
          ],
          5
        ],
        "expected": 0
      }
    ]
  },
  "search-in-rotated-sorted-array": {
    "id": "search-rotated",
    "functionName": "searchRotated",
    "starter": "function searchRotated(nums, target) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          [
            4,
            5,
            6,
            7,
            0,
            1,
            2
          ],
          0
        ],
        "expected": 4
      },
      {
        "args": [
          [
            4,
            5,
            6,
            7,
            0,
            1,
            2
          ],
          3
        ],
        "expected": -1
      },
      {
        "args": [
          [
            1
          ],
          0
        ],
        "expected": -1
      }
    ]
  },
  "koko-eating-bananas": {
    "id": "koko-bananas",
    "functionName": "minEatingSpeed",
    "starter": "function minEatingSpeed(piles, h) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          [
            3,
            6,
            7,
            11
          ],
          8
        ],
        "expected": 4
      },
      {
        "args": [
          [
            30,
            11,
            23,
            4,
            20
          ],
          5
        ],
        "expected": 30
      },
      {
        "args": [
          [
            30,
            11,
            23,
            4,
            20
          ],
          6
        ],
        "expected": 23
      }
    ]
  },
  "reverse-linked-list": {
    "id": "reverse-linked-list",
    "functionName": "reverseListValues",
    "starter": "function reverseListValues(values) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          [
            1,
            2,
            3,
            4,
            5
          ]
        ],
        "expected": [
          5,
          4,
          3,
          2,
          1
        ]
      },
      {
        "args": [
          [
            1,
            2
          ]
        ],
        "expected": [
          2,
          1
        ]
      },
      {
        "args": [
          []
        ],
        "expected": []
      }
    ]
  },
  "merge-two-sorted-lists": {
    "id": "merge-two-lists",
    "functionName": "mergeTwoLists",
    "starter": "function mergeTwoLists(a, b) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          [
            1,
            2,
            4
          ],
          [
            1,
            3,
            4
          ]
        ],
        "expected": [
          1,
          1,
          2,
          3,
          4,
          4
        ]
      },
      {
        "args": [
          [],
          []
        ],
        "expected": []
      },
      {
        "args": [
          [],
          [
            0
          ]
        ],
        "expected": [
          0
        ]
      }
    ]
  },
  "linked-list-cycle": {
    "id": "linked-list-cycle",
    "functionName": "hasCycle",
    "starter": "function hasCycle(values, pos) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          [
            3,
            2,
            0,
            -4
          ],
          1
        ],
        "expected": true
      },
      {
        "args": [
          [
            1,
            2
          ],
          0
        ],
        "expected": true
      },
      {
        "args": [
          [
            1
          ],
          -1
        ],
        "expected": false
      }
    ]
  },
  "maximum-depth-of-binary-tree": {
    "id": "max-depth-tree",
    "functionName": "maxDepth",
    "starter": "function maxDepth(root) {\n  // root is a level-order array with nulls\n}",
    "tests": [
      {
        "args": [
          [
            3,
            9,
            20,
            null,
            null,
            15,
            7
          ]
        ],
        "expected": 3
      },
      {
        "args": [
          [
            1,
            null,
            2
          ]
        ],
        "expected": 2
      },
      {
        "args": [
          []
        ],
        "expected": 0
      }
    ]
  },
  "invert-binary-tree": {
    "id": "invert-tree",
    "functionName": "invertTree",
    "starter": "function invertTree(root) {\n  // root is a level-order array with nulls\n}",
    "tests": [
      {
        "args": [
          [
            4,
            2,
            7,
            1,
            3,
            6,
            9
          ]
        ],
        "expected": [
          4,
          7,
          2,
          9,
          6,
          3,
          1
        ]
      },
      {
        "args": [
          [
            2,
            1,
            3
          ]
        ],
        "expected": [
          2,
          3,
          1
        ]
      },
      {
        "args": [
          []
        ],
        "expected": []
      }
    ]
  },
  "validate-binary-search-tree": {
    "id": "validate-bst",
    "functionName": "isValidBST",
    "starter": "function isValidBST(root) {\n  // root is a level-order array with nulls\n}",
    "tests": [
      {
        "args": [
          [
            2,
            1,
            3
          ]
        ],
        "expected": true
      },
      {
        "args": [
          [
            5,
            1,
            4,
            null,
            null,
            3,
            6
          ]
        ],
        "expected": false
      },
      {
        "args": [
          [
            5,
            4,
            6,
            null,
            null,
            3,
            7
          ]
        ],
        "expected": false
      }
    ]
  },
  "climbing-stairs": {
    "id": "climbing-stairs",
    "functionName": "climbStairs",
    "starter": "function climbStairs(n) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          2
        ],
        "expected": 2
      },
      {
        "args": [
          3
        ],
        "expected": 3
      },
      {
        "args": [
          5
        ],
        "expected": 8
      }
    ]
  },
  "coin-change": {
    "id": "coin-change",
    "functionName": "coinChange",
    "starter": "function coinChange(coins, amount) {\n  // your code here\n}",
    "tests": [
      {
        "args": [
          [
            1,
            2,
            5
          ],
          11
        ],
        "expected": 3
      },
      {
        "args": [
          [
            2
          ],
          3
        ],
        "expected": -1
      },
      {
        "args": [
          [
            1
          ],
          0
        ],
        "expected": 0
      }
    ]
  }
};

export const PROBLEMS = catalog.map((problem) => {
  const core = CORE[problem.leetcodeSlug];
  return {
    ...problem,
    id: core?.id || problem.id,
    functionName: core?.functionName || problem.functionName,
    starter: core?.starter || problem.starter,
    tests: core?.tests || [],
  };
});

export const getProblem = (id) => PROBLEMS.find((problem) => problem.id === id);

export const problemsForList = (list) =>
  PROBLEMS.filter((problem) => problem.lists.includes(list));
