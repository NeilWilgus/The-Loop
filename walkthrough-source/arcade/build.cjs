const fs=require('node:fs')
module.exports=function arcadeSource(read,emit){
 const source=name=>read('arcade/'+name)
 const assets={}
 if(emit&&fs.existsSync('arcade/runtime/mame2003_plus_libretro.wasm')){
  const runtime=name=>source('runtime/'+name)
  const licensed=(name,license)=>'/*\n'+runtime(license)+'\n*/\n'+runtime(name)
  assets.engine='./'+emit('js','arcade','js',source('mame.js'))
  assets.loader=emit('js','mame','js',licensed('mame2003_plus_libretro.js','license.txt'))
  assets.zip=emit('js','fflate','js',licensed('index.js','LICENSE'))
  const wasm=fs.readFileSync('arcade/runtime/mame2003_plus_libretro.wasm')
  assets.wasm=emit('data','mame','bin',require('node:zlib').gzipSync(wasm))
 }else if(emit)console.warn('Arcade disabled: run node walkthrough-source\\arcade\\setup.cjs before building.')
 return source('interaction.js')
  .replace('/*ASSETS*/',()=>JSON.stringify(assets))
  .replace('/*CABINETS*/',()=>source('cabinets.js'))
  .replace('/*CONTROLS*/',()=>source('controls.js'))
}
