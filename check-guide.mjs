// 글 품질 검사: node check-guide.mjs <slug>   ('고칠 것'이 없어야 통과, 종료 코드 0)
import {additionalGuides} from './additional-guides.mjs';import {dailyGuides} from './daily-guides.mjs';import {readdirSync} from 'node:fs';
const all=[...additionalGuides,...dailyGuides],slugs=new Set([...all.map(a=>a.slug),...readdirSync(new URL('./dist/guides/',import.meta.url))]);
const g=all.find(a=>a.slug===process.argv[2]);if(!g){console.log('글 없음: '+process.argv[2]);process.exit(1);}
const strip=s=>s.replace(/<[^>]+>/g,'');
const html=[g.lead,...g.sections.map(s=>s[1]),g.extra||'',...g.faq.map(f=>f[1])].join('\n');
const prose=strip([g.lead,...g.sections.map(s=>s[1]),...g.faq.map(f=>f[1])].join('\n'));
const len=strip(html).replace(/\s/g,'').length;const sent=(prose.match(/[요다죠까][.!?]/g)||[]).length||1;
const attr=(prose.match(/(에 따르면|라고 (적|설명|권|소개|안내|해요|말|밝|쓰|부르|정리|봐|했)|고 (적었|설명해|권해|소개해|안내해|밝혔|정리해|써요)|(Apple|애플|Google|구글|Microsoft|마이크로소프트|Samsung|삼성)(은|는|의) (설명|안내|도움말))/g)||[]).length;
const links=[...html.matchAll(/href="\/guides\/([^"/]+)\/"/g)].map(m=>m[1]);const bad=[];
for(const k of ['slug','cat','icon','title','desc','time','published','modified','reviewed','lead','note','sections','faq','sources'])if(!(k in g))bad.push('필드 없음: '+k);
if(Math.round(attr/sent*100)>10)bad.push(`자료를 옮겨 읽는 문장 ${attr}개(${Math.round(attr/sent*100)}%, 10% 이하로)`);
if(new Set(links).size<2)bad.push(`본문 관련 글 링크 ${new Set(links).size}개(2개 이상)`);
for(const l of links)if(!slugs.has(l))bad.push('없는 글 링크: '+l);if(links.includes(g.slug))bad.push('자기 글 링크');
if(g.sources.length<2)bad.push('출처 2개 미만');if(len<3000)bad.push(`본문 ${len}자(3000자 이상)`);
if(/바탕으로 정리|직접 읽고/.test(g.note))bad.push('note에 출처 나열');
if(g.sections.some(s=>s[1].includes('<p')||s[1].includes('</p>')))bad.push('본문에 <p> 태그 금지(문단은 \\n\\n)');
console.log(`${g.slug}: 본문 ${len}자, 인용 ${Math.round(attr/sent*100)}%, 링크 ${links.length}개, 출처 ${g.sources.length}개`);bad.forEach(b=>console.log('고칠 것 '+b));if(!bad.length)console.log('통과');process.exitCode=bad.length?1:0;
