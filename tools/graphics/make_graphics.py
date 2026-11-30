"""Render the museum's exhibit graphics (placards, ledgers, charts) to JPG with headless Chrome.

Usage:  pip install playwright && playwright install chromium
        python3 tools/graphics/make_graphics.py
Edit the text in the G dictionary below, run this, and the images in assets/images/ are replaced.
Uses the Cardo and Crimson Text fonts if installed (falls back to any serif).
"""
import asyncio, os
from playwright.async_api import async_playwright

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'images')
ACC = {'g1': '#2f5fb8', 'g2': '#c24a26', 'g3': '#1d7f58', 'g4': '#6a4fd0', 'rot': '#8a6a1f', 'lobby': '#2e4a3c'}
INK, PAPER, MUTED = '#1a1410', '#e9dec6', '#4f453c'
CREDIT = 'Exhibit graphic by the David Destroyers, 2026'

BASE_CSS = f"""
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
body {{ width: var(--w); height: var(--h); background: {PAPER}; color: {INK}; font-family: 'Crimson Text', 'Cardo', serif; overflow: hidden; }}
.frame {{ position: absolute; inset: 28px; border: 3px solid var(--acc); padding: 56px 64px 48px; display: flex; flex-direction: column; }}
.frame::after {{ content: ''; position: absolute; inset: 8px; border: 1px solid var(--acc); opacity: .45; pointer-events: none; }}
.kicker {{ font-family: 'Cardo', serif; text-transform: uppercase; letter-spacing: .18em; font-size: calc(var(--k) * 24px); color: var(--acc); }}
h1 {{ font-family: 'Cardo', serif; font-weight: 700; font-size: calc(var(--k) * 68px); line-height: 1.05; margin: 10px 0 18px; }}
.rule {{ height: 3px; width: 120px; background: var(--acc); margin-bottom: 26px; }}
.sub {{ font-size: calc(var(--k) * 30px); color: {MUTED}; font-style: italic; line-height: 1.3; }}
.foot {{ margin-top: auto; padding-top: 18px; font-size: calc(var(--k) * 19px); color: {MUTED}; display: flex; justify-content: space-between; gap: 30px; border-top: 1px solid #b9ab90; }}
.foot span:last-child {{ text-align: right; }}
.quote {{ font-family: 'Cardo', serif; font-size: calc(var(--k) * var(--qs, 52px)); line-height: 1.32; }}
.quote::before {{ content: '\\201C'; color: var(--acc); }}
.quote::after {{ content: '\\201D'; color: var(--acc); }}
.attr {{ margin-top: 22px; font-size: calc(var(--k) * 30px); color: {MUTED}; }}
.today {{ margin-top: 30px; background: #f6eedc; border-left: 8px solid var(--acc); padding: 20px 26px; font-size: calc(var(--k) * 28px); line-height: 1.35; }}
.today b {{ color: var(--acc); text-transform: uppercase; letter-spacing: .08em; font-size: .85em; margin-right: 8px; }}
.cols {{ display: grid; gap: 26px; margin-top: 8px; flex: 1; }}
.col {{ background: #f6eedc; border-top: 8px solid var(--acc); padding: 22px 24px; font-size: calc(var(--k) * 26px); line-height: 1.32; }}
.col h2 {{ font-family: 'Cardo', serif; font-size: calc(var(--k) * 38px); margin-bottom: 10px; }}
.col .lbl {{ display: block; margin-top: 12px; font-size: .78em; text-transform: uppercase; letter-spacing: .12em; color: var(--acc); font-weight: 700; }}
.ledger {{ font-family: 'Cardo', serif; font-size: calc(var(--k) * 36px); width: 100%; border-collapse: collapse; }}
.ledger td {{ padding: 12px 6px; border-bottom: 1px dotted #b9ab90; }}
.ledger td:last-child {{ text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }}
.ledger tr.total td {{ border-top: 3px double {INK}; border-bottom: none; font-weight: 700; }}
.big {{ font-family: 'Cardo', serif; font-weight: 700; color: var(--acc); line-height: .95; }}
.tl {{ display: grid; grid-template-columns: 210px 1fr; row-gap: 22px; column-gap: 26px; font-size: calc(var(--k) * 29px); line-height: 1.3; }}
.tl .d {{ font-family: 'Cardo', serif; font-weight: 700; color: var(--acc); text-align: right; border-right: 3px solid var(--acc); padding-right: 22px; }}
.chart {{ flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 22px; margin-top: 6px; }}
.bar-row {{ display: grid; grid-template-columns: var(--lw, 300px) 1fr; align-items: center; gap: 22px; font-size: calc(var(--k) * 30px); }}
.bar-row .name {{ text-align: right; line-height: 1.15; }}
.track {{ position: relative; height: var(--bh, 64px); border-left: 2px solid #8d8170; }}
.bar {{ height: 100%; background: var(--acc); border-radius: 0 6px 6px 0; display: flex; align-items: center; justify-content: flex-end; }}
.val {{ position: absolute; top: 50%; transform: translateY(-50%); font-family: 'Cardo', serif; font-weight: 700; font-size: calc(var(--k) * 40px); color: {INK}; padding-left: 14px; }}
.note {{ font-size: calc(var(--k) * 24px); color: {MUTED}; margin-top: 8px; }}
"""

