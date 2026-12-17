const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../src/game.html'),'utf8');
const code=source.split('/* QUICK_GUIDE_HELPER_START */')[1].split('/* QUICK_GUIDE_HELPER_END */')[0];
const show=vm.runInNewContext(code+'\nshouldShowQuickGuide');
test('quick guide auto-opens only for a new player outside missions',()=>{for(const seen of [false,true])for(const returning of [false,true])for(const inMission of [false,true])assert.equal(show({seen,returning,inMission}),!seen&&!returning&&!inMission)});
test('guide dismiss persists and can be reopened from Help',()=>{assert.ok(source.includes("garageWrite(guideKey,'1')"));assert.ok(source.includes('data-a="guide">Driving quick guide'));assert.ok(source.includes('if(showFirstGuide)act.guide()'));assert.ok(source.includes('start:()=>{act.closeSheet();press($(\'garageStart\'))}'))});
