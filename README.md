# JangDi Backend

REST API สำหรับแพลตฟอร์ม micro-task ของนักศึกษามหาวิทยาลัยแม่ฟ้าหลวง พัฒนาด้วย Node.js, Express, Mongoose และ MongoDB พร้อม Socket.IO, Google sign-in, email verification/password recovery และ Stripe test checkout

Repository นี้เป็น backend ส่วน Vue frontend อยู่ใน repository แยก หากใช้เครื่องมือทดสอบร่วมกันให้จัดโฟลเดอร์เป็น `jangdi/backend` และ `jangdi/frontend`

## การทำงานหลัก

- บัญชีสมาชิกใช้โดเมน `@lamduan.mfu.ac.th` รองรับรหัสผ่านและ Google sign-in
- บัญชีเดียวสลับ Hirer/Worker ได้ ส่วน Admin ใช้สิทธิ์แยก
- Hirer สร้างงานและเลือกผู้สมัคร; Worker ประกาศบริการและตอบรับคำขอ
- ตรวจประกาศ ติดตามงาน ส่งหลักฐาน ยืนยันปิดงาน รีวิว รายงาน และ SOS
- บันทึกการชำระเงิน จ่ายค่าจ้าง และขอคืนเงินในโหมดทดสอบ
- โปรไฟล์และรูปประจำตัว พร้อมแยกข้อมูลสาธารณะ ข้อมูลติดต่อ และข้อมูลการเงินตามสิทธิ์
- แจ้งเตือนที่จัดเก็บในฐานข้อมูล และความคิดเห็นผู้ทดสอบที่แยกจากรีวิวคู่จ้างงาน

## สิ่งที่ต้องเตรียม

- Node.js 22.x และ npm; โครงการตรวจด้วย Node.js 22.14.0
- MongoDB ที่รองรับ transactions เช่น replica set หรือ Atlas เพราะ workflow บางส่วนใช้ `session.withTransaction()`
- Google Web Client ID เมื่อต้องการทดสอบ Google sign-in
- SMTP เมื่อต้องการส่งอีเมลยืนยันหรือกู้รหัสผ่าน
- Stripe test key เมื่อต้องการทดสอบ checkout

## ติดตั้งและเปิด API

รันจาก root ของ backend:

```powershell
npm ci
Copy-Item .env.example .env
```

คัดลอกไฟล์เฉพาะการตั้งค่าเครื่องครั้งแรก หากมี `.env` อยู่แล้วให้แก้ค่าปัจจุบันแทนการเขียนทับ

ตั้งค่าที่จำเป็นใน `.env`:

```dotenv
PORT=4000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_random_secret_with_at_least_32_characters
GOOGLE_CLIENT_ID=your_google_web_client_id
```

`JWT_SECRET` ต้องมีอย่างน้อย 32 ตัวอักษร และ Google Client ID ต้องตรงกับ frontend การตั้ง `CLIENT_URL` ต้องตรงกับ origin ของเว็บจริง โดยเฉพาะเมื่อใช้ลิงก์ชั่วคราว

```powershell
npm start
```

สำหรับ development ที่ต้องการ reload เมื่อแก้โค้ด:

```powershell
npm run dev
```

ตรวจ HTTP process ได้ที่ `GET http://localhost:4000/health` ซึ่งตอบ `{ "status": "ok" }` endpoint นี้ไม่ได้ตรวจความพร้อมของฐานข้อมูลหรือบริการภายนอกทั้งหมด ต้องตรวจ log การเชื่อม MongoDB และ flow ที่เกี่ยวข้องเพิ่มเติม

## ตัวแปรแวดล้อม

ดูรายการทั้งหมดใน `.env.example` ตัวแปรที่ใช้บ่อยมีดังนี้:

