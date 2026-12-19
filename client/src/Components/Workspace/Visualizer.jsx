import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowPathIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
} from "@heroicons/react/24/outline";

const DEFAULTS = {
  "two-sum": { values: "2, 7, 11, 15", target: 9 },
  "contains-duplicate": { values: "1, 2, 3, 1" },
  "valid-anagram": { text: "listen", text2: "silent" },
  "group-anagrams": { text: "eat, tea, tan, ate, nat, bat" },
  "top-k-frequent": { values: "1, 1, 1, 2, 2, 3", target: 2 },
  "valid-palindrome": { text: "racecar" },
  "two-sum-sorted": { values: "2, 7, 11, 15", target: 9 },
  "container-most-water": { values: "1, 8, 6, 2, 5, 4, 8, 3, 7" },
  "best-time-stock": { values: "7, 1, 5, 3, 6, 4" },
  "longest-substring": { text: "abcabcbb" },
  "character-replacement": { text: "AABABBA", target: 1 },
  "valid-parentheses": { text: "{[()]}" },
  "evaluate-rpn": { text: "2, 1, +, 3, *" },
  "daily-temperatures": { values: "73, 74, 75, 71, 69, 72, 76, 73" },
  "binary-search": { values: "-1, 0, 3, 5, 9, 12", target: 9 },
  "search-rotated": { values: "4, 5, 6, 7, 0, 1, 2", target: 0 },
  "koko-bananas": { values: "3, 6, 7, 11", target: 8 },
  "reverse-linked-list": { values: "1, 2, 3, 4" },
  "merge-two-lists": { values: "1, 2, 4", secondary: "1, 3, 4" },
  "linked-list-cycle": { values: "3, 2, 0, -4", target: 1 },
  "max-depth-tree": { values: "3, 9, 20, null, null, 15, 7" },
  "invert-tree": { values: "4, 2, 7, 1, 3, 6, 9" },
  "validate-bst": { values: "5, 1, 4, null, null, 3, 6" },
  "climbing-stairs": { target: 5 },
  "coin-change": { values: "1, 2, 5", target: 11 },
};

const TARGET_LABELS = {
  "two-sum": "Target",
  "top-k-frequent": "k",
  "two-sum-sorted": "Target",
  "character-replacement": "Replacements (k)",
  "binary-search": "Target",
  "search-rotated": "Target",
  "koko-bananas": "Hours",
  "linked-list-cycle": "Cycle starts at index",
  "climbing-stairs": "Steps (n)",
  "coin-change": "Amount",
};

function parseNumbers(value, max = 12) {
  return String(value || "")
    .split(/[\s,]+/)
    .map((part) => Number(part))
    .filter(Number.isFinite)
    .slice(0, max);
}

function parseTree(value) {
  return String(value || "")
    .split(/[\s,]+/)
    .filter(Boolean)
    .slice(0, 15)
    .map((part) => (part.toLowerCase() === "null" ? null : Number(part)))
    .map((part) => (Number.isFinite(part) ? part : null));
}

function step(title, explanation, extra = {}) {
  return { title, explanation, active: [], mapEntries: [], stack: [], ...extra };
}

