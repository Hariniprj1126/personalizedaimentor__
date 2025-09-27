// Resume Backend setup script for AI Placement Mentor
// Run this with: node resume-backend-setup.js

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const puppeteer = require('puppeteer');

// --- Mongoose Schemas ---
const ResumeSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  personalInfo: {
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: String,
    address: String,
    linkedin: String,
    github: String,
    portfolio: String,
    profilePhoto: String, // URL to uploaded photo
    summary: String
  },
  education: [{
    school: String,
    degree: String,
    field: String,
    year: String,
    gpa: String,
    honors: String,
    location: String,
    startDate: String,
    endDate: String
  }],
  academicDetails: {
    coursework: [String],
    projects: [{
      title: String,
      description: String,
      technologies: [String],
      github: String,
      liveDemo: String,
      duration: String
    }],
    publications: [{
      title: String,
      journal: String,
      date: String,
      authors: [String],
      doi: String
    }],
    certifications: [{
      name: String,
      issuer: String,
      date: String,
      expiryDate: String,
      credentialId: String,
      url: String
    }],
    achievements: [{
      title: String,
      description: String,
      date: String,
      organization: String
    }]
  },
  experience: [{
    company: String,
    role: String,
    location: String,
    duration: String,
    startDate: String,
    endDate: String,
    description: String,
    achievements: [String],
    technologies: [String]
  }],
  skills: {
    technical: [String],
    languages: [{
      language: String,
      proficiency: { type: String, enum: ["Beginner", "Intermediate", "Advanced", "Native"] }
    }],
    soft: [String]
  },
  templates: {
    selectedTemplate: { type: String, default: "modern" },
    customizations: {
      primaryColor: { type: String, default: "#2563eb" },
      fontSize: { type: String, default: "medium" },
      fontFamily: { type: String, default: "Inter" }
    }
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// --- Models ---
const Resume = mongoose.model("Resume", ResumeSchema);

// --- Express App ---
const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// --- File Upload Configuration ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/profile-photos';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// --- MongoDB Connection ---
mongoose.connect("mongodb://localhost:27017/placementmentor");

// --- API Routes ---

// Get all resumes for a user
app.get("/api/resume/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const resumes = await Resume.find({ userId }).sort({ updatedAt: -1 });
    res.json(resumes);
  } catch (error) {
    console.error("Error fetching resumes:", error);
    res.status(500).json({ error: "Failed to fetch resumes" });
  }
});

// Get specific resume by ID
app.get("/api/resume/:id", async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({ error: "Resume not found" });
    }
    res.json(resume);
  } catch (error) {
    console.error("Error fetching resume:", error);
    res.status(500).json({ error: "Failed to fetch resume" });
  }
});

// Create new resume
app.post("/api/resume", async (req, res) => {
  try {
    const resume = new Resume(req.body);
    await resume.save();
    res.status(201).json(resume);
  } catch (error) {
    console.error("Error creating resume:", error);
    res.status(500).json({ error: "Failed to create resume" });
  }
});

// Update existing resume
app.put("/api/resume/:id", async (req, res) => {
  try {
    const resume = await Resume.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    if (!resume) {
      return res.status(404).json({ error: "Resume not found" });
    }
    res.json(resume);
  } catch (error) {
    console.error("Error updating resume:", error);
    res.status(500).json({ error: "Failed to update resume" });
  }
});

// Delete resume
app.delete("/api/resume/:id", async (req, res) => {
  try {
    const resume = await Resume.findByIdAndDelete(req.params.id);
    if (!resume) {
      return res.status(404).json({ error: "Resume not found" });
    }
    res.json({ message: "Resume deleted successfully" });
  } catch (error) {
    console.error("Error deleting resume:", error);
    res.status(500).json({ error: "Failed to delete resume" });
  }
});

// Upload profile photo
app.post("/api/resume/upload/photo", upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }
    
    const photoUrl = `/uploads/profile-photos/${req.file.filename}`;
    res.json({ url: photoUrl });
  } catch (error) {
    console.error("Error uploading photo:", error);
    res.status(500).json({ error: "Failed to upload photo" });
  }
});

// Generate PDF
app.post("/api/resume/:id/pdf", async (req, res) => {
  try {
    const { id } = req.params;
    const { template } = req.query;
    
    const resume = await Resume.findById(id);
    if (!resume) {
      return res.status(404).json({ error: "Resume not found" });
    }

    // Generate HTML for the resume
    const html = generateResumeHTML(resume, template);
    
    // Launch Puppeteer
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    
    // Generate PDF
    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '0.5in',
        right: '0.5in',
        bottom: '0.5in',
        left: '0.5in'
      }
    });
    
    await browser.close();
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${resume.personalInfo.fullName || 'resume'}.pdf"`);
    res.send(pdf);
  } catch (error) {
    console.error("Error generating PDF:", error);
    res.status(500).json({ error: "Failed to generate PDF" });
  }
});

