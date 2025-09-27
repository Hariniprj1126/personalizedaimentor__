# Resume Builder Backend Integration

This document explains how to integrate the resume building backend with your AI Placement Mentor frontend.

## Backend Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally on port 27017)

### Installation

1. **Install backend dependencies:**
   ```bash
   # Copy the resume backend package.json
   cp resume-backend-package.json package.json
   
   # Install dependencies
   npm install
   ```

2. **Start MongoDB:**
   ```bash
   # Make sure MongoDB is running on localhost:27017
   mongod
   ```

3. **Start the resume backend server:**
   ```bash
   # Start the backend
   npm start
   
   # Or for development with auto-restart
   npm run dev
   ```

The resume backend will start on `http://localhost:5001`

### Backend Features

- **MongoDB Integration**: Stores resume data and user information
- **File Upload**: Handles profile photo uploads with validation
- **PDF Generation**: Creates professional PDF resumes using Puppeteer
- **Template System**: Multiple resume templates with customization options
- **RESTful API**: Full CRUD operations for resume management
- **Preview System**: HTML preview of resumes before PDF generation

## Frontend Integration

### New Components Added

1. **ResumeApiService** (`services/resumeApiService.ts`)
   - Handles all API calls to the resume backend
   - Type-safe interfaces for all data structures
   - File upload and PDF generation support
   - Error handling and request management

2. **Enhanced ResumeBuilder** (`pages/ResumeBuilder.tsx`)
   - Tabbed interface for different resume sections
   - Real-time data saving and loading
   - Profile photo upload functionality
   - Template selection and customization
   - PDF generation and preview
   - Comprehensive form validation

