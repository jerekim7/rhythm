import test from 'node:test';
import assert from 'node:assert/strict';
import {makeTask,changeTaskStage,activeCount,filterTasks} from '../src/lib/kanban.ts';
import {matchesCompletion,boardTasks,initialStage,parseDisplay,displayName,capacityText,capacitySummary} from '../src/lib/experience.ts';
const now=new Date(2026,11,24,12);
const at=(y,m,d)=>new Date(y,m,d,12).toISOString();
const done=(date)=>({...makeTask('Synthetic completion',null),stage:'done',completedAt:date});
test('completion visibility uses inclusive local calendar days, not due date',()=>{
  assert.equal(matchesCompletion(done(at(2026,11,18)),'7',now),true);
  assert.equal(matchesCompletion(done(at(2026,11,17)),'7',now),false);
  assert.equal(matchesCompletion(done(at(2026,10,25)),'30',now),true);
  assert.equal(matchesCompletion(done(at(2026,10,24)),'30',now),false);
  assert.equal(matchesCompletion(done(at(2026,11,24)),'today',now),true);
  assert.equal(matchesCompletion(done(at(2026,11,23)),'today',now),false);
  assert.equal(matchesCompletion(done(at(2026,0,1)),'all',now),true);
});
test('completion week is Monday to Sunday and crosses year boundary',()=>{
  const jan=new Date(2027,0,1,12);
  assert.equal(matchesCompletion(done(at(2026,11,28)),'week',jan),true);
  assert.equal(matchesCompletion(done(at(2026,11,27)),'week',jan),false);
});
test('Due today excludes Done, generic Today can include Done',()=>{
  const open={...makeTask('Synthetic due',null),dueDate:'2026-12-24'};
  const completed={...done(at(2026,11,24)),dueDate:'2026-12-24'};
  const notDue=makeTask('Undated',null);
  assert.deepEqual(boardTasks([open,completed,notDue],'7',true,now),[open]);
  assert.equal(filterTasks([open,completed],{projectId:'all',search:'',priority:'all',date:'today'},now).length,2);
});
test('reopening removes from completion history without touching other tasks',()=>{
  const task=done(at(2026,11,18));
  assert.equal(changeTaskStage([task],task.id,'done')[0].completedAt,task.completedAt);
  const reopened=changeTaskStage([task],task.id,'ready')[0];
  assert.equal(reopened.completedAt,null);
  assert.equal(matchesCompletion(reopened,'all',now),false);
});
test('global WIP independent of visible completion window; initial tab prioritizes active',()=>{
 const active={...makeTask('Synthetic active',null),stage:'in_progress'};
 const ready={...makeTask('Synthetic ready',null),stage:'ready'};
 const tasks=[active,ready,done(at(2026,0,1))];
 assert.equal(boardTasks(tasks,'7',false,now).length,2);
 assert.equal(activeCount(tasks),1);
 assert.equal(initialStage(tasks),'in_progress');
 assert.equal(initialStage([ready]),'ready');
 assert.equal(initialStage([]),'backlog');
});
test('display preferences validate safely and greetings never expose email',()=>{
 assert.deepEqual(parseDisplay('invalid'),{layout:'horizontal',completed:'7',guideDismissed:false,visited:false});
 assert.equal(parseDisplay('{"layout":"wrapped","completed":"30","guideDismissed":true}').layout,'wrapped');
 assert.equal(displayName({name:'Synthetic Person'}),'Synthetic');
 assert.equal(displayName({name:'synthetic@example.test'}),'');
 assert.equal(capacityText(2,3),'1 slot available');
 assert.equal(capacityText(4,3),'1 over your limit');
});

test('master board capacity summary reads naturally at zero, singular and plural, full and over capacity',()=>{
  assert.equal(capacitySummary(0,3),'You have no tasks in progress and 3 available slots.');
  assert.equal(capacitySummary(1,3),'You have 1 task in progress and 2 available slots.');
  assert.equal(capacitySummary(2,3),'You have 2 tasks in progress and 1 available slot.');
  assert.equal(capacitySummary(3,3),'You have 3 tasks in progress and are at your limit.');
  assert.equal(capacitySummary(4,3),'You have 4 tasks in progress, 1 over your limit.');
});
