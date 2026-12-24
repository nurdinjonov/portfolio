# Xojiakbar Nurdinjonov — portfolio

C# va .NET dasturchisining uch tilli shaxsiy sayti. React, TypeScript va Vite asosida ishlaydi. Geist va JetBrains Mono shriftlari sayt bilan birga yuklanadi.

## Mahalliy ishga tushirish

Node.js 24 va npm bilan loyiha papkasida quyidagi buyruqlarni bajaring.

```sh
npm ci
npm run dev
```

## Tekshirish va yig‘ish

```sh
npm test
npm run lint
npm run build
npm run test:site
npm run test:budget
npm run preview
```

Saytning tayyor fayllari `dist/` papkasida. Sayt domenning asosiy yo‘lidan xizmat qiladi. Yuklash yo‘llari Vercel va Vite serverlarida 307 orqali tasdiqlangan APK’ga yo‘naltiriladi. Faqat `dist/` nusxasini boshqa hostingga ko‘chirsangiz, `vercel.json` dagi yo‘naltirishlarni o‘sha yerda ham sozlang.

## Tezlik va tasvir sifati

- `public/dailyplanner/` ichidagi uchta JPEG kattalashtirish uchun saqlanadi. Asl skrinshot yoki PNG banner almashganda `npm run images` buyrug‘ini bajaring. Natijada 320, 480, 640 va 960 px AVIF (4:4:4), hamda moslik uchun 480 px WebP yaratiladi. Nusxalar oddiy build vaqtida qayta kodlanmaydi.
- Banner faqat dekodlangan RGBA piksellari teng bo‘lsa va hajmi kamayganda almashtiriladi. `npm run test:site` AVIF fayllarining o‘lchami va manbaga nisbatan sifatini tekshiradi. Har bir variant uchun minimal PSNR 42 dB. Bu avtomatik nazoratga qo‘shimcha ravishda kichik matn va rangli ikonkalarga ko‘z bilan ham qarang.
- Terminal ochilganda, demo ekranga yaqinlashganda yuklanadi. JS o‘chiq bo‘lsa oddiy havolalar, rasmlar va statik sahifalar saqlanadi. Grafik effektlar foydalanuvchining kamaytirilgan harakat sozlamasiga moslashadi.
- `vercel.json` faqat hashli `/assets/` fayllariga bir yillik kesh beradi. Nomlari o‘zgarmaydigan skrinshotlar 24 soat, banner bir soat keshlanadi. HTML, QR va APK yo‘naltirishlariga uzoq muddatli kesh qo‘llanmaydi. O‘zgarmas nomli fayllarni `public/assets/` ichiga joylamang.
- Deploydan keyin HTML, CSS, JS uchun `Content-Encoding`, statik fayllar uchun `Cache-Control` qiymatlarini tekshiring. Lokal Lighthouse o‘lchovini bir xil Chrome profili, qurilma va yo‘l bilan kamida uch marta takrorlang. Yuklanish hajmini build papkasi hajmidan alohida solishtiring.

## Qidiruv va havola ko‘rinishi

Vite saytni yig‘ganda o‘zbekcha `/`, inglizcha `/en/` va ruscha `/ru/` uchun React komponentlaridan tayyor HTML hosil qiladi. DailyPlanner uchun ham uchta sahifa yaratiladi. Ularning manzillari `/projects/dailyplanner/`, `/en/projects/dailyplanner/` va `/ru/projects/dailyplanner/`. Bosh sahifadagi loyiha nomi muayyan tildagi loyiha sahifasini ochadi. Loyiha sahifalaridagi matn, havolalar, rasmlar va APK tugmasi JavaScript o‘chirilganida ham ishlaydi. Server har bir manzildagi o‘z `index.html` faylini qaytarishi kerak. Interaktiv demo brauzerda ishga tushadi.

