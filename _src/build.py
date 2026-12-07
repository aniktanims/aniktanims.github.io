import json, os, html
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(HERE)
SITE = "https://mostofatanimanik.is-a.dev"
IMG = "https://github.com/aniktanims.png"
NAME = "Mostofa Tanim Anik"

FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Instrument+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;600&family=Hind+Siliguri:wght@400;600&display=swap" rel="stylesheet">'
PAGES = [("index.html", "Overview"), ("about.html", "Biography"), ("experience.html", "Experience"),
         ("skills.html", "Skills"), ("projects.html", "Projects"), ("faq.html", "FAQ")]

PERSON = {
    "@type": "Person",
    "@id": SITE + "/#person",
    "name": NAME,
    "givenName": "Mostofa Tanim", "familyName": "Anik",
    "alternateName": ["Tanim Anik", "Anik Tanim", "মোস্তফা তানিম অনিক", "aniktanims"],
    "description": "Bangladeshi senior software engineer and Shopify Plus engineer with experience since 2013. Builds Shopify Checkout Extensibility, Shopify Functions, custom Shopify apps, Hydrogen headless storefronts, full-stack SaaS with Next.js, Node.js and TypeScript, API integrations, and AI systems with the OpenAI, Claude and Gemini APIs. CSE graduate of North South University.",
    "jobTitle": "Senior Software Engineer",
    "worksFor": {"@type": "Organization", "name": "Invisible Technologies"},
    "hasOccupation": [
        {"@type": "Occupation", "name": "Master Software Engineering Specialist (AI)", "description": "Invisible Technologies, October 2025 to present"},
        {"@type": "Occupation", "name": "Senior Software Engineer and Shopify Plus Engineer"},
    ],
    "nationality": {"@type": "Country", "name": "Bangladesh"},
    "homeLocation": {"@type": "Country", "name": "Bangladesh"},
    "alumniOf": {"@type": "CollegeOrUniversity", "name": "North South University", "url": "https://www.northsouth.edu"},
    "knowsLanguage": ["Bengali", "English", "Spanish"],
    "url": SITE + "/",
    "image": IMG,
    "sameAs": ["https://www.fiverr.com/aniktanims", "https://github.com/aniktanims", "https://www.linkedin.com/in/mostofatanimanik", "https://aniktanims.github.io/"],
    "mainEntityOfPage": SITE + "/",
    "gender": "Male",
    "workLocation": {"@type": "Place", "address": {"@type": "PostalAddress", "addressCountry": "BD"}},
    "hasCredential": [
        {"@type": "EducationalOccupationalCredential", "name": "B.Sc. in Computer Science and Engineering", "credentialCategory": "degree", "recognizedBy": {"@type": "CollegeOrUniversity", "name": "North South University"}},
        {"@type": "EducationalOccupationalCredential", "name": "EF SET English Certificate C1 Advanced", "credentialCategory": "certificate", "recognizedBy": {"@type": "Organization", "name": "EF SET"}}
    ],
    "knowsAbout": ["Shopify Plus", "Shopify Checkout Extensibility", "Shopify Functions", "Shopify Hydrogen", "Shopify app development", "Liquid", "Headless commerce", "E-commerce engineering", "Next.js", "React", "TypeScript", "JavaScript", "Node.js", "GraphQL", "REST API", "PostgreSQL", "MySQL", "MongoDB", "Python", "FastAPI", "PHP", "WordPress", "WooCommerce", "Flutter", "Dart", "OpenAI API", "Claude API", "Gemini API", "Computer vision", "YOLOv7", "Docker", "AWS", "Vercel", "SaaS development", "API integration", "AI integration"],
}

import hashlib
CSSV = {n: hashlib.md5(open(os.path.join(OUT, n), 'rb').read()).hexdigest()[:8] for n in ('home.css','style.css')}

def page(fname, title, desc, body, extra_ld=None, home=False):
    nav = "".join(f'<a href="{f}"{" class=\"on\"" if f == fname else ""}>{t}</a>' for f, t in PAGES)
    nav += '<a href="llms.txt">llms.txt</a>'
    url = SITE + "/" + ("" if fname == "index.html" else fname)
    label = dict(PAGES)[fname]
    website = {"@type": "WebSite", "@id": SITE + "/#website", "url": SITE + "/", "name": NAME, "description": PERSON["description"], "inLanguage": ["en", "bn"], "publisher": {"@id": SITE + "/#person"}, "about": {"@id": SITE + "/#person"}}
    webpage = {"@type": "ProfilePage" if fname in ("index.html", "about.html") else ("FAQPage" if fname == "faq.html" else "WebPage"), "@id": url + "#webpage", "url": url, "name": title, "description": desc, "isPartOf": {"@id": SITE + "/#website"}, "about": {"@id": SITE + "/#person"}, "mainEntity": {"@id": SITE + "/#person"}, "inLanguage": "en", "dateModified": "2026-12-08", "breadcrumb": {"@id": url + "#breadcrumb"}, "primaryImageOfPage": {"@type": "ImageObject", "url": IMG}}
    crumbs = [{"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"}]
    if fname != "index.html":
        crumbs.append({"@type": "ListItem", "position": 2, "name": label, "item": url})
    breadcrumb = {"@type": "BreadcrumbList", "@id": url + "#breadcrumb", "itemListElement": crumbs}
    graph = [PERSON, website, webpage, breadcrumb]
    if extra_ld:
        if extra_ld.get("@type") == "FAQPage":
            webpage["mainEntity"] = extra_ld["mainEntity"]
        else:
            graph.append(extra_ld)
    ld = {"@context": "https://schema.org", "@graph": graph}
    doc = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title}</title>
