// Original blog content for CodeTogether. Plain-text paragraphs; the UI renders sections and lists.
export const BLOG_POSTS = [
  {
    slug: "neetcode-150-roadmap-guide",
    title: "NeetCode 150 Roadmap Guide: How to Use the Pattern Order",
    description: "Use the NeetCode 150 roadmap in pattern order, plan 90 days of practice, revise deliberately, and turn solved problems into interview-ready skills.",
    keywords: ["neetcode 150", "neetcode roadmap", "leetcode patterns", "dsa roadmap", "coding interview preparation"],
    date: "2026-12-19",
    excerpt: "The NeetCode 150 works best when you treat it as a pattern curriculum, not a checklist to race through. Here is a practical order and a 90-day rhythm.",
    readingMinutes: 4,
    tags: ["NeetCode 150", "Roadmap", "Interview Prep"],
    sections: [
      {
        heading: "Why pattern order beats random practice",
        paragraphs: [
          "Most people do not struggle in coding interviews because they have never seen a hard problem. They struggle because they cannot recognise what kind of problem they are looking at quickly enough. The NeetCode 150 is useful precisely because it groups questions by pattern, so each new problem reinforces a way of thinking you have just practised instead of forcing you to start from zero.",
          "Working in pattern order also makes gaps visible. If arrays and hashing feel comfortable but trees keep tripping you up, that is useful information. Random LeetCode practice hides that signal behind novelty, while a roadmap turns your progress into a map you can actually act on when time is limited."
        ]
      },
      {
        heading: "A sensible order to follow",
        paragraphs: [
          "Start with arrays and hashing, two pointers, and sliding window, because those ideas appear everywhere and build confidence early. Move next to stack, binary search, and linked lists, which teach you to manage state and pointers carefully. Trees, tries, and heap problems come after that, since they combine recursion with the data structures you already know.",
          "Save backtracking, graphs, dynamic programming, greedy, intervals, and bit manipulation for the later stretch. They are not less important, but they lean on earlier skills. Dynamic programming, for example, is far less mysterious once recursion, memoisation, and careful state definition already feel routine from tree and backtracking work."
        ],
        list: [
          "Foundation: arrays and hashing, two pointers, sliding window, stack",
          "Core structures: binary search, linked lists, trees, tries, heap",
          "Search and optimisation: backtracking, graphs, advanced graphs",
          "Finishing stretch: dynamic programming, greedy, intervals, math and bit manipulation"
        ]
      },
      {
        heading: "A realistic 90-day plan",
        paragraphs: [
          "Ninety days is enough for the NeetCode 150 if you protect consistency over intensity. Aim for two problems on most days, which leaves room for review days, missed days, and the occasional problem that deserves a second attempt. Trying to clear five new problems daily usually produces shallow recognition that fades within a week.",
          "A simple weekly rhythm helps. Spend five days learning new problems inside one or two patterns, one day revisiting problems you marked as shaky, and one day resting or doing a timed mixed set. That mixed set matters, because interviews do not announce the pattern in advance, and you need practice choosing an approach without a label."
        ],
        list: [
          "Days 1 to 30: foundation patterns and core data structures",
          "Days 31 to 60: trees, heaps, backtracking, and graphs",
          "Days 61 to 80: dynamic programming, greedy, intervals, and remaining topics",
          "Days 81 to 90: timed mixed practice and revision of weak patterns"
        ]
      },
      {
        heading: "How to work each problem",
        paragraphs: [
          "Give yourself a genuine attempt before looking at hints, even if that attempt is only clarifying examples and naming a brute-force approach. Then study the intended pattern, close the explanation, and write the solution yourself. Copying code while nodding along creates familiarity, but reconstructing it creates recall, and recall is what you need under pressure.",
          "After solving, write two or three sentences in your own words: what signal pointed to the pattern, what invariant kept the solution correct, and what mistake you almost made. Those notes become far more valuable than the code itself when you revise a month later and cannot remember why a solution worked."
        ]
      },
      {
        heading: "Tracking progress without fooling yourself",
        paragraphs: [
          "A solved tick is not the same as mastery. In CodeTogether you can move problems through Completed, Revision 1, Revision 2, Revision 3, and Mastered, use the NeetCode 75, 150, and 250 selector to see progress per list, and keep notes in your own words beside each problem. LeetCode sync can also bring in work you have already done elsewhere.",
          "Use the visualizer and sketchpad when a pattern feels abstract, especially for trees, graphs, and sliding windows. Drawing the state change often reveals the bug faster than staring at code. If you can explain the pattern out loud, solve a fresh variant, and still recall it after a break, you are ready to move on."
        ]
      }
    ]
  },
  {
    slug: "blind-75-vs-neetcode-150-vs-250",
    title: "Blind 75 vs NeetCode 150 vs NeetCode 250: Which List Should You Choose?",
    description: "Compare Blind 75, NeetCode 150, and NeetCode 250 by time, experience, and interview goals so you pick a LeetCode list you can actually finish.",
    keywords: ["blind 75 vs neetcode 150", "neetcode 250", "blind 75", "leetcode list", "coding interview patterns"],
    date: "2026-12-18",
    excerpt: "Short on time, returning after a break, or aiming for broader coverage? The right list depends less on ambition and more on the calendar in front of you.",
    readingMinutes: 4,
    tags: ["Blind 75", "NeetCode 150", "NeetCode 250"],
    sections: [
      {
        heading: "The short answer",
        paragraphs: [
          "Choose Blind 75 if you have a few weeks, a solid base, and need the highest-value patterns fast. Choose NeetCode 150 if you have roughly two to three months and want balanced coverage for most software engineering interviews. Choose NeetCode 250 if you have a longer runway, enjoy depth, or are targeting roles where broader problem variety is likely.",
          "None of these lists is magic on its own. A smaller list finished with revision beats a larger list skimmed once. The best choice is the one that leaves time to revisit problems, practise explaining your reasoning, and do timed mixed sets before the real interview arrives."
        ]
      },
      {
        heading: "When Blind 75 makes sense",
        paragraphs: [
          "Blind 75 is a focused set covering the patterns that show up again and again: arrays, intervals, dynamic programming, graphs, trees, and more. It suits experienced engineers refreshing after time away, students close to placement season, or anyone whose interview loop is already scheduled. The constraint is a feature, because it forces prioritisation.",
          "The trade-off is depth. With fewer examples per pattern, you may recognise a familiar problem but struggle with an unfamiliar twist. Compensate by revising each problem until you can derive the solution from the pattern signal, and by adding a small number of variants only in your weakest areas."
        ],
        list: [
          "Best for: about three to six weeks of preparation",
          "Strength: fast coverage of essential interview patterns",
          "Risk: less repetition inside each pattern",
          "Fix: schedule revision instead of adding random problems"
        ]
      },
      {
        heading: "When NeetCode 150 is the sweet spot",
        paragraphs: [
          "For most candidates, the NeetCode 150 is the balanced default. It expands on the Blind 75 foundation with more examples per pattern, so the second and third problems in a group teach you how the same idea changes shape. That repetition is where pattern recognition becomes reliable rather than memorised.",
          "A 90-day plan fits this list comfortably at about two problems a day with review built in. If you are learning data structures and algorithms while preparing, that pace also leaves room to study concepts properly instead of treating every problem as an isolated puzzle to survive."
        ]
      },
      {
        heading: "When NeetCode 250 is worth it",
        paragraphs: [
          "The NeetCode 250 adds breadth across the same pattern families, which helps if you have several months, are preparing early, or simply want fewer surprises. Extra problems are especially useful in areas where you feel brittle, such as graphs or dynamic programming, because variety exposes which parts of your understanding are actually general.",
          "The risk is turning preparation into collection. If finishing the list becomes the goal, revision gets squeezed out. Treat the additional hundred problems as a reservoir: complete the 150 core first, then draw from the rest based on weak patterns, company style, and the time remaining before interviews."
        ],
        list: [
          "Best for: three or more months, or early preparation",
          "Strength: broader variants and fewer unfamiliar shapes",
          "Risk: breadth crowding out revision and timed practice",
          "Fix: finish the core first, then expand selectively"
        ]
      },
      {
        heading: "A decision you can revisit",
        paragraphs: [
          "You do not have to commit forever. In CodeTogether the NeetCode 75, 150, and 250 lists nest inside each other, so work on the smaller list counts toward the larger ones. Start with the list that matches your deadline, watch your per-list progress, and expand only when revision shows the foundation is holding.",
          "Reassess every two weeks. If you are consistently solving fresh problems in a pattern and explaining them clearly, move forward. If solved problems keep collapsing on revision, shrink the target and deepen instead. Interview readiness is not a count; it is the ability to think clearly on a problem you have never seen."
        ]
      }
    ]
  },
  {
    slug: "dsa-roadmap-for-beginners",
    title: "DSA Roadmap for Beginners: From First Array to Interview Ready",
    description: "A beginner-friendly DSA roadmap covering data structures, algorithms, LeetCode patterns, a 90-day plan, and revision habits that actually stick.",
    keywords: ["dsa roadmap", "dsa for beginners", "data structures and algorithms", "leetcode for beginners", "coding interview patterns"],
    date: "2026-12-17",
    excerpt: "New to data structures and algorithms? Build foundations in the right order, practise patterns instead of random problems, and revise so it sticks.",
    readingMinutes: 4,
    tags: ["DSA Roadmap", "Beginners", "Interview Prep"],
    sections: [
      {
        heading: "Start with the language you already know",
        paragraphs: [
          "Beginners often delay starting because they think they must first master a particular language. In practice, pick one language you can write comfortably and learn its core tools well: lists or arrays, hash maps, sets, sorting, strings, and basic input and output. Fluency with those basics removes friction from every problem that follows.",
          "You also need a light grip on time and space complexity. You do not need formal proofs on day one, but you should be able to say whether a solution scans the input once, compares every pair, or stores extra data in a hash map, and why that matters as input grows."
        ]
      },
      {
        heading: "Learn structures in a friendly order",
        paragraphs: [
          "Begin with arrays, strings, and hash maps, because they teach indexing, counting, and lookup, which appear in almost every later topic. Then learn stacks, queues, and linked lists to understand order and pointers. After that, trees and heaps introduce hierarchy and priority, and graphs generalise trees into networks of connected nodes.",
          "Pair each structure with a small set of problems rather than reading theory for weeks. Implementing a stack is useful; using one to validate brackets or track the next greater element is what makes the idea memorable. Short, frequent practice beats long, rare study sessions for building intuition."
        ],
        list: [
          "Stage one: arrays, strings, hash maps, sets, sorting",
          "Stage two: two pointers, sliding window, stack, queue, linked lists",
          "Stage three: binary search, trees, heaps, recursion",
          "Stage four: graphs, backtracking, dynamic programming, greedy"
        ]
      },
      {
        heading: "Think in patterns, not problem numbers",
        paragraphs: [
          "Once the basics feel familiar, organise practice by coding interview patterns. Two pointers, sliding window, binary search, breadth-first search, depth-first search, and dynamic programming are reusable shapes of reasoning. When you meet a new problem, your first job is to ask which shape it resembles and what signal gave it away.",
          "This is why curated lists such as Blind 75 and the NeetCode 150 help beginners. They sequence patterns so difficulty grows gradually and each problem teaches something transferable. Random hard problems early on mostly teach frustration, which is a poor curriculum and an even poorer motivator."
        ]
      },
      {
        heading: "A 90-day beginner plan",
        paragraphs: [
          "In the first month, focus on foundations: arrays, hashing, two pointers, sliding window, stack, and binary search, at one or two problems a day. In the second month, add linked lists, trees, heaps, and an introduction to graphs and backtracking. By the third month, dynamic programming and mixed timed practice should feel challenging rather than impossible.",
          "Protect one day each week for revision and one for rest. Revision means re-solving problems you previously needed help with, from a blank editor, and explaining the pattern out loud. If you cannot reconstruct it, that is not failure; it is exactly the information your plan needs."
        ],
        list: [
          "Days 1 to 30: foundations and easy to medium pattern problems",
          "Days 31 to 60: trees, heaps, graphs, and backtracking basics",
          "Days 61 to 90: dynamic programming, mixed sets, and timed practice",
          "Every week: one revision day and one genuine rest day"
        ]
      },
      {
        heading: "Habits that make progress stick",
        paragraphs: [
          "Keep notes in your own words for every problem that taught you something: the signal, the invariant, and the trap. In CodeTogether you can attach those notes to the problem, use the sketchpad and visualizer to draw pointer movement or tree traversals, and move problems through revision stages as your recall improves.",
          "Finally, practise with other people when you can. Explaining a solution in a live room, or asking an AI coach for a hint instead of a full answer, builds the communication skill interviews actually test. Beginners become interview ready not by knowing everything, but by thinking clearly and recovering calmly when stuck."
        ]
      }
    ]
  },
  {
    slug: "leetcode-patterns-cheat-sheet",
    title: "LeetCode Patterns Cheat Sheet: 18 Coding Interview Patterns Explained",
    description: "A practical LeetCode patterns cheat sheet covering 18 coding interview patterns, the signals that reveal them, and how to practise each one well.",
    keywords: ["leetcode patterns", "coding interview patterns", "patterns cheat sheet", "neetcode 150 patterns", "dsa patterns"],
    date: "2026-12-16",
    excerpt: "Eighteen patterns cover most interview problems. Learn the signal for each one, the core move, and the mistake that usually breaks it.",
    readingMinutes: 5,
    tags: ["Patterns", "Cheat Sheet", "LeetCode"],
    sections: [
      {
        heading: "How to use this cheat sheet",
        paragraphs: [
          "A cheat sheet is only useful if it helps you choose an approach under time pressure. For each pattern below, focus on three things: the signal in the problem statement, the core move you repeat, and the invariant that keeps the solution correct. If you can name those three, you can usually rebuild the code.",
          "Do not try to memorise all eighteen patterns in one sitting. Learn a few, solve problems that use them, then return and test whether you can recognise the signal without the heading telling you the answer. Recognition in mixed practice is the real skill interviews measure."
        ]
      },
      {
        heading: "Array, string, and pointer patterns",
        paragraphs: [
          "Arrays and hashing is the foundation: use a hash map or set when you need fast lookup, counting, or remembering what you have seen. Two pointers fits sorted arrays and pair or palindrome style problems, where moving pointers inward or in the same direction avoids nested loops. Sliding window handles contiguous subarrays or substrings with a condition that expands and shrinks.",
          "Stack problems involve matching, nesting, or the next greater or smaller element, where the most recent unresolved item matters most. Intervals problems ask about overlap, merging, or scheduling, and almost always begin with sorting by start time. Greedy problems reward a locally best choice, but only when you can argue that choice never harms the final answer."
        ],
        list: [
          "Arrays and hashing: need lookup, counts, or seen values",
          "Two pointers: sorted data, pairs, or comparing from both ends",
          "Sliding window: contiguous segment with a moving condition",
          "Stack: matching pairs or next greater element",
          "Intervals: overlap, merging, or scheduling after sorting",
          "Greedy: a provably safe local choice at each step"
        ]
      },
      {
        heading: "Search, list, and tree patterns",
        paragraphs: [
          "Binary search is not only for finding a value in a sorted array; it also searches an answer space whenever feasibility changes monotonically. Linked list problems test pointer discipline, especially reversal, cycle detection, and merging. Trees reward recursion: define what a function returns for a subtree, then trust it for children.",
          "Tries store prefixes efficiently for word search and autocomplete style tasks. Heap and priority queue problems ask for the largest, smallest, or kth element repeatedly, or for merging many sorted streams. Backtracking explores choices with pruning, building a candidate, recursing, and undoing the choice when it fails."
        ],
        list: [
          "Binary search: sorted data or a monotonic yes-no condition",
          "Linked lists: reversal, cycles, merging, pointer care",
          "Trees: recursion on subtrees and traversal order",
          "Tries: prefixes, dictionaries, and word matching",
          "Heap: repeated top-k or priority decisions",
          "Backtracking: choose, explore, undo, with pruning"
        ]
      },
      {
        heading: "Graph, DP, and remaining patterns",
        paragraphs: [
          "Graphs split into traversal and shortest path thinking. Breadth-first search finds shortest paths in unweighted graphs and explores level by level; depth-first search is natural for connectivity, cycles, and topological order. Advanced graph problems add weighted edges, union-find, or minimum spanning tree reasoning, so learn plain traversal first.",
          "Dynamic programming appears when a problem has overlapping subproblems and an optimal structure you can build from smaller answers. One-dimensional DP tracks a sequence of states; two-dimensional DP usually compares two strings or fills a grid. Math and geometry problems reward formulas and careful coordinates, while bit manipulation uses XOR, masks, and shifts for compact state tricks."
        ],
        list: [
          "Graphs: BFS for levels, DFS for connectivity and order",
          "Advanced graphs: weighted paths, union-find, spanning trees",
          "1-D DP: state depends on earlier positions in a sequence",
          "2-D DP: grids or comparing two sequences",
          "Math and geometry: formulas, coordinates, careful counting",
          "Bit manipulation: XOR, masks, and single-number tricks"
        ]
      },
      {
        heading: "Turning recognition into readiness",
        paragraphs: [
          "The fastest way to internalise these patterns is grouped practice followed by mixed practice. CodeTogether organises the NeetCode 75, 150, and 250 by pattern, with a visualizer and sketchpad for drawing window movement, tree recursion, or graph traversal before you code. That drawing step is often where the pattern finally clicks.",
          "After each problem, record the signal that should have tipped you off, in your own words, and schedule the problem for revision. A cheat sheet on the wall helps you study; a revision system in your workflow helps you remember. Interviews reward the second far more than the first."
        ]
      }
    ]
  },
  {
    slug: "two-pointers-pattern-guide",
    title: "Two Pointers Pattern Guide: Solve Pair and Palindrome Problems Faster",
    description: "Learn the two pointers pattern for LeetCode: opposite ends, same direction, and fast-slow variants, with signals, invariants, and common mistakes.",
    keywords: ["two pointers pattern", "two pointers leetcode", "coding interview patterns", "dsa patterns", "neetcode patterns"],
    date: "2026-12-15",
    excerpt: "Two pointers turns many nested-loop problems into a single scan. The trick is knowing which variant fits and what each pointer movement proves.",
    readingMinutes: 4,
    tags: ["Two Pointers", "Patterns", "LeetCode"],
    sections: [
      {
        heading: "The idea in one sentence",
        paragraphs: [
          "The two pointers pattern replaces a nested loop with two indices that move through data in a controlled way, using information from each comparison to discard possibilities safely. Instead of checking every pair, you let the structure of the problem, usually sorted order, tell you which side can move.",
          "That word safely is the whole pattern. Every pointer move should come with a reason: this value is too small to pair with anything remaining, or this character cannot match, or this element belongs on the other side of a partition. If you cannot state the reason, you are guessing, and guessing breaks on edge cases."
        ]
      },
      {
        heading: "Variant one: pointers from opposite ends",
        paragraphs: [
          "Opposite-end pointers suit sorted arrays, pair-sum problems, container style problems, and palindrome checks. Start one pointer at each end, compare what they point to, and move the pointer that cannot be part of a better answer. In a sorted pair-sum search, a sum that is too small means the left value is too small for every remaining partner, so the left pointer moves right.",
          "Palindrome problems use the same shape with a different rule: characters must match, so both pointers move inward together, sometimes skipping characters that do not count. The invariant is that everything outside the pointers has already been verified, so the remaining middle is the only part still in question."
        ],
        list: [
          "Signal: sorted array, pair target, or mirror comparison",
          "Move rule: discard the side that cannot improve the answer",
          "Invariant: everything outside the pointers is settled",
          "Typical cost: one pass, constant extra space"
        ]
      },
      {
        heading: "Variant two: pointers moving the same direction",
        paragraphs: [
          "Same-direction pointers often separate reading from writing. One pointer scans every element while the other marks where the next kept element belongs, which is how you remove duplicates or move zeroes in place. The gap between them represents elements you have decided to drop, and that gap only ever grows in a controlled way.",
          "A related form keeps a slow pointer trailing a fast one by a fixed distance, useful for finding the nth node from the end of a linked list. In all these variants, define each pointer's job in plain language before coding. Most bugs come from two pointers with vague jobs drifting into each other's territory."
        ]
      },
      {
        heading: "Variant three: fast and slow pointers",
        paragraphs: [
          "Fast and slow pointers shine on linked lists and cycle detection. The fast pointer moves two steps for every one step of the slow pointer; if a cycle exists, the fast pointer eventually laps the slow one, and if the list ends, there is no cycle. The same setup finds the middle of a list in one pass.",
          "This variant also appears in arrays where values act as next pointers, such as finding a duplicate number without extra space. The reasoning is identical: treat the structure as a path, let the speeds differ, and use where they meet to extract information about the cycle."
        ],
        list: [
          "Signal: cycle, middle element, or repeated value as a path",
          "Move rule: fast moves twice as far as slow each step",
          "Meeting point: proof of a cycle, then a second phase finds its start",
          "Watch out: check for null before taking two steps"
        ]
      },
      {
        heading: "Mistakes and practice advice",
        paragraphs: [
          "Common errors include forgetting to sort when the logic depends on order, moving the wrong pointer when duplicates exist, and using a strict inequality where equality should stop the loop. Test with empty input, a single element, all duplicates, and a case where the answer sits at the very ends. Those four tests catch most pointer bugs.",
          "Practise by drawing the pointers before coding. The CodeTogether sketchpad and visualizer make it easy to trace pointer movement on an example, and writing the move rule in your notes, in your own words, helps you recall it weeks later. Two pointers is a small pattern with outsized interview value, so it is worth mastering early."
        ]
      }
    ]
  },
  {
    slug: "sliding-window-pattern-guide",
    title: "Sliding Window Pattern Guide: Subarrays and Substrings Without Nested Loops",
    description: "Master the sliding window pattern for LeetCode subarrays and substrings: fixed and variable windows, invariants, and the mistakes to avoid today.",
    keywords: ["sliding window pattern", "sliding window leetcode", "substring problems", "coding interview patterns", "dsa patterns"],
    date: "2026-12-14",
    excerpt: "When a problem asks about a contiguous segment with a condition, a sliding window usually turns quadratic scanning into one clean pass.",
    readingMinutes: 4,
    tags: ["Sliding Window", "Patterns", "LeetCode"],
    sections: [
      {
        heading: "When a window is the right tool",
        paragraphs: [
          "Reach for sliding window when a problem asks about a contiguous subarray or substring: the longest segment without repeats, the smallest segment reaching a target sum, or the number of segments satisfying a condition. Contiguous is the key word. If elements can be picked from anywhere, you probably need a different pattern.",
          "The window is simply a range with a left and right boundary. You expand the right boundary to include new elements and shrink from the left when the window breaks a rule. Because each element enters and leaves at most once, the total work stays linear even though the window keeps changing size."
        ]
      },
      {
        heading: "Fixed-size windows",
        paragraphs: [
          "In a fixed-size window, the length never changes, so the work is maintaining a running summary as the window slides. Add the element entering on the right, subtract or remove the element leaving on the left, and update your answer. Maximum average subarray and many string anagram checks follow this shape.",
          "For character problems, the summary is often a frequency map of the current window compared against a target map. Comparing maps from scratch each step is wasteful; instead track how many required counts are currently satisfied. That small optimisation is frequently the difference between a solution that passes and one that times out."
        ],
        list: [
          "Signal: every segment of exactly k elements",
          "Maintain: running sum or frequency counts",
          "Slide step: add the new right element, remove the old left one",
          "Answer: update after each full window is formed"
        ]
      },
      {
        heading: "Variable-size windows",
        paragraphs: [
          "Variable windows expand until a condition is met or broken, then shrink until it holds again. For the longest substring without repeating characters, you expand while characters are new and shrink from the left when a duplicate appears. The window always represents a valid segment, and its size is your candidate answer.",
          "For the shortest subarray reaching a target sum with positive numbers, the logic flips: expand until the sum is enough, record the length, then shrink while it stays enough. Notice how positivity matters. With negative numbers, shrinking no longer moves the sum predictably, and prefix sums with a hash map usually become the right tool instead."
        ]
      },
      {
        heading: "The invariant that keeps you honest",
        paragraphs: [
          "Before coding, write one sentence describing what is true about your window at the top of each loop iteration. For example: the window contains no duplicate characters, or the window sum is the smallest valid sum ending at the right pointer. If you cannot write that sentence, the code will drift and edge cases will expose it.",
          "Also decide when the answer updates: after expanding, after shrinking, or both. Many off-by-one errors are really timing errors, where a valid window is measured before it becomes valid or after it stops being valid. Tracing a tiny example by hand, pointer by pointer, resolves this faster than re-reading code."
        ],
        list: [
          "State the window invariant in one sentence",
          "Decide exactly when the answer updates",
          "Check whether negative values break the shrinking logic",
          "Test empty, single element, and all-same-character inputs"
        ]
      },
      {
        heading: "Practising the pattern",
        paragraphs: [
          "Work through a small ladder: one fixed window problem, one longest-valid-window problem, and one shortest-valid-window problem. That trio covers most shapes you will meet. Drawing the window as it expands and shrinks, for example on the CodeTogether sketchpad or with the visualizer, makes the invariant concrete instead of theoretical.",
          "In your notes, record the condition that forces shrinking and the moment you update the answer, in your own words. Those two details are what you will forget. Revisit the problems through revision stages a few days later; sliding window feels easy while watching and surprisingly slippery from a blank editor."
        ]
      }
    ]
  },
  {
    slug: "binary-search-on-answer-guide",
    title: "Binary Search on Answer: A Guide to Searching the Solution Space",
    description: "Learn binary search on answer for LeetCode: spot monotonic feasibility, write a check function, set bounds, and avoid infinite-loop mistakes.",
    keywords: ["binary search on answer", "binary search leetcode", "coding interview patterns", "dsa patterns", "search space"],
    date: "2026-12-13",
    excerpt: "Binary search is not just for sorted arrays. When feasibility flips once from no to yes, you can search the answer itself.",
    readingMinutes: 4,
    tags: ["Binary Search", "Patterns", "LeetCode"],
    sections: [
      {
        heading: "From searching arrays to searching answers",
        paragraphs: [
          "Classic binary search finds a value in sorted data. Binary search on answer generalises the idea: instead of searching an array, you search a range of possible answers, such as a minimum speed, a maximum allowed load, or the smallest capacity that makes a task possible within a limit.",
          "The requirement is monotonicity. As the candidate answer moves in one direction, feasibility should flip exactly once, from impossible to possible or the reverse. If a speed is fast enough to finish on time, every faster speed also works. That single flip is what lets you discard half the range at each step."
        ]
      },
      {
        heading: "Spotting the pattern in a problem",
        paragraphs: [
          "Look for phrases like minimum possible maximum, smallest value such that, or maximum value such that, paired with a constraint you can test. Problems about shipping packages within days, eating bananas within hours, or splitting an array into limited parts all share this shape, even though their stories differ completely.",
          "A useful test is asking whether checking a guessed answer is easier than computing the answer directly. If someone handed you a candidate capacity, could you simulate whether it works in one pass? If yes, and bigger capacities only help, binary search on answer is very likely the intended approach."
        ],
        list: [
          "Signal: minimise the maximum or maximise the minimum",
          "Check: a guessed answer can be tested in one pass",
          "Monotonicity: feasibility flips only once across the range",
          "Bounds: a clearly impossible low end and a clearly possible high end"
        ]
      },
      {
        heading: "Writing the check function",
        paragraphs: [
          "The check function is the heart of the solution, so write it first and test it on its own. It takes a candidate value and returns true or false, usually by simulating greedily: pack items until the capacity is exceeded, count the days or groups needed, and compare against the limit.",
          "Keep the check honest and simple. It should not try to optimise anything beyond the simulation the problem implies. Most wrong solutions fail here, not in the search loop, because the simulation quietly assumes something the problem never promised, such as reordering items that must stay in sequence."
        ]
      },
      {
        heading: "Bounds and loop discipline",
        paragraphs: [
          "Set the low bound to something certainly too small, often the largest single element or zero, and the high bound to something certainly sufficient, often the total sum. Then narrow the range while keeping the answer inside it. Decide whether you want the first feasible value or the last feasible value, because that choice determines how the midpoint and updates are written.",
          "Infinite loops come from updates that fail to shrink the range. When searching for the first feasible value, a feasible midpoint becomes the new high bound, and an infeasible midpoint moves the low bound past it. Use the overflow-safe midpoint form, and test with a range of size one and an answer sitting exactly on a bound."
        ],
        list: [
          "Low bound: certainly infeasible or the smallest sensible value",
          "High bound: certainly feasible, often the total sum",
          "Feasible midpoint: keep it and search lower for the minimum",
          "Infeasible midpoint: discard it and everything below"
        ]
      },
      {
        heading: "Building fluency",
        paragraphs: [
          "Practise by naming the monotonic property out loud before coding: if this capacity works, every larger capacity works because the simulation only gets easier. That sentence is your proof sketch, and interviewers value hearing it. Then write the check function, then the loop, in that order.",
          "In CodeTogether, sketching the feasibility flip on the sketchpad and noting the bounds in your own words makes the pattern easy to revise later. Add these problems to your revision stages, because binary search on answer is a pattern people understand quickly and then misapply by skipping the monotonicity check."
        ]
      }
    ]
  },
  {
    slug: "dynamic-programming-patterns-guide",
    title: "Dynamic Programming Patterns Guide: States, Transitions, and Confidence",
    description: "A practical dynamic programming guide for LeetCode: define states, write transitions, handle 1-D and 2-D DP, and practise without memorising code.",
    keywords: ["dynamic programming patterns", "dynamic programming leetcode", "dp patterns", "coding interview patterns", "dsa patterns"],
    date: "2026-12-12",
    excerpt: "Dynamic programming stops being scary when you treat it as bookkeeping: define the state, write the transition, and let smaller answers do the work.",
    readingMinutes: 5,
    tags: ["Dynamic Programming", "Patterns", "LeetCode"],
    sections: [
      {
        heading: "What dynamic programming really is",
        paragraphs: [
          "Dynamic programming solves problems by breaking them into overlapping subproblems and reusing answers instead of recomputing them. It applies when a problem asks for an optimum or a count, choices affect the future, and the same smaller situation keeps appearing through different paths.",
          "The mental shift is to stop searching for a clever formula and start doing careful bookkeeping. If you can describe a situation completely with a few variables, such as position in an array and items remaining, you can store the best result for that situation and build larger answers from it."
        ]
      },
      {
        heading: "The four questions to ask every time",
        paragraphs: [
          "First, what does the state mean, in a full sentence? For example, the maximum value obtainable from the first i items. Second, what choices move you from one state to another? Third, what are the base cases where the answer is known directly? Fourth, in what order must states be filled so dependencies are ready?",
          "Most DP confusion comes from skipping the first question. A table without a precise meaning becomes a grid of numbers you nudge until examples pass. A state defined in plain language makes the transition almost write itself, because you are simply listing the ways to reach that state."
        ],
        list: [
          "State: what exactly does each entry represent?",
          "Transition: which previous states can lead here, and at what cost?",
          "Base cases: where does the recursion stop?",
          "Order: which direction guarantees dependencies are ready?"
        ]
      },
      {
        heading: "One-dimensional DP patterns",
        paragraphs: [
          "One-dimensional DP usually walks along a sequence: climbing stairs, house robber style choices, coin change, and longest increasing subsequence all live here. The state is typically indexed by position, and the transition compares taking or skipping the current element, or reaching this position from earlier ones.",
          "Coin change adds a twist worth studying: the state is an amount, and the transition tries every coin as the last one used. Noticing that the last choice framing works across many problems, from decoding strings to word break, is one of the highest-value insights in the whole pattern family."
        ]
      },
      {
        heading: "Two-dimensional DP patterns",
        paragraphs: [
          "Two-dimensional DP appears with grids and with pairs of sequences. Grid problems, such as counting paths or minimum path sum, move right and down, so each cell combines answers from above and the left. String problems, such as edit distance or longest common subsequence, compare prefixes of two strings character by character.",
          "Knapsack style problems also fill a table over items and capacity, deciding for each item whether to take it. The table looks intimidating, but the reasoning is the same four questions. Draw a small table by hand for a tiny input; seeing numbers propagate teaches more than reading a finished solution."
        ],
        list: [
          "Grid DP: combine answers from neighbouring cells",
          "String DP: compare prefixes of two sequences",
          "Knapsack DP: items against capacity, take or skip",
          "Interval DP: answers over ranges, filled by increasing length"
        ]
      },
      {
        heading: "From recursion to table, and practising well",
        paragraphs: [
          "A reliable route is to write the recursive solution with memoisation first, because it mirrors how you think about choices. Then convert to a table if needed, noticing which previous rows you actually use; many solutions compress to a few variables. In interviews, explaining the state and transition clearly matters more than squeezing space immediately.",
          "Practise DP in small clusters by sub-pattern rather than randomly, and use the CodeTogether visualizer or sketchpad to draw tables for tiny inputs. Write the state definition in your notes in your own words, then revise through the revision stages. DP is where spaced revision pays off most, because the ideas are simple but easy to blur together."
        ]
      }
    ]
  },
  {
    slug: "graph-algorithms-coding-interviews",
    title: "Graph Algorithms for Coding Interviews: BFS, DFS, and Beyond",
    description: "Graph algorithms for coding interviews explained: BFS, DFS, topological sort, union-find, and shortest paths, with signals for choosing each one.",
    keywords: ["graph algorithms coding interviews", "bfs dfs leetcode", "graph patterns", "coding interview patterns", "dsa patterns"],
    date: "2026-12-11",
    excerpt: "Graphs look intimidating until you see that most interview problems are traversal in disguise. Learn to model the graph, then pick BFS or DFS with intent.",
    readingMinutes: 5,
    tags: ["Graphs", "BFS", "DFS"],
    sections: [
      {
        heading: "Step one is always modelling",
        paragraphs: [
          "Before any algorithm, decide what the nodes and edges are. Sometimes that is explicit, with a list of connections. Often it is disguised: cells in a grid are nodes connected to neighbours, words are nodes connected by one-letter changes, and courses are nodes connected by prerequisites. Naming the model is half the solution.",
          "Next, choose a representation. An adjacency list suits most interview problems because it stores only real edges. Grids need no explicit structure, since neighbours are computed from coordinates. Also decide early whether edges are directed, whether weights matter, and how you will mark visited nodes to avoid loops."
        ]
      },
      {
        heading: "Breadth-first search: levels and shortest paths",
        paragraphs: [
          "Breadth-first search explores in expanding rings using a queue, which makes it the natural choice for shortest paths in unweighted graphs and for problems phrased in levels or minutes. Rotting oranges, word ladder, and nearest exit style problems all reward thinking in layers rather than individual nodes.",
          "The discipline that matters is marking nodes visited when they enter the queue, not when they leave it. Marking late lets the same node be queued many times and quietly turns a linear algorithm into a much slower one. Track distance either with a level counter or by storing it beside each node."
        ],
        list: [
          "Signal: shortest path, minimum steps, or level-by-level spread",
          "Structure: queue, with visited marked on enqueue",
          "Grid form: neighbours are up, down, left, and right cells",
          "Answer: distance when the target is first reached"
        ]
      },
      {
        heading: "Depth-first search: connectivity and structure",
        paragraphs: [
          "Depth-first search dives along one path before backtracking, which suits connectivity questions, counting islands, detecting cycles, and exploring all possibilities. It can be written recursively or with an explicit stack. Recursion is clearer; the stack version protects you when depth could overflow on large inputs.",
          "DFS also underpins topological sorting, where you order tasks so prerequisites come first. If a cycle exists among prerequisites, no valid order exists, and detecting that cycle is often the actual question. Kahn's algorithm with in-degrees is the iterative alternative and is worth knowing for course schedule style problems."
        ]
      },
      {
        heading: "Union-find and weighted graphs",
        paragraphs: [
          "Union-find, or disjoint set union, answers connectivity questions while edges are being added: are these two nodes already connected, and would this edge form a cycle? With path compression and union by rank it is nearly constant time per operation, and it is the cleanest tool for redundant connection and number of provinces style tasks.",
          "When edges carry weights and you need the cheapest route, reach for Dijkstra's algorithm with a priority queue, provided weights are non-negative. Minimum spanning tree problems, such as connecting all points at minimum cost, use Prim's or Kruskal's algorithm. Learn plain traversal first; weighted variants are extensions, not starting points."
        ],
        list: [
          "Union-find: dynamic connectivity and cycle detection in undirected graphs",
          "Dijkstra: shortest path with non-negative weights",
          "Prim or Kruskal: minimum cost to connect everything",
          "Topological sort: ordering with prerequisites, cycle means impossible"
        ]
      },
      {
        heading: "Practising graphs without drowning",
        paragraphs: [
          "Sequence your practice: grid BFS and DFS first, then adjacency list traversal, then topological sort, then union-find, and only then weighted shortest paths. Each layer reuses the visited discipline of the previous one. Jumping straight to advanced graph problems is how candidates conclude they are bad at graphs when they are really just out of order.",
          "Drawing small graphs helps enormously. Use the CodeTogether sketchpad to trace a traversal by hand and the visualizer to watch the frontier expand, then note in your own words why BFS or DFS fit the problem. That choice, explained clearly, is what interviewers are listening for."
        ]
      }
    ]
  },
  {
    slug: "binary-tree-traversals-guide",
    title: "Binary Tree Traversals Guide: Preorder, Inorder, Postorder, and Level Order",
    description: "A clear binary tree traversals guide for LeetCode: preorder, inorder, postorder, and level order, when each fits, and iterative versions explained.",
    keywords: ["binary tree traversals", "tree traversal leetcode", "inorder preorder postorder", "coding interview patterns", "dsa patterns"],
    date: "2026-12-10",
    excerpt: "Four traversal orders cover nearly every tree problem. The skill is choosing the order that matches what information you need and when.",
    readingMinutes: 4,
    tags: ["Trees", "Traversals", "Patterns"],
    sections: [
      {
        heading: "Traversal is about when you visit the node",
        paragraphs: [
          "Every depth-first traversal visits the left subtree, the right subtree, and the node itself; they differ only in when the node is processed. Preorder processes the node before its children, inorder between them, and postorder after them. That timing decision determines what information is available when you act.",
          "Level order, or breadth-first traversal, processes nodes ring by ring using a queue. It answers questions about depth, width, and the first node satisfying a condition. Once you see traversals as information timing rather than memorised code templates, choosing between them becomes a reasoning step instead of a guess."
        ]
      },
      {
        heading: "Preorder: parent information flows down",
        paragraphs: [
          "Preorder fits when children need context from ancestors: passing down a path sum, a valid range for a binary search tree, or the depth so far. Because you visit the node first, you can compute what to hand to each child before recursing. Copying or serialising a tree also follows preorder naturally.",
          "A common pattern is a helper function that carries extra parameters, such as the minimum and maximum allowed values when validating a binary search tree. If your solution needs to know something about the path from the root, preorder thinking with parameters is usually the cleanest shape."
        ],
        list: [
          "Signal: children need ancestor context",
          "Examples: path sums, BST validation ranges, serialisation",
          "Technique: pass state down as function parameters",
          "Iterative form: stack, pushing right child before left"
        ]
      },
      {
        heading: "Inorder: sorted order from a search tree",
        paragraphs: [
          "Inorder traversal of a binary search tree visits values in sorted order, which unlocks problems like kth smallest element, validating the tree by checking a strictly increasing sequence, and finding the closest value. That single fact is worth memorising because it converts tree problems into array-like reasoning.",
          "For general binary trees, inorder is less special, but the mechanics still matter. The iterative version, pushing left descendants onto a stack and popping one at a time, is a favourite interview follow-up. Practise it until the rhythm of go left, pop, go right feels automatic."
        ]
      },
      {
        heading: "Postorder: children answer first",
        paragraphs: [
          "Postorder fits when a node's answer depends on its children's answers: height, diameter, subtree sums, balanced checks, and lowest common ancestor. You recurse first, receive results from both sides, then combine them. Defining exactly what the function returns is the crucial design step.",
          "Many tree problems become easy once the return value is chosen well, sometimes as a pair, such as height together with a balanced flag. If you find yourself using global variables to smuggle information upward, consider whether a richer return value would make the logic cleaner and easier to explain."
        ],
        list: [
          "Signal: the answer combines results from both subtrees",
          "Examples: height, diameter, subtree sums, common ancestor",
          "Technique: define the return value before writing code",
          "Watch out: base case for null must fit the combination rule"
        ]
      },
      {
        heading: "Level order and practising all four",
        paragraphs: [
          "Level order uses a queue and processes one ring at a time by recording the queue size before each round. It handles right side view, level averages, zigzag order, and minimum depth. The size snapshot is the detail beginners miss; without it, levels blur together and per-level answers become impossible.",
          "Practise one problem per traversal, then a mixed set where you must choose. Drawing the tree and numbering visit order on the CodeTogether sketchpad, or watching the visualizer step through nodes, builds the intuition quickly. Note in your own words what information timing each problem needed; that note is the transferable lesson."
        ]
      }
    ]
  },
  {
    slug: "hash-map-patterns-leetcode",
    title: "Hash Map Patterns for LeetCode: Counting, Lookup, and Prefix Sums",
    description: "Hash map patterns for LeetCode explained: complement lookup, frequency counting, grouping, and prefix sums, with signals and common pitfalls.",
    keywords: ["hash map patterns", "hashmap leetcode", "arrays and hashing", "coding interview patterns", "dsa patterns"],
    date: "2026-12-09",
    excerpt: "Hash maps trade space for time in a handful of repeatable ways. Learn the four core moves and a large slice of array problems gets simpler.",
    readingMinutes: 4,
    tags: ["Hash Maps", "Arrays and Hashing", "Patterns"],
    sections: [
      {
        heading: "Why hash maps appear everywhere",
        paragraphs: [
          "A hash map gives average constant-time lookup, insertion, and counting, which lets you replace repeated scanning with remembering. Many brute-force solutions are slow because they keep asking the same question: have I seen this value, how often did it occur, or where did it last appear? A hash map answers those questions instantly.",
          "The trade-off is extra space and losing order. When a problem allows linear extra space and asks about pairs, frequencies, duplicates, or grouping, a hash map should be your first hypothesis. When space must be constant or order matters, sorting and two pointers may be the better tool."
        ]
      },
      {
        heading: "Pattern one: complement lookup",
        paragraphs: [
          "Complement lookup is the two-sum idea generalised. As you scan, you store values you have seen, and for each new element you ask whether the partner you need is already stored. Checking before inserting prevents using the same element twice, which is the classic edge case in this pattern.",
          "The same shape solves pair counting, finding whether a target difference exists, and many problems where two pieces must combine to a goal. State clearly what the map stores, value to index or value to count, because choosing wrongly leads to solutions that find pairs but cannot report them correctly."
        ],
        list: [
          "Signal: two elements must combine to a target",
          "Store: seen values mapped to index or count",
          "Order: check for the complement before inserting",
          "Cost: one pass, linear extra space"
        ]
      },
      {
        heading: "Pattern two: frequency counting and grouping",
        paragraphs: [
          "Frequency maps answer how many times each value appears, which drives anagram checks, majority element variants, first unique character, and top-k frequent elements when paired with a heap or bucket sort. Counting first, then reasoning over distinct keys, is often cleaner than reasoning over the raw array.",
          "Grouping extends the idea: the key is a signature and the value is a list. Grouping anagrams by sorted letters or by a character-count tuple is the standard example. Whenever items should be bucketed by some shared property, ask what signature would make equal items produce equal keys."
        ]
      },
      {
        heading: "Pattern three: prefix sums in a map",
        paragraphs: [
          "Prefix sums turn subarray sum questions into lookup questions. If the running total now minus a previous running total equals the target, the segment between them sums to the target. Storing how many times each prefix sum has occurred lets you count subarrays, not just detect one.",
          "Initialise the map with a zero prefix seen once, representing the empty segment before the array starts; forgetting this loses subarrays that begin at index zero. This pattern also handles sums divisible by k by storing remainders, and it is the right replacement for sliding window when negative numbers appear."
        ],
        list: [
          "Signal: count or find subarrays with a target sum",
          "Store: prefix sum mapped to how often it occurred",
          "Seed: zero prefix counted once before scanning",
          "Variant: store remainders for divisibility questions"
        ]
      },
      {
        heading: "Pitfalls and practice",
        paragraphs: [
          "Watch for mutable keys, assuming iteration order you do not control, and counting duplicates when the problem wants distinct pairs. Also be ready to discuss hash collisions and why average lookup is constant while worst case can degrade; interviewers sometimes probe whether the map is a tool you understand or a spell you cast.",
          "Practise one problem from each pattern, then explain what the map stores and why, in your own words, in your CodeTogether notes. Arrays and hashing is the first pattern group in the NeetCode 150 for a reason: fluency here quietly supports sliding window, graphs, and dynamic programming later."
        ]
      }
    ]
  },
  {
    slug: "spaced-repetition-dsa-revision",
    title: "Spaced Repetition for DSA: A Revision System That Makes Patterns Stick",
    description: "Build a spaced repetition revision system for DSA and LeetCode using Completed to Mastered stages, own-words notes, and timed mixed practice.",
    keywords: ["spaced repetition dsa", "leetcode revision", "dsa revision system", "coding interview preparation", "neetcode 150 revision"],
    date: "2026-12-19",
    excerpt: "Solving a problem once is exposure, not learning. A simple staged revision system turns fragile recognition into recall you can trust in interviews.",
    readingMinutes: 4,
    tags: ["Revision", "Spaced Repetition", "Study System"],
    sections: [
      {
        heading: "Why solved problems evaporate",
        paragraphs: [
          "It is normal to solve a problem on Monday and stare at it blankly two weeks later. Recognition while studying, with the pattern label visible and hints nearby, is much easier than recall from a blank editor. Interviews test recall, so your preparation system has to train recall deliberately, not hope it happens.",
          "Spaced repetition addresses this by revisiting material at growing intervals, just as memory starts to fade. Each successful reconstruction strengthens the memory and earns a longer gap. Each failure is useful too, because it tells you exactly which pattern needs another cycle before interview day."
        ]
      },
      {
        heading: "A five-stage system you can actually run",
        paragraphs: [
          "Use clear stages instead of a vague solved tick: Completed, then Revision 1, Revision 2, Revision 3, and finally Mastered. A problem earns the next stage only when you re-solve it from scratch, without looking at your old code, and can explain the pattern signal and invariant out loud.",
          "Space the stages out. Revisit after a day or two for Revision 1, after about a week for Revision 2, and after two to three weeks for Revision 3. If a revision fails, drop the problem back a stage without drama. The system works because it is honest, not because it is strict."
        ],
        list: [
          "Completed: solved once, possibly with hints",
          "Revision 1: re-solved after one to two days, unaided",
          "Revision 2: re-solved after about a week, with explanation",
          "Revision 3: re-solved after two to three weeks, under mild time pressure",
          "Mastered: fresh variants of the pattern also feel routine"
        ]
      },
      {
        heading: "Notes that make revision fast",
        paragraphs: [
          "Revision fails when you must reconstruct everything from raw code. Keep short notes in your own words for each problem: the signal that identifies the pattern, the invariant or key move, and the trap you fell into. Three honest sentences beat a copied editorial every time, because they record your actual misunderstanding.",
          "In CodeTogether those notes live beside the problem, alongside its revision stage, so a review session starts with context instead of archaeology. LeetCode sync can import problems you solved elsewhere, letting you place them into the same staged system rather than trusting that an old accepted submission means current recall."
        ]
      },
      {
        heading: "Fitting revision into a 90-day plan",
        paragraphs: [
          "Revision must be scheduled, or new problems will always win. In a 90-day NeetCode 150 plan, reserve one day each week purely for due revisions and use the final stretch for mixed timed sets drawn from problems at later stages. That final phase simulates interviews, where patterns arrive unlabelled and interleaved.",
          "Expect the revision queue to feel heavy around the middle weeks; that is the system working. If it becomes unmanageable, slow the intake of new problems rather than skipping reviews. A smaller set of patterns you can recall beats a larger set you merely recognise, especially when nerves are involved."
        ],
        list: [
          "Weekly: one dedicated revision day, protected like a meeting",
          "Daily: clear due revisions before starting new problems",
          "Final two weeks: timed mixed sets from later-stage problems",
          "Rule: failed revision drops a stage, no exceptions"
        ]
      },
      {
        heading: "Knowing when you are ready",
        paragraphs: [
          "Readiness looks like this: most core problems sit at Revision 3 or Mastered, fresh variants of familiar patterns feel approachable, and you can narrate your reasoning while coding. Practising in live rooms with a partner, or asking an AI coach for a nudge instead of a solution, tests that narration under realistic pressure.",
          "You will still meet problems you cannot solve; every candidate does. The difference a revision system makes is recovery. Patterns you have reconstructed several times give you starting moves, partial progress, and calm. That is what spaced repetition really buys: not a perfect memory, but a dependable one."
        ]
      }
    ]
  }
];

export const getBlogPost = (slug) => BLOG_POSTS.find((p) => p.slug === slug);