`src/seo/site.ts` sahifa tavsiflari, asosiy manzil va strukturali ma’lumotlarni saqlaydi. Havola banneri `public/portfolio-preview.png` faylida, o‘lchami 1200 × 630. Yig‘ish vaqtida Vite shu ma’lumotlardan `dist/robots.txt`, `dist/sitemap.xml` va `dist/llms.txt` yaratadi. Oxirgi fayl ixtiyoriy, asosiy ma’lumotlar HTML ichida ham mavjud. `public/robots.txt` nusxasi kerak emas. Har bir til o‘z canonical manziliga va boshqa tillarga hreflang havolalariga ega. Til URL orqali tanlanadi. Eski `portfolio_lang` qiymati hisobga olinmaydi.

Profil sahifasida JSON-LD orqali `ProfilePage.mainEntity` muallifni, loyiha sahifasida `WebPage.mainEntity` ilovani ko‘rsatadi. `SoftwareApplication.author` barcha tillarda bir xil `/#person` identifikatoriga bog‘lanadi. `sameAs` ro‘yxatida GitHub, LinkedIn va Telegram bor. Haqiqiy sharh yoki baho bo‘lmaguncha reyting kiritmang.

`robots.txt` dagi umumiy ruxsat Googlebot, OAI-SearchBot, bingbot, Claude-SearchBot va PerplexityBot uchun ham amal qiladi. Nashrdan so‘ng ushbu botlarga haqiqiy kirish imkonini hosting jurnallari orqali tekshiring. So‘rovdagi bot nomining o‘zi uning shaxsini tasdiqlamaydi.

Vercel’da asosiy domen `www.nurdinjonov.uz`. Ildiz domen unga 308 orqali yo‘naltiriladi. `vercel.json` til yo‘llariga yakuniy slash qo‘shadi. Noma’lum yo‘llar uchun `public/404.html` 404 statusi bilan berilishi kerak. Barcha yo‘llarni bosh sahifaga yo‘naltiruvchi SPA rewrite qo‘shmang.

`npm run test:site` tayyor HTML, til havolalari, metadata, rasmlar, APK va qidiruv fayllarini tekshiradi. Test vaqtincha lokal preview serverni ishga tushiradi. Deploydan so‘ng uch tildagi canonical manzillar 200, mavjud bo‘lmagan yo‘l 404 qaytarishini va sayt xaritasidagi manzillar qayta yo‘naltirilmasligini ham tekshiring.

## DailyPlanner

- Bosh sahifadagi interaktiv namuna brauzerda ishlaydi. Misol uchun `Ertaga soat 16.30 da C# darsi #PDP !yuqori` deb yozing. Sanani, vaqtni, tegni va ustuvorlikni ajratish uchun cheklangan qoidalar `src/features/dailyplanner/utils/planner.ts` faylida.
- Rejalar va taymer sahifa ochiq turganida ishlaydi. Namuna qurilmaga signal o‘rnatmaydi. Til tanlovi sahifa manzilida aks etadi.
- Android ilovasining uchta asl skrinshoti va ikonkasini `public/dailyplanner/` papkasidan topasiz.
- Yuklash tugmasi va QR-kod `https://www.nurdinjonov.uz/download/dailyplanner/` manziliga bog‘langan. Eski `/DailyPlanner.apk` manzili saqlanadi. Android qurilmalarida APK, iPhone va iPad’da demo, kompyuterda APK hamda ikkala sahifada QR-kod ko‘rinadi. JavaScript o‘chiq bo‘lsa, oddiy yuklash havolasi ishlaydi.
- Versiya, kod, bayt va SHA-256 uchun yagona manba `src/data/release.json`. `archiveCommit` mavjud bo‘lsa, birinchi nashrgacha o‘sha aniq commitdagi APK ishlatiladi. Git tarixini tozalashdan oldin barcha shunday manzillarni almashtiring. Vercel qayta yo‘naltirishlari va ushbu ma’lumotlar mos kelmasa, build to‘xtaydi.
- Yangi APK’ni DailyPlanner reposidagi `tools/Release-DailyPlanner.ps1` bilan tekshiring. GitHub Releases’da `vX.Y.Z` tegi ostida `DailyPlanner-vX.Y.Z.apk` nashr qiling. Yangi fayllarni bu repoga joylamang.
- `npm run release:activate -- "D:/DailyPlanner/bin/Release/net10.0-android/DailyPlanner-v3.0.3.json"` buyrug‘ida mos versiya manifestini tanlang. Skript ommaviy APK’ni yuklab, hajm va SHA-256 mosligini tekshirgach, `release.json` hamda `vercel.json` ni yangilaydi. Eski versiyalarning `/download/dailyplanner/vX.Y.Z/` manzillari saqlanadi.
- `npm run verify:apk` tarmoq orqali faol APK’ni tekshiradi. So‘ng `npm run build` va `npm run test:site` ni bajaring. Nashrdan keyin eski va yangi yo‘llarni yana tekshiring.

