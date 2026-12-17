const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../src/game.html'),'utf8');
const code=source.split('/* STARTER_CREDIT_HELPER_START */')[1].split('/* STARTER_CREDIT_HELPER_END */')[0];
const claim=vm.runInNewContext(code+'\nclaimStarterCredits');
test('new player receives 750 credits once',()=>{const c={cash:0,done:0};assert.equal(claim(c,false),true);assert.equal(c.cash,750);c.cash=0;assert.equal(claim(c,true),false);assert.equal(c.cash,0)});
test('existing balance and career progress survive migration',()=>{for(const [cash,done,flag] of [[50000,0,true],[325,2,false],[0,3,false],[750,0,false]]){const c={cash,done};claim(c,flag);assert.equal(c.cash,cash);assert.equal(c.done,done)}});
test('workshop uses the one-time flag instead of the test-credit floor',()=>{assert.ok(source.includes('if(claimStarterCredits(career,garageTester)){garageTester=true;saveCareer();careerUI();saveGarageState(false)}'));assert.doesNotMatch(source,/career\.cash=Math\.max\(career\.cash,50000\)/)});
