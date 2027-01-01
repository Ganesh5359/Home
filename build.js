import { build } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'

// Produce a single portable file. The reference photographs stay on this device.
const result = await build({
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
await mkdir('dist',{recursive:true})
await writeFile('dist/index.html',output)
console.log('Built dist/index.html ('+Math.ceil(Buffer.byteLength(output)/1024)+' KB)')
