import { build } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'

// A clean checkout runs the 3D studio without local reference controls.
const publicSite=process.argv.includes('--public') || process.env.VERCEL==='1'
const withReferences=!publicSite && existsSync('references/plans/Plan.jpg')
const result = await build({
  mode: withReferences?'production':'public',
  configFile: false,
  base: './',
  build: {
    write: false,
    assetsInlineLimit: 1000000,
    modulePreload: false,
    rollupOptions: {output:{inlineDynamicImports:true}}
  }
})
const js = result.output.find(file => file.type === 'chunk' && file.isEntry)
const css = result.output.find(file => file.fileName.endsWith('.css'))
const template = result.output.find(file => file.fileName === 'index.html')
if (!js || !css || !template) throw Error('Missing application assets')
const output = template.source
  .replace(/<script id="static-entry">.*?<\/script>/,'')
  .replace(/<script type="module"[^>]*src="[^"]+"><\/script>/, () =>
    '<script type="module">'+js.code.replace(/<\/script/gi,'<\\/script')+'</script>')
  .replace(/<link rel="stylesheet"[^>]+>/, () => '<style>'+css.source+'</style>')
if (!output.includes(js.code.slice(0,100)) || !output.includes('data:font/woff2')) {
  throw Error('Unable to inline the application or font')
}
const dir=publicSite?'dist/site':'dist'
if(!withReferences){
  // Only these three approved texture files may be embedded in a public build.
  const textures=['granite.jpeg','terrace-tile.jpg','skyline.jpg']
  const allowed=await Promise.all(textures.map(file=>readFile('src/textures/'+file,'base64')))
  const embedded=Array.from(output.matchAll(/data:image\/(?:jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)/g),m=>m[1])
  if(embedded.length!==allowed.length || allowed.some(data=>!embedded.includes(data))){
    throw Error('Unexpected image assets in public build')
  }
}
await mkdir(dir,{recursive:true})
await writeFile(dir+'/index.html',output)
console.log('Built '+dir+'/index.html ('+Math.ceil(Buffer.byteLength(output)/1024)+' KB)')
