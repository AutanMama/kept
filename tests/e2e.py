"""
End-to-end test: loads the e2e build of Kept into Chromium and runs the full flow
on local test pages (plain file input, hidden input, drop-only area, no upload box),
in light and dark mode. Screenshots go to tests/.shots.

  npm run build:e2e && python3 tests/e2e.py
"""
import os, sys, subprocess, tempfile, time
from playwright.sync_api import sync_playwright, expect
S=os.path.dirname(os.path.abspath(__file__)); EXT=os.path.join(S,"..",".output","chrome-mv3-e2e")
FIX=os.path.join(S,"fixtures"); CV1=os.path.join(FIX,"Test-CV.pdf"); CV2=os.path.join(FIX,"Test-CV-v2.pdf")
SIZE1=os.path.getsize(CV1); SIZE2=os.path.getsize(CV2)
SHOTS=os.path.join(S,".shots"); os.makedirs(SHOTS,exist_ok=True)
srv=subprocess.Popen([sys.executable,"-m","http.server","8765","-d",S+"/pages"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
STUB="""if(location.protocol==='chrome-extension:'&&location.pathname==='/popup.html'){const o=chrome.tabs.query.bind(chrome.tabs);chrome.tabs.query=()=>o({url:'http://localhost/*'});}"""
fails=[]
def check(cond,msg):
    print(("PASS " if cond else "FAIL ")+msg); 
    if not cond: fails.append(msg)
try:
  with sync_playwright() as p:
    for scheme in ["light","dark"]:
      ctx=p.chromium.launch_persistent_context(tempfile.mkdtemp(),channel="chromium",headless=True,color_scheme=scheme,
          args=[f"--disable-extensions-except={EXT}",f"--load-extension={EXT}"],viewport={"width":360,"height":600},device_scale_factor=2)
      ctx.add_init_script(STUB)
      pg=ctx.new_page(); pg.goto("chrome://extensions")
      eid=pg.evaluate("document.querySelector('extensions-manager').shadowRoot.querySelector('extensions-item-list').shadowRoot.querySelector('extensions-item').id")
      base=f"chrome-extension://{eid}"
      errors=[]
      def popup():
          pp=ctx.new_page(); pp.on("pageerror",lambda e:errors.append(str(e))); pp.goto(base+"/popup.html"); pp.wait_for_timeout(400); return pp
      def shot(pp,name):
          pp.screenshot(path=f"{SHOTS}/{scheme}-{name}.png",full_page=True)
      pp=popup(); expect(pp.get_by_text("Start with your CV")).to_be_visible(); shot(pp,"01-start"); pp.close()
      up=ctx.new_page(); up.set_viewport_size({"width":1100,"height":760}); up.goto(base+"/upload.html"); up.wait_for_timeout(300)
      up.screenshot(path=f"{SHOTS}/{scheme}-02-upload.png")
      up.locator("input[type=file]").set_input_files(CV1)
      expect(up.get_by_text("Saved as version 1")).to_be_visible(); up.screenshot(path=f"{SHOTS}/{scheme}-03-saved.png")
      site=ctx.new_page(); site.goto("http://localhost:8765/plain.html")
      pp=popup(); expect(pp.get_by_text("Add this page as a site")).to_be_visible(); shot(pp,"04-home-nosites")
      pp.get_by_text("Add this page as a site").click(); check(pp.get_by_label("Name").input_value()=="Localhost","name guessed from host")
      pp.get_by_label("Name").fill("Mercor"); shot(pp,"05-add-site")
      pp.get_by_role("button",name="Add site").click()
      expect(pp.get_by_text("Put v1 in this page")).to_be_visible(); shot(pp,"06-here")
      pp.get_by_text("Put v1 in this page").click()
      expect(pp.get_by_text("I saved it")).to_be_visible(); shot(pp,"07-waiting")
      check(site.locator("#out").inner_text()==f"Test-CV.pdf|{SIZE1}","plain input received file")
      pp.close(); pp=popup(); check(pp.get_by_text("I saved it").is_visible(),"waiting state survives popup reopen")
      pp.get_by_text("I saved it").click(); expect(pp.get_by_text("Mercor already has v1")).to_be_visible()
      # seed more sites
      pp.evaluate("""async()=>{const {sites}=await chrome.storage.local.get('sites');const t=Date.now();
        sites.push({id:'a',name:'Wellfound',url:'https://wellfound.com/profile',host:'wellfound.com',version:1,updatedAt:t},
                   {id:'b',name:'Upwork',url:'https://www.upwork.com/freelancers/settings',host:'upwork.com',version:0,updatedAt:null},
                   {id:'c',name:'micro1',url:'https://www.micro1.ai',host:'micro1.ai',version:null,updatedAt:null});
        await chrome.storage.local.set({sites})}""")
      pp.wait_for_timeout(300); shot(pp,"08-home-sites"); pp.close()
      up.goto(base+"/upload.html"); up.wait_for_timeout(300); up.locator("input[type=file]").set_input_files(CV2)
      expect(up.get_by_text("Saved as version 2")).to_be_visible(); up.screenshot(path=f"{SHOTS}/{scheme}-09-saved-v2.png")
      for pagename,expect_ok in [("hidden",True),("droponly",True),("nobox",False)]:
          site.goto(f"http://localhost:8765/{pagename}.html"); pp=popup()
          pp.get_by_text("Put v2 in this page").click(); pp.wait_for_timeout(500)
          if expect_ok:
              check(site.locator("#out").inner_text()==f"Test-CV-v2.pdf|{SIZE2}",f"{pagename} received file")
              check(pp.get_by_text("I saved it").is_visible(),f"{pagename} shows waiting")
              pp.get_by_text("Not yet").click()
          else:
              check(pp.get_by_text("couldn't find an upload box").is_visible(),"nobox shows error"); shot(pp,"10-nobox")
          pp.close()
      pp=popup(); shot(pp,"11-home-v2"); pp.get_by_role("button",name="Version history").click(); pp.wait_for_timeout(300); shot(pp,"12-history")
      pp.get_by_label("Back").click(); pp.get_by_text("Upwork").click(); pp.wait_for_timeout(200); shot(pp,"13-site"); 
      pp.get_by_text("Remove this site").click(); shot(pp,"14-remove"); pp.get_by_role("button",name="Remove",exact=True).click()
      pp.wait_for_timeout(400); check(pp.get_by_text("Upwork").count()==0,"site removed"); shot(pp,"15-after-remove")
      check(not errors,f"no page errors {errors}")
      ctx.close()
finally:
  srv.terminate()
print("FAILS:",fails)
sys.exit(1 if fails else 0)
