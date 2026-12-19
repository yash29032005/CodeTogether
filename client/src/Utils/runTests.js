// Runs the user's JavaScript solution against a problem's test cases in a
// Web Worker (no DOM access), with network APIs disabled and a hard timeout
// so an infinite loop cannot freeze the page. This is real execution of the
// submitted function, not a simulation.

const WORKER_SOURCE = `
  // Disable network access inside the worker before user code runs.
  const blocked = () => { throw new Error("Network access is disabled in the test runner"); };
  self.fetch = blocked;
  self.XMLHttpRequest = undefined;
  self.WebSocket = undefined;
  self.importScripts = blocked;

  const canonical = (value) => {
    if (Array.isArray(value)) return value.map(canonical);
    if (value && typeof value === "object") {
      return Object.keys(value).sort().reduce((acc, key) => {
        acc[key] = canonical(value[key]);
        return acc;
      }, {});
    }
    return value;
  };
  const deepEqual = (a, b) =>
    JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));

  self.onmessage = (event) => {
    const { code, functionName, tests } = event.data;
    let fn;
    try {
      // Evaluate the submission and pull out the named function.
      fn = new Function(code + "\\n;return typeof " + functionName +
        " === 'function' ? " + functionName + " : undefined;")();
    } catch (err) {
      self.postMessage({ error: "Could not parse your code: " + err.message });
      return;
    }
    if (typeof fn !== "function") {
      self.postMessage({
        error: "Define a function named " + functionName + " to run the tests.",
      });
      return;
    }
    const results = tests.map((test) => {
      try {
        const args = JSON.parse(JSON.stringify(test.args));
        const actual = fn(...args);
        return {
          args: test.args,
          expected: test.expected,
          actual: actual === undefined ? null : actual,
          passed: deepEqual(actual, test.expected),
        };
      } catch (err) {
        return {
          args: test.args,
          expected: test.expected,
          actual: null,
          passed: false,
          error: err.message,
        };
      }
    });
    self.postMessage({ results });
  };
`;

export function runTests({ code, functionName, tests, timeoutMs = 3000 }) {
  return new Promise((resolve) => {
    let worker;
    try {
      const blob = new Blob([WORKER_SOURCE], { type: "text/javascript" });
      worker = new Worker(URL.createObjectURL(blob));
    } catch (err) {
      resolve({ error: `Test runner unavailable: ${err.message}` });
      return;
    }

    const timer = setTimeout(() => {
      worker.terminate();
      resolve({
        error: `Timed out after ${timeoutMs / 1000}s — check for an infinite loop.`,
      });
    }, timeoutMs);

    worker.onmessage = (event) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(event.data);
    };
    worker.onerror = (event) => {
      clearTimeout(timer);
      worker.terminate();
      resolve({ error: event.message || "Test runner crashed." });
    };
    worker.postMessage({ code, functionName, tests });
  });
}
