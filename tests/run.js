const path = require('node:path');
const { spawnSync } = require('node:child_process');

// Keep the manifest explicit so a missing or renamed suite fails CI.
const suites = [
  'automated/test_overview.js',
  'probes/probe_pbs_widening.js',
  'probes/probe_se_import.js',
  'automated/test_se_import_core.js',
  'automated/test_se_matching_matrix.js',
  'probes/probe_same_day.js',
  'automated/test_apps_script_v224.js',
  'probes/probe_stage2.js',
  'probes/probe_ids.js',
  'probes/probe_dobmatch.js',
  'probes/probe_v2128.js',
  'probes/probe_v2129.js',
  'probes/probe_v21210.js',
  'probes/probe_v21211.js',
  'probes/probe_v213.js',
  'probes/probe_v2134.js',
  'probes/probe_v2137.js',
  'probes/probe_v2138.js',
  'automated/test_se_field.js',
  'probes/probe_se_field.js',
  'probes/probe_v2141.js',
  'probes/probe_v2142.js',
  'probes/probe_backup_restore.js',
  'probes/probe_ack_identity.js'
];

let passed = 0;
let failed = 0;
let failedSuites = 0;
for (const suite of suites) {
  const result = spawnSync(process.execPath, [path.join(__dirname, suite)], {
    encoding: 'utf8',
    timeout: 300_000
  });
  const stdout = result.stdout || '';
  const passes = (stdout.match(/^PASS\b/gm) || []).length;
  const failures = (stdout.match(/^FAIL\b/gm) || []).length;
  passed += passes;
  failed += failures;
  console.log(`${suite}   pass=${passes} fail=${failures}`);
  if (result.error || result.status !== 0 || failures || !passes) {
    failedSuites++;
    console.error(stdout, result.stderr || '', result.error || `exit=${result.status} signal=${result.signal}`);
  }
}
console.log(`TOTAL pass=${passed} fail=${failed}   failed suites=${failedSuites}/${suites.length}`);
process.exitCode = failedSuites ? 1 : 0;
