// If a phone cannot start the worker, Python runs in the page instead. runner.py still stops endless loops there.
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

export async function runPython(problem, source) {
  await warmUp();
  if (inPage) return JSON.parse(inPage(JSON.stringify({ source, fn: problem.fn, tests: problem.tests })));
  const id = next++;
  return new Promise((resolve, reject) => {
    // The Python side stops endless loops itself. This is the backstop for one slow single line.
    const timer = setTimeout(() => {
      worker.terminate(); worker = null; waiting.clear(); warmUp();
      resolve({ ok: false, tests: [], steps: [], error: { kind: 'endless', line: 1, plain: 'This took too long, so I stopped it. Check what makes the loop end.', python: '' } });
    }, 10000);
    waiting.set(id, (data) => { clearTimeout(timer); data.broken ? reject(new Error(data.broken)) : resolve(data.result); });
    worker.postMessage({ id, request: { source, fn: problem.fn, tests: problem.tests } });
  });
}
