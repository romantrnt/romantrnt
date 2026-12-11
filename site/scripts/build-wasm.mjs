import {spawnSync} from 'node:child_process';
import {mkdirSync,copyFileSync,existsSync} from 'node:fs';
const cargo=process.env.CARGO_BIN || (existsSync('/workspace/.cargo/bin/cargo')?'/workspace/.cargo/bin/cargo':'cargo');
const env={...process.env};
if(cargo.startsWith('/workspace/'))Object.assign(env,{CARGO_HOME:'/workspace/.cargo',RUSTUP_HOME:'/workspace/.rustup'});
const result=spawnSync(cargo,['build','--manifest-path','rust/Cargo.toml','--target','wasm32-unknown-unknown','--release'],{stdio:'inherit',env});
if(result.status!==0)process.exit(result.status||1);
mkdirSync('public/assets',{recursive:true});copyFileSync('rust/target/wasm32-unknown-unknown/release/lost_property.wasm','public/assets/engine.wasm');
