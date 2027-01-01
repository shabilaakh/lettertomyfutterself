"""End-to-end QA: python3 docs/qa_flow.py [base_url] [output_dir]. Needs Playwright and Chrome.
Start the site with LEADS_WEBHOOK_URL=http://localhost:3199 first; this script plays the Google Sheet there."""
import json, sys, re, threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3100"
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else "/tmp/qa"); OUT.mkdir(exist_ok=True)
D = {l: json.loads((Path(__file__).parent.parent / f"src/i18n/{l}.json").read_text().replace("{name}", "Chaca")) for l in ("id", "en")}
SECRET = "RAHASIA <xyz> & $& \"kutip\" 🌙"
fails = []
leads, sheet_ok = [], [True]
class Sheet(BaseHTTPRequestHandler):
    def do_POST(self):
        d = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        if sheet_ok[0]: leads.append(d)
        b = json.dumps({"ok": sheet_ok[0]}).encode(); self.send_response(200); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def log_message(self, *a): pass
threading.Thread(target=HTTPServer(("127.0.0.1", 3199), Sheet).serve_forever, daemon=True).start()
def pdf_text(path):
    import subprocess  # needs poppler-utils
    return re.sub(r"\s+", " ", subprocess.run(["pdftotext", str(path), "-"], capture_output=True, text=True).stdout)

def check(name, ok):
    print("PASS" if ok else "FAIL", name)
    if not ok: fails.append(name)