def page(w, h, acc, body, k=1.0):
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>:root{{--w:{w}px;--h:{h}px;--acc:{acc};--k:{k};}}{BASE_CSS}</style></head>
<body><div class="frame">{body}</div></body></html>"""

def foot(source):
    return f'<div class="foot"><span>{source}</span><span>{CREDIT}</span></div>'

def quote_card(kicker, title, quote, attr, source, today=None, qs=52):
    t = f'<div class="today"><b>Today</b>{today}</div>' if today else ''
    head = f'<div class="kicker">{kicker}</div><h1>{title}</h1><div class="rule"></div>' if title else f'<div class="kicker">{kicker}</div><div style="height:46px"></div>'
    return f'{head}<div class="quote" style="--qs:{qs}px">{quote}</div><div class="attr">{attr}</div>{t}{foot(source)}'

def bars(rows, maxv=100, unit='%', lw=300, bh=64):
    out = [f'<div class="chart" style="--lw:{lw}px;--bh:{bh}px">']
    for name, v in rows:
        pct = v / maxv * 100
        out.append(f'<div class="bar-row"><div class="name">{name}</div><div class="track"><div class="bar" style="width:{pct:.1f}%"></div>'
                   f'<div class="val" style="left:{pct:.1f}%">{v:g}{unit}</div></div></div>')
    out.append('</div>')
    return ''.join(out)

L = (1600, 1130)   # wall frames, about 1.41:1
N = (1600, 1100)   # north feature walls, about 1.45:1
C = (1400, 980)    # display-case cards, 1.43:1
P = (1100, 1512)   # portrait frames, 0.727:1

G = {}
K = {'g1-premium': 1.5, 'g1-no-refunds': 1.45, 'g1-squeeze': 1.4, 'g2-three-ways': 1.18, 'g2-ious': 1.5, 'g4-utah': 1.5}  # per-graphic text scale overrides

G['lobby-dickens-1824'] = (1600, 1090, ACC['lobby'], 1.0, f"""
<div class="kicker">Before the novels</div><h1>Dickens's Own Debt, 1824</h1><div class="rule"></div>
<div class="tl">
 <div class="d">Feb. 1824</div><div>John Dickens is imprisoned in the Marshalsea for <b>£40 10s.</b> owed to a baker. His wife and younger children move in with him.</div>
 <div class="d">Spring</div><div>Charles, <b>age twelve</b>, lodges nearby and pastes labels on pots of shoe blacking in a warehouse.</div>
 <div class="d">28 May 1824</div><div>Released after about fourteen weeks, because his mother's death leaves him a <b>£450 inheritance</b>. Freedom arrives from outside the walls.</div>
 <div class="d">1872</div><div>Two years after Dickens's death, John Forster's biography reveals the secret he kept all his life.</div>
</div>
{foot('Sources: Bishop, "Debtors Prisons: Then and Now"; Allingham; Forster, Life of Charles Dickens')}""")

G['g1-premium'] = (*N, ACC['g1'], 1.0, f"""
<div class="kicker">Gallery 1 · David Copperfield, ch. 23</div><h1>The Price of a Profession</h1><div class="rule"></div>
<div style="display:grid;grid-template-columns:auto 1fr;gap:50px;align-items:center;flex:1">
 <div style="text-align:center"><div class="big" style="font-size:210px">£1,000</div><div class="sub" style="margin-top:10px;max-width:520px">the premium to article David as a proctor at Spenlow and Jorkins</div></div>
 <table class="ledger" style="font-size:calc(var(--k) * 28px)">
  <tr><td>Premium, stamp included</td><td>£1,000</td></tr>
  <tr><td>Paid by</td><td>Betsey Trotwood</td></tr>
  <tr><td>Paid when</td><td>Up front</td></tr>
  <tr><td>Repayment expected</td><td>None</td></tr>
  <tr class="total"><td>Refundable?</td><td>No (ch. 35)</td></tr>
 </table>
