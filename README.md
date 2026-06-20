# לומדה אינטראקטיבית: תופעת אל ניניו

לומדה בנושא אל ניניו לתלמידי תיכון. רצה אופליין לחלוטין ללא תלות חיצונית.

## הפעלה מהירה (בלי GitHub)

פתח את `index.html` ישירות בדפדפן — הכל עובד מה-`file://`.

## העלאה ל-GitHub Pages

1. **צור repo ב-GitHub** (שם לדוגמה: `el-nino-lomeda`)
2. **דחף את הקבצים:**
   ```
   git init
   git add .
   git commit -m "Add El Niño e-learning"
   git remote add origin https://github.com/<USERNAME>/el-nino-lomeda.git
   git push -u origin main
   ```
3. **הפעל GitHub Pages:**  
   Settings → Pages → Source: `main` / `root` → Save
4. **הכתובת לתלמיד:**  
   `https://<USERNAME>.github.io/el-nino-lomeda/`

## קבצים

| קובץ | תפקיד |
|---|---|
| `index.html` | מבנה הלומדה (9 שלבים + פתיחה + סיום) |
| `style.css` | עיצוב (ערכת צבעי אוקיינוס, RTL, אנימציות) |
| `script.js` | כל הלוגיקה — אינטראקציות, מעקב התקדמות, שאלות |

## דרישות טכניות

- ✅ HTML5 + CSS + Vanilla JavaScript בלבד
- ✅ ללא frameworks, ללא npm, ללא CDN
- ✅ עובד אופליין מ-`file://` ומ-GitHub Pages
- ✅ RTL עברית עם דיוק גיאוגרפי במפות
- ✅ מותאם למחשב ולטאבלט
