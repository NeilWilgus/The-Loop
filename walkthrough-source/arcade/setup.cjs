// Install the non-threaded build for both HTTP LAN and HTTPS, outside source control.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {execFileSync,execSync}=require('node:child_process')
const {createHash}=require('node:crypto')
const runtime=path.join(__dirname,'runtime')
const cwd=fs.mkdtempSync(path.join(os.tmpdir(),'loop-mame-'))
function unpack(pkg,hash,...files){
 const name=execSync(`npm pack ${pkg} --silent --ignore-scripts`,{cwd,encoding:'utf8'}).trim()
 if(createHash('sha256').update(fs.readFileSync(path.join(cwd,name))).digest('hex')!==hash)
  throw Error('Unexpected package contents: '+pkg)
 execFileSync('tar',['-xf',name,...files],{cwd})
}
try{
 unpack('@emulatorjs/core-mame2003_plus@4.2.3','f0018fcdf04688ac940f9bff24ccbede9fca1c4a9273093a89a66742f6da07bd','package/mame2003_plus-wasm.data')
 execFileSync('tar',['-xf','package/mame2003_plus-wasm.data'],{cwd})
 unpack('fflate@0.8.2','61fd5061e2fc8e5e3e3129f7f2fec7bd78a313e1bf4becbf1cc1cc9998d141dc','package/umd/index.js','package/LICENSE')
 fs.mkdirSync(runtime,{recursive:true})
 for(const file of ['mame2003_plus_libretro.js','mame2003_plus_libretro.wasm','license.txt','package/umd/index.js','package/LICENSE'])
  fs.copyFileSync(path.join(cwd,file),path.join(runtime,path.basename(file)))
 console.log('Installed MAME 2003-Plus and fflate locally.')
}finally{
 fs.rmSync(cwd,{recursive:true,force:true})
}
