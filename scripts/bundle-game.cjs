const fs=require('fs'); const path=require('path');
const three=fs.readFileSync(path.join(path.dirname(require.resolve('three')), 'three.min.js'),'utf8');
const html=fs.readFileSync('src/game.html','utf8').replace('<script type="module">','<script>'+three.replace(/<\/script/gi,'<\\/script')+'</script><script type="module">').replace('/* THREE_IMPORT */','const THREE = window.THREE;');
fs.writeFileSync('src/game.generated.js','export default '+JSON.stringify(html)+';\n');
