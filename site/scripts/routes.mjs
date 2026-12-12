import {readFileSync} from 'node:fs';
export const topics=JSON.parse(readFileSync(new URL('../src/topics.json',import.meta.url),'utf8'));
const slugs=topics.map(t=>t.slug);
if(new Set(slugs).size!==slugs.length||slugs.some(s=>typeof s!=='string'||!s||!/^[-a-z0-9]+$/.test(s)))throw Error('Post slugs must be unique, nonempty lowercase words separated by hyphens.');
export const routes=['','folder','posts','about','contacts','playground',...slugs.map(s=>'posts/'+s)];