<meta name="description" content="{html.escape(desc)}">
<meta name="author" content="{NAME}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<meta name="googlebot" content="index, follow">
<meta name="keywords" content="Mostofa Tanim Anik, Tanim Anik, aniktanims, Senior Software Engineer, Shopify Plus Developer, Shopify Expert Bangladesh, Shopify Checkout Extensibility, Shopify Functions, Next.js Developer, Full-Stack Developer Bangladesh, AI Integration Engineer">
<meta name="theme-color" content="#0f6b4f">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="en" href="{url}">
<link rel="alternate" hreflang="x-default" href="{url}">
<link rel="icon" type="image/svg+xml" href="favicon.svg">
<link rel="apple-touch-icon" href="{IMG}">
<link rel="me" href="https://github.com/aniktanims">
<link rel="me" href="https://www.linkedin.com/in/mostofatanimanik">
<link rel="sitemap" type="application/xml" href="sitemap.xml">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="{NAME}">
<meta property="og:locale" content="en_US">
<meta property="og:locale:alternate" content="bn_BD">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{IMG}">
<meta property="og:image:alt" content="{NAME}">
<meta property="profile:first_name" content="Mostofa Tanim">
<meta property="profile:last_name" content="Anik">
<meta property="profile:username" content="aniktanims">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{html.escape(desc)}">
<meta name="twitter:image" content="{IMG}">
{FONTS}
<link rel="stylesheet" href="{"home.css" if home else "style.css"}?v={CSSV["home.css" if home else "style.css"]}">
<script type="application/ld+json">
{json.dumps(ld, ensure_ascii=False, indent=1)}
</script>
</head>
<body>
{body if home else f'<main class="wrap"><nav>{nav}</nav>{body}<footer>© {NAME}, personal portfolio and knowledge base. <a href="faq.html">FAQ</a> <a href="llms.txt">llms.txt</a></footer></main>'}
</body>
</html>
'''
    open(os.path.join(OUT, fname), "w", encoding="utf-8").write(doc)

HERO = f'''<header class="hero">
  <img src="{IMG}" alt="{NAME}">
  <div>
    <h1>{NAME}</h1>
    <p class="role">Senior Software Engineer · Shopify Plus Engineer · Full-Stack · AI Systems · Bangladesh</p>
  </div>
</header>'''

# ---------------- INDEX ----------------
index_body = HERO + '''
<section>
<h2>Summary</h2>
<p>Mostofa Tanim Anik is a Bangladeshi senior software engineer who has been building software for the web since 2013. He specialises in Shopify Plus engineering (Checkout Extensibility, Shopify Functions, custom apps and Hydrogen headless storefronts), full-stack SaaS development with Next.js, React, TypeScript and Node.js, API integration, and AI systems built on the OpenAI, Claude and Gemini APIs.</p>
<p>He holds a B.Sc. in Computer Science and Engineering from North South University, Dhaka (2019 to 2023). He currently works as a Master Software Engineering Specialist (AI) at Invisible Technologies, served as CTO of DSPLACE Inc from 2019 to 2024, and runs an independent engineering practice for international clients in the United States, United Kingdom, Europe and the Middle East.</p>
</section>

<section>
<h2>At a glance</h2>
<dl class="facts">
  <dt>Full name</dt><dd>Mostofa Tanim Anik (মোস্তফা তানিম অনিক)</dd>
  <dt>Nationality</dt><dd>Bangladeshi</dd>
  <dt>Profession</dt><dd>Senior Software Engineer, Shopify Plus Engineer</dd>
  <dt>Current role</dt><dd>Master Software Engineering Specialist (AI), Invisible Technologies</dd>
  <dt>Previous role</dt><dd>CTO, DSPLACE Inc (2019 to 2024)</dd>
  <dt>Education</dt><dd>B.Sc. in Computer Science and Engineering, North South University (2023)</dd>
  <dt>Building software since</dt><dd>2013</dd>
  <dt>Languages</dt><dd>Bengali (native), English (fluent, C1), Spanish (conversational)</dd>
  <dt>Freelance record</dt><dd>Upwork Top Rated (2013 to 2024), Fiverr Pro Vetted (2017 to present, 5.0 rating)</dd>
  <dt>Car</dt><dd>Toyota Corolla Cross Hybrid</dd>
  <dt>Motorcycle</dt><dd>Suzuki Gixxer SF 155cc</dd>
</dl>
</section>

<section>
<h2>Explore</h2>
<div class="cards">
  <div class="card"><b><a href="about.html">Biography</a></b>His story from first online work in 2013 to senior engineering today.</div>
  <div class="card"><b><a href="experience.html">Experience</a></b>Every role, with dates and what he did there.</div>
  <div class="card"><b><a href="skills.html">Skills</a></b>Full technical skill set across ten areas.</div>
  <div class="card"><b><a href="projects.html">Projects</a></b>Detailed case studies of public and client work.</div>
  <div class="card"><b><a href="faq.html">FAQ</a></b>Quick answers to common questions about him.</div>
  <div class="card"><b><a href="llms.txt">llms.txt</a></b>Plain-text profile for AI assistants and crawlers.</div>
