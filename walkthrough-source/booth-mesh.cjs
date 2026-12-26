const fs=require('fs')
const source=fs.readFileSync(__dirname+'/booths.js','utf8')
const data=Function(source.split('const boothMeshes=')[0]+';return boothParts()')()
fs.writeFileSync(__dirname+'/../blender-source/booth-mesh.json',JSON.stringify(data))
