import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_WIP_LIMIT,activeCount,requiresWipOverride,changeTaskStage,filterTasks,validateWipLimit,makeTask} from '../src/lib/kanban.ts';
const inProgress = (id, blocked=false) => ({...makeTask('Work '+id,null),id,stage:'in_progress',blocked});
test('default capacity is three, configurable 1-10',()=>{
  assert.equal(DEFAULT_WIP_LIMIT,3);
  for (const x of [1,3,10]) assert.equal(validateWipLimit(x),true);
  for (const x of [0,11,2.5,NaN]) assert.equal(validateWipLimit(x),false);
});
test('global WIP includes blocked tasks',()=>{
  assert.equal(activeCount([inProgress('a'),inProgress('b',true)]),2);
});
test('entering In Progress at limit requires override, finishing does not',()=>{
  const tasks=[inProgress('a'),inProgress('b'),inProgress('c'),{...makeTask('New',null),id:'d',stage:'ready'}];
  assert.equal(requiresWipOverride(tasks,3,'d','in_progress'),true);
  assert.throws(()=>changeTaskStage(tasks,'d','in_progress',false,3),/WIP_LIMIT_REACHED/);
  const started=changeTaskStage(tasks,'d','in_progress',true,3);
  assert.equal(activeCount(started),4);
  assert.equal(activeCount(changeTaskStage(started,'a','done')),3);
});
test('moving blocked work out clears blocking state',()=>{
  const task=inProgress('a',true);
  const moved=changeTaskStage([{...task,blockReason:'Waiting for feedback'}],'a','ready');
  assert.equal(moved[0].blocked,false);
  assert.equal(moved[0].blockReason,'');
});
test('filters do not mutate tasks or global WIP',()=>{
  const p=inProgress('a',true); const q={...makeTask('Other',null),id:'b',priority:'high'};
  const tasks=[p,q];
  const results=filterTasks(tasks,{projectId:'all',search:'Other',priority:'all',date:'all'});
  assert.equal(results.length,1);
  assert.equal(activeCount(tasks),1);
});
