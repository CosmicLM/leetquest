// Real Python, off the main thread so an endless loop can never freeze the app.
import { loadPyodide } from '../vendor/pyodide/pyodide.mjs';

const ready = (async () => {
  const [py, source] = await Promise.all([
    loadPyodide({ indexURL: new URL('../vendor/pyodide/', import.meta.url).href }),
    fetch(new URL('./runner.py', import.meta.url)).then((r) => r.text()),
  ]);
  py.runPython(source);
  return py.globals.get('run_json');
})();
ready.then(() => postMessage({ ready: true }), (e) => postMessage({ failed: String(e) }));
onmessage = async ({ data }) => {
  try { const run = await ready; postMessage({ id: data.id, result: JSON.parse(run(JSON.stringify(data.request))) }); }
  catch (e) { postMessage({ id: data.id, broken: String(e) }); }
};
