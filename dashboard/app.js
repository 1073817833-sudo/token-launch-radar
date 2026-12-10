// Token Launch Radar dashboard: renders window.TOKEN_RADAR with no network.
//
// Rows in data.js are compact arrays:
//   [slug, name, category, chains, tvl, change7d, listedYear, implied,
//    compMultiple, growthFactor, ageFactor, watchlist(1/0), planId]
// Farm plans live here as templates, one per category family, with the same
// concrete steps the board's farm_steps carry: what to do, what it costs and
// how long it takes. {name} and {chain} are filled in per protocol.

const PLANS = {
  lending: ['Lend and loop', [
    'Bridge $100–$500 of USDC to {chain} (bridge fee ~$1–$5, 5–20 min), then open {name} and connect your wallet.',
    'Supply the USDC to {name} lending market (gas ~$2–$8); leave it supplied for at least 30 days so the position counts as real usage.',
    'Borrow 30–40% of your supply in ETH, swap it back to USDC and resupply once a week; each loop costs ~$3–$10 in gas.',
    'Keep the position open and touch it at least weekly until a token launches; airdrops usually reward 30–90 days of activity, not a single deposit.',
  ]],
  dex: ['Provide liquidity, trade weekly', [
    'Bridge $100–$500 to {chain} (fee ~$1–$5) and swap half into the pool other token on {name} (swap fee ~0.3%, gas ~$1–$5).',
    'Add both tokens as liquidity to the busiest pool (gas ~$3–$10); keep the position for at least 30 days.',
    'Swap $20–$50 through {name} every week so your address shows repeat volume, not one deposit; each swap costs ~$1–$5 in gas.',
    'Collect fees weekly and re-add them to the pool; steady volume over 60–90 days is what snapshot-style rewards usually count.',
  ]],
  yield: ['Deposit in the vault, stay in', [
    'Deposit $100–$500 of USDC into the {name} vault on {chain} (deposit gas ~$2–$8); the vault puts the capital to work for you.',
    'Leave the deposit untouched for at least 30 days; vault points usually accrue by time-weighted balance, so early exits hurt.',
    'Top up $50–$100 every two weeks and claim any rewards the vault shows, then restake them (each claim ~$2–$8 in gas).',
    'Track your position weekly and keep it open until a token launches; curators and vaults tend to reward 60–90 days of continuous deposits.',
  ]],
  rwa: ['Hold the tokenized asset', [
    'Buy $100–$500 of the {name} tokenized asset on {chain} (purchase fee ~0.1–0.5%, gas ~$2–$8) and hold it in your own wallet.',
    'Keep the holding for at least 30 days; RWA rewards, if any, usually go to holders by time-weighted balance.',
    'If {name} offers a staking or lock-up option, lock half your holding for 30–90 days (locking is free apart from ~$2–$8 gas).',
    'Check the position monthly and keep records of your purchase; real-world-asset programs often verify holdings off-chain before any distribution.',
  ]],
  restaking: ['Restake and hold the receipt', [
    'Stake $100–$500 of ETH through {name} on {chain} (gas ~$3–$10) and receive its liquid restaking token in your wallet.',
    'Hold the restaking token for at least 30 days; restaking points usually accrue daily on your balance.',
    'Use the token once in a partner DeFi app (supply it as collateral or add it to a pool, ~$3–$10 gas) to show the token actually circulates.',
    'Keep the position staked until a token launches; unstaking early usually forfeits the points you earned.',
  ]],
  derivatives: ['Trade small, trade often', [
    'Deposit $100–$300 of USDC as margin on {name} ({chain}, gas ~$2–$8) and open a small 2–3x position; never use high leverage.',
    'Hold the position for a week, then close it and open another; each round-trip costs ~$3–$10 in gas plus the trading fee.',
    'Repeat with $20–$50 of volume every week for at least a month; derivatives programs usually reward repeated traders, not one trade.',
    'Set a stop-loss on every position and keep total margin under $300; a liquidation wipes the position and usually the points with it.',
  ]],
  payments: ['Move money through it weekly', [
    'Move $100–$300 through {name} on {chain} (transfer fee ~0.1–1%, gas ~$1–$5) and keep the receipt in your wallet history.',
    'Repeat a $20–$50 transfer every week for at least a month; payment programs reward repeat senders, not one-offs.',
    'If {name} has a card or account feature, enable it and spend $20–$50 through it once a month (spending is free apart from network fees).',
    'Keep the account active until a token launches; 60–90 days of steady transfers is the pattern snapshot rewards usually count.',
  ]],
  chain: ['Live on the chain', [
    'Bridge $50–$200 to {name} (bridge fee ~$1–$5, 5–20 min) and use it as gas for the chain’s own apps.',
    'Make at least one transaction a week on {name} — a swap, a mint or a vote — for 60–90 days (each transaction ~$0.10–$2 in gas).',
    'Try two or three different apps on the chain so your address shows breadth, not a single contract; each new app costs one small transaction.',
    'Keep a small balance on the chain and stay active until a token launches; chain airdrops usually reward months of activity across many apps.',
  ]],
  insurance: ['Buy cover, hold it', [
    'Buy $100–$300 of cover from {name} on {chain} for a protocol you already use (premium ~1–3% of the cover, gas ~$2–$8).',
    'Hold the cover for its full term (usually 30–90 days); cover buyers are the users insurers can identify and reward.',
    'If a claim window opens for a protocol you covered, file honestly with your transaction history; a paid claim is also proof of use.',
    'Renew the cover once before it lapses so your activity spans 60–90 days; one short policy rarely counts for much.',
  ]],
  cedefi: ['Deposit, stay funded', [
    'Deposit $100–$500 of USDC into {name} on {chain} (gas ~$2–$8) and confirm the deposit shows in your dashboard.',
    'Leave the funds for at least 30 days; CeDeFi yields usually accrue daily on your balance.',
    'Withdraw and redeposit $50–$100 once a month to show the account is live (each move ~$2–$8 in gas).',
    'Keep the account funded until a token launches; 60–90 days of continuous deposits is the usual snapshot pattern.',
  ]],
  generic: ['Use it weekly, keep a position', [
    'Use {name} on {chain} with $50–$200 at least once a week for a month (each interaction ~$1–$8 in gas); one-off visits rarely count.',
    'Try a second feature of {name} — a different pool, market or tool — so your address shows real usage, not a single click.',
    'Keep a small position open for 30–90 days and check it weekly; time-weighted activity is what most snapshots reward.',
    'Join the {name} official community and follow its announcements so you hear about any points program or snapshot before it closes.',
  ]],
};

