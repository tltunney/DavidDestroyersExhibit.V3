"""Render the museum's exhibit graphics (placards, ledgers, charts) to JPG with headless Chrome.

Usage:  pip install playwright && playwright install chromium
        python3 tools/graphics/make_graphics.py
Edit the text in the G dictionary below, run this, and the images in assets/images/ are replaced.
Pass image names to rebuild only those, e.g. python3 make_graphics.py g3-forgery case-shadow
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

def quote_card(kicker, title, quote, attr, source, today=None, qs=52, label='Today'):
    t = f'<div class="today"><b>{label}</b>{today}</div>' if today else ''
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
K = {'g1-premium': 1.5, 'g1-squeeze': 1.4, 'g2-three-ways': 1.18, 'g4-utah': 1.45, 'rot-thesis': 1.0}  # per-graphic text scale overrides

# Every fact, number and quotation below is taken from the team essay, "What Trying Costs: Dickens and
# the Price of Entry" (final version, 30 Nov. 2026), and cited the way the essay cites it.

G['rot-thesis'] = (2100, 1140, '#c9a24a', 1.0, f"""
<style>
body {{ background:#1d1915; color:#f3ead8; }}
.kicker {{ color:#e0b75a; }} .foot {{ color:#bfb39c; border-top-color:#5a4e3e; }}
.th {{ font-family:'Cardo',serif; font-size:58px; line-height:1.12; margin:6px 0 26px; }}
.th b {{ color:#e0b75a; }}
.fork {{ display:grid; grid-template-columns: 330px 70px 1fr; align-items:center; flex:1; }}
.ev {{ background:#f3ead8; color:{INK}; border-radius:14px; padding:26px 22px; text-align:center; font-family:'Cardo',serif; font-size:38px; line-height:1.15; }}
.ev small {{ display:block; font-family:'Crimson Text',serif; font-size:25px; opacity:.8; margin-top:10px; }}
.arrows {{ height:100%; }}
.outs {{ display:grid; grid-template-rows:1fr 1fr 1fr; gap:16px; height:100%; }}
.out {{ display:grid; grid-template-columns: 300px 1fr; align-items:center; gap:22px; background:#2b251f; border-left:12px solid var(--c); padding:12px 24px; }}
.out h3 {{ font-family:'Cardo',serif; font-size:36px; color:var(--c); line-height:1.05; }}
.out p {{ font-size:32px; line-height:1.25; }}
.out p b {{ font-family:'Cardo',serif; }}
.nowline {{ margin-top:22px; font-size:31px; text-align:center; }}
.nowline b {{ color:#e0b75a; text-transform:uppercase; letter-spacing:.1em; font-size:.8em; margin-right:10px; }}
</style>
<div class="kicker">Thesis</div>
<div class="th">Debt is a <b>level playing field</b>, but it results in <b>highly unequal outcomes.</b></div>
<div class="fork">
 <div class="ev">The same<br>adverse event<small>a lost fortune, an unpaid bill, a failed investment</small></div>
 <svg class="arrows" viewBox="0 0 70 300" preserveAspectRatio="none"><g stroke="#f3ead8" stroke-width="4" fill="none"><path d="M0 150 C35 150 35 50 70 50"/><path d="M0 150 L70 150"/><path d="M0 150 C35 150 35 250 70 250"/></g></svg>
 <div class="outs">
  <div class="out" style="--c:#6cc28a"><h3>With support:<br>recovery</h3><p><b>David</b> overcomes what appears to be the loss of his aunt's wealth.</p></div>
  <div class="out" style="--c:#e2735f"><h3>Without support:<br>prison</h3><p><b>Micawber, William Dorrit and Arthur Clennam</b> are all jailed for debt. None recovers through his own efforts.</p></div>
  <div class="out" style="--c:#d9b45a"><h3>A good name:<br>until it's lost</h3><p><b>Merdle</b>'s reputation raises enormous credit, and gives no support once it is gone.</p></div>
 </div>
</div>
<div class="nowline"><b>Today</b>Family wealth and social status decide who borrows, who keeps up the payments, and who recovers.</div>
{foot('Click for the full thesis · David Destroyers, "What Trying Costs: Dickens and the Price of Entry" (2026)')}""")

G['lobby-dickens-1824'] = (1600, 1090, ACC['lobby'], 1.0, f"""
<div class="kicker">Before the novels</div><h1>Dickens's Own Debt, 1824</h1><div class="rule"></div>
<div class="tl">
 <div class="d">1824</div><div>John Dickens is imprisoned in the Marshalsea for owing a baker <b>£40 10s.</b> His wife and youngest children move in with him.</div>
 <div class="d">Age 12</div><div>Charles lodges nearby and sticks labels onto pots of shoe-black in a warehouse.</div>
 <div class="d">28 May 1824</div><div>After fourteen weeks, John is freed because his mother has died and left him <b>£450</b>. Not by his own efforts.</div>
 <div class="d">1872</div><div>Two years after Dickens's death, Forster publishes the secret he had hidden all his life.</div>
</div>
{foot('Sources: Bishop, "Debtors Prisons: Then and Now"; Allingham; Forster, Life of Charles Dickens')}""")

G['g1-premium'] = (*N, ACC['g1'], 1.0, f"""
<div class="kicker">Gallery 1 · David Copperfield, ch. 23</div><h1>The Price of a Profession</h1><div class="rule"></div>
<div style="display:grid;grid-template-columns:auto 1fr;gap:50px;align-items:center;flex:1">
 <div style="text-align:center"><div class="big" style="font-size:210px">£1,000</div><div class="sub" style="margin-top:10px;max-width:520px">the premium for David to be articled as a proctor at Spenlow and Jorkins</div></div>
 <table class="ledger" style="font-size:calc(var(--k) * 28px)">
  <tr><td>Paid by</td><td>Betsey Trotwood</td></tr>
  <tr><td>Paid when</td><td>Before he earns anything</td></tr>
  <tr><td>Repayment expected</td><td>None</td></tr>
  <tr class="total"><td>Refundable?</td><td>No (ch. 35)</td></tr>
 </table>
</div>
{foot('Source: Dickens, David Copperfield, chs. 23, 35')}""")

G['g1-cambridge'] = (*L, ACC['g1'], 1.0, quote_card('Gallery 1 · Dickens at twelve', 'The Entry Price He Never Got',
    'They could hardly have been more so if I had been twenty years of age, distinguished at a grammar-school, and going to Cambridge.',
    '— Charles Dickens, on how satisfied his parents were while he worked in the warehouse',
    'Source: Forster, The Life of Charles Dickens, vol. 1, ch. 2', qs=50))

G['g1-squeeze'] = (*L, ACC['g1'], 1.0, f"""
<style>.col{{font-size:calc(var(--k)*31px)}}</style><div class="kicker">Gallery 1 · Today's price of entry</div><h1>Who Borrows to Pay for College?</h1><div class="rule"></div>
<div class="cols" style="grid-template-columns:1fr 1fr 1fr">
 <div class="col"><h2>Lower income</h2>Qualify for the highest levels of financial support.</div>
 <div class="col" style="background:#fff3e6"><h2>Middle income</h2>Too much for the most aid, not enough to write a check. <b>They borrow.</b><span class="lbl">Dickens</span>David's ambition, without Betsey</div>
 <div class="col"><h2>Higher income</h2>Parents' money and education: the least need to borrow.<span class="lbl">Dickens</span>David, with Betsey behind him</div>
</div>
{foot('Source: Houle, "Disparities in Debt," Sociology of Education (2014)')}""")

G['g2-three-ways'] = (*N, ACC['g2'], 1.0, f"""
<style>.col{{font-size:calc(var(--k)*35px)}} .col h2{{font-size:calc(var(--k)*44px)}}</style><div class="kicker">Gallery 2 · Ways to pay</div><h1>Three Ways to Pay the Price of Entry</h1><div class="rule"></div>
<div class="cols" style="grid-template-columns:1fr 1fr 1fr">
 <div class="col"><h2>1. Family money</h2><span class="lbl">Dickens</span>Betsey pays David's £1,000 premium.<span class="lbl">Today</span>Parents who can write the check.</div>
 <div class="col"><h2>2. A good name</h2><span class="lbl">Dickens</span>Merdle raises credit on his reputation, until it collapses.<span class="lbl">Today</span>Social status.</div>
 <div class="col"><h2>3. Borrowing</h2><span class="lbl">Dickens</span>Micawber's bills and I.O.U.s.<span class="lbl">Today</span>Student loans.</div>
</div>
<div style="font-family:Cardo;font-size:calc(var(--k) * 40px);text-align:center;margin-top:24px">The same price. <span style="color:var(--acc)">Very different terms.</span></div>
{foot('Sources: Dickens, David Copperfield and Little Dorrit; Houle')}""")

G['g2-traddles'] = (*L, ACC['g2'], 1.0, f"""
<div class="kicker">Gallery 2 · Borrowing on someone else's name</div><h1>Traddles Signs Micawber's Bills</h1><div class="rule"></div>
<div style="display:grid;grid-template-columns:1fr 90px 1fr;align-items:center;flex:1;gap:10px">
 <div class="col" style="text-align:center;font-size:calc(var(--k)*32px)"><div class="big" style="font-size:calc(var(--k)*120px)">×2</div>Traddles puts his name to Micawber's bills (ch. 36)</div>
 <div style="font-size:90px;text-align:center;color:var(--acc)">→</div>
 <div class="col" style="text-align:center;font-size:calc(var(--k)*32px)"><div class="big" style="font-size:calc(var(--k)*120px)">£0</div>A broker breaks up the house where he lodges, and his few pieces of furniture go (ch. 34)</div>
</div>
<div class="today"><b>Lesson</b>Good intentions without capital merely spread the losses.</div>
{foot('Sources: Dickens, David Copperfield, chs. 34, 36; Ballinger')}""")

G['case-equal-terms'] = (*C, ACC['rot'], 1.0, f"""
<div class="kicker">The fiction of credit</div><h1 style="font-size:calc(var(--k) * 56px)">Equal on Paper</h1><div class="rule"></div>
<div class="quote" style="--qs:38px">What makes debt different is that it is premised on an assumption of equality.</div>
<div class="attr" style="font-size:calc(var(--k) * 24px)">— a course reading, quoted in Bishop, "Redemption and Cruelty"</div>
<div class="today" style="font-size:calc(var(--k) * 27px)"><b>Same terms</b>David's premium and Micawber's bills; a first-generation student's federal loan and a wealthy student's. The equality breaks down as soon as something goes wrong.</div>
{foot('Source: Bishop, "Redemption and Cruelty: Two Sides of the Same Coin"')}""")

G['case-marshalsea'] = (*C, ACC['rot'], 1.0, f"""
<div class="kicker">Southwark, London</div><h1 style="font-size:calc(var(--k) * 56px)">The Marshalsea</h1><div class="rule" style="margin-bottom:14px"></div>
<div class="tl" style="grid-template-columns:150px 1fr;row-gap:12px;font-size:calc(var(--k) * 25px)">
 <div class="d">Purpose</div><div>Held debtors "until their debts were paid off or settled."</div>
 <div class="d">1824</div><div>John Dickens is held here for £40 10s.</div>
 <div class="d">Fiction</div><div>William Dorrit spends over two decades here; Arthur Clennam follows him.</div>
 <div class="d">1842</div><div>The Marshalsea closes.</div>
 <div class="d">1869</div><div>The Debtors Act ends jailing for debt, "with the exceptions herein-after mentioned."</div>
</div>
{foot('Sources: Allingham; Debtors Act 1869, secs. 4–5; Dickens, Little Dorrit')}""")

G['case-five-per-cent'] = (*C, ACC['rot'], 1.0, f"""
<div class="kicker">David Copperfield, chs. 52, 54</div><h1 style="font-size:calc(var(--k) * 58px)">Five Per Cent</h1><div class="rule"></div>
<div class="quote" style="--qs:40px">… at five per cent interest, per annum.</div>
<div class="attr" style="font-size:calc(var(--k) * 26px)">— Micawber insists Betsey's money be a loan (ch. 52)</div>
<div class="today" style="font-size:calc(var(--k) * 27px)"><b>Betsey</b>Warned he will be "constantly arrested," she answers: "he must be constantly set free again" (ch. 54).</div>
{foot('Source: Dickens, David Copperfield, chs. 52, 54')}""")

G['case-betsey-consols'] = (*C, ACC['g1'], 1.0, f"""
<div class="kicker">David Copperfield, chs. 34, 54</div><h1 style="font-size:calc(var(--k) * 56px)">Betsey's "Ruin"</h1><div class="rule"></div>
<table class="ledger" style="font-size:calc(var(--k) * 32px)">
 <tr><td>Sold by Betsey herself</td><td>£3,000</td></tr>
 <tr><td>&nbsp;&nbsp;Paid for David's articles</td><td>£1,000</td></tr>
 <tr><td>&nbsp;&nbsp;Kept quietly aside</td><td>£2,000</td></tr>
 <tr class="total"><td>The rest, taken by Heep</td><td>recovered by Traddles</td></tr>
</table>
<div class="note" style="font-size:calc(var(--k) * 26px);margin-top:16px">A real setback, with a safety net under it.</div>
{foot('Source: Dickens, David Copperfield, chs. 34, 54')}""")

G['case-shadow'] = (*C, ACC['g2'], 1.0, quote_card('Little Dorrit, bk. 2, ch. 16', None,
    '… people were already posted on the lower stairs, that his shadow might fall upon them when he came down.',
    '— on Mr. Merdle, the great financier', 'Source: Dickens, Little Dorrit, bk. 2, ch. 16', qs=46))

G['g3-arrested'] = (*P, ACC['g3'], 1.0, quote_card('Gallery 3 · No one to call on', 'Micawber Is Arrested',
    '… arrested early one morning and carried over to the King\'s Bench Prison.',
    '— <i>David Copperfield</i>, ch. 11', 'Source: Dickens, David Copperfield, chs. 11–12',
    today='No one can pay for him. He gets out only through the Insolvent Debtors\' Act (ch. 12).', qs=58, label='Release'))

G['g3-forgery'] = (*P, ACC['g3'], 1.0, quote_card('Gallery 3 · When a good name fails', 'Mr. Merdle\'s Complaint',
    'Forgery and Robbery.',
    '— what Merdle\'s "complaint" turns out to have been, <i>Little Dorrit</i>, bk. 2, ch. 25', 'Source: Dickens, Little Dorrit, bk. 2, chs. 25–26',
    today='Investors like Arthur Clennam, who lands in the Marshalsea.', qs=78, label='Who pays?'))

G['case-who-caught-them'] = (*C, ACC['g3'], 1.0, f"""
<div class="kicker">Gallery 3 · Same setback, different support</div><h1 style="font-size:calc(var(--k) * 54px)">Who Caught Them?</h1><div class="rule" style="margin-bottom:16px"></div>
<table class="ledger" style="font-size:calc(var(--k) * 27px)">
 <tr><td><b>David</b>: aunt's "ruin"</td><td>Betsey's safety net; recovers</td></tr>
 <tr><td><b>Micawber</b>: debt, arrest</td><td>Betsey's capital; magistrate</td></tr>
 <tr><td><b>John Dickens</b>: Marshalsea</td><td>£450 inheritance; 14 weeks</td></tr>
 <tr><td><b>William Dorrit</b>: Marshalsea</td><td>Inheritance; 20+ years</td></tr>
 <tr><td><b>Clennam</b>: Merdle's crash</td><td>Doyce and Meagles; freed</td></tr>
 <tr><td><b>Merdle</b>: fraud exposed</td><td>No one; suicide</td></tr>
</table>
{foot('Sources: Dickens, David Copperfield; Little Dorrit; Allingham')}""")

G['g4-savings'] = (*N, ACC['g4'], 1.0, f"""
<div class="kicker">Gallery 4 · Who can absorb a setback?</div><h1>Three Months of Living Expenses Saved</h1>
<div class="sub">U.S. adults with three months of expenses put away, by family income, 2025</div>
{bars([('Under $25,000', 21), ('$100,000 or more', 75)], lw=430, bh=120)}
{foot('Source: Federal Reserve Board, Economic Well-Being of U.S. Households in 2025 (May 2026)')}""")

G['g4-paid-in-full'] = (*L, ACC['g4'], 1.0, f"""
<div class="kicker">Gallery 4 · Same loan, different weight</div><h1>Who Paid the Full Student-Loan Bill?</h1><div class="rule"></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:40px;flex:1;align-items:center;text-align:center">
 <div><div class="big" style="font-size:calc(var(--k) * 170px);color:#8f2d2d">&lt; ½</div><div class="sub">of borrowers with family income <b>under $50,000</b></div></div>
 <div><div class="big" style="font-size:calc(var(--k) * 170px)">92%</div><div class="sub">of borrowers with family income <b>$100,000 or more</b></div></div>
</div>
<div class="note" style="font-size:calc(var(--k) * 26px);text-align:center">41% of borrowers who had to repay reported recent difficulty; for 76% of those struggling, the problem was affordability.</div>
{foot('Source: Federal Reserve Board, Economic Well-Being of U.S. Households in 2025')}""")
G['g4-wisconsin-grant'] = (*L, ACC['g4'], 1.0, f"""
<div class="kicker">Gallery 4 · What support is worth</div><h1>A $3,500-a-Year Backer</h1>
<div class="sub">Low-income students at Wisconsin's public universities who earned a bachelor's degree within four years</div>
{bars([('Not offered the grant', 16), ('Offered the grant', 21)], maxv=25, lw=440, bh=96)}
<div class="note" style="font-size:calc(var(--k) * 28px)">About +4.7 percentage points: roughly 29% more graduates</div>
{foot('Source: Goldrick-Rab et al., American Journal of Sociology (2016)')}""")
G['g4-400'] = (*L, ACC['g4'], 1.0, f"""
<div class="kicker">Gallery 4 · This is Micawber</div><h1>An Unexpected $400 Bill</h1><div class="rule"></div>
<div style="display:flex;gap:60px;align-items:center;flex:1">
 <div style="text-align:center;flex:0 0 470px"><div class="big" style="font-size:calc(var(--k) * 250px)">12%</div><div class="sub">of U.S. adults could not pay it <b>in any way</b></div></div>
 <div style="font-size:calc(var(--k) * 34px);line-height:1.4">Like Micawber, most struggling borrowers are not unwilling to pay. They are unable to.</div>
</div>
{foot('Source: Federal Reserve Board, Economic Well-Being of U.S. Households in 2025')}""")
G['g4-utah'] = (*L, ACC['g4'], 1.0, f"""
<style>.col{{font-size:calc(var(--k)*30px)}}</style><div class="kicker">Gallery 4 · Debtors' prison today?</div><h1>A Night in Jail Over Debt</h1><div class="rule"></div>
<div class="cols" style="grid-template-columns:repeat(3,1fr);gap:20px">
 <div class="col"><h2>1. Missed hearing</h2>The debtor misses a debt-collection hearing.</div>
 <div class="col"><h2>2. Bench warrant</h2>In Utah, courts can issue a warrant for arrest.</div>
 <div class="col"><h2>3. Bail</h2>In Washington County: <b>$250–$500</b>.</div>
</div>
<div style="font-size:calc(var(--k) * 30px);margin-top:22px;text-align:center">People jailed over debt report worry, insomnia, even panic attacks.</div>
{foot('Source: Bishop, "Do Debtors Prisons Still Exist?" (lecture, 27 Oct. 2026)')}""")
G['case-families-28'] = (*C, ACC['g4'], 1.0, f"""
<div class="kicker">Gallery 4 · Families become the support</div>
<div style="display:flex;gap:40px;align-items:center;flex:1">
 <div class="big" style="font-size:calc(var(--k) * 210px)">28%</div>
 <div style="font-size:calc(var(--k) * 33px);line-height:1.35">of adults with student loans are in debt for a <b>child's or grandchild's</b> education.</div>
</div>
{foot('Source: Federal Reserve Board, Economic Well-Being of U.S. Households in 2025')}""")
ONLY = set(__import__('sys').argv[1:])  # optional: image names to rebuild; none = all


async def main():
    async with async_playwright() as p:
        chrome = next((c for c in ['/usr/bin/google-chrome', '/opt/pw-browsers/chromium'] if os.path.exists(c)), None)
        browser = await p.chromium.launch(executable_path=chrome, args=['--no-sandbox'])
        pg = await browser.new_page()
        for name, (w, h, acc, k, body) in G.items():
            if ONLY and name not in ONLY:
                continue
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