</div>
{foot('Source: Dickens, David Copperfield, chs. 23, 35')}""")

G['g1-no-other-claim'] = (*L, ACC['g1'], 1.0, quote_card('Gallery 1 · The backer', 'Betsey Pays',
    'I have no other claim upon my means … and you are my adopted child.', '— Betsey Trotwood to David, <i>David Copperfield</i>, ch. 23',
    'Sources: Dickens, David Copperfield; Houle, Sociology of Education (2014)',
    today='Students whose parents are wealthier and college-educated are the least likely to borrow at all.', qs=56))

G['g1-no-refunds'] = (*L, ACC['g1'], 1.0, quote_card('Gallery 1 · No refunds', 'Paid Up Front, Kept for Good',
    '… the recovery of my aunt\'s thousand pounds was out of the question.', '— David, after asking to cancel his articles, <i>David Copperfield</i>, ch. 35',
    'Sources: Dickens, David Copperfield; 11 U.S.C. § 523(a)(8)',
    today='Tuition is paid before anyone knows whether the degree will pay off, and student loans are much harder to discharge in bankruptcy than most debts.', qs=54))

G['g1-cambridge'] = (*L, ACC['g1'], 1.0, quote_card('Gallery 1 · Dickens at twelve', 'The Entry Price He Never Got',
    'They could hardly have been more so, if I had been twenty years of age, distinguished at a grammar-school, and going to Cambridge.',
    '— Charles Dickens on his parents\' contentment while he worked in the blacking warehouse, quoted in Forster\'s <i>Life of Charles Dickens</i> (1872)',
    'Source: Forster, Life of Charles Dickens, vol. 1, ch. 2', qs=50))

G['g1-squeeze'] = (*L, ACC['g1'], 1.0, f"""
<style>.col{{font-size:calc(var(--k)*31px)}}</style><div class="kicker">Gallery 1 · Today's entry price</div><h1>Who Borrows to Pay for College?</h1><div class="rule"></div>
<div class="cols" style="grid-template-columns:1fr 1fr 1fr">
 <div class="col"><h2>Lower income</h2>Grants and aid form a partial safety net.<span class="lbl">Dickens</span>Amy Dorrit, working from childhood</div>
 <div class="col" style="background:#fff3e6"><h2>Middle income</h2>Too much income for the most aid, not enough to write the check. <b>Most likely to borrow.</b><span class="lbl">Dickens</span>Micawber, always one remittance short</div>
 <div class="col"><h2>Higher income</h2>Wealthier, college-educated parents pay. Least likely to borrow.<span class="lbl">Dickens</span>David, with Betsey behind him</div>
</div>
{foot('Source: Houle, "Disparities in Debt," Sociology of Education (2014)')}""")

G['g2-three-ways'] = (*N, ACC['g2'], 1.0, f"""
<style>.col{{font-size:calc(var(--k)*35px)}} .col h2{{font-size:calc(var(--k)*44px)}}</style><div class="kicker">Gallery 2 · Ways to pay</div><h1>Three Ways to Pay the Entry Price</h1><div class="rule"></div>
<div class="cols" style="grid-template-columns:1fr 1fr 1fr">
 <div class="col"><h2>1. A backer</h2><span class="lbl">Dickens</span>Betsey pays David's £1,000 premium; Doyce and Meagles free Clennam.<span class="lbl">Today</span>Parents, family savings, grants.</div>
 <div class="col"><h2>2. Status</h2><span class="lbl">Dickens</span>Mr. Merdle borrows on his name alone, until it collapses.<span class="lbl">Today</span>Credit scores, credentials, a co-signer's good name.</div>
 <div class="col"><h2>3. Debt</h2><span class="lbl">Dickens</span>Micawber's bills and I.O.U.s; William Dorrit's twenty-plus years inside.<span class="lbl">Today</span>Student loans, credit cards, parents borrowing for a child.</div>
