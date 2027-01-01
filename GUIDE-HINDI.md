# MQ-1 Data Engine Version 2: aasaan guide

## 1. Text kaise badlein
Website ka poora text ek hi file mein hai: `content.ts`.

- Sirf quotes ke andar ka text badlein. Comma `,` aur bracket `{ }` `[ ]` mat hatayein.
- Text mein apostrophe ho (jaise Let's), to double quotes rakhein: `"Let's work together"`.
- 3D scenes 4 projects, 2 jobs, 4 numbers, 6 layers, 16 skills, 10 certificates aur 4 LinkedIn topics ke liye bane hain. Isliye ginti same rakhein, sirf text badlein.
- Impact ke 4 numbers badlenge to 3D mein screens, counter, table tiles aur lock ke bolts ki ginti khud badal jayegi. Table counter 99 tak dikhata hai.
- "Run your own data" ka text `yourData` mein, aur 20 second wale game ka text `challenge` mein hai.
- Project scenes ke sample numbers (hotel price, rooms, BI360 quarters, warehouse months) `src/worlds.ts` mein hain. Ye asli data nahi, sirf demo hai.
- 3D machine par chhapi kuch chhoti cheezein (jaise YEARS, DAX, 1.0, 2.0) `src/film` ke code mein hain, `content.ts` mein nahi.
- Project ka `slug` uska link hai. Use badlenge to purana link kaam nahi karega.
- Project ka result pata chale to `outcome: ""` ke andar likhein. Khaali rahega to website par nahi dikhega.
- LinkedIn post ka direct link: `insights` mein us topic ke `url: ""` ke andar paste karein. Khaali chhodenge to aapka LinkedIn activity page khulega.

GitHub par edit karna ho: `content.ts` kholein, pencil icon dabayein, badlein, phir **Commit changes**. Website khud update ho jayegi.

## 2. Résumé kaise badlein
Nayi PDF ka naam exactly `resume.pdf` rakhein aur `public` folder mein purani file ki jagah daal dein. GitHub par: `public` folder kholein, **Add file**, **Upload files**, phir **Commit changes**.

## 3. Apne computer par dekhna
```
cd ~/Downloads/"My Portfolio"/mq1-data-engine
npm run dev
```

Terminal mein jo link dikhe, use browser mein kholein. Band karne ke liye `Ctrl + C`.

- `index.html` par double-click karne se site nahi chalegi.
- Is folder mein sab install ho chuka hai, isliye `node_modules` folder delete mat karein. Aapke Mac par Node 16 hai, aur naye install ke liye Node 22 chahiye. Kabhi dobara install karna pade to pehle https://nodejs.org se Node 22 daalein, phir `npm ci` chalayein.

## 4. Update publish karna
Website GitHub par khud publish hoti hai. `main` branch mein jo bhi badlega, wo 2 se 4 minute mein live ho jayega.

1. https://github.com/quamaruddin1996-art/portfolio kholein aur sign in karein.
2. File badlein (section 1) ya nayi file upload karein (section 2), phir **Commit changes** dabayein.
3. Upar **Actions** tab kholein. **Publish website** ke saamne green tick aane dein.
4. Live link kholein: https://quamaruddin1996-art.github.io/portfolio/

**Red cross aaye to:** ghabrayein nahi, live site par pehle wala version chalta rehta hai. Zyadatar galti `content.ts` mein koi quote `"` ya comma `,` hatne se hoti hai. File kholein, **History** dabayein, apna aakhri badlav dekhein aur theek karke dobara **Commit changes** karein.

**Yaad rakhein:** GitHub par kiya badlav aapke Mac wale folder mein apne aap nahi aata. Hamesha GitHub par hi edit karein, taaki purani file nayi ke upar na chali jaye.

Ye repository public hai. Password, token, phone number ya hospital ka asli data kabhi upload na karein.

## 5. Purani website par wapas jaana
MQ-1 se pehle wali website do jagah safe hai: `old-portfolio` branch aur `v1-backup` tag. Inhe delete mat karein.

1. Repository mein **Settings**, phir **Pages** kholein.
2. **Source** mein **Deploy from a branch** chunein.
3. Branch mein `old-portfolio`, folder mein `/ (root)` chunein, phir **Save**.
4. 2 se 4 minute baad purani site usi link par dikhegi.

**MQ-1 phir se chahiye?** **Source** mein **GitHub Actions** chunein. Phir **Actions** tab, **Publish website**, **Run workflow** dabayein.

## 6. Phone par purani site dikhe to
1. 10 minute ruk kar page refresh karein. GitHub purani copy itni der tak rakh sakta hai.
2. Phir bhi purani dikhe to link ke end mein `?v=2` lagakar kholein: https://quamaruddin1996-art.github.io/portfolio/?v=2
3. Ya Incognito / Private tab mein kholein.
4. Chrome (Android): **Settings**, **Privacy and security**, **Delete browsing data**, sirf **Cached images and files** chunein.
5. iPhone: **Settings**, **Apps**, **Safari**, **Advanced**, **Website Data** mein `github.io` dhoondh kar delete karein.
6. Computer: `Cmd + Shift + R` (Mac) ya `Ctrl + Shift + R` (Windows).

WhatsApp ya LinkedIn par purani preview picture dikhe to https://www.linkedin.com/post-inspector/ mein apna link daal kar **Inspect** dabayein. WhatsApp kuch din mein khud badal leta hai.

## 7. Baad mein apna domain lagana
Example mein `yourname.com` ki jagah apna domain likhein.

1. Domain kharidein. Website ki hosting GitHub par free hi rahegi.
2. GitHub par **Settings**, **Pages**, **Custom domain** mein `www.yourname.com` likhein aur **Save** karein.
3. Jahan se domain kharida, wahan DNS mein ye daalein:
   - `CNAME`: naam `www`, value `quamaruddin1996-art.github.io`
   - Chaar `A` records: naam `@`, values `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
4. `content.ts` mein `site` ke andar `url` badlein: `"https://www.yourname.com/"`. End ka `/` zaroori hai. Baaki saare links isi se khud badal jayenge.
5. **Commit changes** karein. Step 2 aur 4 ek hi din karein, warna beech mein site bina design ke dikh sakti hai.
6. GitHub par DNS check pass ho jaye (24 ghante tak lag sakte hain), to **Enforce HTTPS** par tick karein.

## 8. Kaam ke links
- Recruiter ke liye ek page, 3D ke bina: https://quamaruddin1996-art.github.io/portfolio/quick/
- Har project ka apna link: link ke end mein `projects/healthcare/`, `projects/business-insights-360/`, `projects/hospitality/` ya `projects/fmcg-sales/` lagayein.
- Poori site 3D ke bina: link ke end mein `?no3d` lagayein.

## 9. Version 2 ki nayi cheezein
- **X-ray:** pehli screen par **X-ray the machine** dabayein, phir cursor ya finger chalayein.
- **Machine kholna:** "Six layers" mein slider khiskayein, machine ko drag karke ghumayein, aur part chunein.
- **Apna data:** chhoti CSV daalein ya sample chunein. File sirf browser mein rehti hai.
- **Game:** 20 second mein pipeline jodein. **Skip the challenge** se aage ja sakte hain.
- **3D quality:** Menu mein Automatic, High, Balanced ya Lite chunein. Phone ya laptop slow ho to Lite.
- **Sound:** shuru mein band rehta hai. Menu se chalu karein.