function buildSteps(problem, input) {
  const nums = parseNumbers(input.values);
  const secondary = parseNumbers(input.secondary);
  const target = Number(input.target) || 0;
  const text = String(input.text || "");
  const text2 = String(input.text2 || "");

  switch (problem.id) {
    case "two-sum": {
      const steps = [step("Start with an empty hash map", "The map stores value → index for numbers already seen.")];
      const map = new Map();
      for (let i = 0; i < nums.length; i += 1) {
        const need = target - nums[i];
        steps.push(step(`Check index ${i}`, `Current value is ${nums[i]}. We need ${target} - ${nums[i]} = ${need}.`, {
          active: [i], pointers: { i }, mapEntries: [...map.entries()],
        }));
        if (map.has(need)) {
          steps.push(step("Complement found", `${need} was seen at index ${map.get(need)}, so the answer is [${map.get(need)}, ${i}].`, {
            active: [map.get(need), i], pointers: { left: map.get(need), i }, mapEntries: [...map.entries()], result: `[${map.get(need)}, ${i}]`,
          }));
          return steps;
        }
        map.set(nums[i], i);
        steps.push(step("Store current value", `${need} is not in the map yet. Store ${nums[i]} → ${i} and continue.`, {
          active: [i], pointers: { i }, mapEntries: [...map.entries()],
        }));
      }
      steps.push(step("No pair found", "Try a different target or array.", { mapEntries: [...map.entries()] }));
      return steps;
    }

    case "contains-duplicate": {
      const steps = [step("Start with an empty set", "The set remembers values already seen.")];
      const seen = new Set();
      for (let i = 0; i < nums.length; i += 1) {
        if (seen.has(nums[i])) {
          steps.push(step("Duplicate found", `${nums[i]} is already in the set, so return true.`, {
            active: [i], pointers: { i }, mapEntries: [...seen].map((value) => [value, "seen"]), result: "true",
          }));
          return steps;
        }
        seen.add(nums[i]);
        steps.push(step(`Add ${nums[i]}`, `${nums[i]} is new, so add it to the set.`, {
          active: [i], pointers: { i }, mapEntries: [...seen].map((value) => [value, "seen"]),
        }));
      }
      steps.push(step("No duplicates", "Every value was new, so return false.", { result: "false" }));
      return steps;
    }

    case "valid-anagram": {
      const counts = new Map();
      const steps = [step("Count the first string", "A frequency map records how many times each letter appears.")];
      for (const char of text.toLowerCase()) counts.set(char, (counts.get(char) || 0) + 1);
      steps.push(step("First string counted", `Counts for “${text}” are ready.`, { mapEntries: [...counts.entries()] }));
      for (const char of text2.toLowerCase()) {
        counts.set(char, (counts.get(char) || 0) - 1);
        steps.push(step(`Use “${char}”`, `Subtract one ${char} for the second string.`, { mapEntries: [...counts.entries()] }));
      }
      const valid = text.length === text2.length && [...counts.values()].every((value) => value === 0);
      steps.push(step(valid ? "Valid anagram" : "Not an anagram", valid ? "Every count returned to zero." : "Some counts did not return to zero.", {
        mapEntries: [...counts.entries()], result: String(valid),
      }));
      return steps;
    }

    case "group-anagrams": {
      const words = text.split(/[\s,]+/).filter(Boolean).slice(0, 10);
      const groups = new Map();
      const steps = [step("Use a signature as the key", "Anagrams produce the same sorted-letter signature.")];
      for (const word of words) {
        const key = [...word].sort().join("");
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(word);
        steps.push(step(`Place “${word}”`, `Sorted signature is “${key}”.`, {
          mapEntries: [...groups.entries()].map(([signature, values]) => [signature, values.join(", ")]),
        }));
      }
      steps.push(step("Groups ready", "Each map value is one anagram group.", {
        mapEntries: [...groups.entries()].map(([signature, values]) => [signature, values.join(", ")]),
      }));
      return steps;
    }

    case "top-k-frequent": {
      const counts = new Map();
      nums.forEach((value) => counts.set(value, (counts.get(value) || 0) + 1));
      const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]);
      return [
        step("Count frequencies", "First count every distinct value.", { mapEntries: [...counts.entries()] }),
        step("Rank by frequency", "Sort distinct values from most to least frequent.", { mapEntries: ranked }),
        step(`Take top ${target}`, `The first ${target} ranked values are the answer.`, {
          mapEntries: ranked, result: ranked.slice(0, Math.max(0, target)).map(([value]) => value).sort((a, b) => a - b).join(", "),
        }),
      ];
    }

    case "valid-palindrome": {
      const clean = text.toLowerCase().replace(/[^a-z0-9]/g, "");
      const steps = [step("Place two pointers", "Compare the first and last characters, then move inward.")];
      let left = 0;
      let right = clean.length - 1;
      while (left < right) {
        const match = clean[left] === clean[right];
        steps.push(step(`Compare ${clean[left]} and ${clean[right]}`, match ? "They match, so move both pointers inward." : "They differ, so it is not a palindrome.", {
          active: [left, right], pointers: { left, right }, textValue: clean,
        }));
        if (!match) return steps;
        left += 1;
        right -= 1;
      }
      steps.push(step("Palindrome", "All mirrored characters matched.", { textValue: clean, result: "true" }));
      return steps;
    }

    case "two-sum-sorted": {
      const sorted = [...nums].sort((a, b) => a - b);
      const steps = [step("Use the sorted order", "Left starts at the smallest value and right at the largest.", { valuesOverride: sorted })];
      let left = 0;
      let right = sorted.length - 1;
      while (left < right) {
        const sum = sorted[left] + sorted[right];
        steps.push(step(`${sorted[left]} + ${sorted[right]} = ${sum}`, sum === target ? "Target found." : sum < target ? "Sum is too small, move left right." : "Sum is too large, move right left.", {
          active: [left, right], pointers: { left, right }, valuesOverride: sorted,
          result: sum === target ? `[${left}, ${right}]` : undefined,
        }));
        if (sum === target) return steps;
        if (sum < target) left += 1;
        else right -= 1;
      }
      steps.push(step("No pair found", "The pointers crossed without reaching the target.", { valuesOverride: sorted }));
      return steps;
    }

    case "container-most-water": {
      const steps = [step("Start at both ends", "Area = shorter height × distance. Move the shorter side inward.")];
      let left = 0;
      let right = nums.length - 1;
      let best = 0;
      while (left < right) {
        const area = Math.min(nums[left], nums[right]) * (right - left);
        best = Math.max(best, area);
        steps.push(step(`Area ${area}`, `Heights ${nums[left]} and ${nums[right]}, width ${right - left}. Best so far is ${best}.`, {
          active: [left, right], pointers: { left, right },
        }));
        if (nums[left] < nums[right]) left += 1;
        else right -= 1;
      }
      steps.push(step("Maximum area", `The largest container holds ${best}.`, { result: String(best) }));
      return steps;
    }

    case "best-time-stock": {
      const steps = [step("Track the cheapest price", "At each day, profit is price minus the minimum price seen so far.")];
      let min = Infinity;
      let best = 0;
      nums.forEach((price, i) => {
        min = Math.min(min, price);
        best = Math.max(best, price - min);
        steps.push(step(`Day ${i}: price ${price}`, `Minimum so far is ${min}. Best profit so far is ${best}.`, {
          active: [i], pointers: { day: i }, mapEntries: [["minimum", min], ["best profit", best]],
        }));
      });
      steps.push(step("Best profit", `Maximum profit is ${best}.`, { result: String(best) }));
      return steps;
    }

    case "longest-substring": {
      const steps = [step("Open a sliding window", "Expand right; shrink left whenever a character repeats.", { textValue: text })];
      const seen = new Map();
      let left = 0;
      let best = 0;
      for (let right = 0; right < text.length; right += 1) {
        if (seen.has(text[right]) && seen.get(text[right]) >= left) left = seen.get(text[right]) + 1;
        seen.set(text[right], right);
        best = Math.max(best, right - left + 1);
        steps.push(step(`Window “${text.slice(left, right + 1)}”`, `Length ${right - left + 1}. Best length is ${best}.`, {
          active: [right], pointers: { left, right }, window: [left, right], textValue: text,
          mapEntries: [...seen.entries()],
        }));
      }
      steps.push(step("Longest length", `The longest repeat-free substring has length ${best}.`, { textValue: text, result: String(best) }));
      return steps;
    }

    case "character-replacement": {
      const steps = [step("Track the majority character", "A window is valid when length - highest frequency ≤ k.", { textValue: text })];
      const counts = new Map();
      let left = 0;
      let maxFreq = 0;
      let best = 0;
      for (let right = 0; right < text.length; right += 1) {
        counts.set(text[right], (counts.get(text[right]) || 0) + 1);
        maxFreq = Math.max(maxFreq, counts.get(text[right]));
        while (right - left + 1 - maxFreq > target) {
          counts.set(text[left], counts.get(text[left]) - 1);
          left += 1;
        }
        best = Math.max(best, right - left + 1);
        steps.push(step(`Window “${text.slice(left, right + 1)}”`, `Highest frequency is ${maxFreq}; replacements needed are ${right - left + 1 - maxFreq}.`, {
          active: [right], pointers: { left, right }, window: [left, right], textValue: text, mapEntries: [...counts.entries()],
        }));
      }
      steps.push(step("Longest valid window", `Length ${best}.`, { textValue: text, result: String(best) }));
      return steps;
    }

    case "valid-parentheses": {
      const pairs = { ")": "(", "]": "[", "}": "{" };
      const stack = [];
      const steps = [step("Use a stack", "Opening brackets are pushed. A closing bracket must match the top.", { textValue: text })];
      for (let i = 0; i < text.length; i += 1) {
        const char = text[i];
        if ("([{".includes(char)) {
          stack.push(char);
          steps.push(step(`Push ${char}`, "Opening bracket goes on the stack.", { active: [i], textValue: text, stack: [...stack] }));
        } else if (pairs[char]) {
          const top = stack.pop();
          steps.push(step(`Close ${char}`, top === pairs[char] ? `It matches ${top}, so pop it.` : `Expected ${pairs[char]} but found ${top || "an empty stack"}.`, {
            active: [i], textValue: text, stack: [...stack],
          }));
          if (top !== pairs[char]) return steps;
        }
      }
      steps.push(step(stack.length ? "Unclosed brackets remain" : "Valid parentheses", stack.length ? "The stack is not empty." : "Every bracket matched and the stack is empty.", {
        textValue: text, stack: [...stack], result: String(!stack.length),
      }));
      return steps;
    }

    case "evaluate-rpn": {
      const tokens = text.split(/[\s,]+/).filter(Boolean).slice(0, 15);
      const stack = [];
      const steps = [step("Numbers go on the stack", "An operator pops two numbers, calculates, and pushes the result.", { tokens })];
      tokens.forEach((token, i) => {
        if (/^-?\d+$/.test(token)) {
          stack.push(Number(token));
          steps.push(step(`Push ${token}`, "Number stored for a later operator.", { active: [i], tokens, stack: [...stack] }));
        } else {
          const b = stack.pop();
          const a = stack.pop();
          const value = token === "+" ? a + b : token === "-" ? a - b : token === "*" ? a * b : Math.trunc(a / b);
          stack.push(value);
          steps.push(step(`${a} ${token} ${b} = ${value}`, "Push the result back onto the stack.", { active: [i], tokens, stack: [...stack] }));
        }
      });
      steps.push(step("Final value", `The stack contains ${stack[0] ?? "nothing"}.`, { tokens, stack: [...stack], result: String(stack[0] ?? "") }));
      return steps;
    }

    case "daily-temperatures": {
      const answer = Array(nums.length).fill(0);
      const stack = [];
      const steps = [step("Keep a decreasing stack", "The stack stores indices still waiting for a warmer day.")];
      nums.forEach((temp, i) => {
        while (stack.length && nums[stack[stack.length - 1]] < temp) {
          const prev = stack.pop();
          answer[prev] = i - prev;
          steps.push(step(`${temp} is warmer than ${nums[prev]}`, `Index ${prev} waited ${i - prev} day(s).`, {
            active: [prev, i], pointers: { waiting: prev, today: i }, stack: [...stack], result: answer.join(", "),
          }));
        }
        stack.push(i);
        steps.push(step(`Push index ${i}`, `${temp} now waits for a warmer day.`, {
          active: [i], pointers: { today: i }, stack: [...stack], result: answer.join(", "),
        }));
      });
      steps.push(step("Answer ready", "Indices left in the stack never found a warmer day.", { stack: [...stack], result: answer.join(", ") }));
      return steps;
    }

    case "binary-search":
    case "search-rotated": {
      const values = problem.id === "binary-search" ? [...nums].sort((a, b) => a - b) : nums;
      const steps = [step("Search the middle", "Each comparison discards half of the remaining range.", { valuesOverride: values })];
      let low = 0;
      let high = values.length - 1;
      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        let explanation;
        if (values[mid] === target) explanation = `Middle value equals ${target}.`;
        else if (problem.id === "binary-search") explanation = values[mid] < target ? "Middle is too small; search right." : "Middle is too large; search left.";
        else if (values[low] <= values[mid]) {
          explanation = target >= values[low] && target < values[mid]
            ? "Left half is sorted and contains the target range."
            : "Target is not in the sorted left half; search right.";
        } else {
          explanation = target > values[mid] && target <= values[high]
            ? "Right half is sorted and contains the target range."
            : "Target is not in the sorted right half; search left.";
        }
        steps.push(step(`mid = ${mid}, value = ${values[mid]}`, explanation, {
          active: [mid], pointers: { low, mid, high }, window: [low, high], valuesOverride: values,
          result: values[mid] === target ? `index ${mid}` : undefined,
        }));
        if (values[mid] === target) return steps;
        if (problem.id === "binary-search") {
          if (values[mid] < target) low = mid + 1;
          else high = mid - 1;
        } else if (values[low] <= values[mid]) {
          if (target >= values[low] && target < values[mid]) high = mid - 1;
          else low = mid + 1;
        } else if (target > values[mid] && target <= values[high]) low = mid + 1;
        else high = mid - 1;
      }
      steps.push(step("Not found", `${target} is not in the array.`, { valuesOverride: values, result: "-1" }));
      return steps;
    }

    case "koko-bananas": {
      const steps = [step("Binary search the eating speed", "For a speed, hours needed is the sum of ceil(pile / speed).")];
      let low = 1;
      let high = Math.max(...nums, 1);
      let answer = high;
      while (low <= high) {
        const speed = Math.floor((low + high) / 2);
        const hours = nums.reduce((sum, pile) => sum + Math.ceil(pile / speed), 0);
        steps.push(step(`Try speed ${speed}/hour`, `It needs ${hours} hours. Limit is ${target}.`, {
          mapEntries: [["low", low], ["speed", speed], ["high", high], ["hours", hours]],
        }));
        if (hours <= target) {
          answer = speed;
          high = speed - 1;
        } else low = speed + 1;
      }
      steps.push(step("Minimum speed", `Koko needs ${answer} bananas/hour.`, { result: String(answer) }));
      return steps;
    }

    case "reverse-linked-list": {
      const steps = [step("Three pointers", "prev starts empty, current points to the head, next saves the rest.")];
      const reversed = [];
      nums.forEach((value, i) => {
        reversed.unshift(value);
        steps.push(step(`Reverse node ${value}`, `Point ${value} back to ${i === 0 ? "null" : nums[i - 1]}, then move prev and current forward.`, {
          active: [i], pointers: { prev: i - 1, current: i, next: i + 1 }, result: reversed.join(" → "),
        }));
      });
      steps.push(step("Reversed list", reversed.join(" → "), { result: reversed.join(" → ") }));
      return steps;
    }

    case "merge-two-lists": {
      const a = [...nums].sort((x, y) => x - y);
      const b = [...secondary].sort((x, y) => x - y);
      const merged = [];
      const steps = [step("Compare both heads", "Take the smaller head and move only that list forward.", { valuesOverride: a, secondaryOverride: b })];
      let i = 0;
      let j = 0;
      while (i < a.length || j < b.length) {
        if (j >= b.length || (i < a.length && a[i] <= b[j])) {
          merged.push(a[i]);
          steps.push(step(`Take ${a[i]} from list A`, `Merged so far: ${merged.join(" → ")}`, {
            active: [i], pointers: { A: i, B: j }, valuesOverride: a, secondaryOverride: b, result: merged.join(" → "),
          }));
          i += 1;
        } else {
          merged.push(b[j]);
          steps.push(step(`Take ${b[j]} from list B`, `Merged so far: ${merged.join(" → ")}`, {
            active: [j], pointers: { A: i, B: j }, valuesOverride: a, secondaryOverride: b, result: merged.join(" → "),
          }));
          j += 1;
        }
      }
      return steps;
    }

    case "linked-list-cycle": {
      const steps = [step("Fast and slow pointers", "Slow moves one node; fast moves two. They meet only if there is a cycle.")];
      const nextIndex = (index) => (index + 1 < nums.length ? index + 1 : target >= 0 && target < nums.length ? target : -1);
      let slow = 0;
      let fast = 0;
      for (let round = 1; round <= 12; round += 1) {
        slow = nextIndex(slow);
        fast = nextIndex(nextIndex(fast));
        steps.push(step(`Round ${round}`, slow === fast ? "Slow and fast met, so a cycle exists." : "Pointers are still apart.", {
          active: [slow, fast].filter((index) => index >= 0), pointers: { slow, fast },
          result: slow === fast ? "true" : undefined,
        }));
        if (slow === fast || slow < 0 || fast < 0) break;
      }
      return steps;
    }

    case "max-depth-tree":
    case "invert-tree":
    case "validate-bst": {
      const tree = parseTree(input.values);
      const steps = [step("Read the tree level by level", "Input is level-order; null means no node at that position.", { tree })];
      const visit = (index, depth, low, high) => {
        if (index >= tree.length || tree[index] === null) return problem.id === "max-depth-tree" ? 0 : true;
        const value = tree[index];
        if (problem.id === "max-depth-tree") {
          steps.push(step(`Visit ${value}`, `This node is at depth ${depth}.`, { active: [index], tree }));
          return 1 + Math.max(visit(index * 2 + 1, depth + 1), visit(index * 2 + 2, depth + 1));
        }
        if (problem.id === "invert-tree") {
          steps.push(step(`Swap children of ${value}`, "Mirror the left and right subtrees.", { active: [index], tree }));
          visit(index * 2 + 1, depth + 1);
          visit(index * 2 + 2, depth + 1);
          return true;
        }
        const valid = value > low && value < high;
        steps.push(step(`Check ${value}`, valid ? `It is inside (${low}, ${high}).` : `It breaks the allowed range (${low}, ${high}).`, {
          active: [index], tree, mapEntries: [["lower bound", low], ["upper bound", high]],
        }));
        if (!valid) return false;
        return visit(index * 2 + 1, depth + 1, low, value) && visit(index * 2 + 2, depth + 1, value, high);
      };
      const result = visit(0, 1, -Infinity, Infinity);
      steps.push(step("Result", problem.id === "max-depth-tree" ? `Maximum depth is ${result}.` : problem.id === "invert-tree" ? "Every node has swapped children." : result ? "Every node respects its BST range." : "A node broke its BST range.", {
        tree, result: String(result),
      }));
      return steps;
    }

    case "climbing-stairs": {
      const n = Math.max(0, Math.min(15, Math.floor(target)));
      const dp = [1, 1];
      const steps = [step("Build the DP table", "ways[i] = ways[i - 1] + ways[i - 2].", { dp: [1] })];
      for (let i = 1; i <= n; i += 1) {
        if (i > 1) dp[i] = dp[i - 1] + dp[i - 2];
        steps.push(step(`Step ${i}`, i <= 1 ? "There is 1 way to reach this step." : `${dp[i - 1]} ways from step ${i - 1} plus ${dp[i - 2]} ways from step ${i - 2}.`, {
          dp: dp.slice(0, i + 1), active: [i],
        }));
      }
      steps.push(step("Answer", `${dp[n] ?? 1} ways to reach step ${n}.`, { dp: dp.slice(0, n + 1), result: String(dp[n] ?? 1) }));
      return steps;
    }

    case "coin-change": {
      const amount = Math.max(0, Math.min(30, Math.floor(target)));
      const dp = Array(amount + 1).fill(Infinity);
      dp[0] = 0;
      const steps = [step("DP by amount", "dp[a] is the fewest coins needed to make amount a.", { dp: [...dp] })];
      for (let a = 1; a <= amount; a += 1) {
        for (const coin of nums) {
          if (coin <= a && dp[a - coin] + 1 < dp[a]) dp[a] = dp[a - coin] + 1;
        }
        steps.push(step(`Amount ${a}`, Number.isFinite(dp[a]) ? `Best is ${dp[a]} coin(s).` : "Not reachable yet with these coins.", {
          dp: [...dp], active: [a],
        }));
      }
      steps.push(step("Answer", Number.isFinite(dp[amount]) ? `${dp[amount]} coins.` : "Impossible, return -1.", {
        dp: [...dp], result: String(Number.isFinite(dp[amount]) ? dp[amount] : -1),
      }));
      return steps;
    }

    default: {
      // Generic pattern walkthrough for catalog problems without a bespoke
      // visualizer: the pattern idea, then the problem's own hints as steps.
      const PATTERN_IDEAS = {
        "Arrays & Hashing": "Trade space for time: remember what you have seen in a hash map or set so each lookup is O(1).",
        "Two Pointers": "Keep two indices moving toward each other (or in the same direction) and decide which one moves from what they point at.",
        "Sliding Window": "Grow a window on the right, shrink it from the left whenever it breaks the rule, and track the best valid window.",
        Stack: "Push work onto a stack and resolve it when the next element arrives; the top is always the most recent unresolved item.",
        "Binary Search": "Halve the search space each step: check the middle, then discard the half that cannot contain the answer.",
        "Linked List": "Rewire next pointers carefully, usually with a dummy head and slow/fast pointers; never lose the rest of the list.",
        Trees: "Think recursively: solve the left and right subtrees, then combine; pass down bounds or return values up.",
        "Heap / Priority Queue": "Keep the best candidates in a heap so the next one you need is always on top in O(log n).",
        Backtracking: "Choose, explore, un-choose: build a candidate step by step and prune branches that cannot work.",
        Tries: "Store words character by character in a tree so shared prefixes are shared work; search walks one node per character.",
        Graphs: "Model it as nodes and edges, then BFS for shortest paths or DFS for reachability, marking visited as you go.",
        "Advanced Graphs": "Weighted or constrained graphs usually mean Dijkstra, union-find, or a topological order with a twist.",
        "1-D Dynamic Programming": "Define dp[i] for a prefix, write the recurrence from smaller answers, and fill it in order.",
        "2-D Dynamic Programming": "Define dp over two dimensions (two strings, or row and column) and fill the table from base cases up.",
        Greedy: "Make the locally best choice each step and argue it never hurts the final answer; sorting often comes first.",
        Intervals: "Sort by start (or end) time, then sweep once, merging or counting overlaps against the last kept interval.",
        "Math & Geometry": "Look for the arithmetic pattern or in-place matrix transformation instead of simulating naively.",
        "Bit Manipulation": "XOR cancels pairs, AND/OR/shifts isolate bits; think in binary and count set bits.",
      };
      const idea = PATTERN_IDEAS[problem.pattern] || "Break the problem into smaller pieces and look for repeated work.";
      const hints = problem.hints || [];
      return [
        step(`${problem.pattern} pattern`, idea, { active: nums.length ? [0] : [] }),
        step("First observation", hints[0] || "Restate what the input gives you and what must be returned.", {
          active: nums.length > 1 ? [1] : [],
        }),
        step("Core technique", hints[1] || `The main tool here is: ${problem.dataStructure}.`, {
          active: nums.length > 2 ? [2] : [],
        }),
        step("Key detail", hints[2] || "Watch the edge cases: empty input, duplicates, and boundaries.", {
          active: nums.length > 3 ? [3] : [],
        }),
        step("Target complexity", `Aim for ${problem.targetComplexity}. Dry-run Example 1 from the Problem tab, then code it.`, {
          result: problem.targetComplexity,
        }),
      ];
    }
  }
}

