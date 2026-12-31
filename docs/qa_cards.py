"""Cards and multiple answers: python3 docs/qa_cards.py [base_url] [output_dir]
All 42 share card pairs in 3 designs, personal cards, long and missing data, name switch, link, privacy, scoring."""
import itertools, json, re, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3100"
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else "/tmp/qa"); OUT.mkdir(exist_ok=True)
ROOT = Path(__file__).parent.parent
RAW = {l: json.loads((ROOT / f"src/i18n/{l}.json").read_text()) for l in ("id", "en")}
LONG = "Shabila Khoirunnisa Ramadhani"
URL = "relaxbaitullah.com/alettertomyfutureself"
ops = lambda l, q: list(RAW[l]["questions"][q]["options"])
BASEA = dict(stage1_q1="hard_time", stage1_q2="stronger", stage2_q1=["career"], stage2_q2=["tried_again"], stage3_q1=["kindness"], stage3_q2=["keep_growing"], stage4_q1="new_chance", stage4_q3="always_restart")
bad = 0
def check(name, ok):
    global bad; bad += not ok; print("PASS" if ok else "FAIL", name)
# Every string drawn on a canvas is recorded, so the test reads what is really on the picture.
SPY = """window.__drawn=[];const f=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(s,x,y){
 const p=this.getTransform().transformPoint({x,y});const z=parseFloat(this.font.match(/([\\d.]+)px/)[1])*Math.hypot(this.getTransform().a,this.getTransform().b);
 const w=this.measureText(s).width;const l=this.textAlign==='center'?p.x-w/2:p.x;window.__drawn.push([s,Math.round(p.y),z,Math.round(l),Math.round(l+w)]);return f.apply(this,arguments)}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    c = b.new_context(viewport={"width": 390, "height": 844}, accept_downloads=True, permissions=["clipboard-read", "clipboard-write"]); c.add_init_script(SPY)
    pg = c.new_page(); errs, reqs = [], []
    pg.on("console", lambda m: errs.append(m.text) if "card text" in m.text else None); pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("request", lambda r: reqs.append(r.url + (r.post_data or "")))
    btn = lambda n: pg.get_by_role("button", name=n, exact=True)
    def open_at(l, step, answers, name="Aca", **x):
        s = {**dict(version=1, lang=l, name=name, step=step, question=11, answers=answers, createdAt="2026-12-30T03:00:00Z", completedAt="2026-12-31T03:00:00Z", card="share", template="kertas", unlocked=True), **x}
        pg.goto(BASE); pg.evaluate("s=>localStorage.setItem('relax.reflection.v1',JSON.stringify(s))", s); pg.reload(); btn(RAW[l]["landing"]["resume"]).click()
    def until(js):  # polled from here, because the site's security policy forbids eval in the page
        for _ in range(200):
            if pg.evaluate(js): return
            pg.wait_for_timeout(50)
        raise TimeoutError(js)
    def thumbs():
        until("document.querySelectorAll('label img').length===3 && !!document.querySelector('[data-card]') && [...document.querySelectorAll('label img')].every(i=>i.complete&&i.naturalWidth>0)")
    drawn = lambda: pg.evaluate("window.__drawn")
    text = lambda: re.sub(r"\s+", " ", " ".join(d[0] for d in drawn()))
    stamp = {"1 JAN", "2028"}
    limits = lambda: [d for d in drawn() if d[0] not in stamp and (d[2] < 27.9 or d[1] < 250 or d[1] > 1580 or d[3] < 60 or d[4] > 1020)]
    def save(tag):
        for d in ("amplop", "kertas", "hening"):
            pg.get_by_text(RAW["id"]["card"]["templates"][d], exact=True).or_(pg.get_by_text(RAW["en"]["card"]["templates"][d], exact=True)).click(); pg.locator(f'[data-card*=":{d}:"]').wait_for()
            with pg.expect_download() as i: pg.get_by_role("button", name=re.compile("^(Unduh kartu|Download card)$")).click()
            f = OUT / f"card-{tag}-{d}.png"; i.value.save_as(f); assert Image.open(f).size == (1080, 1920) and not Image.open(f).info.get("Comment"), f
    for l, t in RAW.items():
        q7, q12 = t["questions"]["stage3_q1"]["options"], t["questions"]["stage4_q3"]["options"]; miss, lim = [], []
        for n, (a, z) in enumerate(itertools.product(q7, q12)):
            open_at(l, "card", {**BASEA, "stage3_q1": [a], "stage4_q3": z}); thumbs(); x = text()
            if x.count(q7[a]["share"]) < 3 or x.count(q12[z]["share"]) < 3 or URL in x or any(x.count(w) < 3 for w in (t["card"]["ask"], t["card"]["write"], t["card"]["bio"], "@relaxbaitullah.")): miss.append((a, z))
            lim += limits()
            if l == "id": save(f"{n+1:02}-{a}-{z}")
        check(f"{l} 42 pairs x 3 designs, exact text {miss[:3]}", not miss); check(f"{l} text size, safe area and margins {lim[:3]}", not lim)
        all3 = {**BASEA, "stage3_q1": ["see_good", "ability_restart", "care_for_others"]}
        open_at(l, "card", {**all3, "stage4_q3": "good_in_every"}, name=LONG); thumbs(); check(f"{l} long name on share card", LONG in text() and not limits()); save(f"{l}-long-share")
        check(f"{l} first pick is the default line", pg.locator("input[name=line]").count() == 3 and pg.locator("input[name=line]").first.is_checked() and q7["see_good"]["share"] in text())
        pg.evaluate("window.__drawn=[]"); pg.get_by_text(q7["care_for_others"]["label"], exact=True).click(); until("window.__drawn.length>20"); pg.wait_for_timeout(500)
        check(f"{l} chosen line is redrawn", q7["care_for_others"]["share"] in text() and q7["see_good"]["share"] not in text())
        pg.evaluate("window.__drawn=[]"); pg.get_by_text(t["card"]["showName"], exact=True).click(); until("window.__drawn.length>20"); pg.wait_for_timeout(500)
        check(f"{l} name switched off everywhere, date stays", "Shabila" not in text() and "2026" in text()); save(f"{l}-noname")
        pg.reload(); btn(t["landing"]["resume"]).click(); thumbs(); check(f"{l} choices survive reload", not pg.get_by_role("checkbox").first.is_checked() and pg.locator("input[name=line]").nth(2).is_checked())
        btn(t["card"]["copy"]).click(); pg.get_by_text(t["status"]["linkOk"]).wait_for()
        check(f"{l} copied link", pg.evaluate("navigator.clipboard.readText()") == f"https://{URL}?utm_source=sharecard&utm_medium=story")
        pg.screenshot(path=str(OUT / f"screen-{l}-share.png"), full_page=True)
        # personal card: every theme, three longest answers, longest name
        CASES = dict(line.split(": ") for line in re.findall(r'"(\w+": "[\w ]+)"', (ROOT / "docs/qa_themes.py").read_text()) for line in [line.replace('"', "")])
        Q = ["stage1_q1", "stage1_q2", "stage2_q1", "stage2_q2", "stage3_q1", "stage3_q2", "stage4_q1", "stage4_q3"]
        lim, miss = [], []
        for theme, a in CASES.items():
            for nm in ("Aca", LONG):
                ans = dict(zip(Q, a.split())); first = ans["stage3_q1"]; ans["stage3_q1"] = [first] if nm == "Aca" else ["see_good", "care_for_others", "ability_restart"]
                open_at(l, "card", ans, name=nm, card="personal"); thumbs(); x = text(); lim += [(theme, nm, d) for d in limits()]
                yours = [q7[k]["yours"] for k in ans["stage3_q1"]]
                if x.count(yours[0]) < 3 or not any(x.count(v["body"]) == 3 and x.count(v["action"]) == 3 for v in t["themes"].values()) or nm not in x or "@relaxbaitullah" in x: miss.append((theme, nm))
                save(f"{l}-personal-{theme}-{'long' if nm != 'Aca' else 'short'}")
        check(f"{l} personal cards complete {miss[:3]}", not miss); check(f"{l} personal cards size, safe area {lim[:4]}", not lim)
        pg.screenshot(path=str(OUT / f"screen-{l}-personal.png"), full_page=True)
        # privacy: words of the other questions never reach a share card
        open_at(l, "card", {**BASEA, "stage1_q3": "RAHASIA", "stage2_q3": "RAHASIA", "stage3_q3": "RAHASIA", "stage4_q2": "RAHASIA"}); thumbs(); x = text()
        others = [o["label"] for q, v in t["questions"].items() if "options" in v and q not in ("stage3_q1", "stage4_q3") for o in v["options"].values()]
        check(f"{l} share card holds only allowed data", "RAHASIA" not in x and not [o for o in others if o in x])
        # choosing answers
        for qi, q, n in ((3, "stage2_q1", 2), (4, "stage2_q2", 2), (6, "stage3_q1", 3), (7, "stage3_q2", 3)):
            open_at(l, "question", {}, question=qi); boxes = pg.locator("fieldset input[type=checkbox]"); labels = [o["label"] for o in t["questions"][q]["options"].values()]
            ok = pg.get_by_text(t["common"]["pick"].replace("{n}", str(n)), exact=True).is_visible()
            btn(t["common"]["next"]).click(); ok &= pg.get_by_text(t["common"]["requiredMany"]).is_visible()
            for x in labels[:n]: pg.get_by_text(x, exact=True).click()
            ok &= boxes.evaluate_all("e=>e.filter(x=>x.checked).length") == n and boxes.evaluate_all("e=>e.filter(x=>x.disabled).length") == len(labels) - n
            pg.screenshot(path=str(OUT / f"pick-{l}-{q}.png"), full_page=True)
            pg.get_by_text(labels[0], exact=True).click(); pg.get_by_text(labels[-1], exact=True).click()
            want = list(t["questions"][q]["options"])[1:n] + [list(t["questions"][q]["options"])[-1]]
            ok &= pg.evaluate("q=>JSON.parse(localStorage['relax.reflection.v1']).answers[q]", q) == want
            boxes.nth(1).focus(); pg.keyboard.press("Space"); ok &= not boxes.nth(1).is_checked(); check(f"{l} {q} up to {n}, order kept, keyboard", ok)
        # letters
        for tag, two in (("max", True), ("one", False)):
            a = {**BASEA, **(dict(stage2_q1=["self_peace", "career"], stage2_q2=["accepting", "tried_again"], stage3_q1=["kindness", "courage", "faith"], stage3_q2=["clear_purpose", "meaningful_bonds", "close_to_allah"], stage4_q3="not_lost") if two else {})}
            open_at(l, "letter", a); body = pg.locator("article").inner_text(); (OUT / f"letter-{l}-{tag}.txt").write_text(body); check(f"{l} letter {tag}", not re.search(r"[{}]|undefined", body))
        open_at(l, "letter", {**BASEA, "stage3_q1": ["kindness", "faith"], "stage3_q2": ["clear_purpose", "close_to_allah"]}); (OUT / f"letter-{l}-two.txt").write_text(pg.locator("article").inner_text())
        # sessions saved before this version: single IDs and the removed design
        old = {k: v[0] if isinstance(v, list) else v for k, v in BASEA.items()}
        open_at(l, "card", old, template="kaligrafi", completedAt=None); thumbs(); check(f"{l} old session opens on Paper", pg.locator('[data-card*=":kertas:"]').is_visible() and q7["kindness"]["share"] in text())
    # six answers for one theme's rival must not outweigh it: 2 of 3 'growth' picks give 4/3, not 4
    open_at("id", "result", {**BASEA, "stage2_q1": ["career", "purpose"], "stage3_q1": ["curiosity", "courage", "faith"]}); got = pg.evaluate("JSON.parse(localStorage['relax.reflection.v1']).result")
    # resilience 2+2+0+2+(1/3)+0+2+2, growth 2/2+(2+1)/3+2
    check(f"shared weights {got}", got[0]["id"] == "resilience" and abs(got[0]["score"] - 31/3) < .01 and got[1]["id"] == "growth" and abs(got[1]["score"] - 4) < .01)
    check(f"no text left out or script errors {errs[:3]}", not errs); check("no answers in requests", not [r for r in reqs if "RAHASIA" in r or "hard_time" in r])
    b.close()
print("FAILED" if bad else "ALL PASS", bad or ""); sys.exit(bool(bad))
