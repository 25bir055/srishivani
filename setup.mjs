import {existsSync,readFileSync,writeFileSync,copyFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
if(!existsSync('server/.env')) {
  const template=readFileSync('server/.env.example','utf8');
  writeFileSync('server/.env',template.replaceAll('GENERATE_LOCALLY',()=>randomBytes(32).toString('hex')),{mode:0o600,flag:'wx'});
}
if(!existsSync('web/.env.local')) copyFileSync('web/.env.example','web/.env.local');
