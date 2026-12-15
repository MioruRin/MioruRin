import {readFileSync,writeFileSync} from 'node:fs'
async function list(){
  const rows=[]
  for(let page=1;;page++){
    const headers={'User-Agent':'MioruRin-profile'}
    if(process.env.GH_TOKEN) headers.Authorization='Bearer '+process.env.GH_TOKEN
    const r=await fetch('https://api.github.com/users/MioruRin/repos?type=owner&per_page=100&page='+page,{headers})
    if(!r.ok) throw Error('GitHub '+r.status)
    const data=await r.json()
    rows.push(...data.filter(x=>!x.private))
    if(data.length<100) return rows
  }
}
const repos=process.argv[2]? JSON.parse(readFileSync(process.argv[2],'utf8')):await list()
const colors=['#f299ba','#b3a0ec','#89b7e1','#90cbbf','#ffc084','#91a1df','#bdc5cf']
function save(name,w,h,body){
 writeFileSync('assets/'+name+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<style>text{font-family:'Segoe UI',Arial,'Microsoft YaHei',sans-serif;fill:#51394b}.panel{fill:#fff9fa;stroke:#f3dce3}.muted{fill:#715968}@media(prefers-color-scheme:dark){text{fill:#f6f2ff}.panel{fill:#211c25;stroke:#443240}.muted{fill:#d5c1cf}}</style>
<rect class="panel" x="1" y="1" width="${w-2}" height="${h-2}" rx="17"/>
${body}</svg>`)
}
const projects=[
 ['MioCompression','Windows 压缩与批量解压工具','M2 7l10-5 10 5v11l-10 5-10-5z M2 7l10 5 10-5 M12 12v11 M7 5l10 5'],
 ['DolbyVisionPayloadEditor','编辑显示器 EDID 中的杜比视界参数','M2 3H22V17H2Z M12 17V21 M7 21H17 M6 7V13L11 10Z M18 7V13L13 10Z'],
 ['win-acl-checker','检查和修复 Windows 目录访问权限','M12 2L21 6V12Q20 19 12 22Q4 19 3 12V6Z M8 12L11 15L16 9'],
 ['qilian-webgis','祁连山国家公园监测地图','M1 20L9 4l5 9 3-6 6 13z M6 10l3 2 3-2']
]
projects.forEach(([name,desc,path],i)=>{
 const r=repos.find(x=>x.name===name)
 if(!r || r.fork !== false) throw Error('Expected public non-fork repo '+name)
 save(name,400,139,`<g transform="translate(21 19)" stroke="${colors[i]}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="${path}"/></g>
<text x="57" y="39" font-size="21" font-weight="700">${name}</text>
<text x="22" y="74" font-size="16">${desc}</text>
<circle cx="28" cy="108" r="6" fill="${colors[i]}"/>
<text x="42" y="113" font-size="15" class="muted">${[r.language,r.fork?'Fork':null].filter(Boolean).join(' · ')}</text>
<text x="377" y="113" text-anchor="end" class="muted" font-size="15">☆ ${r.stargazers_count}　 Forks ${r.forks_count}</text>`)
})
const tally=new Map()
for(const {language,fork} of repos) if(language&&!fork) tally.set(language,(tally.get(language)||0)+1)
const entries=[...tally].sort(([a,x],[b,y])=>y-x||a.localeCompare(b,'en'))
const total=entries.reduce((s,e)=>s+e[1],0)
if(!total) throw Error('No stats')
if(entries.length>6) entries.push(['其他',entries.splice(5).reduce((s,e)=>s+e[1],0)])
let x=24,body=`<text x="24" y="32" class="muted" font-size="16">按主语言统计 · ${total} 个公开仓库（不含 Fork 和未识别语言的仓库）</text>`
entries.forEach(([lang,count],i)=>{
 const w=(762-4*entries.length)*count/total
 const c=colors[i]
 body+=`<rect x="${x}" y="50" width="${w}" height="16" rx="6" fill="${c}"/>
<g transform="translate(${31+i%3*258} ${99+Math.floor(i/3)*33})"><circle r="6" fill="${c}"/><text x="15" y="6" font-size="17" font-weight="600">${lang}</text><text x="207" y="6" text-anchor="end" class="muted" font-size="16">${+(count*100/total).toFixed(1)}%</text></g>`
 x+=w+4
})
save('languages',806,128+33*(Math.ceil(entries.length/3)-1),body)