</div>
<div style="font-family:Cardo;font-size:calc(var(--k) * 40px);text-align:center;margin-top:24px">The price is the same. <span style="color:var(--acc)">The terms are not.</span></div>
{foot('Sources: Dickens, David Copperfield and Little Dorrit; Houle; Federal Reserve, Economic Well-Being of U.S. Households in 2025')}""")

G['g2-find-the-capital'] = (*L, ACC['g2'], 1.0, quote_card('Gallery 2 · The backer arrives', 'Betsey Finds the Capital',
    'Could be? Can be and shall be, on your own terms.', '— Betsey Trotwood, offering Micawber the money to emigrate, <i>David Copperfield</i>, ch. 52',
    'Source: Dickens, David Copperfield, chs. 52, 54',
    today='When Traddles warns that Micawber will be "constantly arrested," Betsey answers that "he must be constantly set free again" (ch. 54).', qs=60))

G['g2-ious'] = (*L, ACC['g2'], 1.0, quote_card('Gallery 2 · Paying with debt', 'Micawber\'s I.O.U.s',
    '… those advances were secured by I O U\'s and other similar acknowledgments, known to the legal institutions of this country.',
    '— Micawber, exposing how Uriah Heep held him, <i>David Copperfield</i>, ch. 52', 'Source: Dickens, David Copperfield, ch. 52',
    today='A borrower with no backer hands the lender leverage. Heep uses Micawber\'s debts to control him.', qs=50))

G['g2-traddles'] = (*L, ACC['g2'], 1.0, quote_card('Gallery 2 · Someone else\'s credit', 'Traddles Co-signs',
    '… the broker carried off my little round table with the marble top, and Sophy\'s flower-pot and stand.',
    '— Traddles, after lending his name to Micawber\'s bill, <i>David Copperfield</i>, ch. 34', 'Source: Dickens, David Copperfield, ch. 34',
    today='Goodwill without capital spreads the loss. A co-signer is liable when the borrower cannot pay.', qs=52))

G['case-micawber-formula'] = (*C, ACC['rot'], 1.0, f"""
<div class="kicker">David Copperfield, ch. 12</div><h1 style="font-size:calc(var(--k) * 58px)">Micawber's Formula</h1><div class="rule"></div>
<table class="ledger" style="font-size:calc(var(--k) * 34px)">
 <tr><td>Annual income</td><td>£20 0s. 0d.</td></tr>
 <tr><td>Annual expenditure</td><td>£19 19s. 6d.</td></tr>
 <tr class="total"><td>Result</td><td>happiness</td></tr>
 <tr><td colspan="2" style="border:none;height:16px"></td></tr>
 <tr><td>Annual income</td><td>£20 0s. 0d.</td></tr>
 <tr><td>Annual expenditure</td><td>£20 0s. 6d.</td></tr>
 <tr class="total"><td>Result</td><td>misery</td></tr>
</table>
{foot('Source: Dickens, David Copperfield, ch. 12')}""")

G['case-five-per-cent'] = (*C, ACC['rot'], 1.0, f"""
<div class="kicker">Both novels</div><h1 style="font-size:calc(var(--k) * 58px)">Five Per Cent</h1><div class="rule"></div>
<div class="quote" style="--qs:36px">I could not receive it as a gift … but if a sufficient sum could be advanced, say at five per cent interest, per annum …</div>
<div class="attr" style="font-size:calc(var(--k) * 26px)">— Micawber, refusing Betsey's gift, <i>David Copperfield</i>, ch. 52</div>
<div class="today" style="font-size:calc(var(--k) * 26px)"><b>Little Dorrit</b>Newly rich, Tip Dorrit repays Clennam "at the rate of five per cent. per annum" (bk. 1, ch. 36).</div>
{foot('Sources: Dickens, David Copperfield; Little Dorrit 424')}""")

G['case-betsey-consols'] = (*C, ACC['g1'], 1.0, f"""
<div class="kicker">David Copperfield, ch. 54</div><h1 style="font-size:calc(var(--k) * 56px)">Betsey's "Ruin"</h1><div class="rule"></div>
<table class="ledger" style="font-size:calc(var(--k) * 31px)">
 <tr><td>Betsey's fortune, in Consols</td><td>£8,000</td></tr>
 <tr><td>Sold by Betsey: David's articles</td><td>£1,000</td></tr>
 <tr><td>Sold by Betsey: kept "for a rainy day"</td><td>£2,000</td></tr>
 <tr><td>Taken through Heep's fraud</td><td>£5,000</td></tr>
 <tr class="total"><td>Recovered by Traddles and Micawber</td><td>all of it</td></tr>