### DailyPlanner loyiha sahifasi

- `src/pages/DailyPlannerPage.tsx` uch tilda statik HTML chiqaradi. Skrinshotlar, namuna natijasi, QR va APK havolasi JavaScript yuklanishiga bog‘liq emas.
- `src/pages/planner-demo.ts` matnni brauzerda tahlil qiladi. Bosh sahifadagi demo bilan bir xil `parseTask` funksiyasi ishlatiladi. Bu C# parserining soddalashtirilgan namunasi. Vaqt ko‘rsatilmasa 12:00 olinadi. Haqiqiy eslatma o‘rnatilmaydi.
- `src/pages/plannerContent.ts` ichidagi tarix va raqamlar v3.0.3 uchun DailyPlanner loyihasining `CHANGELOG.md` va `ROADMAP.md` fayllariga asoslangan. APK yangilanganda oldingi sinov natijalarini yangi versiyaga ko‘chirmang. Yangi tasdiqlangan natijalarni versiyasi bilan kiriting.
- `src/styles/planner.css` va matn tahlilchisi loyiha sahifasining alohida kirish fayllari. `public/dailyplanner/preview.png` havolani ulashish uchun 1200 × 630 piksel banner.

### Demo va navigatsiya

- Kunlar qurilmaning mahalliy vaqtiga bog‘langan. Footer Toshkent vaqtini ko‘rsatadi. Demo ochiq turganda yarim tunda bugungi kun yangilanadi. Foydalanuvchi boshqa kunni tanlagan bo‘lsa, tanlov saqlanadi. Vazifalar faqat joriy sahifa xotirasida turadi.
- Matn tahlili cheklangan qoidalarga asoslanadi. `Uchrashuv 17:30, ertaga`, `Buy milk tomorrow at 5 pm` va `Завтра в 8 утра, встреча` kabi yozuvlarni ishlating. Vaqt berilmasa, demo 12:00 ni oladi. `soat 9.5`, `25:10` yoki ikkita vaqt berilsa, kiritishni tuzatish kerak.
- Klaviaturada Tab bilan bo‘limlarga o‘ting. Demo bo‘limlari orasida chap va o‘ng strelkalar, kalendarda to‘rtta strelka va Enter ishlaydi. Escape dialogni yopadi va fokusni ochgan tugmaga qaytaradi.
- JavaScript ishlamasa, mobil menyu, til havolalari, loyiha arxitekturasi, asl rasmlar va APK havolasi HTML orqali ochiladi. Interaktiv demo o‘rnida ilova skrinshoti chiqadi.

## Kod tuzilishi

