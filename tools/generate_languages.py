#!/usr/bin/env python3
"""Generate static English variants from the bilingual root HTML files."""
from pathlib import Path
import re, html, json
from urllib.parse import urlsplit
ROOT=Path(__file__).resolve().parent.parent
DOMAIN="https://byarszi.app"
PAGES=["index.html","adatvedelem.html","support.html"]+[p for n in ("chrips","radiomester","swiftcalc","swiftcalling","swiftpix","tuzoltonaptar") for p in (n+".html","privacy.html" if n=="swiftpix" else n+"-privacy.html",n+"-support.html")]
DESCS={
"index.html":"Independent iOS apps for radio, calculations, sound alerts, contacts, photo galleries and duty schedules.",
"adatvedelem.html":"Privacy notices for by Árszi apps and information about website data processing.",
"support.html":"Support for by Árszi apps, including app-specific help and email contact.",
"chrips.html":"Customizable scheduled sound alerts with selectable sounds, repeat intervals and quiet hours.",
"radiomester.html":"Listen to internet radio with convenient controls and a customizable interface.",
"swiftcalc.html":"Standard and scientific calculator with utility calculators, conversions, themes and configurable shortcuts.",
"swiftcalling.html":"Smart iPhone dialer and contact manager with T9 search, contact groups and custom themes.",
"swiftpix.html":"Browse and view photos and videos in a clean gallery with private media storage.",
"tuzoltonaptar.html":"Firefighter Calendar helps users working a 24/48 shift pattern keep track of their duty schedules.",
}
def path_for(p,lang):
    return ("/en/" if lang=="en" else "/")+("" if p=="index.html" else p)
def title_for(p,s):
    m=re.search(r'<title[^>]*data-title-en="([^"]+)"',s)
    if m:return html.unescape(m[1])
    app=re.search(r'<span class="document-app">([^<]+)</span>',s)
    name=html.unescape(app[1]) if app else p.split(".")[0]
    label="Privacy Policy" if "privacy" in p else "Support" if "-support" in p else "Overview"
    return name+" | "+label+" – by Árszi"
def generate(p,s,lang):
    en=lang=="en"
    # Remove prior generated alternate tags to make regeneration idempotent.
    s=re.sub(r'\n?<link rel="alternate" hreflang="(?:hu|en|x-default)" href="[^"]+">','',s)
    s=re.sub(r'<link rel="canonical" href="[^"]+">',f'<link rel="canonical" href="{DOMAIN+path_for(p,lang)}">' + ''.join(f'\n<link rel="alternate" hreflang="{l}" href="{DOMAIN+path_for(p,"en" if l=="en" else "hu")}">' for l in ("hu","en","x-default")),s,count=1)
    # The root pages retain all bilingual source material and legacy JS behavior.
    if not en:
        s=s.replace("subpages.js?v=3","subpages.js?v=4")
        return re.sub(r'<a\b([^>]*\bdata-language="(hu|en)"[^>]*)>',lambda m:'<a'+re.sub(r'href="[^"]*"','href="'+path_for(p,m[2])+'"',m[1])+'>',s)
    title=title_for(p,s)
    desc=DESCS.get(p)
    if not desc:
        name=title.split(" | ")[0]
        desc=("Privacy policy and data handling information for "+name+".") if "privacy" in p else ("Help, troubleshooting and contact information for "+name+".")
    s=s.replace('<html lang="hu">','<html lang="en">',1)
    s=re.sub(r'<title[^>]*>.*?</title>','<title>'+html.escape(title)+'</title>',s,count=1,flags=re.S)
    for key,value in (("description",desc),("og:description",desc),("twitter:description",desc),("og:title",title),("twitter:title",title),("og:url",DOMAIN+path_for(p,"en")),("og:locale","en_US"),("og:image:alt","by Árszi – Small details. A bigger experience."),("twitter:image:alt","by Árszi – Small details. A bigger experience.")):
        s=re.sub(r'(<meta (?:name|property)="'+re.escape(key)+r'" content=")[^"]*(")',lambda m:m[1]+html.escape(value,quote=True)+m[2],s)
    def schema(m):
        d=json.loads(m[1]);d["url"]=DOMAIN+path_for(p,"en");d["description"]=desc;d["inLanguage"]="en"
        return '<script type="application/ld+json">'+json.dumps(d,ensure_ascii=False,separators=(",",":"))+'</script>'
    s=re.sub(r'<script type="application/ld\+json">([^<]+)</script>',schema,s)
    # All content sections are siblings; nested sections in app galleries are preserved.
    m=re.search(r'<(section|article)\b[^>]*\bid="hu"[^>]*>',s)
    if m:
        e=re.search(r'<(section|article)\b[^>]*\bid="en"[^>]*>',s[m.end():])
        if not e:raise ValueError("Missing English section: "+p)
        s=s[:m.start()]+s[m.end()+e.start():]
    s=re.sub(r'<div data-lang-only="hu">.*?</div>','',s,flags=re.S)
    s=re.sub(r'(<[^>]*\bdata-lang-only="en"[^>]*?)\s+hidden(?=[\s>])',r'\1',s)
    # Remove Hungarian label spans, keeping English spans for existing stylesheet selectors.
    s=re.sub(r'<span class="hu-label"[^>]*>[^<]*</span>','',s)
    # English is static; use ordinary hyperlinks rather than JS language toggling.
    s=re.sub(r'<a\b([^>]*\bdata-language="(hu|en)"[^>]*)>',lambda m:'<a'+re.sub(r'\s+(?:aria-current|aria-controls)="[^"]*"','',re.sub(r'href="[^"]*"','href="'+path_for(p,m[2])+'"',m[1]))+(' aria-current="true"' if m[2]=="en" else '')+'>',s)
    s=s.replace('data-bilingual="true"','data-static-language="en"')
    s=re.sub(r'<script src="subpages\.js[^"]*" defer></script>','',s)
    # Resolve local assets at the site root; page links at the English root.
    def link(m):
        attr,url=m[1],m[2]
        if url in ("#hu","#en"):
            return attr+'="'+path_for(p,url[1:])+'"'
        if url.startswith(("#","mailto:","tel:","https://","http://","/")):return m[0]
        parts=urlsplit(url)
        if parts.path in PAGES:
            dest=path_for(parts.path,"en")
            if parts.fragment and parts.fragment not in ("en","hu"):dest+="#"+parts.fragment
            return attr+'="'+dest+'"'
        return attr+'="/'+url+'"'
    s=re.sub(r'\b(href|src)="([^"]+)"',link,s)
    s=s.replace('aria-label="Főmenü / Main navigation"','aria-label="Main navigation"').replace('aria-label="Nyelv / Language"','aria-label="Language"').replace('aria-label="Alkalmazás / App navigation"','aria-label="App navigation"')
    return s
def main():
    (ROOT/"en").mkdir(exist_ok=True)
    for p in PAGES:
        f=ROOT/p
        s=f.read_text(encoding="utf-8")
        (ROOT/"en"/p).write_text(generate(p,s,"en"),encoding="utf-8")
        f.write_text(generate(p,s,"hu"),encoding="utf-8")
    entries=[]
    for p in PAGES:
        for l in ("hu","en"):
            entries.append("  <url><loc>"+DOMAIN+path_for(p,l)+"</loc>"+''.join('<xhtml:link rel="alternate" hreflang="'+h+'" href="'+DOMAIN+path_for(p,"en" if h=="en" else "hu")+'"/>' for h in ("hu","en","x-default"))+"</url>")
    (ROOT/"sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+"\n".join(entries)+"\n</urlset>\n",encoding="utf-8")
if __name__=="__main__":main()