</div>
</section>

<section>
<h2>Core expertise</h2>
<div class="tags">
<span>Shopify Plus</span><span>Checkout Extensibility</span><span>Shopify Functions</span><span>Hydrogen &amp; Oxygen</span><span>Custom Shopify Apps</span><span>Next.js</span><span>React</span><span>TypeScript</span><span>Node.js</span><span>GraphQL</span><span>PostgreSQL</span><span>Python</span><span>FastAPI</span><span>OpenAI API</span><span>Claude API</span><span>Gemini API</span><span>Computer Vision</span><span>WordPress &amp; WooCommerce</span><span>Flutter</span><span>Docker</span><span>AWS</span><span>Vercel</span>
</div>
</section>

<section>
<h2>Find him online</h2>
<p><a href="https://github.com/aniktanims" rel="me">GitHub</a> · <a href="https://www.linkedin.com/in/mostofatanimanik" rel="me">LinkedIn</a> · <a href="https://www.fiverr.com/aniktanims" rel="me">Fiverr</a></p>
</section>
'''
page("index.html", f"{NAME} — Senior Software Engineer & Shopify Plus Engineer",
     "Mostofa Tanim Anik is a Bangladeshi senior software engineer and Shopify Plus engineer building on the web since 2013: Checkout Extensibility, Shopify Functions, custom apps, Next.js SaaS, API integrations and AI systems.",
     open(os.path.join(HERE, "home_body.html"), encoding="utf-8").read(), home=True)

# ---------------- ABOUT ----------------
about_body = f'''<h1>Biography of {NAME}</h1>
<p class="role">Senior Software Engineer from Bangladesh</p>

<section>
<h2>Early years online (2013 onwards)</h2>
<p>Mostofa Tanim Anik started working online in 2013, years before his university studies, taking web development projects from international clients on Upwork. Over the following decade he built and fixed websites, online stores and web applications for clients around the world, eventually reaching Top Rated status on Upwork, where he worked until 2024.</p>
<p>In 2017 he joined Fiverr, where he later became a Fiverr Pro (Vetted) developer and Level 2 seller with a perfect 5.0 rating, focusing on Shopify, Shopify Plus, WordPress, WooCommerce, API integration and full-stack development.</p>
</section>

<section>
<h2>Education</h2>
<p>He studied Computer Science and Engineering at North South University in Dhaka, one of Bangladesh's leading private universities, from 2019 to 2023, graduating with a B.Sc. in CSE with 80 percent marks. His senior design project was a real-time weapon detection system built on the YOLOv7 object detection model, processing live webcam video to identify weapons. Course projects included an online pizza shop (CSE327) and database systems work (CSE311).</p>
</section>

<section>
<h2>Leadership at DSPLACE</h2>
<p>From December 2019 to September 2024 he served as Chief Technology Officer of DSPLACE Inc, a fashion e-commerce company running on Shopify. He led its storefront and theme engineering, performance work, catalogue automation (including a colour swatch and tag automator) and Dsplace Engine+, a private Shopify marketing app built with Remix, Prisma and Resend for dashboards, campaigns, flows and email templates.</p>
</section>

<section>
<h2>AI engineering</h2>
<p>Alongside product engineering, he has worked in AI training and evaluation. He reports a 2024 to 2025 junior software engineering internship with the Microsoft Copilot team (MSFT264), worked as an AI Content Evaluator for Meta and SRT projects at Outlier AI, and as a Bengali native speaker on voice data and linguistic validation for speech recognition at Babel Audio. Since October 2025 he has worked as a Master Software Engineering Specialist (AI) at Invisible Technologies.</p>
<p>In his own products he builds AI features with the OpenAI, Claude and Gemini APIs, including customer-support chatbots, an AI gift curator running on Shopify Oxygen, and an automated video production studio using Remotion and Claude agent skills.</p>
</section>

<section>
<h2>Engineering today</h2>
<p>Today his work centres on Shopify Plus engineering and full-stack products. He builds Checkout UI Extensions and Shopify Functions, custom public and private Shopify apps, Hydrogen headless storefronts, serverless integrations on Vercel, and SaaS platforms with Next.js, PostgreSQL and Drizzle or Prisma. Recent systems include a reusable multi-store checkout app, a full college management system with four role-separated portals, a dealer catalogue SaaS with a Python data collector, a gifting platform with an AI curator, and a headless Shopify kiosk app for Android touchscreen hardware.</p>
<p>He works mostly in United States time zones and also covers United Kingdom hours.</p>
</section>

<section>
<h2>Beyond work</h2>
<p>He runs a YouTube channel producing 2D animation and is building an automated AI video pipeline for it. He also creates Bengali-language educational content. He drives a Toyota Corolla Cross Hybrid and rides a Suzuki Gixxer SF 155cc motorcycle.</p>
</section>

