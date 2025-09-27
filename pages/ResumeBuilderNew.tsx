import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import { Resume, PersonalInfo, Education, Experience, Skills, ResumeTemplate } from '../types';
import { resumeApiService } from '../services/resumeApiService';
import { Plus, Trash2, Save, Download, Eye, Upload, Palette, FileText, User, GraduationCap, Briefcase, Code, Camera } from 'lucide-react';

const ResumeBuilder: React.FC = () => {
    const navigate = useNavigate();
    const [resume, setResume] = useState<Resume | null>(null);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState('personal');
    const [templates, setTemplates] = useState<ResumeTemplate[]>([]);
    const [showPreview, setShowPreview] = useState(false);
    
    // Mock user ID - in real app, this would come from auth context
    const userId = 'user123';

    // Initialize resume data
    useEffect(() => {
        initializeResume();
        loadTemplates();
    }, []);

    const initializeResume = () => {
        const initialResume: Resume = {
            userId,
            personalInfo: {
                fullName: '',
                email: '',
                phone: '',
                address: '',
                linkedin: '',
                github: '',
                portfolio: '',
                summary: ''
            },
            education: [{
                school: '',
                degree: '',
                field: '',
                year: '',
                gpa: '',
                honors: '',
                location: '',
                startDate: '',
                endDate: ''
            }],
            academicDetails: {
                coursework: [],
                projects: [],
                publications: [],
                certifications: [],
                achievements: []
            },
            experience: [{
                company: '',
                role: '',
                location: '',
                duration: '',
                startDate: '',
                endDate: '',
                description: '',
                achievements: [],
                technologies: []
            }],
            skills: {
                technical: [],
                languages: [],
                soft: []
            },
            templates: {
                selectedTemplate: 'modern',
                customizations: {
                    primaryColor: '#2563eb',
                    fontSize: 'medium',
                    fontFamily: 'Inter'
                }
            }
        };
        setResume(initialResume);
    };

    const loadTemplates = async () => {
        try {
            const templateData = await resumeApiService.getTemplates();
            setTemplates(templateData);
        } catch (err) {
            console.warn('Failed to load templates:', err);
            // Fallback templates
            setTemplates([
                { id: 'modern', name: 'Modern', preview: '/templates/modern-preview.png', description: 'Clean and professional design' },
                { id: 'classic', name: 'Classic', preview: '/templates/classic-preview.png', description: 'Traditional and formal layout' },
                { id: 'creative', name: 'Creative', preview: '/templates/creative-preview.png', description: 'Unique and eye-catching design' }
            ]);
        }
    };

    const updateResume = (updates: Partial<Resume>) => {
        setResume(prev => prev ? { ...prev, ...updates } : null);
    };

    const updatePersonalInfo = (updates: Partial<PersonalInfo>) => {
        if (resume) {
            updateResume({
                personalInfo: { ...resume.personalInfo, ...updates }
            });
        }
    };

    const updateEducation = (index: number, updates: Partial<Education>) => {
        if (resume) {
            const newEducation = [...resume.education];
            newEducation[index] = { ...newEducation[index], ...updates };
            updateResume({ education: newEducation });
        }
    };

    const addEducation = () => {
        if (resume) {
            updateResume({
                education: [...resume.education, {
                    school: '',
                    degree: '',
                    field: '',
                    year: '',
                    gpa: '',
                    honors: '',
                    location: '',
                    startDate: '',
                    endDate: ''
                }]
            });
        }
    };

    const removeEducation = (index: number) => {
        if (resume && resume.education.length > 1) {
            const newEducation = resume.education.filter((_, i) => i !== index);
            updateResume({ education: newEducation });
        }
    };

    const updateExperience = (index: number, updates: Partial<Experience>) => {
        if (resume) {
            const newExperience = [...resume.experience];
            newExperience[index] = { ...newExperience[index], ...updates };
            updateResume({ experience: newExperience });
        }
    };

    const addExperience = () => {
        if (resume) {
            updateResume({
                experience: [...resume.experience, {
                    company: '',
                    role: '',
                    location: '',
                    duration: '',
                    startDate: '',
                    endDate: '',
                    description: '',
                    achievements: [],
                    technologies: []
                }]
            });
        }
    };

    const removeExperience = (index: number) => {
        if (resume && resume.experience.length > 1) {
            const newExperience = resume.experience.filter((_, i) => i !== index);
            updateResume({ experience: newExperience });
        }
    };

    const updateSkills = (updates: Partial<Skills>) => {
        if (resume) {
            updateResume({
                skills: { ...resume.skills, ...updates }
            });
        }
    };

    const addArrayItem = (array: string[], newItem: string, setter: (items: string[]) => void) => {
        if (newItem.trim()) {
            setter([...array, newItem.trim()]);
        }
    };

    const removeArrayItem = (array: string[], index: number, setter: (items: string[]) => void) => {
        setter(array.filter((_, i) => i !== index));
    };

    const handleSave = async () => {
        if (!resume) return;
        
        try {
            setSaving(true);
            setError(null);
            
            if (resume._id) {
                await resumeApiService.updateResume(resume._id, resume);
            } else {
                const savedResume = await resumeApiService.createResume(resume);
                setResume(savedResume);
            }
            
            alert('Resume saved successfully!');
        } catch (err) {
            setError('Failed to save resume. Please try again.');
            console.error('Error saving resume:', err);
        } finally {
            setSaving(false);
        }
    };

    const handleGeneratePDF = async () => {
        if (!resume || !resume._id) {
            alert('Please save your resume first before generating PDF.');
            return;
        }
        
        try {
            setLoading(true);
            const pdfBlob = await resumeApiService.generatePDF(resume._id, resume.templates.selectedTemplate);
            
            // Create download link
            const url = window.URL.createObjectURL(pdfBlob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${resume.personalInfo.fullName || 'resume'}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (err) {
            setError('Failed to generate PDF. Please try again.');
            console.error('Error generating PDF:', err);
        } finally {
            setLoading(false);
        }
    };

    const handlePreview = async () => {
        if (!resume || !resume._id) {
            alert('Please save your resume first before previewing.');
            return;
        }
        
        try {
            setLoading(true);
            const previewHtml = await resumeApiService.previewResume(resume._id, resume.templates.selectedTemplate);
            setShowPreview(true);
            // In a real app, you'd open this in a modal or new window
            console.log('Preview HTML:', previewHtml);
        } catch (err) {
            setError('Failed to generate preview. Please try again.');
            console.error('Error generating preview:', err);
        } finally {
            setLoading(false);
        }
    };

    const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !resume) return;
        
        try {
            setLoading(true);
            const result = await resumeApiService.uploadProfilePhoto(file, userId);
            updatePersonalInfo({ profilePhoto: result.url });
        } catch (err) {
            setError('Failed to upload photo. Please try again.');
            console.error('Error uploading photo:', err);
        } finally {
            setLoading(false);
        }
    };

    if (!resume) {
        return (
            <div className="flex items-center justify-center min-h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header with Actions */}
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900">Resume Builder</h1>
                <div className="flex space-x-3">
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                    >
                        <Save className="h-4 w-4" />
                        <span>{saving ? 'Saving...' : 'Save'}</span>
                    </button>
                    <button
                        onClick={handlePreview}
                        disabled={loading}
                        className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                        <Eye className="h-4 w-4" />
                        <span>Preview</span>
                    </button>
                    <button
                        onClick={handleGeneratePDF}
                        disabled={loading || !resume._id}
                        className="flex items-center space-x-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                        <Download className="h-4 w-4" />
                        <span>Download PDF</span>
                    </button>
                </div>
            </div>

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    {error}
                </div>
            )}

            {/* Navigation Tabs */}
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8">
                    {[
                        { id: 'personal', label: 'Personal Info', icon: User },
                        { id: 'education', label: 'Education', icon: GraduationCap },
                        { id: 'experience', label: 'Experience', icon: Briefcase },
                        { id: 'skills', label: 'Skills', icon: Code },
                        { id: 'templates', label: 'Templates', icon: Palette }
                    ].map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            onClick={() => setActiveTab(id)}
                            className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                                activeTab === id
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            <Icon className="h-4 w-4" />
                            <span>{label}</span>
                        </button>
                    ))}
                </nav>
            </div>

            {/* Tab Content */}
            <div className="space-y-6">
                {/* Personal Information Tab */}
                {activeTab === 'personal' && (
                    <Card title="Personal Information">
                        <div className="space-y-6">
                            {/* Profile Photo */}
                            <div className="flex items-center space-x-4">
                                <div className="relative">
                                    {resume.personalInfo.profilePhoto ? (
                                        <img
                                            src={resume.personalInfo.profilePhoto}
                                            alt="Profile"
                                            className="w-20 h-20 rounded-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center">
                                            <Camera className="h-8 w-8 text-gray-400" />
                                        </div>
                                    )}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handlePhotoUpload}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-700">Profile Photo</p>
                                    <p className="text-xs text-gray-500">Click to upload (JPG, PNG)</p>
                                </div>
                            </div>

                            {/* Basic Information */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                                    <input
                                        type="text"
                                        value={resume.personalInfo.fullName}
                                        onChange={(e) => updatePersonalInfo({ fullName: e.target.value })}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                        placeholder="Enter your full name"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                                    <input
                                        type="email"
                                        value={resume.personalInfo.email}
                                        onChange={(e) => updatePersonalInfo({ email: e.target.value })}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                        placeholder="Enter your email"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                                    <input
                                        type="tel"
                                        value={resume.personalInfo.phone || ''}
                                        onChange={(e) => updatePersonalInfo({ phone: e.target.value })}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                        placeholder="Enter your phone number"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                    <input
                                        type="text"
                                        value={resume.personalInfo.address || ''}
                                        onChange={(e) => updatePersonalInfo({ address: e.target.value })}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                        placeholder="Enter your address"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">LinkedIn</label>
                                    <input
                                        type="url"
                                        value={resume.personalInfo.linkedin || ''}
                                        onChange={(e) => updatePersonalInfo({ linkedin: e.target.value })}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                        placeholder="https://linkedin.com/in/yourprofile"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">GitHub</label>
                                    <input
                                        type="url"
                                        value={resume.personalInfo.github || ''}
                                        onChange={(e) => updatePersonalInfo({ github: e.target.value })}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                        placeholder="https://github.com/yourusername"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Portfolio</label>
                                    <input
                                        type="url"
                                        value={resume.personalInfo.portfolio || ''}
                                        onChange={(e) => updatePersonalInfo({ portfolio: e.target.value })}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                        placeholder="https://yourportfolio.com"
                                    />
                                </div>
                            </div>

                            {/* Professional Summary */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Professional Summary</label>
                                <textarea
                                    value={resume.personalInfo.summary || ''}
                                    onChange={(e) => updatePersonalInfo({ summary: e.target.value })}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                    rows={4}
                                    placeholder="Write a brief summary about yourself, your skills, and career objectives..."
                                />
                            </div>
                        </div>
                    </Card>
                )}

                {/* Education Tab */}
                {activeTab === 'education' && (
                    <Card title="Education">
                        <div className="space-y-4">
                            {resume.education.map((edu, index) => (
                                <div key={index} className="p-4 border border-gray-200 rounded-lg">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-lg font-medium text-gray-900">Education {index + 1}</h3>
                                        {resume.education.length > 1 && (
                                            <button
                                                onClick={() => removeEducation(index)}
                                                className="text-red-600 hover:text-red-800"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">School/University</label>
                                            <input
                                                type="text"
                                                value={edu.school || ''}
                                                onChange={(e) => updateEducation(index, { school: e.target.value })}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                                placeholder="Enter school name"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Degree</label>
                                            <input
                                                type="text"
                                                value={edu.degree || ''}
                                                onChange={(e) => updateEducation(index, { degree: e.target.value })}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                                placeholder="e.g., Bachelor of Science"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Field of Study</label>
                                            <input
                                                type="text"
                                                value={edu.field || ''}
                                                onChange={(e) => updateEducation(index, { field: e.target.value })}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                                placeholder="e.g., Computer Science"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">GPA</label>
                                            <input
                                                type="text"
                                                value={edu.gpa || ''}
                                                onChange={(e) => updateEducation(index, { gpa: e.target.value })}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                                placeholder="e.g., 3.8/4.0"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                                            <input
                                                type="text"
                                                value={edu.startDate || ''}
                                                onChange={(e) => updateEducation(index, { startDate: e.target.value })}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                                placeholder="e.g., Sep 2020"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                                            <input
                                                type="text"
                                                value={edu.endDate || ''}
                                                onChange={(e) => updateEducation(index, { endDate: e.target.value })}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                                placeholder="e.g., May 2024 or Present"
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Honors/Awards</label>
                                            <input
                                                type="text"
                                                value={edu.honors || ''}
                                                onChange={(e) => updateEducation(index, { honors: e.target.value })}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                                placeholder="e.g., Magna Cum Laude, Dean's List"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                            <button
                                onClick={addEducation}
                                className="flex items-center space-x-2 px-4 py-2 border border-dashed border-gray-300 rounded-lg text-gray-600 hover:text-gray-800 hover:border-gray-400"
                            >
                                <Plus className="h-4 w-4" />
                                <span>Add Education</span>
                            </button>
                        </div>
                    </Card>
                )}

                {/* Experience Tab */}
                {activeTab === 'experience' && (
                    <Card title="Work Experience">
                        <div className="space-y-4">
                            {resume.experience.map((exp, index) => (
                                <div key={index} className="p-4 border border-gray-200 rounded-lg">
                                    <div className="flex justify-between items-center mb-4">
                                        <h3 className="text-lg font-medium text-gray-900">Experience {index + 1}</h3>
                                        {resume.experience.length > 1 && (
                                            <button
                                                onClick={() => removeExperience(index)}
                                                className="text-red-600 hover:text-red-800"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                                            <input
                                                type="text"
                                                value={exp.company || ''}
                                                onChange={(e) => updateExperience(index, { company: e.target.value })}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                                placeholder="Enter company name"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Job Title</label>
                                            <input
                                                type="text"
                                                value={exp.role || ''}
                                                onChange={(e) => updateExperience(index, { role: e.target.value })}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                                placeholder="Enter job title"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                                            <input
                                                type="text"
                                                value={exp.location || ''}
                                                onChange={(e) => updateExperience(index, { location: e.target.value })}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                                placeholder="e.g., New York, NY"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                                            <input
                                                type="text"
                                                value={exp.duration || ''}
                                                onChange={(e) => updateExperience(index, { duration: e.target.value })}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                                placeholder="e.g., Jan 2022 - Present"
                                            />
                                        </div>
                                    </div>
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                        <textarea
                                            value={exp.description || ''}
                                            onChange={(e) => updateExperience(index, { description: e.target.value })}
                                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                            rows={3}
                                            placeholder="Describe your responsibilities and achievements..."
                                        />
                                    </div>
                                </div>
                            ))}
                            <button
                                onClick={addExperience}
                                className="flex items-center space-x-2 px-4 py-2 border border-dashed border-gray-300 rounded-lg text-gray-600 hover:text-gray-800 hover:border-gray-400"
                            >
                                <Plus className="h-4 w-4" />
                                <span>Add Experience</span>
                            </button>
                        </div>
                    </Card>
                )}

                {/* Skills Tab */}
                {activeTab === 'skills' && (
                    <Card title="Skills">
                        <div className="space-y-6">
                            {/* Technical Skills */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Technical Skills</label>
                                <div className="flex flex-wrap gap-2 mb-2">
                                    {(resume.skills.technical || []).map((skill, index) => (
                                        <span
                                            key={index}
                                            className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
                                        >
                                            {skill}
                                            <button
                                                onClick={() => removeArrayItem(
                                                    resume.skills.technical || [],
                                                    index,
                                                    (items) => updateSkills({ technical: items })
                                                )}
                                                className="ml-2 text-blue-600 hover:text-blue-800"
                                            >
                                                ×
                                            </button>
                                        </span>
                                    ))}
                                </div>
                                <div className="flex">
                                    <input
                                        type="text"
                                        placeholder="Add technical skill"
                                        className="flex-1 p-3 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                        onKeyPress={(e) => {
                                            if (e.key === 'Enter') {
                                                addArrayItem(
                                                    resume.skills.technical || [],
                                                    e.currentTarget.value,
                                                    (items) => updateSkills({ technical: items })
                                                );
                                                e.currentTarget.value = '';
                                            }
                                        }}
                                    />
                                    <button
                                        onClick={(e) => {
                                            const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                                            addArrayItem(
                                                resume.skills.technical || [],
                                                input.value,
                                                (items) => updateSkills({ technical: items })
                                            );
                                            input.value = '';
                                        }}
                                        className="px-4 py-3 bg-primary text-white rounded-r-lg hover:bg-blue-700"
                                    >
                                        Add
                                    </button>
                                </div>
                            </div>

                            {/* Soft Skills */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Soft Skills</label>
                                <div className="flex flex-wrap gap-2 mb-2">
                                    {(resume.skills.soft || []).map((skill, index) => (
                                        <span
                                            key={index}
                                            className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800"
                                        >
                                            {skill}
                                            <button
                                                onClick={() => removeArrayItem(
                                                    resume.skills.soft || [],
                                                    index,
                                                    (items) => updateSkills({ soft: items })
                                                )}
                                                className="ml-2 text-green-600 hover:text-green-800"
                                            >
                                                ×
                                            </button>
                                        </span>
                                    ))}
                                </div>
                                <div className="flex">
                                    <input
                                        type="text"
                                        placeholder="Add soft skill"
                                        className="flex-1 p-3 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                        onKeyPress={(e) => {
                                            if (e.key === 'Enter') {
                                                addArrayItem(
                                                    resume.skills.soft || [],
                                                    e.currentTarget.value,
                                                    (items) => updateSkills({ soft: items })
                                                );
                                                e.currentTarget.value = '';
                                            }
                                        }}
                                    />
                                    <button
                                        onClick={(e) => {
                                            const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                                            addArrayItem(
                                                resume.skills.soft || [],
                                                input.value,
                                                (items) => updateSkills({ soft: items })
                                            );
                                            input.value = '';
                                        }}
                                        className="px-4 py-3 bg-primary text-white rounded-r-lg hover:bg-blue-700"
                                    >
                                        Add
                                    </button>
                                </div>
                            </div>
                        </div>
                    </Card>
                )}

                {/* Templates Tab */}
                {activeTab === 'templates' && (
                    <Card title="Resume Templates">
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {templates.map((template) => (
                                    <div
                                        key={template.id}
                                        className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                                            resume.templates.selectedTemplate === template.id
                                                ? 'border-primary bg-blue-50'
                                                : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                        onClick={() => updateResume({
                                            templates: {
                                                ...resume.templates,
                                                selectedTemplate: template.id
                                            }
                                        })}
                                    >
                                        <div className="aspect-[3/4] bg-gray-100 rounded-lg mb-3 flex items-center justify-center">
                                            <FileText className="h-12 w-12 text-gray-400" />
                                        </div>
                                        <h3 className="font-medium text-gray-900">{template.name}</h3>
                                        <p className="text-sm text-gray-500">{template.description}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Customizations */}
                            <div className="border-t pt-6">
                                <h3 className="text-lg font-medium text-gray-900 mb-4">Customize Template</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Primary Color</label>
                                        <input
                                            type="color"
                                            value={resume.templates.customizations?.primaryColor || '#2563eb'}
                                            onChange={(e) => updateResume({
                                                templates: {
                                                    ...resume.templates,
                                                    customizations: {
                                                        ...resume.templates.customizations,
                                                        primaryColor: e.target.value
                                                    }
                                                }
                                            })}
                                            className="w-full h-10 border border-gray-300 rounded-lg"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Font Size</label>
                                        <select
                                            value={resume.templates.customizations?.fontSize || 'medium'}
                                            onChange={(e) => updateResume({
                                                templates: {
                                                    ...resume.templates,
                                                    customizations: {
                                                        ...resume.templates.customizations,
                                                        fontSize: e.target.value
                                                    }
                                                }
                                            })}
                                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                        >
                                            <option value="small">Small</option>
                                            <option value="medium">Medium</option>
                                            <option value="large">Large</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Font Family</label>
                                        <select
                                            value={resume.templates.customizations?.fontFamily || 'Inter'}
                                            onChange={(e) => updateResume({
                                                templates: {
                                                    ...resume.templates,
                                                    customizations: {
                                                        ...resume.templates.customizations,
                                                        fontFamily: e.target.value
                                                    }
                                                }
                                            })}
                                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                        >
                                            <option value="Inter">Inter</option>
                                            <option value="Arial">Arial</option>
                                            <option value="Times New Roman">Times New Roman</option>
                                            <option value="Georgia">Georgia</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Card>
                )}
            </div>
        </div>
    );
};

export default ResumeBuilder;
