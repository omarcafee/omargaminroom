# 🚀 نشر PS Lounge على Railway

## الخطوات السريعة

### 1️⃣ رفع على GitHub

```bash
cd "/Users/hazemmontaser/Downloads/PS cafe"

# ربط الـ repo
git remote set-url origin https://github.com/omarcafee/omargaminroom.git

# رفع الكود
git push -u origin main
```

### 2️⃣ النشر على Railway

1. اذهب إلى: https://railway.app
2. سجل دخول أو أنشئ حساب
3. اضغط **"New Project"**
4. اختر **"Deploy from GitHub repo"**
5. اختر repo: **omarcafee/omargaminroom**
6. **Railway هيكتشف إعدادات `railway.json` تلقائياً!**

### 3️⃣ إعدادات المشروع

المشروع مُعدّ تلقائياً عبر ملف `railway.json` و `.node-version` (Node.js 22):

- **Build Command:** `npm run build`
- **Start Command:** `npm start`
- **Healthcheck Path:** `/api/health`
- **Port:** Railway يخصص `PORT` تلقائياً (لا تضيف متغير `PORT` يدوياً)

### 4️⃣ متغيرات البيئة (Environment Variables)

في **Variables** Tab أضف:

```env
NODE_ENV=production
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
CORS_ORIGIN=*
TZ=Africa/Cairo
```

### 5️⃣ Deploy! 🎉

اضغط **Deploy** وانتظر دقيقتين

Railway هيديك رابط مثل:
```
https://ps-lounge-production.up.railway.app
```

---

## 🔑 بعد النشر

### تسجيل الدخول:

افتح الرابط واستخدم:

**Admin:**
- Username: `admin`
- Password: `admin123`

**Cashier:**
- Username: `cashier`
- Password: `cashier123`

---

## ⚙️ إعدادات إضافية

### Custom Domain (اختياري)

1. في Railway → **Settings** → **Domains**
2. أضف domain خاص بك
3. اعمل DNS settings

### Database Persistence

لضمان عدم ضياع البيانات عند إعادة التشغيل أو عمل Redeploy على Railway:
1. افتح **Settings** → **Volumes** (أو أضف Volume جديد من Canvas)
2. Mount Path: `/app/server/data` (أو `/data`)
3. النظام يكتشف `RAILWAY_VOLUME_MOUNT_PATH` تلقائياً ويحفظ قاعدة البيانات بداخله!

---

## 🐛 استكشاف الأخطاء

### المشروع مش شغال؟

1. **Check Logs:**
   - في Railway Dashboard → **Deployments** → اختر آخر deployment → **View Logs**

2. **Port مش موجود:**
   - تأكد أنك لم تضف متغير `PORT` بقيمة خاطئة، واترك Railway يخصص `PORT` تلقائياً

3. **Database errors:**
   - تأكد من صلاحيات الكتابة على Volume أو مسار `/app/server/data`
   - أو شغل: `npm run seed` لتهيئة قاعدة البيانات

### إعادة Deploy

```bash
# عمل تعديلات محلية
git add .
git commit -m "Your changes"
git push origin main

# Railway هيعمل deploy تلقائياً!
```

---

## 📊 مراقبة الأداء

في Railway Dashboard:

- **Metrics:** CPU, Memory, Network usage
- **Logs:** Real-time application logs
- **Deployments:** تاريخ الـ deploys

---

## 💰 التكلفة

**Railway Free Tier:**
- $5 مجانية شهرياً
- كافية لـ demo ومشاريع صغيرة
- بعدها $0.000231/GB-hour

**للاستخدام الحقيقي:**
- Starter Plan: $5/شهر
- Pro Plan: $20/شهر

---

## 🎯 نصائح للإنتاج

1. **غيّر JWT_SECRET** لقيمة عشوائية قوية
2. **غيّر كلمات المرور الافتراضية**
3. **فعّل HTTPS** (Railway يوفرها مجاناً)
4. **اعمل نسخ احتياطية** للـ database
5. **راقب الـ logs** بشكل دوري

---

## 📞 الدعم

لو واجهت أي مشكلة:

📱 **WhatsApp:** 01275984405
📷 **Instagram:** @zo__tech

---

**جاهز للنشر! 🚀**