3. **Updated Types** (`types.ts`)
   - Extended interfaces to match backend schema
   - Support for all resume data structures
   - Template and customization types

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/resume/user/:userId` | Get all resumes for user |
| GET | `/api/resume/:id` | Get specific resume |
| POST | `/api/resume` | Create new resume |
| PUT | `/api/resume/:id` | Update resume |
| DELETE | `/api/resume/:id` | Delete resume |
| POST | `/api/resume/upload/photo` | Upload profile photo |
| POST | `/api/resume/:id/pdf` | Generate PDF |
| GET | `/api/resume/:id/preview` | Preview resume |
| GET | `/api/resume/templates` | Get available templates |
| POST | `/api/resume/:id/duplicate` | Duplicate resume |
| GET | `/api/resume/:id/export` | Export resume data |

### Data Models

#### Resume
```typescript
{
  _id?: string;
  userId: string;
  personalInfo: PersonalInfo;
  education: Education[];
  academicDetails?: AcademicDetails;
  experience: Experience[];
  skills: Skills;
  templates: Templates;
  createdAt?: string;
  updatedAt?: string;
}
```

#### PersonalInfo
```typescript
{
  fullName: string;
  email: string;
  phone?: string;
  address?: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
  profilePhoto?: string;
  summary?: string;
}
```

#### Education
```typescript
{
  school?: string;
  degree?: string;
  field?: string;
  year?: string;
  gpa?: string;
  honors?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
}
```

#### Experience
```typescript
{
  company?: string;
  role?: string;
  location?: string;
  duration?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
  achievements?: string[];
  technologies?: string[];
}
```

#### Skills
```typescript
{
  technical?: string[];
  languages?: Language[];
  soft?: string[];
}
```

## Usage

### 1. Start the Resume Backend
```bash
cd your-project-directory
node resume-backend-setup.js
```

### 2. Use the Frontend
- Navigate to the Resume Builder section
- Fill in your personal information
- Add education, experience, and skills
- Choose a template and customize it
- Save your resume
- Generate PDF or preview

## Features

### Resume Management
- **Multiple Resumes**: Create and manage multiple resumes per user
- **Auto-save**: Automatic saving of resume data
- **Duplicate**: Create copies of existing resumes
- **Export**: Export resume data in JSON format

### Personal Information
- **Complete Profile**: Full name, contact info, social links
- **Profile Photo**: Upload and manage profile pictures
- **Professional Summary**: Customizable summary section
- **Portfolio Links**: GitHub, LinkedIn, personal portfolio

### Education Section
- **Multiple Degrees**: Add multiple education entries
- **Detailed Information**: School, degree, field, GPA, honors
- **Date Ranges**: Start and end dates for each education
- **Flexible Layout**: Easy to add/remove education entries

### Experience Section
- **Work History**: Multiple work experience entries
- **Detailed Descriptions**: Responsibilities and achievements
- **Company Information**: Company name, location, duration
- **Technology Tags**: Skills used in each role

### Skills Management
- **Technical Skills**: Programming languages, tools, technologies
- **Soft Skills**: Communication, leadership, teamwork
- **Tag-based System**: Easy to add/remove skills
- **Visual Display**: Clean tag-based skill display

### Template System
- **Multiple Templates**: Modern, Classic, Creative, Minimal
- **Customization**: Colors, fonts, sizes
- **Live Preview**: See changes in real-time
- **Professional Output**: High-quality PDF generation

### PDF Generation
- **Professional Layout**: Clean, ATS-friendly design
- **Custom Styling**: Template-based styling with customization
- **High Quality**: Print-ready PDF output
- **Responsive**: Works on all screen sizes

## Advanced Features

### File Upload
- **Profile Photos**: Upload and manage profile pictures
- **File Validation**: Image type and size validation
- **Secure Storage**: Files stored in organized directory structure
- **URL Generation**: Automatic URL generation for uploaded files

### Template Customization
- **Color Themes**: Customizable primary colors
- **Typography**: Font family and size options
- **Layout Options**: Different template layouts
- **Preview System**: Real-time preview of changes

### Data Management
- **Version Control**: Track changes and updates
- **Backup System**: Export/import resume data
- **User Isolation**: Each user has their own resumes
- **Data Validation**: Comprehensive input validation

## Troubleshooting

### Backend Issues
- **MongoDB Connection**: Ensure MongoDB is running on port 27017
- **Port Conflicts**: Resume backend runs on port 5001 by default
- **File Upload**: Check upload directory permissions
- **PDF Generation**: Ensure Puppeteer dependencies are installed

### Frontend Issues
- **API Errors**: Check browser console for network errors
- **File Upload**: Verify file size and type restrictions
- **PDF Generation**: Ensure resume is saved before generating PDF
- **Template Loading**: Check template API endpoint

### Development
- **Hot Reload**: Use `npm run dev` for backend development
- **Database Reset**: Delete MongoDB database to start fresh
- **File Cleanup**: Clear uploads directory for fresh start
- **API Testing**: Use tools like Postman to test API endpoints

## File Structure

```
backend/
├── resume-backend-setup.js     # Main backend server
├── resume-backend-package.json # Backend dependencies
└── uploads/                    # Uploaded files directory
    └── profile-photos/         # Profile photo uploads

frontend/
├── services/
│   └── resumeApiService.ts     # API service
├── pages/
│   └── ResumeBuilder.tsx       # Main component
└── types.ts                    # Type definitions
```

## Next Steps

1. **Authentication**: Add user authentication system
2. **Advanced Templates**: More template options and layouts
3. **Resume Analytics**: Track resume views and downloads
4. **Sharing System**: Share resumes via links
5. **ATS Optimization**: ATS-friendly resume optimization
6. **Cover Letters**: Add cover letter generation
7. **Resume Scoring**: AI-powered resume analysis
8. **Job Matching**: Match resumes to job postings

## Support

For issues or questions:
1. Check the browser console for errors
2. Verify backend is running and accessible
3. Check MongoDB connection
4. Review API endpoint responses
5. Check file upload permissions
6. Verify PDF generation dependencies
