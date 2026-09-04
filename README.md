# JIM MCA Exam Vault

An official exam paper & study resources vault built for **Jagran Institute of Management (MCA Department)**. Students can browse, preview, search, and download past semester exam papers and class test (CT) papers.

## 🚀 Features

- 📁 **Folder & Semester Hierarchy**: Navigate through semester and test folders (e.g. MCA-1 Semester > CT-1 Papers).
- 📄 **Built-in PDF Viewer & Download**: Instant in-app paper preview with zoom controls and direct PDF downloads.
- 🔍 **Smart Search**: Search question papers by subject name or keyword across all semesters.
- 💬 **Student Query & Support Modal**: Ask queries or request specific question papers directly to the admin.
- 🛡️ **Role-Based Access Control**:
  - **Students**: View, search, preview, download papers, and send queries.
  - **Admin**: Full control to upload papers (Cloudinary/Local), create folders/categories, edit, delete, and respond to student inbox messages.

## 🛠️ Tech Stack

- **Frontend**: React (Vite), Tailwind CSS, Lucide Icons, Axios, React Router DOM
- **Backend**: Node.js, Express.js, MongoDB (Mongoose), JWT Authentication, Cloudinary / Multer File Storage

## 📦 Getting Started

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Fill in your MONGO_URI, JWT_SECRET, and Cloudinary credentials in .env
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

---
© 2026 JIM MCA Exam Vault • Jagran Institute of Management
