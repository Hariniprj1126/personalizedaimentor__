const API_BASE_URL = 'http://localhost:5000/api/resume';

export interface PersonalInfo {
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

export interface Education {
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

export interface Project {
  title?: string;
  description?: string;
  technologies?: string[];
  github?: string;
  liveDemo?: string;
  duration?: string;
}

export interface Publication {
  title?: string;
  journal?: string;
  date?: string;
  authors?: string[];
  doi?: string;
}

export interface Certification {
  name?: string;
  issuer?: string;
  date?: string;
  expiryDate?: string;
  credentialId?: string;
  url?: string;
}

export interface Achievement {
  title?: string;
  description?: string;
  date?: string;
  organization?: string;
}

export interface AcademicDetails {
  coursework?: string[];
  projects?: Project[];
  publications?: Publication[];
  certifications?: Certification[];
  achievements?: Achievement[];
}

export interface Experience {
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

export interface Language {
  language: string;
  proficiency: 'Beginner' | 'Intermediate' | 'Advanced' | 'Native';
}

export interface Skills {
  technical?: string[];
  languages?: Language[];
  soft?: string[];
}

export interface TemplateCustomizations {
  primaryColor?: string;
  fontSize?: string;
  fontFamily?: string;
}

export interface Templates {
  selectedTemplate?: string;
  customizations?: TemplateCustomizations;
}

export interface Resume {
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

export interface ResumeTemplate {
  id: string;
  name: string;
  preview: string;
  description: string;
}

class ResumeApiService {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // Get all resumes for a user
  async getResumes(userId: string): Promise<Resume[]> {
    return this.request<Resume[]>(`/user/${userId}`);
  }

  // Get specific resume by ID
  async getResume(resumeId: string): Promise<Resume> {
    return this.request<Resume>(`/${resumeId}`);
  }

  // Create new resume
  async createResume(resume: Omit<Resume, '_id' | 'createdAt' | 'updatedAt'>): Promise<Resume> {
    return this.request<Resume>('/', {
      method: 'POST',
      body: JSON.stringify(resume),
    });
  }

  // Update existing resume
  async updateResume(resumeId: string, resume: Partial<Resume>): Promise<Resume> {
    return this.request<Resume>(`/${resumeId}`, {
      method: 'PUT',
      body: JSON.stringify(resume),
    });
  }

  // Delete resume
  async deleteResume(resumeId: string): Promise<void> {
    return this.request<void>(`/${resumeId}`, {
      method: 'DELETE',
    });
  }

  // Upload profile photo
  async uploadProfilePhoto(file: File, userId: string): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append('photo', file);
    formData.append('userId', userId);

    const response = await fetch(`${API_BASE_URL}/upload/photo`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // Generate PDF
  async generatePDF(resumeId: string, templateId?: string): Promise<Blob> {
    const response = await fetch(`${API_BASE_URL}/${resumeId}/pdf${templateId ? `?template=${templateId}` : ''}`, {
      method: 'POST',
    });

    if (!response.ok) {
      throw new Error(`PDF generation failed: ${response.status} ${response.statusText}`);
    }

    return response.blob();
  }

  // Get available templates
  async getTemplates(): Promise<ResumeTemplate[]> {
    return this.request<ResumeTemplate[]>('/templates');
  }

  // Preview resume
  async previewResume(resumeId: string, templateId?: string): Promise<string> {
    const response = await fetch(`${API_BASE_URL}/${resumeId}/preview${templateId ? `?template=${templateId}` : ''}`);
    
    if (!response.ok) {
      throw new Error(`Preview failed: ${response.status} ${response.statusText}`);
    }

    return response.text();
  }

  // Duplicate resume
  async duplicateResume(resumeId: string, newName: string): Promise<Resume> {
    return this.request<Resume>(`/${resumeId}/duplicate`, {
      method: 'POST',
      body: JSON.stringify({ newName }),
    });
  }

  // Export resume data
  async exportResume(resumeId: string, format: 'json' | 'pdf'): Promise<Blob> {
    const response = await fetch(`${API_BASE_URL}/${resumeId}/export?format=${format}`);
    
    if (!response.ok) {
      throw new Error(`Export failed: ${response.status} ${response.statusText}`);
    }

    return response.blob();
  }
}

export const resumeApiService = new ResumeApiService();
