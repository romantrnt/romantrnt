import {existsSync,writeFileSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const input=process.argv[2];
if(!input||!existsSync(input))throw Error('Provide the absolute path of the user-approved NEW film.');
const output=resolve('public/assets/project-field.mp4');
if(resolve(input)===output)throw Error('Keep the original input separate from the web copy.');
function run(command,args){const result=spawnSync(command,args,{stdio:'inherit'});if(result.status!==0)throw Error(`${command} failed`);}
run('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',resolve(input),'-an','-vf','scale=w=min(1920\\,iw):h=min(1080\\,ih):force_original_aspect_ratio=decrease:force_divisible_by=2','-c:v','libx264','-crf','20','-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart',output]);
run('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',output,'-frames:v','1','-c:v','libwebp','-quality','90','public/assets/project-field-poster.webp']);
const sha256=createHash('sha256').update(readFileSync(output)).digest('hex');
writeFileSync('src/media.json',JSON.stringify({approved:true,video:'project-field.mp4',poster:'project-field-poster.webp',sha256},null,2)+'\n');
run(process.execPath,['scripts/verify-media.mjs']);
