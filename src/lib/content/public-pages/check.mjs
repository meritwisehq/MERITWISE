import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const get = name => JSON.parse(readFileSync(new URL(name+'.json',import.meta.url),'utf8'))
const pages=get('pages.en-IN'), groups=get('policy-index'), ui=get('ui.en-IN'), footer=get('brand-footer'), states=get('states.en-IN')
const known=new Set([...Object.keys(pages),'/courses','/certificates','/purchases','/sitemap','https://axiomis.in','https://cybercrime.gov.in/','https://consumerhelpline.gov.in/','action:track','action:preferences','tel:1930'])
assert.equal(Object.keys(pages).length,33)
assert.equal(new Set(Object.values(groups).flat()).size,19)
for(const r of Object.values(groups).flat())assert(pages[r])
for (const [r,p] of Object.entries(pages)){
 assert.equal(p.path,r)
 assert.equal(p.canonical,'https://meritwise.in'+r)
 assert(p.sections.length>=3 && ui[r] && p.status==='review_required')
 assert.equal(new Set(p.sections.map(s=>s.anchor)).size,p.sections.length)
 for(const a of p.actions)assert(known.has(a.target),a.target)
}
assert.equal(pages['/faq'].sections.length,42)
for(const g of Object.values(footer.groups))for(const a of Object.values(g))assert(known.has(a),a)
assert.equal(footer.brand.copyright,'© 2027 AXIOMIS TECHNOLOGIES. All rights reserved.')
assert.equal(footer.brand.description,pages['/about'].lead)
assert(!/read draft|sample-certificate|free to learn|certification fees|development fixtures/i.test(JSON.stringify({pages,footer,states})))
console.log('Passed content checks for 33 routes, 19 policies, 42 answers and footer target registry. Live routes and services require separate testing.')