| ตัวแปร | หน้าที่ |
| --- | --- |
| `MONGO_URI` | Connection string ของฐานข้อมูล |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | การออกและตรวจ session token |
| `CLIENT_URL` | Frontend origin สำหรับ CORS และ URL กลับเข้าเว็บ |
| `GOOGLE_CLIENT_ID` | Audience ของ Google identity token |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM` | การส่งอีเมลของระบบ |
| `STRIPE_SECRET_KEY` | Stripe test secret key ที่ขึ้นต้น `sk_test_` |
| `STRIPE_WEBHOOK_SECRET` | Secret สำหรับตรวจลายเซ็น webhook ของ endpoint ที่ตั้งไว้ |
| `TRUST_PROXY` | Trust proxy configuration เมื่อวาง API หลัง reverse proxy |
| `WORKER_MATCH_RADIUS_METERS` | รัศมีค้นหาพิกัดใกล้งาน ค่าเริ่มต้นในโค้ด 2,000 เมตร |
| `DISABLE_RATE_LIMIT` | ตัวเลือกสำหรับสภาพแวดล้อมทดสอบ ควรตรวจค่าก่อนเปิดให้ผู้อื่นเข้าถึง |

SMTP ใช้ credential ของผู้ส่งระบบ ไม่ใช่รหัสผ่านของผู้ขอรีเซ็ต หากไม่ตั้ง SMTP ตัว backend ยังเปิดได้ แต่การส่งอีเมลจริงจะไม่สำเร็จ ไม่ควรใช้ HTTP 200 ของ forgot-password เป็นหลักฐานว่าส่งอีเมลถึงแล้ว

Google client secret และ Google Maps key ที่อยู่ในไฟล์ตัวอย่างบางส่วนเป็นค่าโครงเดิม การยืนยัน Google sign-in ปัจจุบันตรวจ ID token และฟีเจอร์พิกัดใช้ browser location กับ MongoDB geospatial query

## API groups

| Path | ส่วนงาน |
| --- | --- |
| `/api/auth` | สมัคร เข้าสู่ระบบ Google ยืนยันอีเมล เปลี่ยนบทบาท และกู้รหัสผ่าน |
| `/api/users` | โปรไฟล์ รูปประจำตัว รีวิว และประวัติที่อนุญาตให้ดู |
| `/api/jobs` | ประกาศ สมัคร เลือกผู้รับจ้าง ติดตามงาน หลักฐาน และตรวจรับ |
| `/api/service-posts` | ประกาศบริการและคำขอใช้บริการ |
| `/api/payments` | Checkout สถานะชำระ รายงาน สลิป และคำขอคืนเงิน |
| `/api/notifications` | รายการแจ้งเตือนและสถานะอ่าน |
| `/api/tester-feedback` | ส่งความคิดเห็นเกี่ยวกับตัวแอป |
| `/api/admin` | ฟังก์ชันดูแลระบบ รวมการเงินและความคิดเห็นผู้ทดสอบ |

Stripe webhook ใช้ `POST /api/payments/stripe/webhook` และต้องคง raw request body สำหรับตรวจลายเซ็นก่อน JSON middleware

หลักฐานงานและหลักฐานทางการเงินเข้าถึงผ่าน API ที่ตรวจสิทธิ์ ไม่เปิดเป็นไฟล์ static สาธารณะ รูปประจำตัวเป็นคนละส่วนกับหลักฐานงาน

## Payment workflow

การชำระเงินใช้ Stripe **test mode** หรือสลิปจำลอง ไม่ใช่บริการรับฝากหรือโอนเงินจริง

```text
เลือกผู้รับจ้าง → รอชำระ → ตรวจสอบการชำระ → held
→ ส่งงานและตรวจรับ → payout_pending → ผู้ดูแลบันทึกจ่ายพร้อมหลักฐาน → released
```

การเลือกผู้รับจ้างหรือการกลับจาก checkout ไม่ได้ทำให้ชำระสำเร็จเอง ต้องตรวจข้อมูลจาก server/provider และสถานะที่บันทึกไว้

Hirer ที่ชำระแล้วแต่ยังไม่ตรวจรับงานสามารถขอคืนเงิน งานจะพักระหว่างพิจารณา การอนุมัติคำขอใหม่เข้าสู่ขั้นตอนรอผู้ดูแลบันทึกคืนเงินพร้อมหลักฐาน หากปฏิเสธจะคืนงานสู่สถานะก่อนยื่นคำขอ ส่วนข้อมูลรายการเก่าที่ใช้ Stripe Refund ยังมีทางแสดงและตรวจผลตามวิธีคืนเงินของรายการนั้น

## คำสั่งและการทดสอบ

| คำสั่ง | หน้าที่ |
| --- | --- |
| `npm start` | เปิด API ด้วย Node |
| `npm run dev` | เปิดด้วย nodemon |
| `npm test` | รัน test files ใน `tests/` |

คำสั่ง `npm run lint` ใน package ยังอ้าง `eslint` แต่ไม่ได้ประกาศ ESLint เป็น dependency จึงไม่ถือว่าเป็นขั้นตอนตรวจที่ติดตั้งพร้อมโครงการแล้ว

ผลทดสอบต้องอ่านจากการรันกับเวอร์ชันที่ใช้อยู่ ไม่ใช้จำนวน Pass ในเอกสารเก่าแทนผลล่าสุด สคริปต์ repair/migrate อาจแก้ข้อมูล ให้ตรวจเงื่อนไขและเลือกฐานข้อมูลทดสอบก่อนใช้งาน

## โครงสร้าง

```text
server.js          # HTTP server, Socket.IO และการเชื่อมฐานข้อมูล
src/
├── app.js         # middleware, static assets และ routes
├── config/        # การเชื่อมฐานข้อมูล
├── controllers/   # HTTP handlers
├── middleware/    # auth, roles, rate limit และ error handling
├── models/        # Mongoose schemas และ indexes
├── routes/        # API paths
├── services/      # การเงิน Stripe matching และบริการร่วม
└── utils/         # email, validation และเครื่องมือประกอบ
tests/
scripts/           # เครื่องมือดูแล/ตรวจ/ปรับข้อมูล
```

## การเก็บไฟล์ใน Git

ใช้ `.env.example` สำหรับตัวอย่าง configuration ส่วน `.env`, credentials, `uploads/`, logs และ `node_modules/` เป็นข้อมูลเฉพาะเครื่อง ห้ามใส่ค่าจริงลงตัวอย่างหรือ README

คงคอมเมนต์ที่อธิบายสิทธิ์ transaction, atomic update, idempotency, compatibility และการจัดการหลักฐานไว้ ส่วนคอมเมนต์ที่เพียงทวนชื่อฟังก์ชันหรือรหัสข้อกำหนดไม่จำเป็นต้องใส่ทุกบรรทัด
