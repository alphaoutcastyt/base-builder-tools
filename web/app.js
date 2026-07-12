// Minimal client-side logic — no external deps
const creationBytecode = '0x33600055600b6010600039600b6000f360005460005260206000f3';

const out = document.getElementById('out');
const connectBtn = document.getElementById('connectBtn');
const accountSpan = document.getElementById('account');

function log(...args){
  console.log(...args);
  out.textContent = args.map(a => (typeof a === 'object' ? JSON.stringify(a,null,2) : String(a))).join(' ')+"\n"+out.textContent;
}

async function getAccount(){
  if (!window.ethereum) throw new Error('No web3 provider');
  const accounts = await window.ethereum.request({ method: 'eth_accounts' });
  return accounts[0];
}

async function connect(){
  if (!window.ethereum) { alert('Install MetaMask or another web3 wallet.'); return; }
  try{
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    accountSpan.textContent = accounts[0];
    log('Connected', accounts[0]);
  }catch(e){ log('Connection failed', e.message); }
}

async function sendTx(tx){
  return window.ethereum.request({ method: 'eth_sendTransaction', params: [tx] });
}

async function deployContracts(n){
  const from = await getAccount();
  if(!from) { log('No account'); return; }
  log('Deploying', n, 'contracts from', from);
  for(let i=0;i<n;i++){
    try{
      const txHash = await sendTx({ from, data: creationBytecode });
      log('Sent deploy tx', txHash);
    }catch(e){ log('Deploy failed', e.message); return; }
  }
}

async function sendSelfTxs(n){
  const from = await getAccount();
  if(!from) { log('No account'); return; }
  log('Sending', n, 'zero-value self transactions from', from);
  for(let i=0;i<n;i++){
    try{
      const txHash = await sendTx({ from, to: from, value: '0x0' });
      log('Sent self tx', txHash);
    }catch(e){ log('Self tx failed', e.message); return; }
  }
}

async function checkGithubCommits(username){
  if(!username) { log('No username'); return; }
  const url = `https://api.github.com/search/commits?q=author:${encodeURIComponent(username)}`;
  try{
    const res = await fetch(url, { headers: { 'Accept': 'application/vnd.github.cloak-preview' } });
    if(!res.ok) throw new Error(`GitHub API ${res.status}`);
    const data = await res.json();
    log('GitHub commit search total_count:', data.total_count);
  }catch(e){ log('GitHub check failed', e.message); }
}

async function checkBlockscoutDeploys(address){
  if(!address) { log('No address'); return; }
  // Attempt Blockscout-style API used in many explorers; results may vary by network/explorer.
  const url = `https://blockscout.com/base/mainnet/api?module=account&action=txlist&address=${encodeURIComponent(address)}`;
  try{
    const res = await fetch(url);
    if(!res.ok) throw new Error(`Blockscout API ${res.status}`);
    const data = await res.json();
    if(data.result && Array.isArray(data.result)){
      // Heuristic: creation transactions often have null/empty "to" or a contractAddress in receipt; count txs without 'to'
      const creations = data.result.filter(tx => !tx.to || tx.to === '' ).length;
      log('Blockscout txlist total:', data.result.length, 'creation-like txs (heuristic):', creations);
    }else{
      log('Unexpected Blockscout response', data);
    }
  }catch(e){ log('Blockscout check failed', e.message); }
}

connectBtn.addEventListener('click', connect);

document.querySelectorAll('.deployBtn').forEach(b=> b.addEventListener('click', async e => {
  const n = Number(e.target.dataset.count);
  await deployContracts(n);
}));

document.querySelectorAll('.selfBtn').forEach(b=> b.addEventListener('click', async e => {
  const n = Number(e.target.dataset.count);
  await sendSelfTxs(n);
}));

document.getElementById('checkGh').addEventListener('click', async ()=>{
  const u = document.getElementById('ghUser').value.trim();
  await checkGithubCommits(u);
});

document.getElementById('checkBs').addEventListener('click', async ()=>{
  const a = document.getElementById('addr').value.trim();
  await checkBlockscoutDeploys(a);
});

// show connected account on load if any
(async ()=>{
  try{
    const acc = await getAccount();
    if(acc) accountSpan.textContent = acc;
  }catch(e){ /* ignore */ }
})();