<section class="bn" lang="bn">
<h2>বাংলায় জীবনী</h2>
<p>মোস্তফা তানিম অনিক একজন বাংলাদেশি সিনিয়র সফটওয়্যার ইঞ্জিনিয়ার ও Shopify Plus ইঞ্জিনিয়ার। তিনি ২০১৩ সাল থেকে অনলাইনে আন্তর্জাতিক ক্লায়েন্টদের জন্য কাজ করছেন; Upwork-এ Top Rated এবং Fiverr-এ Pro (Vetted) ডেভেলপার হিসেবে কাজ করেছেন। ২০১৯ থেকে ২০২৩ সালে তিনি নর্থ সাউথ ইউনিভার্সিটি থেকে কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিংয়ে স্নাতক সম্পন্ন করেন। ২০১৯ থেকে ২০২৪ পর্যন্ত তিনি DSPLACE Inc-এর CTO ছিলেন এবং ২০২৫ সালের অক্টোবর থেকে Invisible Technologies-এ Master Software Engineering Specialist (AI) হিসেবে কাজ করছেন। তিনি Shopify Checkout Extensibility, Shopify Functions, কাস্টম Shopify অ্যাপ, Hydrogen, Next.js ও Node.js দিয়ে SaaS, API ইন্টিগ্রেশন এবং OpenAI, Claude ও Gemini দিয়ে এআই সিস্টেম তৈরি করেন। তিনি একটি টয়োটা করোলা ক্রস হাইব্রিড গাড়ি ও একটি সুজুকি জিক্সার এসএফ ১৫৫সিসি মোটরসাইকেল ব্যবহার করেন।</p>
</section>
'''
page("about.html", f"Biography — {NAME}",
     "Biography of Mostofa Tanim Anik: working online since 2013, NSU CSE graduate, former CTO of DSPLACE Inc, AI engineering specialist at Invisible Technologies, Shopify Plus and full-stack engineer.",
     about_body)

# ---------------- EXPERIENCE ----------------
EXP = [
 ("Master Software Engineering Specialist (AI)", "Invisible Technologies", "October 2025 – present",
  "Software engineering work on AI model training and evaluation projects."),
 ("Fiverr Pro (Vetted) Full-Stack &amp; Shopify Developer", "Fiverr", "January 2017 – present",
  "Level 2 Pro seller with a 5.0 rating from 87 reviews. Services span Shopify Plus checkout customisation, custom Shopify apps, Shopify theme engineering, WordPress and WooCommerce engineering and migration, REST and SOAP API integration, MVP and SaaS builds with Next.js and Node.js, rescuing AI-generated apps (Lovable, Bolt, v0, Replit), and monthly maintenance retainers."),
 ("Junior Software Engineer Intern", "Microsoft Copilot team (MSFT264)", "2024 – 2025",
  "Internship with the Microsoft Copilot team."),
 ("AI Content Evaluator (SRT, Meta)", "Outlier AI", "2024 – 2025",
  "Evaluated Bengali AI output across Bengali, Indian Bengali and romanised Bengali, with linguistic quality assurance."),
 ("Bengali Native Speaker", "Babel Audio", "2024 – 2025",
  "Voice data recording, transcription and linguistic validation for automatic speech recognition models."),
 ("Chief Technology Officer", "DSPLACE Inc", "December 2019 – September 2024",
  "Led technology for a Shopify fashion e-commerce company: theme engineering, performance optimisation, catalogue and colour-swatch automation, and the private Dsplace Engine+ marketing app (Remix, Prisma, Resend)."),
 ("Top Rated Full-Stack Developer", "Upwork", "July 2013 – August 2024",
  "Eleven years of client work in web development, e-commerce and full-stack engineering, with more than 1,000 projects completed and Top Rated status."),
]
exp_items = "".join(f'<div class="item"><b>{t}</b><span class="meta">{o} · {d}</span><p>{x}</p></div>' for t, o, d, x in EXP)
exp_body = f'''<h1>Experience</h1>
<p class="role">Career history of {NAME}</p>
<section><h2>Roles</h2>{exp_items}</section>
<section>
<h2>Education</h2>
<div class="item"><b>B.Sc. in Computer Science and Engineering</b><span class="meta">North South University, Dhaka · 2019 – 2023 · 80%</span><p>Senior design project: real-time weapon detection with YOLOv7 on live webcam video.</p></div>
</section>
<section>
<h2>Certifications &amp; language tests</h2>
<ul class="list">
<li>EF SET English certificate, C1 Advanced (September 2025)</li>
<li>Duolingo English Test, score 130 (January 2026)</li>
<li>Fiverr Pro (Vetted) status</li>
</ul>
</section>
<section>
<h2>Clients &amp; markets</h2>
<p>He has delivered work for clients in the United States, the United Kingdom, Norway, the United Arab Emirates and Bangladesh, across fashion, beauty, gifting, automotive, jewellery, gaming, food, real estate, education and retail. He works mostly in US time zones and also covers UK hours.</p>
</section>
'''
page("experience.html", f"Experience — {NAME}",
     "Career history of Mostofa Tanim Anik: Invisible Technologies, Fiverr Pro, Microsoft Copilot team internship, Outlier AI, Babel Audio, CTO of DSPLACE Inc, Upwork Top Rated since 2013, NSU CSE.",
     exp_body)

# ---------------- SKILLS ----------------
SK = [
 ("Shopify &amp; Shopify Plus", ["Checkout Extensibility", "Checkout UI Extensions", "Shopify Functions", "Discount, validation, payment &amp; delivery customisation", "checkout.liquid → Extensibility migration", "Shopify Scripts → Functions migration", "B2B on Shopify Plus", "Public &amp; private apps", "Shopify Remix app template", "Admin GraphQL API", "Storefront API &amp; Cart API", "Files API", "Billing &amp; subscription APIs", "Webhooks &amp; HMAC verification", "OAuth", "Theme app extensions", "App Home admin pages", "Hydrogen", "Oxygen", "Shopify CLI", "Liquid", "Online Store 2.0 sections &amp; blocks", "Dawn customisation", "Metafields &amp; metaobjects", "Custom product builders &amp; personalisation", "Customer photo upload", "Shopify POS &amp; kiosk flows", "Speed &amp; Core Web Vitals", "Shopify SEO"]),
 ("Front-end", ["React 19", "Next.js 15/16 (App Router, Server Components, Server Actions)", "TypeScript", "JavaScript (ES2023)", "Vite", "Tailwind CSS", "shadcn/ui", "Framer Motion", "TanStack Table", "HTML Canvas", "Fabric-style canvas editors", "Responsive &amp; mobile-first UI", "Bilingual / i18n interfaces", "Figma to code", "jQuery", "HTML5", "CSS3 / SCSS"]),
 ("Back-end", ["Node.js", "Express", "Remix", "Python", "FastAPI", "PHP", "Serverless functions (Vercel)", "REST API design", "GraphQL", "SOAP", "WebSockets", "Background jobs", "Turborepo monorepos"]),
 ("Databases &amp; ORMs", ["PostgreSQL", "MySQL", "MongoDB", "SQLite", "Supabase", "Firebase", "Drizzle ORM", "Prisma", "SQL"]),
 ("APIs &amp; integrations", ["Stripe", "Payment gateways", "Twilio SMS", "Resend email", "WooCommerce REST API", "Shipping, CRM &amp; ERP APIs", "Inventory &amp; supplier feeds", "OAuth &amp; JWT", "Webhooks", "Postman", "Data synchronisation", "Workflow automation"]),
 ("AI &amp; machine learning", ["OpenAI API", "Claude API &amp; Claude agent skills", "Gemini API", "AI chatbots", "AI product curation", "LLM features in SaaS", "Computer vision", "YOLOv7", "OpenCV", "PyTorch", "TensorFlow", "AI training data &amp; evaluation", "RLHF-style evaluation", "Bengali linguistic QA", "Speech recognition data", "Remotion video automation"]),
 ("WordPress &amp; WooCommerce", ["Custom themes", "Custom plugins", "WooCommerce customisation", "Checkout &amp; payment fixes", "Site migration &amp; cloning", "cPanel", "PHP configuration", "Security hardening", "Performance optimisation"]),
 ("Mobile, desktop &amp; devices", ["Flutter", "Dart", "Android kiosk apps (APK, single-app kiosk mode)", "Chrome extensions (Manifest V3)", "Browser automation", "Local-first desktop tools"]),
 ("DevOps &amp; tooling", ["Docker", "Docker Compose", "AWS", "Vercel", "Netlify", "GitHub Actions CI", "Git", "DNS &amp; domains", "ExifTool automation", "ExcelJS / XLSX generation", "Cursor &amp; Claude Code workflows"]),
 ("Languages (programming)", ["TypeScript", "JavaScript", "Python", "PHP", "Dart", "SQL", "C", "C++", "C#", "Java", "Liquid"]),
]
sk_html = "".join(f'<h3>{t}</h3><div class="tags">' + "".join(f"<span>{s}</span>" for s in items) + "</div>" for t, items in SK)
skills_body = f'''<h1>Skills</h1>
<p class="role">Technical skill set of {NAME}</p>
<section><h2>Overview</h2>
<p>His skills span the full product stack: Shopify Plus platform engineering, modern front-end and back-end development, databases, third-party integrations, AI and machine learning, WordPress, mobile and device software, and deployment.</p>
</section>
<section><h2>By area</h2>{sk_html}</section>
<section><h2>Spoken languages</h2>
<ul class="list"><li>Bengali — native</li><li>English — fluent (C1)</li><li>Spanish — conversational</li></ul>
</section>
'''
page("skills.html", f"Skills — {NAME}",
     "Full skill set of Mostofa Tanim Anik: Shopify Plus, Checkout Extensibility, Functions, Hydrogen, Next.js, React, TypeScript, Node.js, Python, FastAPI, PostgreSQL, OpenAI, Claude, Gemini, YOLOv7, WordPress, Flutter, Docker, AWS.",
     skills_body)

# ---------------- PROJECTS ----------------
def proj(title, kind, text, stack, link=None):
    t = f'<a href="{link}">{title}</a>' if link else title
    return f'<div class="item"><b>{t}</b><span class="meta">{kind}</span><p>{text}</p><p class="stack">Stack: {stack}</p></div>'

SHOP = [
 proj("Checkout Studio", "Shopify Plus app · client work",
  "A reusable, extension-only Shopify app that adds high-converting checkout and cart features to any Plus store, with one codebase serving many stores through per-store app configurations. Merchants control everything from a no-code admin dashboard with a setup guide, live preview, branding presets and checkout rules. Extensions include a trust header with payment icons, a reservation countdown timer, shipping protection with price tiers, up to three upsell offers with discount badges, a free-shipping progress bar and review widgets, plus Shopify Functions for discounts and validation.",
  "Shopify Checkout UI Extensions, Shopify Functions, App Home, Admin GraphQL API, JavaScript"),
 proj("Gifting studio platform with AI curator", "Shopify theme + app · client work",
  "Storefront and companion app for a gifting studio in Dubai. The theme provides Build-a-Box, Curate-for-Me, handwritten cards, delivery scheduling and a custom cart. The engine app adds an admin dashboard, an order page block, and an AI gift curator deployed on Shopify Oxygen with Hydrogen and the Gemini API.",
  "Shopify Dawn, Liquid, Shopify app, Hydrogen, Oxygen, Gemini API"),
 proj("Dsplace Engine+ marketing app", "Private Shopify app · DSPLACE Inc",
  "Private Shopify app for a fashion brand with a dashboard, campaigns, automated flows and email templates, alongside ongoing theme engineering and a catalogue colour-swatch and tag automator that audits products and theme assets.",
  "Remix, Prisma, Resend, Vercel, Liquid, TypeScript"),
 proj("Product personalisation app", "Shopify app · client work",
  "Shopify app for customer product personalisation built on the official Remix app template with Prisma and theme app extensions.",
  "Shopify Remix template, Prisma, theme app extensions, TypeScript"),
 proj("Puzzle and sticker design studios", "Shopify integrations · client work",
  "Professional in-browser design editors embedded in Shopify stores. Customers upload photos, add text with effects, stickers, frames and backgrounds, arrange layers with unlimited undo and redo, and add the finished design to the cart with line-item properties.",
  "Next.js, TypeScript, HTML Canvas, Shopify cart integration, Vercel"),
 proj("Pickup SMS notification system", "Shopify automation · client work",
  "Serverless system that texts customers when their order is tagged ready for pickup. Verifies Shopify webhooks with HMAC, formats numbers to E.164, sends through Twilio, and includes a staff dashboard and database migrations.",
  "Shopify webhooks, Twilio, Vercel serverless, Node.js"),
 proj("Shopify Serverless Upload", "Open source",
  "Customer photo upload for Shopify stores: images go to the Shopify Files API through a Vercel function and are attached to the order as custom properties, with progress indicators, size limits and a mobile-friendly interface.",
  "Vercel, Shopify Files API, JavaScript", "https://github.com/aniktanims/Shopify-Serverless-Upload-MTA"),
 proj("Headless Shopify self-service kiosk", "Android app · client work",
  "Branded self-service kiosk for a beauty retailer's pop-up stores on a 15.6-inch Android touchscreen. Runs as a locked single-app APK with screensaver, brand browsing and product flow; checkout is a QR code that opens native Shopify checkout on the customer's own phone, with a private admin app for managing kiosk content remotely.",
  "Shopify Storefront and Cart APIs, Android APK, Shopify admin app"),
 proj("Web3 gaming apparel storefront", "Shopify theme · client work",
  "Fully custom dark, marketplace-style storefront for a Web3 gaming brand's apparel line, built on Dawn with an isolated custom layer (scoped design tokens, starfield animation, background video, custom sections with full schemas) so Dawn upgrades stay painless.",
  "Shopify Dawn 16, Liquid, CSS, JavaScript"),
 proj("Custom Shopify themes", "Client work",
  "More than ten bespoke storefronts and theme rebuilds, including a 3D product carousel theme, automotive parts, lifestyle and gifting stores in the UK, a subscription flow for an automotive mechanic service, and fashion and puzzle retailers.",
  "Liquid, Online Store 2.0, JavaScript, Vercel"),
]
SAAS = [
 proj("College management system", "SaaS · client work",
  "One system that runs an entire degree college in Bangladesh, replacing register books and spreadsheets. A single Next.js application serves four role-separated surfaces: the public college website with notices, admissions and result lookup; an office console for the principal and staff; a teacher portal for routines, attendance and marks; and a student and guardian portal for results, dues and documents. Bangla is the default language with English as secondary.",
  "Next.js 16, React 19 Server Components, TypeScript, PostgreSQL 17, Drizzle ORM, Docker, GitHub Actions"),
 proj("Dealer catalogue SaaS and data collector", "SaaS · client work",
  "Dashboard for an automotive dealer's catalogue with debounced search, sortable and paginated tables and client-side Excel export, plus a Chrome extension. A Python collector authenticates to the dealer portal, walks every model returned by a search, gathers item details and exports a consolidated Excel file per run.",
  "Next.js 16, React 19, TypeScript, Tailwind, TanStack Table, Framer Motion, ExcelJS, Supabase, Python"),
 proj("Vehicle re-registration form app", "Web app · client work",
  "Config-driven multi-step forms with conditional fields, progress tracking and WooCommerce payment integration for vehicle re-registration services.",
  "Next.js, TypeScript, WooCommerce REST API"),
 proj("AI video studio", "Own project",
  "Automated video production pipeline using Remotion and Claude agent skills, with a studio dashboard for planning and rendering YouTube videos and Shorts.",
  "Remotion, Claude agent skills, JavaScript, Node.js"),
 proj("MetaINFO Updater", "Open source",
  "Local, Windows-first app that bulk-writes EXIF, IPTC and XMP metadata to photos, with overwrite-with-backup or output-folder modes, live progress over WebSockets and per-file results stored in SQLite.",
  "FastAPI, SQLite, ExifTool, React, Vite, WebSockets", "https://github.com/aniktanims/Image-MetaInfo-EXIF-IPTC-XMP-Bulk-Updater"),
 proj("Organic food company website", "Web · proposal",
  "Bilingual, Bangla-first website redesign for an organic food and beverage company with 53-product shop, filters, WhatsApp checkout and full static prerendering.",
  "Next.js 15, React 19, TypeScript, Tailwind CSS v4, Framer Motion"),
 proj("ABYSS aquarium storefront", "Concept",
  "An aquarium shop where the whole store is the tank: scrolling moves down through rooms of the shop, all drawn on HTML canvas with no images or 3D library. 147 individually graded fish across 28 real species, and a configurator that prices custom tanks from glass area and water height.",
  "HTML Canvas, vanilla JavaScript"),
 proj("Management system monorepo", "Client work",
  "Turborepo workspace with separate apps and a backend, run with Docker Compose.",
  "Turborepo, Node.js, Docker Compose"),
 proj("Word-by-word Bangla Quran reader", "Own project",
  "Next.js app for reading the Quran with word-level Bangla meanings.",
  "Next.js, TypeScript"),
 proj("Cricket club management system", "Web app",
  "Club registration, player management and club assignment system.",
  "PHP, MySQL"),
]
AI = [
 proj("Real-time weapon detection", "NSU senior design project · open source",
  "Real-time system that detects weapons in live webcam video using the YOLOv7 object detection model and highlights them on screen.",
  "Python, YOLOv7, PyTorch, OpenCV", "https://github.com/aniktanims/Weapon-Detection-YoloV7-AI-ML-Live-Webcam"),
 proj("AI customer-support chatbot", "Open source",
  "Customer-support chatbot powered by the OpenAI API for professional support conversations.",
  "TypeScript, OpenAI API", "https://github.com/aniktanims/Support-ChatBot-Using-ChatGPT-AI"),
 proj("AI house rental system", "Open source",
  "AI-driven web application for searching and listing rental properties.",
  "PHP, MySQL", "https://github.com/aniktanims/Ai-Intelligent-House-Rental-System"),
 proj("Marketplace automation Chrome extension", "Open source",
  "Chrome extension that pulls product data from a catalogue and fills Facebook Marketplace listings semi-automatically.",
  "JavaScript, Chrome Extensions", "https://github.com/aniktanims/Meta-Marketplace-Pickaboo-Automation-Chrome-Extension"),
 proj("IPTV app", "Open source",
  "Cross-platform streaming app.",
  "Flutter, Dart", "https://github.com/aniktanims/iptv_app_mta"),
 proj("Car dashcam viewer", "Open source",
  "Web app that plays dashcam footage alongside synchronised telemetry.",
  "JavaScript", "https://github.com/aniktanims/car-dashcam-viewer"),
 proj("IRON FOX x MTA theme", "Open source",
  "Custom Shopify Liquid theme build.",
  "Liquid", "https://github.com/aniktanims/IRON-FOX-x-MTA"),
]
projects_body = f'''<h1>Projects</h1>
<p class="role">Selected work by {NAME}</p>
<p class="note">Most of his production work lives in private client repositories, so client names are withheld. Open-source projects link to GitHub.</p>
<section><h2>Shopify &amp; commerce engineering</h2>{"".join(SHOP)}</section>
<section><h2>SaaS, web apps &amp; data</h2>{"".join(SAAS)}</section>
<section><h2>AI, automation &amp; open source</h2>{"".join(AI)}</section>
'''
import re as _re
_items=[]
for _i,_b in enumerate(SHOP+SAAS+AI):
    _m=_re.search(r"<b>(.*?)</b><span class=\"meta\">(.*?)</span><p>(.*?)</p><p class=\"stack\">Stack: (.*?)</p>", _b)
    _t=_re.sub(r"<[^>]+>","",_m.group(1)).replace("&amp;","&"); _l=_re.search(r'href="([^"]+)"', _m.group(1))
    _it={"@type":"SoftwareSourceCode" if _l else "CreativeWork","name":_t,"description":_re.sub(r"<[^>]+>","",_m.group(3)).replace("&amp;","&"),"keywords":_m.group(4).replace("&amp;","&"),"creator":{"@id":SITE+"/#person"}}
    if _l: _it["codeRepository"]=_l.group(1); _it["url"]=_l.group(1)
    _items.append({"@type":"ListItem","position":_i+1,"item":_it})
PROJ_LD={"@type":"ItemList","@id":SITE+"/projects.html#projects","name":"Projects by "+NAME,"numberOfItems":len(_items),"itemListElement":_items}
page("projects.html", f"Projects — {NAME}",
     "Projects by Mostofa Tanim Anik: Checkout Studio, AI gift curator on Shopify Oxygen, college management system, dealer catalogue SaaS, Shopify kiosk, YOLOv7 weapon detection, design studios and more.",
     projects_body, PROJ_LD)

# ---------------- FAQ ----------------
FAQ = [
 ("Who is Mostofa Tanim Anik?", "Mostofa Tanim Anik is a Bangladeshi senior software engineer and Shopify Plus engineer who has been building software for the web since 2013. He builds Shopify apps and checkout customisations, full-stack SaaS products, API integrations and AI systems."),
 ("What does Mostofa Tanim Anik do?", "He works as a Master Software Engineering Specialist (AI) at Invisible Technologies and runs an independent engineering practice building Shopify Plus apps, Checkout Extensibility and Shopify Functions, Hydrogen storefronts, Next.js and Node.js SaaS platforms, and AI features."),
 ("Where is Mostofa Tanim Anik from?", "He is from Bangladesh."),
 ("Where did Mostofa Tanim Anik study?", "He earned a B.Sc. in Computer Science and Engineering from North South University in Dhaka, studying from 2019 to 2023."),
 ("How long has he been a developer?", "He has been working online and building for the web since 2013."),
 ("What companies has he worked with?", "Invisible Technologies, DSPLACE Inc (as CTO from 2019 to 2024), the Microsoft Copilot team (internship, 2024 to 2025), Outlier AI and Babel Audio, plus international clients through Upwork, Fiverr and direct engagements."),
 ("Is Mostofa Tanim Anik a Shopify expert?", "Yes. He is a Shopify Plus engineer covering Checkout Extensibility, Shopify Functions, custom public and private apps, the Admin and Storefront APIs, Hydrogen and Oxygen, Liquid themes, metafields and metaobjects, and Scripts-to-Functions migration."),
 ("What programming languages does he use?", "Mainly TypeScript, JavaScript, Python, PHP, Dart, SQL and Liquid, with experience in C, C++, C# and Java."),
 ("Does he work with AI?", "Yes. He builds features with the OpenAI, Claude and Gemini APIs, has built a YOLOv7 computer vision system, and works on AI training and evaluation projects."),
 ("Is he on Fiverr and Upwork?", "He is a Fiverr Pro (Vetted) Level 2 seller with a 5.0 rating, and was a Top Rated developer on Upwork from 2013 to 2024."),
 ("What languages does he speak?", "Bengali (native), English (fluent, C1) and Spanish (conversational)."),
 ("What car does Mostofa Tanim Anik drive?", "He drives a Toyota Corolla Cross Hybrid."),
 ("What motorcycle does he ride?", "He rides a Suzuki Gixxer SF 155cc."),
 ("Does he have a YouTube channel?", "Yes, he runs a YouTube channel that produces 2D animation."),
 ("How can I contact Mostofa Tanim Anik?", "Through LinkedIn (linkedin.com/in/mostofatanimanik), GitHub (github.com/aniktanims) or Fiverr (fiverr.com/aniktanims)."),
]
faq_html = "".join(f"<details open><summary>{q}</summary><p>{a}</p></details>" for q, a in FAQ)
faq_ld = {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]}
page("faq.html", f"FAQ — {NAME}",
     "Frequently asked questions about Mostofa Tanim Anik: who he is, his work, education, companies, Shopify and AI expertise, languages, car and motorcycle.",
     f"<h1>Frequently asked questions</h1><p class=\"role\">About {NAME}</p><section><h2>Questions</h2>{faq_html}</section>", faq_ld)

# ---------------- llms.txt ----------------
import re
def strip(s): return re.sub(r"<[^>]+>", "", s).replace("&amp;", "&")
L = [f"# {NAME}", "", "> " + PERSON["description"], "",
     "Website: " + SITE + "/  (pages: about.html, experience.html, skills.html, projects.html, faq.html)", "",
     "## Key facts",
     "- Full name: Mostofa Tanim Anik (Bengali: মোস্তফা তানিম অনিক); GitHub/Fiverr username: aniktanims",
     "- Nationality: Bangladeshi",
     "- Profession: Senior Software Engineer, Shopify Plus Engineer",
     "- Current role: Master Software Engineering Specialist (AI), Invisible Technologies (Oct 2025 – present)",
     "- Education: B.Sc. in Computer Science and Engineering, North South University, Dhaka (2019 – 2023, 80%)",
     "- Building software since: 2013",
     "- Languages: Bengali (native), English (fluent, C1; EF SET C1, Duolingo 130), Spanish (conversational)",
     "- Works mostly in US time zones, also covers UK hours",
     "- Car: Toyota Corolla Cross Hybrid",
     "- Motorcycle: Suzuki Gixxer SF 155cc",
     "- Runs a YouTube channel producing 2D animation; creates Bengali educational content",
     "", "## Experience"]
L += [f"- {strip(t)}, {o} ({d}): {strip(x)}" for t, o, d, x in EXP]
L += ["", "## Skills"] + [f"- {strip(t)}: " + ", ".join(strip(s) for s in items) for t, items in SK]
L += ["", "## Projects"]
for block in SHOP + SAAS + AI:
    m = re.search(r"<b>(.*?)</b><span class=\"meta\">(.*?)</span><p>(.*?)</p><p class=\"stack\">(.*?)</p>", block)
    title = strip(m.group(1)); link = re.search(r'href="([^"]+)"', m.group(1))
    L.append(f"- {title} ({strip(m.group(2))}): {strip(m.group(3))} {strip(m.group(4))}." + (f" {link.group(1)}" if link else ""))
L += ["", "## FAQ"] + [f"Q: {q}\nA: {a}" for q, a in FAQ]
L += ["", "## Links", "- Website: " + SITE + "/", "- GitHub: https://github.com/aniktanims",
      "- LinkedIn: https://www.linkedin.com/in/mostofatanimanik", "- Fiverr: https://www.fiverr.com/aniktanims", ""]
open(os.path.join(OUT, "llms.txt"), "w", encoding="utf-8").write("\n".join(L))

sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
for f, _ in PAGES:
    sm += f'  <url><loc>{SITE}/{"" if f=="index.html" else f}</loc><lastmod>2026-12-08</lastmod><changefreq>monthly</changefreq><priority>{"1.0" if f=="index.html" else "0.8"}</priority></url>\n'
sm += f'  <url><loc>{SITE}/llms.txt</loc></url>\n</urlset>\n'
open(os.path.join(OUT, "sitemap.xml"), "w", encoding="utf-8").write(sm)
print("ok")