</table>
<div class="note" style="font-size:calc(var(--k) * 24px);margin-top:14px">Even Betsey's ruin left a cushion.</div>
{foot('Source: Dickens, David Copperfield, chs. 34, 54')}""")

G['case-shadow'] = (*C, ACC['g2'], 1.0, quote_card('Little Dorrit, bk. 2, ch. 16', None,
    '… people were already posted on the lower stairs, that his shadow might fall upon them when he came down.',
    '— on Mr. Merdle, the great financier', 'Source: Dickens, Little Dorrit 614', qs=46))

G['g3-arrested'] = (*P, ACC['g3'], 1.0, quote_card('Gallery 3 · No one to call on', 'Micawber Is Arrested',
    'At last Mr. Micawber\'s difficulties came to a crisis, and he was arrested early one morning, and carried over to the King\'s Bench Prison in the Borough.',
    '— <i>David Copperfield</i>, ch. 11', 'Source: Dickens, David Copperfield, ch. 11',
    today='Release comes only through the Insolvent Debtors\' Act. Years later, only a backer (Betsey) frees him for good.', qs=50))

G['g3-forgery'] = (*P, ACC['g3'], 1.0, quote_card('Gallery 3 · When status fails', 'Mr. Merdle\'s Complaint',
    '… the late Mr. Merdle\'s complaint had been, simply, Forgery and Robbery.',
    '— <i>Little Dorrit</i>, bk. 2, ch. 25 (p. 710)', 'Source: Dickens, Little Dorrit 710',
    today='Merdle\'s name was the collateral. When it failed, the losses fell on investors like Arthur Clennam, who landed in the Marshalsea.', qs=58))

G['case-who-caught-them'] = (*C, ACC['g3'], 1.0, f"""
<div class="kicker">Gallery 3 · Same mistake, different cushion</div><h1 style="font-size:calc(var(--k) * 54px)">Who Caught Them?</h1><div class="rule" style="margin-bottom:16px"></div>
<table class="ledger" style="font-size:calc(var(--k) * 27px)">
 <tr><td><b>David</b>: aunt's "ruin"</td><td>Betsey's cushion; recovers</td></tr>
 <tr><td><b>Micawber</b>: debt, arrest</td><td>Betsey's capital; recovers</td></tr>
 <tr><td><b>John Dickens</b>: Marshalsea</td><td>£450 inheritance; 14 weeks</td></tr>
 <tr><td><b>William Dorrit</b>: Marshalsea</td><td>Inheritance; 20+ years</td></tr>
 <tr><td><b>Clennam</b>: Merdle crash</td><td>Doyce and Meagles; freed</td></tr>
 <tr><td><b>Merdle</b>: fraud exposed</td><td>No one; suicide</td></tr>
