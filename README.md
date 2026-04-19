# 🛰️ Multi-Source Intelligence Fusion Dashboard

## 📌 Overview

The **Multi-Source Intelligence Fusion Dashboard** is a web-based application designed to solve the problem of fragmented intelligence data.

In real-world intelligence operations, data comes from multiple sources such as:

* **OSINT (Open Source Intelligence)**
* **HUMINT (Human Intelligence)**
* **IMINT (Imagery Intelligence)**

This project brings all these sources together into a **single unified dashboard**, allowing users to visualize and analyze data efficiently on an interactive map.

---

## ❗ Problem Statement

Traditional systems suffer from:

* ❌ Scattered data across databases, spreadsheets, and image storage
* ❌ No unified map-based visualization
* ❌ Lack of interactivity (no quick preview of images or metadata)

This leads to:

* Slow decision-making
* Poor situational awareness

---

## 🎯 Objective

The goal of this project is to build a **centralized intelligence dashboard** that:

* Integrates multiple data sources
* Displays all intelligence on a single map
* Provides interactive visualization (hover/click to view details)
* Improves efficiency and decision-making

---

## 🚀 Features

### 🗂️ Data Ingestion

* Upload data using:

  * CSV / JSON files (HUMINT)
  * Image files (IMINT - JPG/JPEG)
* Simulated OSINT data (can be extended to MongoDB/S3)

---

### 🗺️ Map Visualization

* Interactive map using Leaflet.js / Mapbox
* Displays intelligence points as markers (dots)
* Each marker represents a data entry with location

---

### ⚡ Interactivity

* Hover or click on markers to view:

  * Image (if available)
  * Metadata (source, description, etc.)
* Pop-up view without leaving the map

---

### 📍 Geospatial Integration

* All data points are linked with **latitude & longitude**
* Provides a **common operating picture** on a single interface

---

## 🧱 Tech Stack

### Frontend

* HTML, CSS, JavaScript
* Leaflet.js (Map)

### Backend

* Laravel / Node.js (depending on your implementation)

### Database

* MySQL (for storing structured data)

---

## 🗄️ Database Structure (Example)

**Table: intelligence_data**

* id
* title
* type (OSINT / HUMINT / IMINT)
* latitude
* longitude
* description
* image_path
* created_at

---

## ⚙️ How It Works

1. **Data Input**

   * User uploads CSV/JSON or images
   * Data is stored in database

2. **Processing**

   * System reads location (lat, long)
   * Categorizes data based on type

3. **Visualization**

   * Data points are plotted on the map
   * Each point becomes an interactive marker

4. **User Interaction**

   * User hovers/clicks marker
   * Popup displays image + metadata

---

## 🧪 Sample Use Case

* Upload field report (CSV) with coordinates
* Upload satellite image (JPG)
* View both on map
* Hover → instantly see image and details

---

## 🖥️ Installation & Setup

### 1. Clone Repository

```bash
git clone https://github.com/your-username/intelligence-fusion-dashboard.git
cd intelligence-fusion-dashboard
```

### 2. Backend Setup

```bash
composer install   # for Laravel
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

### 3. Frontend

* Open `index.html` OR run frontend server

---

## 📊 Future Improvements

* 🔄 Real-time data integration (MongoDB / AWS S3)
* 🤖 AI-based pattern detection
* 📡 Live data streaming
* 🔍 Advanced filtering & search
* 📱 Mobile responsive UI

---

## 🎯 Key Learning Outcomes

* Working with geospatial data
* Building interactive dashboards
* Data visualization techniques
* Backend + frontend integration

---

## 👨‍💻 Author

**Harsh Darwai**
Final Year IT Student

---

## 📜 License

This project is for educational and academic purposes.
