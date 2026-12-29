"""Every theme as dominant, both languages, both cards: python3 docs/qa_themes.py [base_url] [output_dir]"""
import json, sys, zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3100"
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else "/tmp/qa"); OUT.mkdir(exist_ok=True)
D = {l: json.loads((Path(__file__).parent.parent / f"src/i18n/{l}.json").read_text().replace("{name}", "Chaca")) for l in ("id", "en")}
Q = ["stage1_q1", "stage1_q2", "stage2_q1", "stage2_q2", "stage3_q1", "stage3_q2", "stage4_q1", "stage4_q3"]
CASES = {
 "direction": "changed_view still_learning purpose accepting curiosity clear_purpose new_chance not_lost",
 "resilience": "hard_time stronger career tried_again ability_restart keep_growing new_chance always_restart",
 "acceptance": "unimagined let_go uncertainty accepting faith freedom time_loved no_rush",
 "connection": "someone_meaningful stronger relationships present_for_loved care_for_others meaningful_bonds deeper_bonds good_in_every",
 "growth": "brave_decision stronger career hard_choices curiosity keep_growing career_growth not_lost",
 "spirituality": "hard_time let_go purpose present_for_loved faith close_to_allah closer_to_allah surrender_outcome",
 "selfcare": "true_happiness treat_better self_peace day_by_day kindness everyday_calm better_self_bond no_rush",
 "gratitude": "true_happiness treat_better relationships accepting see_good everyday_calm time_loved good_in_every",
}
bad = 0
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    pg = b.new_context(viewport={"width": 390, "height": 844}, accept_downloads=True).new_page(); pg.goto(BASE)
    for theme, a in CASES.items():
        for l, t in D.items():
            s = dict(version=1, lang=l, name="Chaca", step="result", question=11, answers=dict(zip(Q, a.split())), createdAt="2026-12-30T03:00:00Z", card="share", unlocked=True)
            pg.evaluate("s=>localStorage.setItem('relax.reflection.v1',JSON.stringify(s))", s); pg.reload()
            btn = lambda n: pg.get_by_role("button", name=n, exact=True)
            btn(t["landing"]["resume"]).click(); got = pg.get_by_role("heading", level=2).first.inner_text()
            ok = got == t["themes"][theme]["title"]; btn(t["result"]["cta"]).click()
            ok &= "“" not in pg.locator("article").inner_text()  # no free text given, so none quoted
            btn(t["letter"]["next"]).click()
            for k, n in (("share", "downloadShare"), ("personal", "downloadPersonal")):
                btn(t["card"]["tabs"][k]).click()
                for d, label in t["card"]["templates"].items():
                    pg.get_by_text(label, exact=True).click(); pg.locator(f'[data-card^="{k}:{d}:"]').wait_for()
                    with pg.expect_download() as i: btn(t["card"][n]).click()
                    i.value.save_as(OUT / f"theme-{l}-{k}-{d}-{theme}.png")
            print("PASS" if ok else "FAIL", l, theme, "->", got); bad += not ok
sys.exit(bad)
