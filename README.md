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
npm run preview
```

Saytning tayyor fayllari `dist/` papkasida. Sayt domenning asosiy yo‘lidan xizmat qiladi. Hosting `/DailyPlanner.apk` faylini Android paketi sifatida qaytarishi kerak.

## Qidiruv va havola ko‘rinishi

Vite saytni yig‘ganda o‘zbekcha `/`, inglizcha `/en/` va ruscha `/ru/` uchun React komponentlaridan tayyor HTML hosil qiladi. Server har bir manzildagi o‘z `index.html` faylini qaytarishi kerak. Interaktiv demo brauzerda ishga tushadi.

`src/data/site.ts` sahifa tavsiflari, asosiy manzil va strukturali ma’lumotlarni saqlaydi. Havola banneri `public/portfolio-preview.png` faylida, o‘lchami 1200 × 630. Domen kelajakda o‘zgarsa, `public/robots.txt` manzilini ham moslang. Sayt xaritasi yig‘ish vaqtida hosil qilinadi. `npm run test:site` tayyor HTML, mahalliy fayllar, rasmlar va sayt xaritasini internetga ulanmasdan tekshiradi.

## DailyPlanner

- Bosh sahifadagi interaktiv namuna brauzerda ishlaydi. Misol uchun `Ertaga soat 16.30 da C# darsi #PDP !yuqori` deb yozing. Sanani, vaqtni, tegni va ustuvorlikni ajratish uchun cheklangan qoidalar `src/utils/planner.ts` faylida.
- Rejalar va taymer sahifa ochiq turganida ishlaydi. Namuna qurilmaga signal o‘rnatmaydi. Faqat til tanlovi brauzerda saqlanadi.
- Android ilovasining uchta asl skrinshoti va ikonkasini `public/dailyplanner/` papkasidan topasiz.
- APK yangilanganda `public/DailyPlanner.apk` bilan birga `src/data/projects.ts` ichidagi versiya, baytlardagi hajm va SHA-256 qiymatini ham yangilang. `npm run build` va `npm run test:site` orqali tarqatiladigan faylni tekshiring. QR-kod nashr qilingan domenning APK manzilini oladi. Lokal sinovda telefon uchun `https://nurdinjonov.uz/DailyPlanner.apk` ishlatiladi.
- Kontent `src/data/translations.ts`, texnologiyalar `src/data/skills.ts` va havolalar `src/data/projects.ts` orqali boshqariladi.

[DailyPlanner kodi](https://github.com/nurdinjonov/dailyPlanner) · [Portfolio](https://nurdinjonov.uz)

MIT License © 2026 Xojiakbar Nurdinjonov