</table>
{foot('Sources: Dickens, David Copperfield; Little Dorrit; Allingham')}""")

G['g4-savings'] = (*N, ACC['g4'], 1.0, f"""
<div class="kicker">Gallery 4 · Who can absorb a setback?</div><h1>Three Months of Emergency Savings</h1>
<div class="sub">Share of U.S. adults with three months of expenses set aside, by family income, 2025</div>
{bars([('Under $25,000', 21), ('$25,000–$49,999', 39), ('$50,000–$99,999', 55), ('$100,000 or more', 75)], lw=430, bh=78)}
{foot('Source: Federal Reserve Board, Economic Well-Being of U.S. Households in 2025 (May 2026)')}""")

G['g4-paid-in-full'] = (*L, ACC['g4'], 1.0, f"""
<div class="kicker">Gallery 4 · Same loan, different weight</div><h1>Paid the Full Student-Loan Bill</h1>
<div class="sub">Borrowers required to pay who paid the full amount last month, by family income, 2025</div>
{bars([('Under $25,000', 42), ('$25,000–$49,999', 47), ('$50,000–$99,999', 70), ('$100,000 or more', 92)], lw=430, bh=70)}
{foot('Source: Federal Reserve Board, Economic Well-Being of U.S. Households in 2025')}""")

G['g4-wisconsin-grant'] = (*L, ACC['g4'], 1.0, f"""
<div class="kicker">Gallery 4 · What a backer is worth</div><h1>A $3,500-a-Year Backer</h1>
<div class="sub">Low-income students at Wisconsin's public universities who finished a bachelor's degree in four years (2008 cohort, assigned by lottery)</div>
{bars([('Not offered the grant', 16.3), ('Offered the grant', 21.0)], maxv=25, lw=440, bh=96)}
<div class="note" style="font-size:calc(var(--k) * 28px)">+4.7 percentage points, about 29 percent more on-time graduates</div>
{foot('Source: Goldrick-Rab et al., American Journal of Sociology (2016)')}""")

G['g4-400'] = (*L, ACC['g4'], 1.0, f"""
<div class="kicker">Gallery 4 · The Micawber line</div><h1>An Unexpected $400 Bill</h1><div class="rule"></div>
<div style="display:flex;gap:60px;align-items:center;flex:1">
 <div style="text-align:center;flex:0 0 470px"><div class="big" style="font-size:calc(var(--k) * 250px)">12%</div><div class="sub">of U.S. adults could not pay it <b>by any means</b></div></div>
 <div style="font-size:calc(var(--k) * 32px);line-height:1.4">63 percent would cover it with cash or its equivalent. The rest would borrow, sell something, or go without.<br><br><i>"Annual income twenty pounds, annual expenditure twenty pounds ought and six, result misery."</i> <span style="color:#6b6055">(ch. 12)</span></div>
</div>
{foot('Sources: Federal Reserve Board, Economic Well-Being of U.S. Households in 2025; Dickens, David Copperfield')}""")

G['g4-utah'] = (*L, ACC['g4'], 1.0, f"""
<style>.col{{font-size:calc(var(--k)*29px)}}</style><div class="kicker">Gallery 4 · Does the debtors' prison still exist?</div><h1>The Debt-to-Jail Pipeline</h1><div class="rule"></div>
<div class="cols" style="grid-template-columns:repeat(4,1fr);gap:18px">
 <div class="col"><h2>1. Lawsuit</h2>A collector sues. Over 95% of these suits end in default judgment.</div>
 <div class="col"><h2>2. Summons</h2>The debtor is ordered to court to answer questions about assets.</div>
 <div class="col"><h2>3. Missed hearing</h2>Work, childcare, or no notice keeps them away.</div>
 <div class="col"><h2>4. Warrant</h2>In Utah, a bench warrant; bail is often $250–$500.</div>
</div>
<div style="font-size:calc(var(--k) * 30px);margin-top:22px;text-align:center"><i>Micawber was "carried over to the King's Bench Prison." Today the walls are different.</i></div>
{foot('Source: Bishop, "Do Debtors Prisons Still Exist?" (lecture, 27 Oct. 2026)')}""")

G['case-families-28'] = (*C, ACC['g4'], 1.0, f"""
<div class="kicker">Gallery 4 · Families become the backer</div>
<div style="display:flex;gap:40px;align-items:center;flex:1">
 <div class="big" style="font-size:calc(var(--k) * 210px)">28%</div>
 <div style="font-size:calc(var(--k) * 33px);line-height:1.35">of adults with student loans owe money for a <b>child's or grandchild's</b> education.</div>
</div>
{foot('Source: Federal Reserve Board, Economic Well-Being of U.S. Households in 2025')}""")


async def main():
    async with async_playwright() as p:
        chrome = '/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None
        browser = await p.chromium.launch(executable_path=chrome, args=['--no-sandbox'])
        pg = await browser.new_page()
        for name, (w, h, acc, k, body) in G.items():
            k = K.get(name, 1.62 if w >= 1600 else (1.5 if w == 1100 else 1.45))
            await pg.set_viewport_size({'width': w, 'height': h})
            await pg.set_content(page(w, h, acc, body, k), wait_until='load')
            await pg.evaluate('document.fonts.ready')
            # flag overflow: content taller than the frame
            over = await pg.evaluate("(() => { const f = document.querySelector('.frame'); return f.scrollHeight - f.clientHeight; })()")
            await pg.screenshot(path=f'{OUT}/{name}.jpg', type='jpeg', quality=90)
            print(f'{name:28s} {w}x{h}  overflow={over}')
        await browser.close()

asyncio.run(main())