function ArrayView({ values, current }) {
  if (!values.length) return null;
  const pointerLabels = {};
  Object.entries(current.pointers || {}).forEach(([label, index]) => {
    if (index >= 0 && index < values.length) {
      pointerLabels[index] = [...(pointerLabels[index] || []), label];
    }
  });

  return (
    <div className="flex flex-wrap items-start justify-center gap-2">
      {values.map((value, index) => {
        const active = current.active?.includes(index);
        const inWindow = current.window && index >= current.window[0] && index <= current.window[1];
        return (
          <div key={`${index}-${value}`} className="flex w-14 flex-col items-center">
            <div
              className={`grid h-14 w-14 place-items-center rounded-xl border text-base font-bold transition ${
                active
                  ? "border-emerald-400 bg-emerald-500/20 text-emerald-100 shadow-[0_0_0_3px_rgba(52,211,153,0.12)]"
                  : inWindow
                    ? "border-violet-700 bg-violet-950/50 text-violet-100"
                    : "border-slate-700 bg-slate-900 text-slate-100"
              }`}
            >
              {value}
            </div>
            <span className="mt-1 text-[10px] text-slate-500">[{index}]</span>
            <span className="min-h-4 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
              {(pointerLabels[index] || []).join(" · ")}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function TreeView({ tree, current }) {
  const levels = [];
  for (let start = 0, width = 1; start < tree.length; start += width, width *= 2) {
    levels.push(tree.slice(start, start + width));
  }
  return (
    <div className="space-y-3">
      {levels.map((level, depth) => (
        <div key={depth} className="flex justify-center gap-3">
          {level.map((value, offset) => {
            const index = 2 ** depth - 1 + offset;
            const active = current.active?.includes(index);
            return (
              <div
                key={index}
                className={`grid h-11 w-11 place-items-center rounded-full border text-sm font-bold ${
                  value === null
                    ? "border-dashed border-slate-800 text-slate-700"
                    : active
                      ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                      : "border-slate-700 bg-slate-900 text-slate-100"
                }`}
              >
                {value ?? "∅"}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default function Visualizer({ problem, value, onChange }) {
  const defaults = DEFAULTS[problem.id] || { values: "2, 7, 11, 15", target: 9 };
  const input = { ...defaults, ...(value || {}) };
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  const steps = useMemo(() => buildSteps(problem, input), [problem, input.values, input.secondary, input.target, input.text, input.text2]); // eslint-disable-line react-hooks/exhaustive-deps
  const current = steps[Math.min(stepIndex, steps.length - 1)] || steps[0];

  useEffect(() => {
    setStepIndex(0);
    setPlaying(false);
  }, [problem.id, input.values, input.secondary, input.target, input.text, input.text2]);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setInterval(() => {
      setStepIndex((index) => {
        if (index >= steps.length - 1) {
          setPlaying(false);
          return index;
        }
        return index + 1;
      });
    }, 1100);
    return () => window.clearInterval(timer);
  }, [playing, steps.length]);

  const update = (patch) => onChange({ ...input, ...patch });
  const hasValues = defaults.values !== undefined;
  const hasSecondary = defaults.secondary !== undefined;
  const hasText = defaults.text !== undefined;
  const hasText2 = defaults.text2 !== undefined;
  const hasTarget = defaults.target !== undefined;
  const displayValues = current.valuesOverride || parseNumbers(input.values);
  const displaySecondary = current.secondaryOverride || parseNumbers(input.secondary);
  const displayText = current.textValue ?? (hasText ? textForDisplay(problem, input) : "");

  function textForDisplay(currentProblem, currentInput) {
    if (currentProblem.id === "group-anagrams") return "";
    if (currentProblem.id === "evaluate-rpn") return "";
    return currentInput.text || "";
  }

  const inputClass =
    "min-w-0 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-emerald-600";

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#0b0f14]">
      <div className="border-b border-slate-800 px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-white">{problem.dataStructure} visualizer</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Change the input, then step through the idea before coding.
            </p>
          </div>
          <span className="rounded-full border border-emerald-900 bg-emerald-950/40 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
            Built for this problem
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {hasValues && (
            <label className="flex min-w-52 flex-1 items-center gap-2 text-xs text-slate-400">
              Values
              <input
                value={input.values || ""}
                onChange={(event) => update({ values: event.target.value })}
                className={`${inputClass} flex-1`}
                aria-label="Visualizer values"
              />
            </label>
          )}
          {hasSecondary && (
            <label className="flex min-w-44 flex-1 items-center gap-2 text-xs text-slate-400">
              List B
              <input
                value={input.secondary || ""}
                onChange={(event) => update({ secondary: event.target.value })}
                className={`${inputClass} flex-1`}
                aria-label="Second list values"
              />
            </label>
          )}
          {hasText && (
            <label className="flex min-w-52 flex-1 items-center gap-2 text-xs text-slate-400">
              Input
              <input
                value={input.text || ""}
                onChange={(event) => update({ text: event.target.value })}
                className={`${inputClass} flex-1`}
                aria-label="Visualizer text input"
              />
            </label>
          )}
          {hasText2 && (
            <label className="flex min-w-44 flex-1 items-center gap-2 text-xs text-slate-400">
              Second
              <input
                value={input.text2 || ""}
                onChange={(event) => update({ text2: event.target.value })}
                className={`${inputClass} flex-1`}
                aria-label="Second text input"
              />
            </label>
          )}
          {hasTarget && (
            <label className="flex items-center gap-2 text-xs text-slate-400">
              {TARGET_LABELS[problem.id] || "Target"}
              <input
                type="number"
                value={input.target ?? ""}
                onChange={(event) => update({ target: Number(event.target.value) })}
                className={`${inputClass} w-24`}
                aria-label={TARGET_LABELS[problem.id] || "Target"}
              />
            </label>
          )}
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-rows-[1fr_auto] overflow-hidden">
        <div className="min-h-0 overflow-y-auto px-4 py-5">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-5">
            {current.tree ? (
              <TreeView tree={current.tree} current={current} />
            ) : current.dp ? (
              <div className="flex flex-wrap justify-center gap-2">
                {current.dp.map((value, index) => (
                  <div key={index} className="flex w-14 flex-col items-center">
                    <div className={`grid h-14 w-14 place-items-center rounded-xl border font-bold ${
                      current.active?.includes(index)
                        ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                        : "border-slate-700 bg-slate-900 text-slate-100"
                    }`}>
                      {Number.isFinite(value) ? value : "∞"}
                    </div>
                    <span className="mt-1 text-[10px] text-slate-500">dp[{index}]</span>
                  </div>
                ))}
              </div>
            ) : displayText ? (
              <ArrayView values={[...displayText]} current={current} />
            ) : current.tokens ? (
              <ArrayView values={current.tokens} current={current} />
            ) : (
              <>
                <ArrayView values={displayValues} current={current} />
                {hasSecondary && (
                  <div className="w-full border-t border-slate-800 pt-4">
                    <p className="mb-2 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500">List B</p>
                    <ArrayView values={displaySecondary} current={{ ...current, active: [] }} />
                  </div>
                )}
              </>
            )}

            {(current.mapEntries?.length > 0 || current.stack?.length > 0) && (
              <div className="grid w-full gap-3 sm:grid-cols-2">
                {current.mapEntries?.length > 0 && (
                  <section className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      {problem.dataStructure}
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {current.mapEntries.map(([key, value]) => (
                        <span key={String(key)} className="rounded-md border border-violet-900 bg-violet-950/40 px-2 py-1 font-mono text-xs text-violet-100">
                          {String(key)} → {String(value)}
                        </span>
                      ))}
                    </div>
                  </section>
                )}
                {current.stack?.length > 0 && (
                  <section className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">Stack</h3>
                    <div className="mt-2 flex flex-col-reverse gap-1">
                      {current.stack.map((value, index) => (
                        <span key={`${value}-${index}`} className="rounded-md border border-emerald-900 bg-emerald-950/40 px-2 py-1 text-center font-mono text-xs text-emerald-100">
                          {String(value)}{index === current.stack.length - 1 ? "  ← top" : ""}
                        </span>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}

            <section className="w-full rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-center">
              <p className="text-sm font-semibold text-white">{current.title}</p>
              <p className="mx-auto mt-1 max-w-xl text-sm leading-6 text-slate-400">{current.explanation}</p>
              {current.result !== undefined && (
                <p className="mt-3 inline-block rounded-lg bg-emerald-500/10 px-3 py-1.5 font-mono text-sm font-semibold text-emerald-300">
                  {current.result}
                </p>
              )}
            </section>
          </div>
        </div>

        <div className="border-t border-slate-800 px-4 py-3">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => { setPlaying(false); setStepIndex(0); }}
              className="flex items-center gap-1.5 rounded-lg border border-slate-800 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-900"
            >
              <ArrowPathIcon className="h-4 w-4" /> Reset
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={stepIndex === 0}
                onClick={() => setStepIndex((index) => Math.max(0, index - 1))}
                className="rounded-lg border border-slate-800 p-2 text-slate-200 hover:bg-slate-900 disabled:opacity-40"
                aria-label="Previous step"
              >
                <ChevronLeftIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (stepIndex >= steps.length - 1) setStepIndex(0);
                  setPlaying((value) => !value);
                }}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                {playing ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="h-4 w-4" />}
                {playing ? "Pause" : "Play"}
              </button>
              <button
                type="button"
                disabled={stepIndex >= steps.length - 1}
                onClick={() => setStepIndex((index) => Math.min(steps.length - 1, index + 1))}
                className="rounded-lg border border-slate-800 p-2 text-slate-200 hover:bg-slate-900 disabled:opacity-40"
                aria-label="Next step"
              >
                <ChevronRightIcon className="h-4 w-4" />
              </button>
            </div>
            <span className="w-20 text-right text-xs text-slate-500">
              Step {Math.min(stepIndex + 1, steps.length)} / {steps.length}
            </span>
          </div>
          <div className="mx-auto mt-2 h-1 max-w-3xl overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-emerald-500 transition-all"
              style={{ width: `${((Math.min(stepIndex, steps.length - 1) + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
