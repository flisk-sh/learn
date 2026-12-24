import assert from 'node:assert/strict';
import { test } from 'node:test';
import { filterJobs } from '../src/filter.js';

const jobs = [
  { id: 1, company: 'Blue Door Coffee', role: 'Frontend developer' },
  { id: 2, company: 'North Harbour Maps', role: 'Node.js developer' },
];
const ids = (text) => filterJobs(jobs, text).map((job) => job.id);

test('finds a company or a role, whatever the capital letters', () => {
  assert.deepEqual(ids('COFFEE'), [1]);
  assert.deepEqual(ids(' node '), [2]);
});

test('an empty search shows everything, and an unknown word shows nothing', () => {
  assert.deepEqual(ids(''), [1, 2]);
  assert.deepEqual(ids('bakery'), []);
});
