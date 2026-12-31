"""Copy QA: every option in the letter, no retired copy, old sessions, long names. python3 docs/qa_copy.py [base_url] [output_dir]"""
import json, re, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3100"
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else "/tmp/qa"); OUT.mkdir(exist_ok=True)
ROOT = Path(__file__).parent.parent
RAW = {l: (ROOT / f"src/i18n/{l}.json").read_text() for l in ("id", "en")}
OLD = ["mengenali dirimu sendiri, hari ini", "berhasil aku lewati", "memenuhi pikiranmu akhir", "ketika suatu saat membaca", "sedang kamu pelajari untuk menerimanya",
       "menyerahkan hasilnya kepada Allah.\"\n        }", "hanya perlu berusaha sebaik mungkin", "Gambaran Dirimu", "Paling menonjol", "selama 15 menit", "knowing yourself, as you are today", "made it through",
       "on your mind the most", "one thing you want to remember", "can't control yet, but are learning", "leave the outcome to Allah.\"\n        }", "only need to do", "A Glimpse of You", "for 15 minutes",
       "tersesat", "doesn't mean I'm lost", "doesn't mean you're lost", "Kaligrafi", "Share Card", "Personal Reflection Card"]
LONG = "Shabila Khoirunnisa Ramadhani"
bad = 0
def check(name, ok):
    global bad; bad += not ok; print("PASS" if ok else "FAIL", name)
for l in RAW: check(f"{l} retired copy gone", not [o for o in OLD if o in RAW[l]])
check("id has no 'Dear'", "Dear" not in RAW["id"]); check("en keeps 'Dear'", RAW["en"].count("Dear {name}") == 3)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for w, h in ((360, 740), (390, 844), (1280, 800)):
        pg = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2, accept_downloads=True).new_page(); reqs = []
        pg.on("request", lambda r: reqs.append(r.url + (r.post_data or "")))
        for l in RAW:
            t = json.loads(RAW[l].replace("{name}", LONG)); qs = {q: list(v["options"]) for q, v in t["questions"].items() if "options" in v}
            btn = lambda n: pg.get_by_role("button", name=n, exact=True)
            def open_at(step, answers, **extra):
                s = {**dict(version=1, lang=l, name=LONG, step=step, question=11, answers=answers, createdAt="2026-12-31T03:00:00Z", card="personal", unlocked=True), **extra}
                pg.goto(BASE); pg.evaluate("s=>localStorage.setItem('relax.reflection.v1',JSON.stringify(s))", s); pg.reload(); btn(t["landing"]["resume"]).click()
            wide = lambda: pg.evaluate("document.documentElement.scrollWidth > innerWidth")
            ok = echo = True; over = False
            for i in range(7):  # seven sessions cover every option of every question; optional answers stay empty
                a = {q: o[i % len(o)] for q, o in qs.items()}
                open_at("result", a); main = pg.locator("main").inner_text(); over |= wide(); labels = [t["questions"][q]["options"][v]["label"] for q, v in a.items()]
                echo &= sum(x in main for x in labels) >= 1 and t["result"]["care"] in main and LONG in main
                if i < 2: pg.screenshot(path=str(OUT / f"copy-{l}-{w}-result{i}.png"), full_page=True)
                btn(t["result"]["cta"]).click(); art = pg.locator("article").inner_text(); over |= wide()
                ok &= art.startswith(t["letter"]["greeting"]) and all(t["questions"][q]["options"][v]["letter"] in art for q, v in a.items()) and not re.search(r"[“{]|undefined|\n\n\n", art)
                if w == 390:
                    with pg.expect_download() as d: btn(t["letter"]["download"]).click()
                    f = OUT / f"copy-{l}-{i}.pdf"; d.value.save_as(f); x = re.sub(r"\s+", " ", subprocess.run(["pdftotext", str(f), "-"], capture_output=True, text=True).stdout)
                    ok &= all(t["questions"][q]["options"][v]["letter"] in x for q, v in a.items()) and t["letter"]["greeting"] in x
            check(f"{l}-{w} every option in letter{' and PDF' if w == 390 else ''}, optional answers empty", ok); check(f"{l}-{w} result page", echo); check(f"{l}-{w} no sideways scroll", not over)
            open_at("result", dict(stage1_q1="hard_time", stage1_q2="allah_helped", stage2_q1="purpose", stage2_q2="present_for_loved", stage3_q1="faith", stage3_q2="close_to_allah", stage4_q1="closer_to_allah", stage4_q3="surrender_outcome"))
            check(f"{l}-{w} new option echoed in result", t["questions"]["stage1_q2"]["options"]["allah_helped"]["label"] in pg.locator("main").inner_text())
            # a session saved before this revision: hand-edited letter with the old greeting and old wording
            a = {q: o[1] for q, o in qs.items()}; mine = f"Dear {LONG},\n\nTulisanku sendiri, masa sulit yang berhasil aku lewati."
            open_at("edit", a, editedLetter=mine, editedFrom="old text"); check(f"{l}-{w} old edited letter kept word for word", pg.locator("#letter").input_value() == mine)
            open_at("question", a, question=1); check(f"{l}-{w} old progress restored, 7 options", pg.locator("input[type=radio]").count() == 7 and pg.locator("input:checked").count() == 1)
            pg.get_by_text(t["questions"]["stage1_q2"]["options"]["allah_helped"]["label"], exact=True).click(); pg.screenshot(path=str(OUT / f"copy-{l}-{w}-q2.png"), full_page=True)
            if w == 390:
                for q in (5, 8, 10): open_at("question", a, question=q); pg.screenshot(path=str(OUT / f"copy-{l}-q{q+1}.png"), full_page=True)
                rs = dict(stage1_q1="hard_time", stage1_q2="stronger", stage2_q1="career", stage2_q2="tried_again", stage3_q1="ability_restart", stage3_q2="keep_growing", stage4_q1="new_chance", stage4_q3="always_restart")
                for k, n in (("share", "download"), ("personal", "download")):
                    open_at("card", rs, card=k)
                    for c, label in t["card"]["templates"].items():
                        pg.get_by_text(label, exact=True).click(); pg.locator(f'[data-card^="{k}:{c}:"]').wait_for()
                        with pg.expect_download() as d: btn(t["card"][n]).click()
                        d.value.save_as(OUT / f"copy-card-{l}-{k}-{c}.png")
        check(f"{w} no answers in any request", not [r for r in reqs if "hard_time" in r or "Tulisanku" in r])
    b.close()
sys.exit(bool(bad))