- `src/sections` bosh sahifadagi bo‘limlarni, `src/pages` alohida sahifalarni saqlaydi. Umumiy elementlar `src/components/common` va `src/components/layout` ichida.
- `src/features/dailyplanner/Demo.tsx` avval yengil rasmni chiqaradi. Interaktiv `LiveDemo.tsx` kerak bo‘lganda yuklanadi. Qoralama, taymer va tanlangan kun shu komponentda saqlanadi, shuning uchun to‘liq ekranga o‘tganda ham davom etadi.
- `src/features/dailyplanner/components` ko‘rinishlarni, `hooks` interaktiv holatni, `utils/planner.ts` sana, matn tahlili va haftalik hisobni boshqaradi. Demo uslublari shu modulning `styles` papkasida.
- `src/locales/uz.ts` tarjima tuzilishini belgilaydi. `en.ts` va `ru.ts` ham shu kalitlarni, ro‘yxatlar tartibi va uzunligini saqlashi kerak. SEO va texnologiya tavsiflari ham shu fayllarda.
- Ism, aloqa havolalari va ta’lim yillari `src/data/profile.ts` da, texnologiyalar `src/data/skills.ts` da, loyihalar `src/data/projects.ts` da.

### Loyiha kartasini qo‘shish

1. `src/data/projects.ts` ichidagi `projects` ro‘yxatiga `LinkedProject` turidagi obyekt qo‘shing. `kind` qiymati `'link'` bo‘ladi. Takrorlanmaydigan `id`, `name`, `url`, `tech` va uch tildagi `description` maydonlarini to‘ldiring. Ochiq GitHub havolasi bo‘lsa, `repo` ni ham kiriting.
2. Karta bosh sahifada, loyiha nomi va texnologiyalari terminalning `projects` buyrug‘ida ko‘rinadi. Yangi ichki sahifa kerak bo‘lsa, uning manzili va metama’lumotlarini `src/seo/site.ts` da belgilang, sahifani `src/prerender.tsx` ga ulang va sitemap hamda `tests/site.test.mjs` ni tekshiring.
3. `npm run lint`, `npm run build`, `npm test` va `npm run test:site` ni ketma-ket bajaring. Oxirgi test yangi `dist` nusxasiga tayanadi. Mobil va kompyuterda uchala tilni tekshiring.

