const fs=require('fs'),path=require('path');
const three=fs.readFileSync(path.join(path.dirname(require.resolve('three')),'three.module.js'),'utf8');
let html=fs.readFileSync('src/game.html','utf8');
const moduleSource=Buffer.from(three).toString('base64');
const pattern=/import\s+\*\s+as\s+THREE\s+from\s+['"][^'"]+['"];?/;
if(!pattern.test(html))throw Error('Three.js import missing');
html=html.replace(pattern, "import * as THREE from 'data:text/javascript;base64,"+moduleSource+"';");
fs.writeFileSync('src/game.generated.js','export default '+JSON.stringify(html)+';\n');
