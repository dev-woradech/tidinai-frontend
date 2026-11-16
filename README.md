# 🏙️ @TidinAI (ที่-ที่ดิน-เอไอ) — Bangkok Smart Land Valuation Frontend

<div align="center">

![Platform](https://img.shields.io/badge/Platform-Smart%20Land%20Valuation%20(AVM)-16834A?style=for-the-badge)
![React 18](https://img.shields.io/badge/React%2018-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-10231D?style=for-the-badge&logo=tailwind-css&logoColor=A3E635)
![Leaflet GIS](https://img.shields.io/badge/Leaflet-GIS%20Engine-199900?style=for-the-badge&logo=leaflet&logoColor=white)
![CSI411](https://img.shields.io/badge/CSI411-Machine%20Learning-blue?style=for-the-badge)
![CSI413](https://img.shields.io/badge/CSI413-Business%20Model%20%26%20Analytics-orange?style=for-the-badge)
![CSI414](https://img.shields.io/badge/CSI414-Data%20Visualization-red?style=for-the-badge)

<p align="center">
  <b>เว็บแอปพลิเคชันระบบประเมินราคาที่ดินอัจฉริยะในเขตกรุงเทพมหานคร (Frontend Web Application)</b><br>
  ทลายข้อจำกัดระบบค้นหาเดิมของรัฐ ประเมินราคาที่ดินได้ทันทีโดยไม่ต้องมีเลขโฉนด พร้อมระบบวาดแปลงคำนวณ ไร่-งาน-ตารางวา และเครื่องมือวิเคราะห์ทำเลสำหรับนักลงทุน
</p>

[🌐 เว็บไซต์ระบบ (Live Demo)](https://tidinai-frontend.pages.dev/) • [📑 เอกสาร API สด (Swagger)](https://tidinai-api.onrender.com/docs) • [📊 สไลด์นำเสนอ (Canva)](https://www.canva.com/design/DAHVLmoA9tc/4nH5hUdTBELzYh3c_lQ3cw/edit)

</div>

---

## 🏆 ภาพรวมและที่มาของโครงงาน (Project Background)

> **"@TidinAI" (อ่านว่า: ที่-ที่ดิน-เอไอ)** พัฒนาขึ้นเป็นโครงงานปริญญานิพนธ์ (Senior Project) บูรณาการร่วม 3 รายวิชาหลัก ได้แก่:
> 1. **CSI411 การเรียนรู้ด้วยเครื่อง (MACHINE LEARNING)** — การเชื่อมต่อโมเดลปัญญาประดิษฐ์ประเมินราคาที่ดิน และการสกัดฟีเจอร์พิกัดอัตโนมัติ
> 2. **CSI413 การวิเคราะห์ข้อมูลและพัฒนาแบบจำลองธุรกิจ (Data Analytics and Business Modeling)** — การวิเคราะห์ทำเล, จำลองสถานการณ์ What-If, ประมาณการภาษีโอน และฟีเจอร์สำหรับนักลงทุน
> 3. **CSI414 ดาต้าวิชวลไลเซชัน (Apache Superset) (Data Visualization)** — การพัฒนาระบบแผนที่เชิงโต้ตอบ (Interactive Leaflet GIS), กราฟเรดาร์ 5 มิติ, และการนำเสนอข้อมูลสถิติเมือง
> 
> สาขาวิทยาการคอมพิวเตอร์และนวัตกรรมการพัฒนาซอฟต์แวร์ คณะเทคโนโลยีสารสนเทศ มหาวิทยาลัยศรีปทุม (SPU) ปีการศึกษา 2570 มุ่งเน้นการแก้ปัญหาความเหลื่อมล้ำในการเข้าถึงข้อมูลราคาประเมินที่ดิน และยกระดับการตัดสินใจลงทุนอสังหาริมทรัพย์ด้วย Machine Learning และการวิเคราะห์ข้อมูลเชิงพื้นที่ (Spatial Analytics)

---

## 🎯 ปัญหาและแรงบันดาลใจ (Problem & Solution)

### ❌ ปัญหาของระบบประเมินราคาที่ดินภาครัฐในปัจจุบัน (The Problem):
1. **ต้องมีโฉนดหรือเลขระวางเท่านั้น**: ระบบค้นหาเดิมของรัฐ (เช่น LandMaps หรือระบบกรมธนารักษ์) กำหนดว่า **"ต้องมีเลขที่โฉนดหรือเลขระวาง"** ถึงจะค้นหาได้ ประชาชนทั่วไปหรือผู้ที่สนใจซื้อ-ขายที่ดินที่ไม่มีเอกสารสิทธิ์จึงไม่สามารถตรวจสอบราคาประเมินเบื้องต้นได้
2. **ฐานข้อมูลกระจัดกระจายคนละหน่วยงาน**: รูปแปลงที่ดินอยู่กับกรมที่ดิน, บัญชีราคาประเมินอยู่กับกรมธนารักษ์, ข้อกำหนดผังเมือง (FAR/OSR) อยู่กับกรุงเทพมหานคร และเส้นทางรถไฟฟ้าอยู่กับ รฟม./BTS ทำให้การประเมินศักยภาพที่ดิน 1 แปลง ต้องเปิดค้นหาจากหลายระบบ
3. **รอบบัญชีประเมินปรับช้าทุก 4 ปี**: การประเมินราคาตามรอบบัญชีราชการปรับทุก 4 ปี ไม่ทันต่อการขยายตัวของโครงข่ายคมนาคมและรถไฟฟ้าสายใหม่ ส่งผลให้ราคาประเมินภาครัฐกับมูลค่าซื้อขายจริงในตลาดมีความคลาดเคลื่อนสูง
4. **ความเหลื่อมล้ำเชิงพื้นที่ใน กทม. สูงถึง 1,250 เท่า**: ราคาที่ดินใน กทม. มีความแปรปรวนสูงมาก ตั้งแต่ 800 บาท/ตร.ว. (ชายแดนหนองจอก) ไปจนถึง 1,000,000 บาท/ตร.ว. (CBD สีลม/สยาม) และข้อมูลมีความเบ้ขวา (Skewness) สูงถึง $+7.82$

### ✅ ทางออกด้วย @TidinAI (The Solution):
* **Zero Technical Input (ไม่ต้องมีโฉนดแม้แต่ใบเดียว)**: แค่เปิดแผนที่ดาวเทียม จิ้มปักหมุดหรือวาดกรอบแปลงที่ดิน ระบบจะดึงปัจจัยทำเลและคำนวณราคาประเมิน AI ออกมาให้ทันที
* **ระบบคำนวณเนื้อที่ไทยอัตโนมัติ (ไร่ - งาน - ตารางวา)**: เมื่อวาดรูปแปลงหลายเหลี่ยม (Polygon) หรือสี่เหลี่ยม ระบบคำนวณพื้นที่ภูมิศาสตร์ ($m^2$) และแปลงเป็น ไร่-งาน-วา พร้อมคำนวณมูลค่ารวมทั้งแปลง (บาท) และประมาณการค่าธรรมเนียมโอนกรรมสิทธิ์ 2% + ภาษีที่ดินประจำปี
* **แบบจำลองปรับราคาเงินเฟ้อ/เงินฝืด (พ.ศ. 2562 ➔ พ.ศ. 2569)**: ปรับค่าราคาประเมินดิบปี 2562 สู่ปีปัจจุบัน 2569 ด้วยอัตราเงินเฟ้อจริง CPI รายปีของไทย (-0.85% ปีโควิด 63, +6.08% ปี 65) ร่วมกับการเติบโตของทำเลและรถไฟฟ้า (TOD)
* **แผนที่ Google Satellite Hybrid ซูมลึกระดับ 22**: แสดงชื่อถนน ซอย คลอง ภาษาไทยคมชัด พร้อมระบบ **Smart Land Auto-Snap** หลบคลองน้ำและถนน และบล็อกการปักหมุดในโซนสีน้ำเงินราชการ (`ส./ทหาร` ที่ `FAR = 0`)

---

## 👥 ระบบ 2 บทบาทการใช้งาน (User Roles & Ecosystem)

```
                         ┌────────────────────────────────────────┐
                         │         @TidinAI Web Ecosystem         │
                         └──────────────────┬─────────────────────┘
                                            │
                ┌───────────────────────────┴───────────────────────────┐
                │                                                       │
                ▼                                                       ▼
      👤 Citizen Mode (ประชาชนทั่วไป)                💼 Investor Pro Mode (นักลงทุน/ธุรกิจ)
   ┌─────────────────────────────────────┐     ┌─────────────────────────────────────┐
   │ • Guest Access (ไม่ต้องล็อกอิน)      │     │ • 1-Click Demo Login / Registered   │
   │ • Click-to-Predict ปักหมุดรู้ราคาทันที│     │ • 5-Dimension Radar Chart Comparator│
   │ • วาดแปลงคำนวณ ไร่-งาน-ตารางวา       │     │ • 1-10 Years Price Forecast (CAGR)  │
   │ • ราคารวมทั้งแปลง & ภาษีโอน 2%      │     │ • What-If Simulator (สถานี BTS/FAR) │
   │ • ค้นหาด้วยเลขที่ดิน / ระวาง / ชื่อเขต│     │ • Undervalued Land Screener         │
   │ • สลับดูราคา AI 2562 vs ปัจจุบัน 2569 │     │ • Investment Watchlist (Cloud DB)   │
   └─────────────────────────────────────┘     └─────────────────────────────────────┘
                │                                                       │
                └───────────────────────────┬───────────────────────────┘
                                            ▼
                           [ RESTful APIs + Leaflet GIS Engine ]
```

### 1. 👤 Citizen Flow (ผู้รับผิดชอบ Frontend: วรเดช อาจวิชัย & ณัฐดนัย รอดมุ้ย)
* **Frictionless Valuation**: เข้าใช้งานได้ทันทีแบบไม่ต้องสมัครสมาชิก ปักหมุดตำแหน่งใดก็ได้ใน 4 เขตตัวแทน เพื่อรับผลการประเมินราคา AI ต่อตารางวา
* **Interactive Boundary Drawing**: ใช้ชุดเครื่องมือวาด 6 รูปแบบสไตล์ LandsMaps (ปักหมุด, วัดระยะ, โพลีกอน, สี่เหลี่ยม 2 คลิก, วงกลม) เพื่อวัดเนื้อที่จริงและแปลงเป็นมาตราไทย
* **Dual Price Display**: ดูเปรียบเทียบทั้งราคาประเมิน AI ดิบ (ฐานข้อมูลปี 2562) และราคาประเมินปัจจุบัน (ปี 2569) พร้อมเปิดดูตารางแจกแจงสูตรรายปี
* **Tax & Transfer Estimator**: คำนวณค่าใช้จ่ายในการโอนกรรมสิทธิ์ (ค่าธรรมเนียม 2%, อากรแสตมป์ 0.5%, ภาษีหัก ณ ที่จ่าย) และภาษีที่ดินรายปีตามประเภทการใช้ประโยชน์

### 2. 💼 Investor Pro Flow (ผู้รับผิดชอบ Frontend: วรเดช อาจวิชัย & จิตติมา โอภาพ)
* **Authentication & Demo Access**: เข้าสู่ระบบด้วย JWT Token หรือกดปุ่ม **1-Click Demo Investor** เพื่อเข้าทดสอบระบบได้ทันที
* **Multi-Pin Radar Comparator**: ปักหมุดเปรียบเทียบทำเล 2–3 จุดพร้อมกัน วิเคราะห์จุดเด่น 5 มิติ (รถไฟฟ้า, ถนนหลัก, FAR ผังเมือง, ดัชนี WQS, ความคุ้มค่าราคา) ผ่านกราฟเรดาร์ SVG
* **What-If Scenario Simulator**: ปรับแถบเลื่อนจำลองสถานการณ์ล่วงหน้า เช่น "ถ้ารถไฟฟ้าเปิดห่างจากแปลงนี้ 300 เมตร" หรือ "ถ้า กทม. ปรับค่า FAR เพิ่มขึ้น" เพื่อดูราคาที่พุ่งขึ้นแบบ Real-time
* **10-Year Price Forecast**: พยากรณ์ราคาที่ดินล่วงหน้า 1, 3, 5, และ 10 ปี (พ.ศ. 2569–2579) พร้อมคำนวณ Capital Gain คาดการณ์
* **Undervalued Screener**: คัดกรองแปลงที่ดินที่ราคาประเมินรัฐยังต่ำ แต่คะแนนศักยภาพ WQS และ AI Valuation สูงกว่าเกณฑ์
* **Cloud Watchlist**: บันทึกแปลงที่ดินที่สนใจเก็บไว้ในพอร์ตส่วนตัว โดยข้อมูลเชื่อมต่อถาวรกับ Supabase Cloud Database

---

## 🏗️ สถาปัตยกรรมระบบ (System Architecture)

```
+-----------------------------------------------------------------------------------+
|                                  CLIENT LAYER                                     |
|                                                                                   |
|    +-------------------+   +--------------------+   +-----------------------+     |
|    |   Landing Page    |   |    MapWorkspace    |   |     About & Profile   |     |
|    |   (Live Metrics)  |   | (Leaflet GIS / UI) |   | (SDGs & Team Profile) |     |
|    +---------+---------+   +---------+----------+   +-----------+-----------+     |
|              |                       |                          |                 |
+--------------|-----------------------|--------------------------|-----------------+
               |                       |                          |
               | (1) REST (Axios/Fetch)|                          | (2) GIS Tile Provider
               | [HTTP GET/POST API]   |                          | [Google Hybrid / OSM]
               v                       v                          v
+-----------------------------------------------------------------------------------+
|                                FASTAPI BACKEND API                                |
|                                                                                   |
|           +-----------------------+           +------------------------+          |
|           |   Valuation Service   |           |     Spatial Engine     |          |
|           | (Pin, Polygon, What-If|           |  (WGS84<->UTM, R-Tree  |          |
|           |  Compare, Screener)   |           |   360° Land Snap)      |          |
|           +-----------+-----------+           +-----------+------------+          |
+-----------------------|-----------------------------------|-----------------------+
                        |                                   |
                        v                                   v
+-----------------------------------------------------------------------------------+
|                        AI INFERENCE & PERSISTENCE LAYER                           |
|                                                                                   |
|   +-----------------------+   +-----------------------+   +-------------------+   |
|   |  LightGBM Production  |   |   Supabase Postgres   |   |  Vector GIS Data  |   |
|   |  (Single AI Pipeline) |   | (Users & Watchlist DB)|   | (BTS, Roads, Zone)|   |
|   | [Dev: จิตติมา โอภาพ]  |   |  [Dev: วรเดช อาจวิชัย] |   | [Dev: ณัฐดนัย ฯ]  |   |
|   +-----------------------+   +-----------------------+   +-------------------+   |
+-----------------------------------------------------------------------------------+
```

---

## 📋 ตารางการแบ่งหน้าที่ตามฟังก์ชันหน้าบ้าน (Frontend Feature Checklist)

| หน้าจอ / โมดูล | ฟังก์ชันการทำงาน | เทคโนโลยี / เครื่องมือ | ผู้รับผิดชอบพัฒนา |
| :--- | :--- | :--- | :--- |
| **Navbar & Role Switcher** | แถบนำทางด้านบน, สลับโหมด Citizen ↔ Investor Pro, ป้ายสถานะ Session | React 18, Tailwind CSS | **วรเดช อาจวิชัย** |
| **Auth Modal** | ป๊อปอัปเข้าสู่ระบบ/ลงทะเบียน และปุ่ม 1-Click Demo Investor Login | React Context, JWT | **วรเดช อาจวิชัย** |
| **Interactive Map Core** | แผนที่ Google Satellite Hybrid, ซูมลึก 22 ระดับ, ตีเส้นปะ 4 เขตตัวแทน, เงามืด Inverse Mask | Leaflet.js, Canvas Caching | **วรเดช อาจวิชัย** |
| **GIS Drawing Tools** | เครื่องมือวาด 6 แบบ (ปักหมุด, วัดระยะ, โพลีกอน, สี่เหลี่ยม 2 คลิก, วงกลม, ยางลบ) | Leaflet Draw Logic, Geodesic | **ณัฐดนัย รอดมุ้ย** |
| **Area & Thai Unit Calc** | คำนวณพื้นที่ตารางเมตร ➔ ไร่-งาน-ตารางวา และคำนวณราคารวมแปลงแบบ Real-time | Geodesic Math, Custom Tooltip | **ณัฐดนัย รอดมุ้ย** |
| **Zoning & FAR Layer** | ปุ่มด่วนเปิด-ปิดสีผังเมือง 134 โซน พร้อมปุ่มกรองแยกหมวดสีผังเมืองรวม กทม. | Leaflet GeoJSON, SVG Icons | **ณัฐดนัย รอดมุ้ย** |
| **Dual Price Comparison** | การ์ดแสดงราคา AI ดิบปี 2562 เทียบราคาปัจจุบันปี 2569 พร้อมตารางแจกแจงรายปี | React State, Tailwind Cards | **จิตติมา โอภาพ** |
| **Multi-Pin Radar Chart** | กราฟเรดาร์ SVG 5 มิติ เปรียบเทียบศักยภาพที่ดิน 2–3 จุด พร้อมระบบฟันธงทำเล | Inline SVG, Radar Projection | **จิตติมา โอภาพ** |
| **What-If Simulator UI** | สไลเดอร์ปรับระยะรถไฟฟ้าและค่า FAR พร้อมแสดงเปอร์เซ็นต์ราคาที่กระโดดขึ้น | React Controlled Sliders | **จิตติมา โอภาพ** |
| **Landing & Overview** | หน้าแรกแสดงตัวนับข้อมูล (282k แปลง, 173 สถานี), การ์ด 4 โซนเมือง, สเปก LightGBM | Tailwind Grid, Counter Cards | **วรเดช อาจวิชัย** |
| **About & SDG Page** | หน้าแสดงที่มาโครงการ, ความสอดคล้อง UN SDGs (เป้าหมาย 9, 11, 16) และโปรไฟล์ผู้จัดทำ | Semantic HTML, Tailwind CSS | **ทีมผู้จัดทำทั้ง 3 ท่าน** |

---

## 📊 เนื้อหาส่วนที่ 5: สรุปผลโครงงานและข้อเสนอแนะ

### 5.1 สรุปผลโครงงาน (Project Summary)
โครงงานพัฒนาระบบประเมินราคาที่ดินอัจฉริยะในเขตกรุงเทพมหานคร (@TidinAI) ได้รับการออกแบบ พัฒนา และทดสอบเสร็จสิ้นอย่างสมบูรณ์ตามวัตถุประสงค์ของโครงงานปริญญานิพนธ์:
1. **การทลายข้อจำกัดโฉนดที่ดิน**: ระบบเปิดโอกาสให้ประชาชนและนักลงทุนสามารถประเมินราคากลางที่ดินได้ทันทีเพียงปักหมุดหรือวาดกรอบบนแผนที่ดาวเทียม โดยไม่ต้องมีเลขโฉนดหรือเลขระวาง
2. **ความแม่นยำสูงของโมเดล AI**: โมเดล **LightGBM Regressor** ทำคะแนน $R^2 = 0.8499$ (ความแม่นยำ $85.0\%$) และมีค่า MAPE เพียง $41.10\%$ บนชุดข้อมูลทดสอบแบบ Spatial Block Test Set (43,646 แปลง บน 193 ระวางที่ไม่เคยเห็นมาก่อน)
3. **การออกแบบเพื่อใช้งานจริง (Production-Grade UX)**: การใช้แผนที่ Google Satellite Hybrid ซูมลึก 22 ระดับ ร่วมกับระบบตรวจจับสิ่งกีดขวาง (Smart Land Snap หนีคลองน้ำและถนนสายหลัก และบล็อกโซนราชการ) ทำให้ระบบมีความสมเหตุสมผลตามสภาพภูมิศาสตร์จริง
4. **ความคุ้มค่าด้านทรัพยากร**: โมเดล LightGBM มีขนาดไฟล์เพียง 975 KB และกิน RAM เพียง ~15–20 MB ทำให้สามารถ Deploy บนระบบคลาวด์แบบไม่มีค่าใช้จ่าย (Free Tier) ได้อย่างมีเสถียรภาพ

### 5.2 ปัญหาที่พบในโครงงาน (Problems & Challenges Encountered)
1. **พฤติกรรมข้อมูลราคาที่ดินมีความเบ้ขวาจัด (Skewness $+7.82$)**: แปลงราคาแพงระดับล้านบาท/ตร.ว. ในย่าน CBD ดึงให้โมเดลแบบสมการเส้นตรง (OLS) ล้มเหลว แก้ไขโดยการใช้ Natural Log Transformation ดึง Skewness ลงมาเหลือ $+0.26$
2. **ปัญหาจุดแหว่งชายฝั่งในเขตบางขุนเทียน**: พิกัดระวางตกออกนอก Shapefile ตำบล/อำเภอของภาครัฐ แก้ไขด้วยอัลกอริทึม **Nearest-Neighbor Spatial Fallback** จนข้อมูลสมบูรณ์ 100%
3. **ปัญหาคลองน้ำและสิ่งกีดขวางเมื่อผู้ใช้จิ้มหมุด**: การจิ้มหมุดลงบนคลองน้ำหรือผิวถนนใหญ่ทำให้การประเมินราคาที่ดินเอกชนคลาดเคลื่อน แก้ไขโดยดึงข้อมูลคลองน้ำจริง 1,523 สายจาก OpenStreetMap และสร้างระบบ **360° Radial Valid-Land Search** ขยับหมุดขึ้นสู่พื้นดินเอกชนที่ถูกต้อง
4. **ความแตกต่างระหว่างปีฐานข้อมูล (2562) กับปีปัจจุบัน (2569)**: ข้อมูลราชการเป็นรอบปี 2562 แก้ไขด้วยการสร้างสมการทบต้น 7 ปี อิงอัตราเงินเฟ้อจริงรายปีของไทย (รวมปีเงินฝืดโควิด -0.85% และปีเงินเฟ้อสูง +6.08%) ร่วมกับอัตราเติบโตของทำเลและรถไฟฟ้า (TOD)

### 5.3 ข้อเสนอแนะสำหรับการพัฒนาต่อยอด (Future Recommendations)
1. **การขยายขอบเขตข้อมูลครอบคลุม 50 เขตทั่ว กทม. และปริมณฑล**: ปัจจุบันระบบใช้ 4 เขตตัวแทนเป็นพื้นที่ศึกษาต้นแบบ ในอนาคตสามารถนำ Pipeline การสกัดฟีเจอร์เชิงพื้นที่ไปรันประมวลผลครอบคลุมทั้ง 2.28 ล้านแปลงทั่วกรุงเทพฯ และ 5 จังหวัดปริมณฑล
2. **การนำ Computer Vision มาวิเคราะห์รูปแปลงและหน้ากว้างที่ดิน (Satellite AI)**: ควรพัฒนาโมเดล AI วิเคราะห์ภาพถ่ายดาวเทียมเพื่อวัด **หน้ากว้างติดถนน (Road Frontage)** และ **สัดส่วนรูปร่างแปลง (Plot Aspect Ratio)** ซึ่งเป็นปัจจัยที่มีผลต่อราคาซื้อขายจริง
3. **ระบบแจ้งเตือนการเปลี่ยนแปลงผังเมืองรวม กทม. ฉบับใหม่ (Bangkok Master Plan 2575)**: พัฒนาระบบแจ้งเตือนเมื่อ กทม. มีการปรับเปลี่ยนสีผังเมืองหรือข้อกำหนด FAR/OSR ในแปลงที่ผู้ใช้บันทึกไว้ใน Watchlist

---

## 🛠️ เทคโนโลยีที่ใช้พัฒนา (Tech Stack)

### Frontend Core:
* **UI Framework**: [React 18](https://react.dev/) — Component-Based Architecture & State Management
* **Build Tool**: [Vite](https://vite.dev/) — Lightning-fast development & optimized bundling
* **Styling**: [Tailwind CSS](https://tailwindcss.com/) — Custom Design Tokens (`#10231D`, `#183D2B`, `#16834A`, `#65A30D`, `#A3E635`, `#F4F7F2`)
* **GIS Mapping Engine**: [Leaflet.js](https://leafletjs.com/) (v1.9.4) — Canvas-optimized interactive spatial map
* **Map Tile Services**: Google Satellite Hybrid (`lyrs=y&hl=th`) และ Google Streets (`lyrs=m&hl=th`)
* **Data Visualization**: Custom SVG Radar Chart & Chart.js Integration
* **Notification & Alerts**: [SweetAlert2](https://sweetalert2.github.io/) — Modal Dialogs สำหรับแจ้งเตือนขอบเขตและสิ่งกีดขวาง
* **Icons**: [Font Awesome 6 Pro](https://fontawesome.com/)

---

## 📂 โครงสร้างโฟลเดอร์โปรเจกต์ (Project Directory Structure)

```text
tidinai-frontend/
├── public/
│   ├── _redirects              # กฎ Single Page Application (SPA) Routing สำหรับ Cloudflare Pages
│   └── 404.html                # สคริปต์ Redirect อัตโนมัติสำหรับ GitHub Pages
│
├── src/
│   ├── components/             # Reusable UI Components
│   │   ├── AuthModal.jsx           # หน้าต่างเข้าสู่ระบบ / ลงทะเบียน / 1-Click Demo Login
│   │   └── Navbar.jsx              # แถบนำทางด้านบน พร้อมปุ่มสลับ Role (Citizen vs Investor)
│   │
│   ├── pages/                  # หน้าหลักของระบบ
│   │   ├── LandingPage.jsx         # หน้าแรกแนะนำระบบ, ตัวนับสถิติฐานข้อมูล, และเกณฑ์ราคา 4 โซนเมือง
│   │   ├── MapWorkspace.jsx        # หน้าจอแผนที่อัจฉริยะ Leaflet, เครื่องมือวาดแปลง, และแผงประเมินราคา
│   │   └── AboutPage.jsx           # หน้าที่มาโครงงาน, ความสอดคล้อง UN SDGs, และโปรไฟล์ผู้จัดทำ
│   │
│   ├── api.js                  # Service Layer เชื่อมต่อไปยัง FastAPI Backend (VITE_API_BASE_URL)
│   ├── App.jsx                 # Top-Level Router & Role State Management
│   ├── main.jsx                # จุดเริ่มต้น React DOM Mount
│   └── index.css               # สไตล์สากลและการตั้งค่า Leaflet Dark Theme
│
├── .env.example                # ตัวอย่างไฟล์ตัวแปรสภาพแวดล้อม
├── .gitignore                  # ละเว้น node_modules และ dist
├── index.html                  # HTML Template แม่บท
├── package.json                # รายการไลบรารีและคำสั่ง npm scripts
├── vite.config.js              # การตั้งค่า Vite Build และ Reverse Proxy
└── README.md                   # เอกสารคู่มือและรายงานทางเทคนิคฉบับสมบูรณ์
```

---

## 👨‍💻 ทีมผู้พัฒนา (Development Team)

โครงงานนี้ได้รับการพัฒนาร่วมกันโดยทีมนักศึกษาสาขาวิทยาการคอมพิวเตอร์และนวัตกรรมการพัฒนาซอฟต์แวร์ คณะเทคโนโลยีสารสนเทศ มหาวิทยาลัยศรีปทุม (SPU):

| ลำดับ | รายชื่อผู้จัดทำ | รหัสนักศึกษา | บทบาทหน้าที่ในโปรเจกต์ | ลิงก์ผลงานและช่องทางติดต่อ |
| :---: | :--- | :---: | :--- | :--- |
| 👑 | **นายวรเดช อาจวิชัย** | **66080240** | **Lead Developer & System Architect (ผู้พัฒนาหลัก)**<br>• ออกแบบสถาปัตยกรรมระบบภาพรวม (System Architecture) และ Data Flow<br>• พัฒนาระบบแผนที่หลัก Leaflet GIS, Google Satellite Hybrid, และระบบ Inverse Mask<br>• พัฒนาหน้าต่าง Navbar, Role Switcher, AuthModal, Landing Page, และเชื่อมต่อ API | 🌐 [Portfolio](https://woradech-dev.github.io/PortfolioWebsite/)<br>🐙 [GitHub](https://github.com/woradech-dev)<br>💼 [LinkedIn](https://www.linkedin.com/in/woradech-dev/) |
| 💻 | **นายณัฐดนัย รอดมุ้ย** | **66092117** | **Spatial Analytics & GIS Tools Lead**<br>• พัฒนาชุดเครื่องมือวาดแปลง 6 รูปแบบสไตล์ LandsMaps (Polygon, Rectangle, Circle, Ruler)<br>• พัฒนาระบบคำนวณพื้นที่ภูมิศาสตร์และแปลงหน่วย ไร่-งาน-ตารางวา อัตโนมัติ<br>• พัฒนาชั้นแสดงผลสีผังเมืองรวม กทม. (Zoning 134 โซน) และตัวกรอง FAR | 🌐 [Portfolio](https://nutdanaispu66.github.io/nutdanai-portfolio/)<br>🐙 [GitHub](https://github.com/nutdanai66092117)<br>💼 [LinkedIn](https://www.linkedin.com/in/nutdanai-rodmui/) |
| 💻 | **นางสาวจิตติมา โอภาพ** | **66078688** | **Machine Learning & Investor Analytics Lead**<br>• พัฒนาระบบเปรียบเทียบราคา Dual Price (AI ดิบปี 2562 vs ปรับปรุงปัจจุบันปี 2569)<br>• พัฒนากราฟเรดาร์ SVG 5 มิติ (Multi-Pin Comparator) สำหรับวิเคราะห์ศักยภาพทำเล<br>• พัฒนาแผงจำลองสถานการณ์ What-If Simulator และกราฟพยากรณ์ราคาอนาคต 10 ปี | 🌐 [Resume](https://jittimaspu.github.io/my-resume/)<br>🐙 [GitHub](https://github.com/jittimaspu)<br>💼 [LinkedIn](https://www.linkedin.com/in/%E0%B8%88%E0%B8%B4%E0%B8%95%E0%B8%95%E0%B8%B4%E0%B8%A1%E0%B8%B2-%E0%B9%82%E0%B8%AD%E0%B8%A0%E0%B8%B2%E0%B8%9E-aaa302433/) |

---

## 📄 ลิขสิทธิ์และการอ้างอิง (License & Acknowledgement)

โครงงานนี้ได้รับการพัฒนาเพื่อการศึกษาในการบูรณาการ 3 รายวิชา ได้แก่ **CSI411 การเรียนรู้ด้วยเครื่อง (MACHINE LEARNING)**, **CSI413 การวิเคราะห์ข้อมูลและพัฒนาแบบจำลองธุรกิจ (Data Analytics and Business Modeling)** และ **CSI414 ดาต้าวิชวลไลเซชัน (Apache Superset) (Data Visualization)** ภาคเรียนที่ 1 ปีการศึกษา 2570 สาขาวิทยาการคอมพิวเตอร์และนวัตกรรมการพัฒนาซอฟต์แวร์ คณะเทคโนโลยีสารสนเทศ มหาวิทยาลัยศรีปทุม  
ข้อมูลราคาประเมินและระวางที่ดินได้รับความอนุเคราะห์ข้อมูลเปิดจาก **กรมธนารักษ์** และ **กรมที่ดิน** ผ่านศูนย์กลางข้อมูลเปิดภาครัฐ (Data.go.th)  
สงวนลิขสิทธิ์ © 2026 นายวรเดช อาจวิชัย, นายณัฐดนัย รอดมุ้ย, นางสาวจิตติมา โอภาพ. All Rights Reserved.
