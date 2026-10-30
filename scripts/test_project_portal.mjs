import assert from 'node:assert/strict';
import { progress } from '../lib/projects/model.ts';

assert.equal(progress([]), 0);
assert.equal(progress(Array.from({length: 6}, () => ({status: 'pending'}))), 0);
assert.equal(progress([{status: 'completed'}, ...Array.from({length: 5}, () => ({status: 'pending'}))]), 17);
assert.equal(progress(Array.from({length: 6}, () => ({status: 'completed'}))), 100);
console.log('PASS: progress derived from completed stages. Live Neon authentication, persistence and authorization checks are still pending.');
