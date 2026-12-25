import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import './check.mjs'
const src=fileURLToPath(new URL('..',import.meta.url))
const output=resolve(process.argv[2]||'硬件工坊.html')
if(output.toLowerCase()===resolve(src,'index.html').toLowerCase()||!output.endsWith('.html')){
  throw new Error('请为离线版指定独立的 .html 输出文件。')
}
const read=f=>readFileSync(resolve(src,f.split('?')[0]),'utf8')
function embed(images){
  return images.replace(/assets\/[\w-]+\.(?:webp|png)/g,path=>{
    const data=readFileSync(resolve(src,path))
    return `data:image/${path.split('.').pop()};base64,${data.toString('base64')}`
  })
}
const html=embed(read('index.html').replace(/<link rel="preload"[^>]+>/g,''))
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,path)=>`<style>\n${read(path)}\n</style>`)
  .replace(/<script\b[^>]* src="([^"]+)"><\/script>/g,(_,path)=>{
    let js=read(path)
    if(path.startsWith('assets.js'))js=embed(js)
    return `<script>\n${js.replace(/<\/script/gi,'<\\/script')}\n</script>`
  })
if(/<script [^>]*src=|<link rel="stylesheet"/.test(html))throw new Error('离线版仍有外部依赖。')
writeFileSync(output,html,'utf8')
console.log(`已生成 ${output}`)
