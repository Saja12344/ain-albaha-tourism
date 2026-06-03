# عين الباحة | Ain Al-Baha Tourism

موقع سياحي تفاعلي لمنطقة الباحة وقرية ذي عين، بهوية تراثية خضراء مستوحاة من عين القرية.

## المميزات

- **الأماكن**: مقاهي، مطاعم، ومنتزهات مع صور، تقييم، وموقع على خرائط Google
- **جدولك**: اختر الجو (عائلي / ضبابي / مشمس / مغامرة)، الأيام، والميزانية — يُنشئ خطة مقترحة
- **الإنجازات**: تتبع الأماكن التي زرتها، شارات، ومستويات لتحفيز الاستكشاف
- **عربي / إنجليزي**: زر تبديل اللغة مع دعم RTL و LTR

## التشغيل

```bash
cd /Users/sajakhalid/Projects/ain-albaha-tourism
npm install
npm run dev
```

افتح [http://localhost:5173](http://localhost:5173)

## الدليل السياحي (PDF)

النسخة الرسمية داخل المشروع:

`public/docs/tourist-guide-albaha-ar.pdf`

يُفتح من تبويب **المرشد** في الموقع (افتح / تحميل).

## البناء للنشر

```bash
npm run build
npm run preview
```

## النشر على GitHub Pages

الفرع: **`web-deploy`** — ينشر الموقع تلقائياً عبر GitHub Actions.

بعد تفعيل Pages في إعدادات المستودع (Source: **GitHub Actions**):

**https://sajakhalid.github.io/ain-albaha-tourism/**

```bash
git push -u origin web-deploy
```