// Preview resume
app.get("/api/resume/:id/preview", async (req, res) => {
  try {
    const { id } = req.params;
    const { template } = req.query;
    
    const resume = await Resume.findById(id);
    if (!resume) {
      return res.status(404).json({ error: "Resume not found" });
    }

    const html = generateResumeHTML(resume, template);
    res.send(html);
  } catch (error) {
    console.error("Error generating preview:", error);
    res.status(500).json({ error: "Failed to generate preview" });
  }
});

// Get available templates
app.get("/api/resume/templates", (req, res) => {
  const templates = [
    {
      id: 'modern',
      name: 'Modern',
      preview: '/templates/modern-preview.png',
      description: 'Clean and professional design with modern typography'
    },
    {
      id: 'classic',
      name: 'Classic',
      preview: '/templates/classic-preview.png',
      description: 'Traditional and formal layout perfect for corporate roles'
    },
    {
      id: 'creative',
      name: 'Creative',
      preview: '/templates/creative-preview.png',
      description: 'Unique and eye-catching design for creative professionals'
    },
    {
      id: 'minimal',
      name: 'Minimal',
      preview: '/templates/minimal-preview.png',
      description: 'Simple and clean design focusing on content'
    }
  ];
  
  res.json(templates);
});

// Duplicate resume
app.post("/api/resume/:id/duplicate", async (req, res) => {
  try {
    const { newName } = req.body;
    const originalResume = await Resume.findById(req.params.id);
    
    if (!originalResume) {
      return res.status(404).json({ error: "Resume not found" });
    }
    
    const duplicatedResume = new Resume({
      ...originalResume.toObject(),
      _id: undefined,
      personalInfo: {
        ...originalResume.personalInfo,
        fullName: newName || `${originalResume.personalInfo.fullName} (Copy)`
      },
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    await duplicatedResume.save();
    res.json(duplicatedResume);
  } catch (error) {
    console.error("Error duplicating resume:", error);
    res.status(500).json({ error: "Failed to duplicate resume" });
  }
});

// Export resume data
app.get("/api/resume/:id/export", async (req, res) => {
  try {
    const { format } = req.query;
    const resume = await Resume.findById(req.params.id);
    
    if (!resume) {
      return res.status(404).json({ error: "Resume not found" });
    }
    
    if (format === 'json') {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="${resume.personalInfo.fullName || 'resume'}.json"`);
      res.json(resume);
    } else {
      res.status(400).json({ error: "Unsupported export format" });
    }
  } catch (error) {
    console.error("Error exporting resume:", error);
    res.status(500).json({ error: "Failed to export resume" });
  }
});

// Helper function to generate resume HTML
function generateResumeHTML(resume, template = 'modern') {
  const { personalInfo, education, experience, skills, templates } = resume;
  const customizations = templates?.customizations || {};
  
  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${personalInfo.fullName} - Resume</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: ${customizations.fontFamily || 'Inter'}, sans-serif;
          font-size: ${customizations.fontSize === 'small' ? '12px' : customizations.fontSize === 'large' ? '16px' : '14px'};
          line-height: 1.6;
          color: #333;
          background: white;
        }
        
        .resume {
          max-width: 800px;
          margin: 0 auto;
          padding: 40px;
        }
        
        .header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 2px solid ${customizations.primaryColor || '#2563eb'};
          padding-bottom: 20px;
        }
        
        .name {
          font-size: 2.5em;
          font-weight: bold;
          color: ${customizations.primaryColor || '#2563eb'};
          margin-bottom: 10px;
        }
        
        .contact {
          display: flex;
          justify-content: center;
          gap: 20px;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }
        
        .contact-item {
          color: #666;
        }
        
        .summary {
          text-align: center;
          font-style: italic;
          color: #555;
          margin-bottom: 30px;
        }
        
        .section {
          margin-bottom: 30px;
        }
        
        .section-title {
          font-size: 1.5em;
          font-weight: bold;
          color: ${customizations.primaryColor || '#2563eb'};
          margin-bottom: 15px;
          border-bottom: 1px solid #eee;
          padding-bottom: 5px;
        }
        
        .education-item, .experience-item {
          margin-bottom: 20px;
        }
        
        .item-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 5px;
        }
        
        .item-title {
          font-weight: bold;
          font-size: 1.1em;
        }
        
        .item-company, .item-school {
          color: #666;
        }
        
        .item-dates {
          color: #888;
          font-size: 0.9em;
        }
        
        .item-description {
          margin-top: 10px;
          color: #555;
        }
        
        .skills-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
        }
        
        .skill-category {
          margin-bottom: 15px;
        }
        
        .skill-category h4 {
          color: ${customizations.primaryColor || '#2563eb'};
          margin-bottom: 8px;
        }
        
        .skill-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 5px;
        }
        
        .skill-tag {
          background: #f0f0f0;
          padding: 3px 8px;
          border-radius: 12px;
          font-size: 0.9em;
        }
        
        .profile-photo {
          width: 120px;
          height: 120px;
          border-radius: 50%;
          object-fit: cover;
          margin: 0 auto 20px;
          display: block;
        }
        
        @media print {
          body { -webkit-print-color-adjust: exact; }
        }
      </style>
    </head>
    <body>
      <div class="resume">
        <div class="header">
          ${personalInfo.profilePhoto ? `<img src="${personalInfo.profilePhoto}" alt="Profile" class="profile-photo">` : ''}
          <div class="name">${personalInfo.fullName}</div>
          <div class="contact">
            ${personalInfo.email ? `<div class="contact-item">${personalInfo.email}</div>` : ''}
            ${personalInfo.phone ? `<div class="contact-item">${personalInfo.phone}</div>` : ''}
            ${personalInfo.linkedin ? `<div class="contact-item">${personalInfo.linkedin}</div>` : ''}
            ${personalInfo.github ? `<div class="contact-item">${personalInfo.github}</div>` : ''}
          </div>
          ${personalInfo.summary ? `<div class="summary">${personalInfo.summary}</div>` : ''}
        </div>
        
        ${education.length > 0 ? `
        <div class="section">
          <div class="section-title">Education</div>
          ${education.map(edu => `
            <div class="education-item">
              <div class="item-header">
                <div>
                  <div class="item-title">${edu.degree || ''}</div>
                  <div class="item-school">${edu.school || ''}</div>
                </div>
                <div class="item-dates">${edu.startDate || ''} - ${edu.endDate || ''}</div>
              </div>
              ${edu.gpa ? `<div>GPA: ${edu.gpa}</div>` : ''}
              ${edu.honors ? `<div>${edu.honors}</div>` : ''}
            </div>
          `).join('')}
        </div>
        ` : ''}
        
        ${experience.length > 0 ? `
        <div class="section">
          <div class="section-title">Experience</div>
          ${experience.map(exp => `
            <div class="experience-item">
              <div class="item-header">
                <div>
                  <div class="item-title">${exp.role || ''}</div>
                  <div class="item-company">${exp.company || ''}</div>
                </div>
                <div class="item-dates">${exp.duration || ''}</div>
              </div>
              ${exp.description ? `<div class="item-description">${exp.description}</div>` : ''}
            </div>
          `).join('')}
        </div>
        ` : ''}
        
        ${skills.technical?.length > 0 || skills.soft?.length > 0 ? `
        <div class="section">
          <div class="section-title">Skills</div>
          <div class="skills-grid">
            ${skills.technical?.length > 0 ? `
              <div class="skill-category">
                <h4>Technical Skills</h4>
                <div class="skill-tags">
                  ${skills.technical.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
                </div>
              </div>
            ` : ''}
            ${skills.soft?.length > 0 ? `
              <div class="skill-category">
                <h4>Soft Skills</h4>
                <div class="skill-tags">
                  ${skills.soft.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        </div>
        ` : ''}
      </div>
    </body>
    </html>
  `;
  
  return html;
}

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// --- Start Server ---
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Resume Backend running on http://localhost:${PORT}`);
  console.log("\nAvailable endpoints:");
  console.log("GET    /api/resume/user/:userId - Get all resumes for user");
  console.log("GET    /api/resume/:id - Get specific resume");
  console.log("POST   /api/resume - Create new resume");
  console.log("PUT    /api/resume/:id - Update resume");
  console.log("DELETE /api/resume/:id - Delete resume");
  console.log("POST   /api/resume/upload/photo - Upload profile photo");
  console.log("POST   /api/resume/:id/pdf - Generate PDF");
  console.log("GET    /api/resume/:id/preview - Preview resume");
  console.log("GET    /api/resume/templates - Get available templates");
  console.log("POST   /api/resume/:id/duplicate - Duplicate resume");
  console.log("GET    /api/resume/:id/export - Export resume data");
});
