// If a phone cannot start the worker, Python runs in the page instead. runner.py still stops endless loops there.
import { big } from './big.js';
import { solution } from './problems.js';

let worker, booted, inPage, waiting = new Map(), next = 1;

export function warmUp() {
  if (worker) return booted;
  worker = new Worker(new URL('./py-worker.js', import.meta.url), { type: 'module' });
  booted = new Promise((resolve, reject) => {
    worker.onmessage = ({ data }) => {
      if (data.ready) return resolve();
      if (data.failed) return reject(new Error(data.failed));
      waiting.get(data.id)?.(data);
      waiting.delete(data.id);
    };
    worker.onerror = (e) => reject(new Error(e.message || 'Python could not start'));
  });
  booted = booted.catch(async (e) => {
    console.info('Python runs in the page:', e.message);
    worker?.terminate();
    try {
      const { loadPyodide } = await import('../vendor/pyodide/pyodide.mjs');
      const [py, source] = await Promise.all([loadPyodide({ indexURL: new URL('../vendor/pyodide/', import.meta.url).href }), fetch(new URL('./runner.py', import.meta.url)).then((r) => r.text())]);
      py.runPython(source);
      inPage = py.globals.get('run_json');
    } catch (again) { worker = null; throw again; }
  });
  return booted;
}

/** With `hard`, code that passes must also manage a big input. */
export async function runPython(problem, source, hard = false) {
  const [what, args, times = 1] = (hard && big[problem.key]) || [];
  const request = { source, fn: problem.fn, tests: problem.tests, big: args && { what, args, times, check: problem.tests[0].check, model: solution(problem) } };
  await warmUp();
  if (inPage) return JSON.parse(inPage(JSON.stringify(request)));
  const id = next++;
  return new Promise((resolve) => {
    // The Python side stops endless loops itself. This is the backstop for one slow single line.
    const timer = setTimeout(() => {
      worker.terminate(); worker = null; waiting.clear(); warmUp();
      resolve({ ok: false, tests: [], steps: [], error: { kind: 'endless', line: 1, plain: 'This took too long, so I stopped it. Check what makes the loop end.', python: '' } });
    }, args ? 25000 : 10000);
    waiting.set(id, (data) => { clearTimeout(timer); 
      if (!data.broken) return resolve(data.result);
      // Python itself fell over, for example from too many calls inside each other. It cannot go on, so start a new one.
      console.info('Python restarted:', data.broken); worker.terminate(); worker = null; waiting.clear(); warmUp();
      resolve({ ok: false, tests: [], steps: [], error: { kind: 'crash', line: 1, plain: 'This was too much for Python on this device, so I restarted it. Look for something that calls itself, or grows, without end.', python: '' } });
    });
    worker.postMessage({ id, request });
  });
}