const D = window.TOKEN_RADAR;
const $ = (id) => document.getElementById(id);
const money = (n) => n >= 1e9 ? '$' + (n / 1e9).toFixed(2) + 'B'
  : n >= 1e6 ? '$' + (n / 1e6).toFixed(1) + 'M'
  : '$' + Math.round(n).toLocaleString('en-US');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---- header stats -------------------------------------------------------
$('asof').textContent = 'Snapshot ' + D.asOf + ' · ' + D.rows.length + ' protocols ranked';
$('stats').innerHTML = [
  [money(D.totalImpliedUsd), 'total implied value on the board'],
  [String(D.watchlistSize), 'protocols on the house watchlist'],
  [String(D.earlySize), 'more found below the $50M floor'],
  [String(D.liveSetAside), 'protocols with a trading token set aside'],
  [D.globalMedian.toFixed(3) + '×', 'market median market-cap / TVL'],
].map(([b, s]) => `<div class="stat"><b>${b}</b><span>${s}</span></div>`).join('');

// ---- filter controls ----------------------------------------------------
const cats = [...new Set(D.rows.map((r) => r[2]).filter(Boolean))].sort();
const chains = [...new Set(D.rows.flatMap((r) => r[3]))].sort();
for (const c of cats) $('cat').append(new Option(c, c));
for (const c of chains) $('chain').append(new Option(c, c));

let selected = null;