def run(p, lang, w, h, engine="chromium"):
    t, tag, o = D[lang], f"{lang}-{w}", D["en" if lang == "id" else "id"]
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    c = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2, has_touch=w < 900, is_mobile=w < 900, accept_downloads=True)
    pg = c.new_page(); reqs, errs = [], []
    pg.on("request", lambda r: reqs.append(r.url + " " + (r.post_data or "")))
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "_vercel" not in (m.text + str(m.location)) and "/api/lead" not in (m.text + str(m.location)) else None)
    btn = lambda n: pg.get_by_role("button", name=n, exact=True)
    overflow, small = [], set()
    def shot(n):
        pg.wait_for_timeout(600)
        if pg.evaluate("document.documentElement.scrollWidth > innerWidth"): overflow.append(n)
        for s in pg.evaluate("[...document.querySelectorAll('button,a,label:has(input)')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.height<43.5)}).map(e=>e.innerText)"): small.add(s)
        pg.screenshot(path=str(OUT / f"{tag}-{n}.png"), full_page=True)
    def dl(name):
        with pg.expect_download() as i: btn(name).first.click()
        f = OUT / f"{tag}-{i.value.suggested_filename}"; check(f"{tag} no name in file name", "chaca" not in f.name.lower()); i.value.save_as(f); return f
    heading = lambda s: pg.get_by_role("heading", level=1).filter(has_text=s)

    pg.goto(BASE); pg.wait_for_load_state("networkidle")
    pg.get_by_text(t["meta"]["name"], exact=True).click(); shot("01-landing")
    btn(t["landing"]["start"]).click(); shot("02-opening")
    btn(t["opening"]["cta"]).click(); btn(t["name"]["cta"]).click(); check(f"{tag} name required", pg.get_by_text(t["name"]["error"]).is_visible())
    pg.locator("#name").fill("  Chaca  "); shot("02b-name"); pg.keyboard.press("Enter"); pg.locator('[role=progressbar][aria-valuenow="1"]').wait_for()
    for i, (qid, q) in enumerate(t["questions"].items()):
        if "options" in q:
            if i == 0:
                btn(t["common"]["next"]).click(); check(f"{tag} required message", pg.get_by_text(t["common"]["required"]).is_visible()); shot("03-required")
            opts = list(q["options"].values()); pg.get_by_text(opts[min(1, len(opts)-1) if i != 11 else 1]["label"], exact=True).click()
        elif i != 5:  # question 6 stays blank
            pg.locator("textarea").fill(SECRET if i == 2 else "Jawaban bebas nomor %d" % i)
        if i == 6: check(f"{tag} no step counter on screen", not re.search(r"\d+\s*/\s*12|dari 12|of 12", pg.locator("main").inner_text()))
        if i in (0, 2, 6, 11): shot(f"04-q{i+1:02}")
        if i == 7:  # leave, resume, switch language and back
            pg.reload(); btn(t["landing"]["resume"]).click()
            check(f"{tag} resume at question 8 with answer", pg.locator('[role=progressbar][aria-valuenow="8"]').is_visible() and pg.locator("input:checked").count() == 1)
            btn(o["meta"]["name"]).click(); check(f"{tag} language switch keeps answer", pg.get_by_text(o["questions"][qid]["text"]).is_visible() and pg.locator("input:checked").count() == 1); btn(t["meta"]["name"]).click()
            pg.go_back(); check(f"{tag} browser back leaves question", pg.get_by_role("heading", level=1).count() == 1)
            pg.reload(); btn(t["landing"]["resume"]).click()
            while not pg.locator('[role=progressbar][aria-valuenow="8"]').is_visible(): btn(t["common"]["next"]).click(); pg.wait_for_timeout(50)
        btn(t["common"]["next"]).click()
    shot("05-processing")
    heading(t["result"]["rest"]).wait_for(); shot("06-result")
    pg.wait_for_timeout(900); shot("06-result"); btn(t["result"]["cta"]).click(); shot("07-teaser")
    check(f"{tag} teaser hides the rest", t["letter"]["sign"] not in pg.locator("main").inner_text() and btn(t["letter"]["download"]).count() == 0)
    u = t["unlock"]; btn(t["letter"]["unlock"]).click(); btn(u["submit"]).click(); check(f"{tag} four form errors", all(pg.get_by_text(u[k]).is_visible() for k in ("errEmail", "errPhone", "errFollow", "errConsent"))); shot("08-unlock-errors")
    pg.locator("#email").fill("Nama.Uji@Example.com "); pg.locator("#phone").fill("0812-3456-7890"); pg.locator("#followed").check(); pg.locator("#consent").check()
    sheet_ok[0] = False; btn(u["submit"]).click(); pg.get_by_text(u["errSend"]).wait_for(); check(f"{tag} failed save stays locked and keeps the form", pg.locator("#email").input_value() != ""); sheet_ok[0] = True; shot("09-unlock")
    n = len(leads); btn(u["submit"]).click(); pg.locator("article").wait_for()
    check(f"{tag} sheet receives contact only", leads[n:] == [{"name": "Chaca", "email": "nama.uji@example.com", "phone": "+6281234567890", "marketing": False, "lang": lang}])
    check(f"{tag} contact not kept in browser", "example.com" not in pg.evaluate("JSON.stringify(localStorage)").lower())
    body = pg.locator("article").inner_text(); shot("10-letter")
    check(f"{tag} letter uses the name", body.startswith(t["letter"]["greeting"]) and t["letter"]["sign"] in body)
    check(f"{tag} free text exact in letter", SECRET in body and "{x}" not in body and "undefined" not in body)
    btn(t["letter"]["edit"]).click(); ta = pg.locator("#letter"); ta.fill(ta.input_value() + "\n\nTAMBAHAN & <edit>"); shot("11-edit")
    pg.reload(); btn(t["landing"]["resume"]).click(); check(f"{tag} edit survives reload", "TAMBAHAN & <edit>" in pg.locator("#letter").input_value())
    btn(t["letter"]["done"]).click()
    btn(o["meta"]["name"]).click(); check(f"{tag} edited letter untouched by language switch", "TAMBAHAN" in pg.locator("article").inner_text() and pg.get_by_text(o["letter"]["stale"]).is_visible()); btn(t["meta"]["name"]).click()
    f = dl(t["letter"]["download"]); x = pdf_text(f)
    check(f"{tag} pdf has edited letter", f.read_bytes()[:5] == b"%PDF-" and "TAMBAHAN & <edit>" in x and t["letter"]["title"] in x and t["letter"]["greeting"] in x)
    check(f"{tag} pdf keeps the letterhead", "relaxbaitullah@gmail.com" in x and t["letter"]["fileName"].endswith(".pdf"))
    g = pg.get_by_role("link", name=t["downloads"]["google"], exact=True).get_attribute("href"); h = pg.get_by_role("link", name=t["downloads"]["other"], exact=True).get_attribute("href")
    res = c.request.get(BASE + h); ics = res.text()
    check(f"{tag} google calendar link", all(x in g for x in ("calendar.google.com", "20280101T090000%2F20280101T093000", "Asia%2FJakarta")) and "haca" not in g and "TAMBAHAN" not in g)
    check(f"{tag} calendar file opens in place", res.status == 200 and res.headers["content-type"].startswith("text/calendar") and res.headers["content-disposition"].startswith("inline") and "haca" not in ics)
    btn(t["letter"]["next"]).click(); pg.locator("[data-card]").wait_for(); shot("12-card-share"); a = dl(t["card"]["download"])
    btn(t["card"]["tabs"]["personal"]).click(); pg.locator("[data-card]").wait_for(); shot("13-card-personal"); a2 = dl(t["card"]["download"]); check(f"{tag} keep card has no share button", btn(t["card"]["send"]).count() == 0 and btn(t["card"]["copy"]).count() == 0)
    from PIL import Image
    check(f"{tag} cards 1080x1920", Image.open(a).size == Image.open(a2).size == (1080, 1920))
    check(f"{tag} ics", "DTSTART;TZID=Asia/Jakarta:20280101T090000" in ics and t["calendar"]["description"][:20] in ics.replace("\r\n ", "").replace("\\,", ",") and t["calendar"]["title"] in ics.replace("\r\n ", ""))

    btn(t["card"]["next"]).click(); shot("15-done")
    check(f"{tag} four channels", pg.locator("main section ul a").evaluate_all("e=>e.map(a=>a.href)") == ["https://www.instagram.com/relaxbaitullah/", "https://wa.me/6285126375583", "https://relaxbaitullah.com/", "mailto:relaxbaitullah@gmail.com"])
    check(f"{tag} finished letter stays in the browser", pg.evaluate("localStorage.length") == 1)
    pg.reload(); btn(t["landing"]["resume"]).click(); check(f"{tag} returns to the finished page", btn(t["done"]["read"]).is_visible())
    check(f"{tag} letter downloadable after coming back", "TAMBAHAN" in pdf_text(dl(t["letter"]["download"])))
    btn(t["done"]["read"]).click(); check(f"{tag} letter readable after coming back", "TAMBAHAN" in pg.locator("article").inner_text()); pg.go_back(); btn(t["done"]["again"]).click(); check(f"{tag} starting over asks first", pg.get_by_role("dialog").is_visible()); btn(t["common"]["cancel"]).click()
    btn(t["common"]["clear"]).click(); btn(t["dialogs"]["clearOk"]).click()
    if lang == "en": btn(D["id"]["meta"]["name"]).first.click()
    # clear data and start-new confirmation
    btn(D["id"]["landing"]["start"]).click(); btn(D["id"]["opening"]["cta"]).click(); pg.reload(); btn(D["id"]["landing"]["fresh"]).click()
    check(f"{tag} start new asks first", pg.get_by_role("dialog").is_visible()); btn(D["id"]["common"]["cancel"]).click(); shot("16-returning")
    btn(D["id"]["common"]["clear"]).click(); btn(D["id"]["dialogs"]["clearOk"]).click(); check(f"{tag} clear data works", pg.evaluate("localStorage.length") == 0 and btn(D["id"]["landing"]["start"]).is_visible())
    pg.evaluate("localStorage.setItem('relax.reflection.v1','{oops')"); pg.reload(); check(f"{tag} corrupt session message", pg.get_by_text(D["id"]["status"]["corrupt"]).is_visible())
    pg.goto(BASE + "/privasi#" + lang); shot("17-privacy")
    check(f"{tag} no answers in any request", not any(re.search("RAHASIA|TAMBAHAN|Jawaban", r) for r in reqs))
    check(f"{tag} no third-party requests", all(r.startswith((BASE, "blob:", "data:")) for r in reqs))
    check(f"{tag} no overflow {overflow}", not overflow); check(f"{tag} targets >= 44px {small}", not small); check(f"{tag} no errors {errs[:3]}", not errs)
    b.close()

with sync_playwright() as p:
    for lang, w, h in (("id", 390, 844), ("en", 360, 740), ("id", 820, 1180), ("en", 1280, 800)): run(p, lang, w, h)
print("FAILED:" if fails else "ALL PASS", fails or ""); sys.exit(bool(fails))