[DailyPlanner kodi](https://github.com/nurdinjonov/dailyPlanner) · [Portfolio](https://www.nurdinjonov.uz)

MIT License © 2026 Xojiakbar Nurdinjonov

## HR profili va CV

Ish va amaliyotga ochiqlik, tanishtiruv va ta’lim matnlarini `src/locales/{uz,en,ru}.ts` fayllarida birga yangilang. Yangi o‘quv yilida kursni, ish holati o‘zgarganda `availability` va `note` ni tekshiring. Ko‘nikmalar loyihalar, amaliy mashg‘ulotlar va mustaqil o‘qish bo‘yicha ajratilgan.

CV nashrga tayyor bo‘lganda tasdiqlangan inglizcha PDF faylni `src/assets/cv/Xojiakbar-Nurdinjonov-CV.pdf` manziliga joylang. `npm run build` va `npm run test:site` orqali tekshiring. Yangi build uch tilda «Bog‘lanish» o‘rnida PDF yuklash tugmasini chiqaradi. Yuqoridagi ish holati va menyu kontaktga olib boradi. PDF bo‘lmasa sayt CV havolasini chiqarmaydi. Bu papkaga qoralama yoki maxfiy nusxani joylamang.

## Xavfsizlik va xatolardan tiklanish

- O‘zgarishdan keyin `npm run check:files`, `npm run lint`, `npm test`, `npm run build` va `npm run test:site` buyruqlarini bajaring. Bog‘liqliklarni `npm audit` bilan tekshiring. Lokal ishlab chiqish serverini internetga ochmang.
- `check:files` Git kuzatayotgan va e’tibordan chetda qoldirilmagan fayllarning ishchi nusxasini tekshiradi. Ayrim kalit va token formatlarini aniqlaydi. Kommitdan oldin qo‘shilayotgan o‘zgarishlarni ham ko‘rib chiqing. Maxfiy qiymatlarni `VITE_*`, `public/` yoki brauzerga yetib boradigan kodga kiritmang.
- Build `public/` va yakuniy `dist/` ichidagi maxfiy fayl nomlari, kalit belgilari, symlink, source map va Android paketlarini tekshiradi. APK saytdan tashqarida tarqatiladi. `npm run verify:apk` ommaviy fayl hajmi va SHA-256 ni tekshiradi. Android imzosi DailyPlanner repozitoriysidagi `tools/Test-DailyPlannerSignature.ps1` bilan alohida tekshiriladi.
- Himoya sarlavhalarining manbasi `vercel.json` ichidagi `/(.*)` qoidasidir. `npm run preview` shu sarlavhalarni lokal tekshiradi. Vite ishlab chiqish serveriga HMR uchun ishlab chiqarish CSP qoidalari qo‘llanmaydi.
- `index.html` ichidagi boshlang‘ich skript va noscript uslubi, shuningdek `public/404.html` uslubi uchun aniq SHA-256 qiymatlari ishlatiladi. Agar build moslik xatosi bersa, avval o‘zgarishni ko‘rib chiqing. Keyin tegishli eski qiymatni `vercel.json` ichida build ko‘rsatgan yangi qiymat bilan almashtirib, build va testlarni takrorlang. `unsafe-inline` va `unsafe-eval` qo‘shmang.
- Yangi loyiha manzillari faqat HTTPS orqali ochiladi. Bosh sahifada kutilmagan render xatosi bo‘lsa, qayta urinish tugmasi, alohida DailyPlanner sahifasi va email mavjud. Sahifa foydalanuvchiga texnik xato tafsilotlarini chiqarmaydi.
- Nashrdan keyin asosiy domen, uch tildagi sahifalar, JS va CSS fayllari, APK yo‘naltirishlari, 404 va ulashish bannerlarining javoblarini Vercel orqali qayta tekshiring. Lokal preview xizmat ko‘rsatuvchining HTTP javoblarini tasdiqlamaydi.

## Brauzer sinovlari

Node.js 24 bilan `npm ci` va `npm run build` bajarilgach, quyidagilarni ishga tushiring.

```sh
npx playwright install chromium firefox webkit
npm run test:e2e
```

Playwright `127.0.0.1:4186` da alohida preview server ochadi. Port bo‘sh bo‘lishi kerak. Chrome va Edge ham o‘rnatilgan kompyuterda `npm run test:e2e:local` beshta brauzer konfiguratsiyasini tekshiradi. Xato bo‘lsa, skrinshot va trace fayllari `test-results/` ichida qoladi.

Sinovlar uch tildagi bosh va loyiha sahifalarini, 8 ekran va 5 aylantirilgan o‘lchamni, klaviatura, galereya, demo, JavaScriptsiz rejim va axe-core tekshiruvlarini qamraydi. Chromium Pixel 7 profilida sovuq yuklanish uchun 350 kB chegara qo‘llanadi. CPU 4 marta sekinlashtiriladi, kechikish 150 ms, yuklab olish 1,6 Mbit/s. Bu emulyatsiya. Haqiqiy Android qurilmasida yuklash va o‘rnatish alohida tekshiriladi.

`npm run test:budget` gzip hajmlarini tekshiradi. Barcha JS uchun 140 kB, CSS uchun 22 kB, har bir HTML uchun 20 kB ajratilgan. O‘lchovlar o‘nlik kB hisobida.

`.github/workflows/ci.yml` push, pull request va qo‘lda ishga tushirishni qo‘llaydi. U uchta brauzer dvigatelida testlarni bajaradi. `npm run verify:apk` ochiq APK faylini tarmoq orqali tekshiradi. CI saytni nashr qilmaydi. Vercel Git integratsiyasi alohida ishlaydi.