function visibleRows() {
  const q = $('q').value.trim().toLowerCase();
  const cat = $('cat').value;
  const chain = $('chain').value;
  const wl = $('wl').checked;
  const sort = $('sort').value;
  let rows = D.rows.filter((r) =>
    (!q || r[0].includes(q) || r[1].toLowerCase().includes(q)) &&
    (!cat || r[2] === cat) &&
    (!chain || r[3].includes(chain)) &&
    (!wl || r[11] === 1));
  const by = {
    value: (a, b) => b[7] - a[7],
    tvl: (a, b) => b[4] - a[4],
    growth: (a, b) => (b[5] ?? -999) - (a[5] ?? -999),
    age: (a, b) => (a[6] ?? 9999) - (b[6] ?? 9999),
  }[sort];
  return rows.sort(by);
}

function render() {
  const rows = visibleRows();
  $('rows').innerHTML = rows.map((r, i) => {
    const chg = r[5] === null ? '—' : (r[5] >= 0 ? '+' : '') + r[5].toFixed(1) + '%';
    const cls = r[5] === null ? '' : r[5] >= 0 ? 'up' : 'down';
    return `<tr data-slug="${esc(r[0])}" class="${selected === r[0] ? 'sel' : ''}">
      <td>${i + 1}</td>
      <td class="name"><b>${esc(r[1])}${r[11] === 1 ? '<span class="tag">watchlist</span>' : ''}</b><small>${esc(r[0])}</small></td>
      <td>${esc(r[2] ?? '—')}</td>
      <td>${esc(r[3].slice(0, 3).join(', '))}${r[3].length > 3 ? ' +' + (r[3].length - 3) : ''}</td>
      <td class="num">${money(r[4])}</td>
      <td class="num ${cls}">${chg}</td>
      <td class="num">${r[8].toFixed(2)}×</td>
      <td class="num"><b>${money(r[7])}</b></td>
    </tr>`;
  }).join('');
  $('count').textContent = rows.length + ' of ' + D.rows.length + ' protocols shown. Click a row for its detail view and farm plan.';
  document.querySelectorAll('#rows tr').forEach((tr) => tr.addEventListener('click', () => showDetail(tr.dataset.slug)));
}

function showDetail(slug) {
  const r = D.rows.find((x) => x[0] === slug);
  if (!r) return;
  selected = slug;
  const [label, steps] = PLANS[r[12]] || PLANS.generic;
  const chain = r[3][0] || 'Ethereum';
  const chg = r[5] === null ? 'not reported' : (r[5] >= 0 ? '+' : '') + r[5].toFixed(2) + '% over 7 days';
  $('detail').hidden = false;
  $('detail').innerHTML = `<button class="close" id="dclose">Close</button>
    <h2>${esc(r[1])} <span class="tag">${r[11] === 1 ? 'watchlist' : 'below the floor'}</span></h2>
    <p class="meta">${esc(r[2] ?? 'Uncategorized')} · ${esc(r[3].join(', '))} · tracked since ${r[6] ?? 'unknown'} · TVL ${money(r[4])} · 7d ${chg}</p>
    <h3>Why it ranks here</h3>
    <p class="math">Implied value <b>${money(r[7])}</b> = TVL ${money(r[4])} × ${r[8].toFixed(3)} comparables multiple × ${r[9].toFixed(2)} growth × ${r[10].toFixed(2)} age × 0.60 launch haircut.</p>
    <p>The multiple is the median market-cap / TVL of ${esc(r[2] ?? 'its category')} protocols whose token already trades, shrunk toward the market median of ${D.globalMedian.toFixed(3)}×. The growth factor follows the 7-day TVL change; the age factor rewards protocols that have run longer with no token.</p>
    <h3>Farm plan — ${esc(label)}</h3>
    <ol>${steps.map((s) => `<li>${esc(s.replaceAll('{name}', r[1]).replaceAll('{chain}', chain))}</li>`).join('')}</ol>`;
  $('dclose').addEventListener('click', () => { $('detail').hidden = true; selected = null; render(); });
  document.querySelectorAll('#rows tr').forEach((tr) => tr.classList.toggle('sel', tr.dataset.slug === slug));
  $('detail').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

['q', 'cat', 'chain', 'wl', 'sort'].forEach((id) => $(id).addEventListener('input', render));
render();
