// Turns a Playwright JSON report into a Markdown table for the GitHub job summary.
import { readFileSync } from 'node:fs';

const report = JSON.parse(readFileSync(process.argv[2] ?? 'results.json', 'utf8'));
const projects = new Map();
const attention = [];

function visit(suite) {
  for (const spec of suite.specs ?? []) {
    for (const test of spec.tests) {
      const row = projects.get(test.projectName) ?? {
        expected: 0,
        flaky: 0,
        unexpected: 0,
        skipped: 0,
      };
      row[test.status] += 1;
      projects.set(test.projectName, row);
      if (test.status === 'unexpected' || test.status === 'flaky') {
        attention.push(`- **${test.status}** [${test.projectName}] ${spec.file}: ${spec.title}`);
      }
    }
  }
  suite.suites?.forEach(visit);
}
report.suites.forEach(visit);

console.log('## Test results\n');
console.log('| Project | Passed | Flaky | Failed | Skipped |');
console.log('| --- | ---: | ---: | ---: | ---: |');
for (const [name, r] of [...projects].sort(([a], [b]) => a.localeCompare(b))) {
  console.log(`| ${name} | ${r.expected} | ${r.flaky} | ${r.unexpected} | ${r.skipped} |`);
}
if (attention.length > 0) console.log(`\n### Needs attention\n\n${attention.join('\n')}`);
