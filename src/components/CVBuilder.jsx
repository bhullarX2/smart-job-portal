import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import html2canvas from 'html2canvas';

const CVBuilder = ({ user, onProfileUpdated }) => {
  // Enhanced CV Data Structure with complete information
  const [cvData, setCvData] = useState({
    personalInfo: {
      fullName: user?.fullName || '',
      title: user?.title || user?.profile?.title || 'Professional',
      email: user?.email || '',
      phone: user?.phone || '',
      location: user?.location || user?.profile?.location || '',
      linkedin: user?.linkedin || user?.profile?.linkedin || '',
      github: user?.github || user?.profile?.github || '',
      portfolio: user?.portfolio || user?.profile?.portfolio || '',
      summary: user?.bio || user?.profile?.bio || ''
    },
    education: user?.educationHistory || user?.education || [],
    skills: user?.skills || user?.profile?.skills || [],
    experience: user?.experience || user?.jobExperience || [],
    certifications: user?.certifications || [],
    projects: user?.projects || [],
    achievements: user?.achievements || [],
    hobbies: user?.hobbies || [],
    languages: user?.languages || [],
    volunteerWork: user?.volunteerWork || []
  });

  // Normalize any value into a printable string for jsPDF
  const toText = (value) => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value;
    if (Array.isArray(value)) return value.map(v => toText(v)).join(', ');
    if (typeof value === 'object') {
      return value.name || value.title || value.label || JSON.stringify(value);
    }
    return String(value);
  };

  // Update cvData when user prop changes
  useEffect(() => {
    if (user) {
      setCvData({
        personalInfo: {
          fullName: user.fullName || '',
          title: user.title || user.profile?.title || 'Professional',
          email: user.email || '',
          phone: user.phone || '',
          location: user.location || user.profile?.location || '',
          linkedin: user.linkedin || user.profile?.linkedin || '',
          github: user.github || user.profile?.github || '',
          portfolio: user.portfolio || user.profile?.portfolio || '',
          summary: user.bio || user.profile?.bio || ''
        },
        education: user.educationHistory || user.education || [],
        skills: user.skills || user.profile?.skills || [],
        experience: user.experience || user.jobExperience || [],
        certifications: user.certifications || [],
        projects: user.projects || [],
        achievements: user.achievements || [],
        hobbies: user.hobbies || [],
        languages: user.languages || [],
        volunteerWork: user.volunteerWork || []
      });
    }
  }, [user]);

  const [activeSection, setActiveSection] = useState('personalInfo');
  const [isEditing, setIsEditing] = useState(false);

  // New item states
  const [newEducation, setNewEducation] = useState({
    degree: '',
    institution: '',
    year: '',
    gpa: '',
    description: ''
  });

  const [newSkill, setNewSkill] = useState({
    name: '',
    level: 'Intermediate'
  });

  const [newExperience, setNewExperience] = useState({
    title: '',
    company: '',
    duration: '',
    description: ''
  });

  const [newCertification, setNewCertification] = useState({
    name: '',
    issuer: '',
    date: '',
    description: ''
  });

  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    technologies: '',
    link: ''
  });

  const [newAchievement, setNewAchievement] = useState({
    title: '',
    description: '',
    date: ''
  });

  const [newHobby, setNewHobby] = useState({
    name: '',
    description: ''
  });

  const [newLanguage, setNewLanguage] = useState({
    language: '',
    proficiency: 'Intermediate'
  });

  const [newVolunteerWork, setNewVolunteerWork] = useState({
    role: '',
    organization: '',
    duration: '',
    description: ''
  });

  // Template System
  const templates = {
    modern: {
      name: 'Modern Professional',
      description: 'Clean, modern design with emphasis on skills and experience',
      sections: ['header', 'summary', 'experience', 'education', 'skills', 'projects'],
      styling: {
        primaryColor: '#2563eb',
        secondaryColor: '#64748b',
        fontFamily: 'Arial',
        spacing: 'comfortable'
      }
    },
    classic: {
      name: 'Classic Traditional',
      description: 'Traditional format preferred by conservative industries',
      sections: ['header', 'summary', 'experience', 'education', 'skills'],
      styling: {
        primaryColor: '#000000',
        secondaryColor: '#374151',
        fontFamily: 'Times New Roman',
        spacing: 'compact'
      }
    },
    creative: {
      name: 'Creative Portfolio',
      description: 'Modern design with visual elements for creative roles',
      sections: ['header', 'summary', 'experience', 'projects', 'skills', 'education'],
      styling: {
        primaryColor: '#7c3aed',
        secondaryColor: '#6b7280',
        fontFamily: 'Helvetica',
        spacing: 'generous'
      }
    },
    minimal: {
      name: 'Minimal ATS',
      description: 'Optimized for ATS systems with maximum readability',
      sections: ['header', 'summary', 'experience', 'education', 'skills'],
      styling: {
        primaryColor: '#000000',
        secondaryColor: '#4b5563',
        fontFamily: 'Arial',
        spacing: 'standard'
      }
    }
  };

  const [selectedTemplate, setSelectedTemplate] = useState('modern');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);

  // CV Analytics System
  const cvAnalytics = {
    // Calculate ATS score
    calculateATSScore: (cvData) => {
      let score = 0;
      let maxScore = 100;
      
      // Personal info completeness (20 points)
      const personalInfoFields = ['fullName', 'email', 'phone', 'location'];
      const personalInfoScore = personalInfoFields.filter(field => cvData.personalInfo[field]).length * 5;
      score += personalInfoScore;
      
      // Summary presence (10 points)
      if (cvData.personalInfo.summary && cvData.personalInfo.summary.length > 50) {
        score += 10;
      }
      
      // Experience completeness (25 points)
      if (cvData.experience && cvData.experience.length > 0) {
        score += Math.min(25, cvData.experience.length * 8);
      }
      
      // Education completeness (15 points)
      if (cvData.education && cvData.education.length > 0) {
        score += Math.min(15, cvData.education.length * 7);
      }
      
      // Skills presence (20 points)
      if (cvData.skills && cvData.skills.length > 0) {
        score += Math.min(20, cvData.skills.length * 2);
      }
      
      // Projects presence (10 points)
      if (cvData.projects && cvData.projects.length > 0) {
        score += Math.min(10, cvData.projects.length * 5);
      }
      
      return Math.min(100, score);
    },
    
    // Calculate keyword density
    calculateKeywordDensity: (cvData) => {
      const allText = [
        cvData.personalInfo.summary,
        ...cvData.experience.map(exp => exp.description),
        ...cvData.projects.map(proj => proj.description),
        ...cvData.skills.map(skill => typeof skill === 'string' ? skill : skill.name)
      ].join(' ').toLowerCase();
      
      const commonKeywords = [
        'javascript', 'react', 'node.js', 'python', 'java', 'sql',
        'html', 'css', 'typescript', 'angular', 'vue.js', 'express.js',
        'mongodb', 'postgresql', 'mysql', 'aws', 'docker', 'kubernetes',
        'git', 'github', 'agile', 'scrum', 'devops', 'ci/cd',
        'rest api', 'graphql', 'microservices', 'machine learning', 'ai'
      ];
      
      const keywordCounts = {};
      commonKeywords.forEach(keyword => {
        const regex = new RegExp(keyword, 'gi');
        const matches = allText.match(regex);
        keywordCounts[keyword] = matches ? matches.length : 0;
      });
      
      return keywordCounts;
    },
    
    // Calculate readability score (Flesch-Kincaid)
    calculateReadabilityScore: (cvData) => {
      const allText = [
        cvData.personalInfo.summary,
        ...cvData.experience.map(exp => exp.description),
        ...cvData.projects.map(proj => proj.description)
      ].join(' ');
      
      const sentences = allText.split(/[.!?]+/).filter(s => s.trim().length > 0);
      const words = allText.split(/\s+/).filter(w => w.length > 0);
      const syllables = words.reduce((count, word) => {
        return count + Math.max(1, word.toLowerCase().replace(/[^a-z]/g, '').replace(/[^aeiouy]+/g, '').length);
      }, 0);
      
      if (sentences.length === 0 || words.length === 0) return 0;
      
      const score = 206.835 - (1.015 * (words.length / sentences.length)) - (84.6 * (syllables / words.length));
      return Math.max(0, Math.min(100, score));
    }
  };

  // Smart Content Suggestions
  const contentSuggestions = {
    skills: [
      'JavaScript', 'React', 'Node.js', 'Python', 'Java', 'SQL',
      'HTML', 'CSS', 'TypeScript', 'Angular', 'Vue.js', 'Express.js',
      'MongoDB', 'PostgreSQL', 'MySQL', 'AWS', 'Docker', 'Kubernetes',
      'Git', 'GitHub', 'Agile', 'Scrum', 'DevOps', 'CI/CD',
      'REST API', 'GraphQL', 'Microservices', 'Machine Learning', 'AI'
    ],
    achievements: [
      'Increased team productivity by 25% through process optimization',
      'Led a team of 5 developers to deliver project 2 weeks ahead of schedule',
      'Reduced system downtime by 40% through improved monitoring',
      'Implemented new feature that increased user engagement by 30%',
      'Mentored 3 junior developers, improving their skills and productivity',
      'Optimized database queries, reducing response time by 50%'
    ],
    summaryTemplates: [
      'Experienced software developer with X years of expertise in [technologies]. Passionate about creating efficient, scalable solutions and leading technical teams to deliver high-quality products.',
      'Results-driven professional with strong background in [field]. Proven track record of [achievements] and expertise in [key skills].',
      'Dedicated [role] with X years of experience in [industry]. Skilled in [technologies] with a focus on [specialization].'
    ]
  };

  // ATS Optimization System
  const atsOptimization = {
    // Extract keywords from job description
    extractKeywords: (jobDescription) => {
      const commonKeywords = [
        'JavaScript', 'React', 'Node.js', 'Python', 'Java', 'SQL',
        'Project Management', 'Leadership', 'Communication', 'Problem Solving',
        'HTML', 'CSS', 'TypeScript', 'Angular', 'Vue.js', 'Express.js',
        'MongoDB', 'PostgreSQL', 'MySQL', 'AWS', 'Docker', 'Kubernetes',
        'Git', 'GitHub', 'Agile', 'Scrum', 'DevOps', 'CI/CD',
        'REST API', 'GraphQL', 'Microservices', 'Machine Learning', 'AI',
        'Data Analysis', 'Business Intelligence', 'Tableau', 'Power BI'
      ];
      
      if (!jobDescription) return [];
      
      return commonKeywords.filter(keyword => 
        jobDescription.toLowerCase().includes(keyword.toLowerCase())
      );
    },
    
    // Optimize content for ATS
    optimizeContent: (cvData, targetKeywords) => {
      return {
        ...cvData,
        skills: [...cvData.skills, ...targetKeywords.filter(k => !cvData.skills.includes(k))],
        summary: enhanceSummaryWithKeywords(cvData.personalInfo.summary, targetKeywords)
      };
    },
    
    // Ensure ATS compatibility
    ensureATSCompatibility: (doc) => {
      // Use standard fonts
      doc.setFont('Arial', 'normal');
      
      // Avoid graphics and images
      // Use standard section headers
      // Ensure proper text hierarchy
      // Use standard date formats
    }
  };

  // Smart keyword integration
  const enhanceSummaryWithKeywords = (summary, keywords) => {
    if (!summary) return '';
    
    let enhancedSummary = summary;
    
    keywords.forEach(keyword => {
      if (!enhancedSummary.toLowerCase().includes(keyword.toLowerCase())) {
        enhancedSummary += ` Experienced in ${keyword}.`;
      }
    });
    
    return enhancedSummary;
  };

  // Generate plain text version for ATS systems
  const generatePlainText = (cvData) => {
    let text = '';
    
    text += `${cvData.personalInfo.fullName}\n`;
    text += `${cvData.personalInfo.email} | ${cvData.personalInfo.phone} | ${cvData.personalInfo.location}\n\n`;
    
    text += 'PROFESSIONAL SUMMARY\n';
    text += `${cvData.personalInfo.summary}\n\n`;
    
    text += 'EXPERIENCE\n';
    cvData.experience.forEach(exp => {
      text += `${exp.title} at ${exp.company}\n`;
      text += `${exp.duration}\n`;
      text += `${exp.description}\n\n`;
    });
    
    text += 'EDUCATION\n';
    cvData.education.forEach(edu => {
      text += `${edu.degree} from ${edu.institution}\n`;
      text += `${edu.year} - GPA: ${edu.gpa}\n\n`;
    });
    
    text += 'SKILLS\n';
    const skillsText = cvData.skills.map(skill => {
      if (typeof skill === 'string') return skill;
      return skill.name + (skill.level ? ` (${skill.level})` : '');
    }).join(', ');
    text += skillsText;
    
    return text;
  };

  // Generate plain text CV for download
  const generatePlainTextCV = () => {
    try {
      const text = generatePlainText(cvData);
      const blob = new Blob([text], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${cvData.personalInfo.fullName || 'CV'}_ATS.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      console.log('Plain text CV downloaded successfully!');
    } catch (error) {
      console.error('Error generating plain text CV:', error);
      alert('Failed to generate plain text CV. Please try again.');
    }
  };

  // Generate Word document (simulated with HTML)
  const generateWordDocument = () => {
    try {
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>${cvData.personalInfo.fullName} - CV</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; }
            h1 { color: #2563eb; font-size: 28px; margin-bottom: 20px; }
            h2 { color: #2563eb; font-size: 18px; margin-top: 30px; margin-bottom: 10px; }
            .contact-info { margin-bottom: 20px; }
            .section { margin-bottom: 25px; }
            .item { margin-bottom: 15px; }
            .item-title { font-weight: bold; font-size: 16px; }
            .item-subtitle { color: #666; margin-bottom: 5px; }
            .skills { display: flex; flex-wrap: wrap; gap: 10px; }
            .skill { background: #f3f4f6; padding: 5px 10px; border-radius: 15px; }
          </style>
        </head>
        <body>
          <h1>${cvData.personalInfo.fullName || 'Your Name'}</h1>
          
          <div class="contact-info">
            <p>${cvData.personalInfo.email || ''} | ${cvData.personalInfo.phone || ''} | ${cvData.personalInfo.location || ''}</p>
            ${cvData.personalInfo.linkedin ? `<p>LinkedIn: ${cvData.personalInfo.linkedin}</p>` : ''}
            ${cvData.personalInfo.github ? `<p>GitHub: ${cvData.personalInfo.github}</p>` : ''}
            ${cvData.personalInfo.portfolio ? `<p>Portfolio: ${cvData.personalInfo.portfolio}</p>` : ''}
          </div>

          ${cvData.personalInfo.summary ? `
          <div class="section">
            <h2>Professional Summary</h2>
            <p>${cvData.personalInfo.summary}</p>
          </div>
          ` : ''}

          ${cvData.experience && cvData.experience.length > 0 ? `
          <div class="section">
            <h2>Professional Experience</h2>
            ${cvData.experience.map(exp => `
              <div class="item">
                <div class="item-title">${exp.title || 'Job Title'}</div>
                <div class="item-subtitle">${exp.company || 'Company'} | ${exp.duration || ''}</div>
                <p>${exp.description || ''}</p>
              </div>
            `).join('')}
          </div>
          ` : ''}

          ${cvData.education && cvData.education.length > 0 ? `
          <div class="section">
            <h2>Education</h2>
            ${cvData.education.map(edu => `
              <div class="item">
                <div class="item-title">${edu.degree || 'Degree'}</div>
                <div class="item-subtitle">${edu.institution || 'Institution'} | ${edu.year || ''} ${edu.gpa ? `| GPA: ${edu.gpa}` : ''}</div>
                ${edu.description ? `<p>${edu.description}</p>` : ''}
              </div>
            `).join('')}
          </div>
          ` : ''}

          ${cvData.skills && cvData.skills.length > 0 ? `
          <div class="section">
            <h2>Skills</h2>
            <div class="skills">
              ${cvData.skills.map(skill => {
                const skillName = typeof skill === 'string' ? skill : skill.name;
                const skillLevel = typeof skill === 'string' ? '' : (skill.level ? ` (${skill.level})` : '');
                return `<span class="skill">${skillName}${skillLevel}</span>`;
              }).join('')}
            </div>
          </div>
          ` : ''}

          ${cvData.projects && cvData.projects.length > 0 ? `
          <div class="section">
            <h2>Projects</h2>
            ${cvData.projects.map(project => `
              <div class="item">
                <div class="item-title">${project.name || 'Project Name'}</div>
                ${project.technologies ? `<div class="item-subtitle">Technologies: ${project.technologies}</div>` : ''}
                <p>${project.description || ''}</p>
              </div>
            `).join('')}
          </div>
          ` : ''}

          ${cvData.certifications && cvData.certifications.length > 0 ? `
          <div class="section">
            <h2>Certifications</h2>
            ${cvData.certifications.map(cert => `
              <div class="item">
                <div class="item-title">${cert.name || 'Certification Name'}</div>
                <div class="item-subtitle">${cert.issuer || 'Issuing Organization'} | ${cert.date || ''}</div>
                ${cert.description ? `<p>${cert.description}</p>` : ''}
              </div>
            `).join('')}
          </div>
          ` : ''}
        </body>
        </html>
      `;

      const blob = new Blob([htmlContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${cvData.personalInfo.fullName || 'CV'}_Word.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      console.log('Word document (HTML) downloaded successfully!');
    } catch (error) {
      console.error('Error generating Word document:', error);
      alert('Failed to generate Word document. Please try again.');
    }
  };

  const handlePersonalInfoChange = (field, value) => {
    setCvData(prev => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        [field]: value
      }
    }));
  };

  const addEducation = () => {
    if (newEducation.degree && newEducation.institution) {
      setCvData(prev => ({
        ...prev,
        education: [...prev.education, { ...newEducation, id: Date.now() }]
      }));
      setNewEducation({ degree: '', institution: '', year: '', gpa: '', description: '' });
    }
  };

  const addSkill = () => {
    if (newSkill.name) {
      setCvData(prev => ({
        ...prev,
        skills: [...prev.skills, { ...newSkill, id: Date.now() }]
      }));
      setNewSkill({ name: '', level: 'Intermediate' });
    }
  };

  const addExperience = () => {
    if (newExperience.title && newExperience.company) {
      setCvData(prev => ({
        ...prev,
        experience: [...prev.experience, { ...newExperience, id: Date.now() }]
      }));
      setNewExperience({ title: '', company: '', duration: '', description: '' });
    }
  };

  const addCertification = () => {
    if (newCertification.name && newCertification.issuer) {
      setCvData(prev => ({
        ...prev,
        certifications: [...prev.certifications, { ...newCertification, id: Date.now() }]
      }));
      setNewCertification({ name: '', issuer: '', date: '', description: '' });
    }
  };

  const addProject = () => {
    if (newProject.name && newProject.description) {
      setCvData(prev => ({
        ...prev,
        projects: [...prev.projects, { ...newProject, id: Date.now() }]
      }));
      setNewProject({ name: '', description: '', technologies: '', link: '' });
    }
  };

  const addAchievement = () => {
    if (newAchievement.title && newAchievement.description) {
      setCvData(prev => ({
        ...prev,
        achievements: [...prev.achievements, { ...newAchievement, id: Date.now() }]
      }));
      setNewAchievement({ title: '', description: '', date: '' });
    }
  };

  const addHobby = () => {
    if (newHobby.name) {
      setCvData(prev => ({
        ...prev,
        hobbies: [...prev.hobbies, { ...newHobby, id: Date.now() }]
      }));
      setNewHobby({ name: '', description: '' });
    }
  };

  const addLanguage = () => {
    if (newLanguage.language) {
      setCvData(prev => ({
        ...prev,
        languages: [...prev.languages, { ...newLanguage, id: Date.now() }]
      }));
      setNewLanguage({ language: '', proficiency: 'Intermediate' });
    }
  };

  const addVolunteerWork = () => {
    if (newVolunteerWork.role && newVolunteerWork.organization) {
      setCvData(prev => ({
        ...prev,
        volunteerWork: [...prev.volunteerWork, { ...newVolunteerWork, id: Date.now() }]
      }));
      setNewVolunteerWork({ role: '', organization: '', duration: '', description: '' });
    }
  };

  const removeItem = (section, id) => {
    setCvData(prev => ({
      ...prev,
      [section]: prev[section].filter(item => item.id !== id)
    }));
  };

  // Enhanced PDF Generation with Modern Professional Design
  const generatePDF = () => {
    try {
      console.log('Starting modern professional PDF generation');
      console.log('CV Data for modern PDF:', cvData);
      
      // Create PDF with proper metadata
      const doc = new jsPDF();
      
      // Set document properties
      doc.setProperties({
        title: `${cvData.personalInfo.fullName} - Professional CV`,
        subject: 'Professional CV',
        author: cvData.personalInfo.fullName,
        creator: 'Job Portal CV Builder'
      });
      
      // Set margins and page dimensions
      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;
      const margin = 25;
      const contentWidth = pageWidth - (2 * margin);
      
      let yPosition = 35;
      let currentPage = 1;
      
      // Modern Header Section with Name and Contact Info
      yPosition = generateModernHeader(doc, cvData, yPosition, margin, contentWidth, pageHeight);
      
      // Professional Summary
      if (cvData.personalInfo.summary) {
        yPosition = generateModernSummary(doc, cvData, yPosition, margin, contentWidth, pageHeight, currentPage);
        if (yPosition > pageHeight - 50) {
          doc.addPage();
          currentPage++;
          yPosition = 35;
        }
      }
      
      // Professional Experience
      if (cvData.experience && cvData.experience.length > 0) {
        yPosition = generateModernExperience(doc, cvData, yPosition, margin, contentWidth, pageHeight, currentPage);
        if (yPosition > pageHeight - 50) {
          doc.addPage();
          currentPage++;
          yPosition = 35;
        }
      }
      
      // Education
      if (cvData.education && cvData.education.length > 0) {
        yPosition = generateModernEducation(doc, cvData, yPosition, margin, contentWidth, pageHeight, currentPage);
        if (yPosition > pageHeight - 50) {
          doc.addPage();
          currentPage++;
          yPosition = 35;
        }
      }
      
      // Skills
      if (cvData.skills && cvData.skills.length > 0) {
        yPosition = generateModernSkills(doc, cvData, yPosition, margin, contentWidth, pageHeight, currentPage);
        if (yPosition > pageHeight - 50) {
          doc.addPage();
          currentPage++;
          yPosition = 35;
        }
      }
      
      // Projects
      if (cvData.projects && cvData.projects.length > 0) {
        yPosition = generateModernProjects(doc, cvData, yPosition, margin, contentWidth, pageHeight, currentPage);
        if (yPosition > pageHeight - 50) {
          doc.addPage();
          currentPage++;
          yPosition = 35;
        }
      }
      
      // Languages
      if (cvData.languages && cvData.languages.length > 0) {
        yPosition = generateModernLanguages(doc, cvData, yPosition, margin, contentWidth, pageHeight, currentPage);
        if (yPosition > pageHeight - 50) {
          doc.addPage();
          currentPage++;
          yPosition = 35;
        }
      }
      
      // Certifications
      if (cvData.certifications && cvData.certifications.length > 0) {
        yPosition = generateModernCertifications(doc, cvData, yPosition, margin, contentWidth, pageHeight, currentPage);
        if (yPosition > pageHeight - 50) {
          doc.addPage();
          currentPage++;
          yPosition = 35;
        }
      }
      
      // Volunteer Work
      if (cvData.volunteerWork && cvData.volunteerWork.length > 0) {
        yPosition = generateModernVolunteerWork(doc, cvData, yPosition, margin, contentWidth, pageHeight, currentPage);
        if (yPosition > pageHeight - 50) {
          doc.addPage();
          currentPage++;
          yPosition = 35;
        }
      }
      
      // Add footer to each page
      addModernFooter(doc, cvData, pageHeight, margin, contentWidth);
      
      // Generate filename
      const fileName = cvData.personalInfo.fullName 
        ? `${cvData.personalInfo.fullName.replace(/\s+/g, '_')}_Modern_CV.pdf`
        : `Modern_CV.pdf`;
      
      console.log('Attempting to save PDF as:', fileName);
      
      // Save the PDF
      try {
        doc.save(fileName);
        console.log('PDF saved successfully!');
      } catch (saveError) {
        console.error('Error saving PDF:', saveError);
        
        // Fallback: try to open in new window
        try {
          const pdfDataUri = doc.output('datauristring');
          const newWindow = window.open();
          if (newWindow) {
            newWindow.document.write(`
              <html>
                <head><title>CV - ${cvData.personalInfo.fullName || 'User'}</title></head>
                <body style="margin:0; padding:0;">
                  <iframe width="100%" height="100%" src="${pdfDataUri}"></iframe>
                </body>
              </html>
            `);
            newWindow.document.close();
            console.log('PDF opened in new window as fallback');
          } else {
            alert('PDF generated but could not be saved. Please allow popups and try again.');
          }
        } catch (fallbackError) {
          console.error('Fallback also failed:', fallbackError);
          alert('PDF generation failed. Please try again or contact support.');
        }
      }
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('PDF generation failed. Please try again or contact support.');
    }
  };

  // Modern Header Generator with Professional Design
  const generateModernHeader = (doc, cvData, yPosition, margin, contentWidth, pageHeight) => {
    // Background accent bar
    doc.setFillColor(41, 98, 255); // Modern blue
    doc.rect(0, 0, pageWidth, 45, 'F');
    
    // Name - Large and prominent with white text
    doc.setFontSize(32);
    doc.setFont('Arial', 'bold');
    doc.setTextColor(255, 255, 255); // White text
    const name = cvData.personalInfo.fullName || 'Your Name';
    const nameWidth = doc.getTextWidth(name);
    const nameX = (pageWidth - nameWidth) / 2;
    doc.text(name, nameX, 28);
    
    // Reset to normal content area
    yPosition = 60;
    
    // Contact Information - Modern card-style layout
    const contactInfo = [];
    if (cvData.personalInfo.email) contactInfo.push({ icon: '📧', text: cvData.personalInfo.email });
    if (cvData.personalInfo.phone) contactInfo.push({ icon: '📱', text: cvData.personalInfo.phone });
    if (cvData.personalInfo.location) contactInfo.push({ icon: '📍', text: cvData.personalInfo.location });
    
    // Display contact info in a modern grid
    if (contactInfo.length > 0) {
      doc.setFontSize(10);
      doc.setFont('Arial', 'normal');
      doc.setTextColor(75, 85, 99); // Gray text
      
      const itemsPerRow = 2;
      for (let i = 0; i < contactInfo.length; i += itemsPerRow) {
        const row = contactInfo.slice(i, i + itemsPerRow);
        let xPos = margin;
        
        row.forEach((item, index) => {
          const text = `${item.icon} ${item.text}`;
          doc.text(text, xPos, yPosition);
          xPos += contentWidth / itemsPerRow;
        });
        
        yPosition += 8;
      }
      yPosition += 5;
    }
    
    // Professional links with modern styling
    const links = [];
          if (cvData.personalInfo.linkedin) links.push({ icon: '', text: 'LinkedIn', url: cvData.personalInfo.linkedin });
          if (cvData.personalInfo.github) links.push({ icon: '', text: 'GitHub', url: cvData.personalInfo.github });
      if (cvData.personalInfo.portfolio) links.push({ icon: '', text: 'Portfolio', url: cvData.personalInfo.portfolio });
    
    if (links.length > 0) {
      doc.setFontSize(10);
      doc.setTextColor(59, 130, 246); // Blue links
      
      const itemsPerRow = 3;
      for (let i = 0; i < links.length; i += itemsPerRow) {
        const row = links.slice(i, i + itemsPerRow);
        let xPos = margin;
        
        row.forEach((link, index) => {
          const text = `${link.icon} ${link.text}`;
          doc.text(text, xPos, yPosition);
          xPos += contentWidth / itemsPerRow;
        });
        
        yPosition += 8;
      }
      yPosition += 10;
    }
    
    // Modern section separator with accent color
    doc.setDrawColor(41, 98, 255);
    doc.setLineWidth(0.5);
    doc.line(margin, yPosition, margin + contentWidth, yPosition);
    yPosition += 20;
    
    return yPosition;
  };
  
  // Modern Summary Generator
  const generateModernSummary = (doc, cvData, yPosition, margin, contentWidth, pageHeight, currentPage) => {
    // Section header with modern styling
    doc.setFontSize(18);
    doc.setFont('Arial', 'bold');
    doc.setTextColor(41, 98, 255); // Modern blue
    doc.text('📋 Professional Summary', margin, yPosition);
    yPosition += 15;
    
    // Summary content with modern typography
    doc.setFontSize(11);
    doc.setFont('Arial', 'normal');
    doc.setTextColor(55, 65, 81); // Dark gray
    const summaryLines = doc.splitTextToSize(cvData.personalInfo.summary, contentWidth - 10);
    doc.text(summaryLines, margin + 5, yPosition);
    yPosition += summaryLines.length * 6 + 25;
    
    return yPosition;
  };
  
  // Modern Experience Generator
  const generateModernExperience = (doc, cvData, yPosition, margin, contentWidth, pageHeight, currentPage) => {
    // Section header with modern styling
    doc.setFontSize(18);
    doc.setFont('Arial', 'bold');
    doc.setTextColor(41, 98, 255);
          doc.text('Professional Experience', margin, yPosition);
    yPosition += 15;
    
    cvData.experience.forEach((exp, index) => {
      // Check if we need a new page
      if (yPosition > pageHeight - 80) {
        doc.addPage();
        currentPage++;
        yPosition = 35;
      }
      
      // Job title with modern styling
      doc.setFontSize(14);
      doc.setFont('Arial', 'bold');
      doc.setTextColor(17, 24, 39); // Very dark gray
      doc.text(exp.title || 'Job Title', margin, yPosition);
      yPosition += 10;
      
      // Company and duration with accent color
      doc.setFontSize(11);
      doc.setFont('Arial', 'normal');
      doc.setTextColor(41, 98, 255); // Blue accent
      const companyInfo = [exp.company, exp.duration].filter(Boolean).join(' • ');
      doc.text(companyInfo, margin, yPosition);
      yPosition += 8;
      
      // Description with bullet points and modern styling
      if (exp.description) {
        doc.setTextColor(55, 65, 81);
        const bulletPoints = exp.description.split('\n').filter(line => line.trim());
        bulletPoints.forEach((point, pointIndex) => {
          const lines = doc.splitTextToSize(`• ${point}`, contentWidth - 15);
          doc.text(lines, margin + 10, yPosition);
          yPosition += lines.length * 5;
        });
      }
      
      yPosition += 15;
    });
    
    return yPosition;
  };
  
  // Modern Education Generator
  const generateModernEducation = (doc, cvData, yPosition, margin, contentWidth, pageHeight, currentPage) => {
    // Section header with modern styling
    doc.setFontSize(18);
    doc.setFont('Arial', 'bold');
    doc.setTextColor(41, 98, 255);
          doc.text('Education', margin, yPosition);
    yPosition += 15;
    
    cvData.education.forEach((edu, index) => {
      // Check if we need a new page
      if (yPosition > pageHeight - 60) {
        doc.addPage();
        currentPage++;
        yPosition = 35;
      }
      
      // Degree with modern styling
      doc.setFontSize(14);
      doc.setFont('Arial', 'bold');
      doc.setTextColor(17, 24, 39);
      doc.text(edu.degree || 'Degree', margin, yPosition);
      yPosition += 10;
      
      // Institution and year with accent color
      doc.setFontSize(11);
      doc.setFont('Arial', 'normal');
      doc.setTextColor(41, 98, 255);
      const eduInfo = [edu.institution, edu.year, edu.gpa].filter(Boolean).join(' • ');
      doc.text(eduInfo, margin, yPosition);
      yPosition += 8;
      
      // Description
      if (edu.description) {
        doc.setTextColor(55, 65, 81);
        const descLines = doc.splitTextToSize(edu.description, contentWidth - 10);
        doc.text(descLines, margin + 5, yPosition);
        yPosition += descLines.length * 5;
      }
      
      yPosition += 12;
    });
    
    return yPosition;
  };
  
  // Modern Skills Generator
  const generateModernSkills = (doc, cvData, yPosition, margin, contentWidth, pageHeight, currentPage) => {
    // Section header with modern styling
    doc.setFontSize(18);
    doc.setFont('Arial', 'bold');
    doc.setTextColor(41, 98, 255);
    doc.text('🛠️ Skills & Expertise', margin, yPosition);
    yPosition += 15;
    
    // Skills content with modern layout
    doc.setFontSize(11);
    doc.setFont('Arial', 'normal');
    doc.setTextColor(55, 65, 81);
    
    const skills = cvData.skills.map(skill => {
      if (typeof skill === 'string') return skill;
      return skill.name + (skill.level ? ` (${skill.level})` : '');
    });
    
    // Create a modern skills grid
    const skillsPerRow = 3;
    for (let i = 0; i < skills.length; i += skillsPerRow) {
      const row = skills.slice(i, i + skillsPerRow);
      let xPos = margin;
      
      row.forEach((skill, index) => {
        // Create skill badge effect
        doc.setFillColor(239, 246, 255); // Light blue background
        doc.roundedRect(xPos - 2, yPosition - 3, doc.getTextWidth(skill) + 8, 12, 3, 3, 'F');
        doc.setTextColor(41, 98, 255);
        doc.text(skill, xPos + 2, yPosition + 2);
        xPos += contentWidth / skillsPerRow;
      });
      
      yPosition += 20;
    }
    
    yPosition += 15;
    return yPosition;
  };
  
  // Modern Projects Generator
  const generateModernProjects = (doc, cvData, yPosition, margin, contentWidth, pageHeight, currentPage) => {
    // Section header with modern styling
    doc.setFontSize(18);
    doc.setFont('Arial', 'bold');
    doc.setTextColor(41, 98, 255);
    doc.text('🚀 Projects', margin, yPosition);
    yPosition += 15;
    
    cvData.projects.forEach((project, index) => {
      // Check if we need a new page
      if (yPosition > pageHeight - 80) {
        doc.addPage();
        currentPage++;
        yPosition = 35;
      }
      
      // Project name with modern styling
      doc.setFontSize(14);
      doc.setFont('Arial', 'bold');
      doc.setTextColor(17, 24, 39);
      doc.text(project.name || 'Project Name', margin, yPosition);
      yPosition += 10;
      
      // Technologies with accent color
      if (project.technologies) {
        doc.setFontSize(11);
        doc.setFont('Arial', 'normal');
        doc.setTextColor(41, 98, 255);
        doc.text(`Technologies: ${project.technologies}`, margin, yPosition);
        yPosition += 8;
      }
      
      // Description
      if (project.description) {
        doc.setTextColor(55, 65, 81);
        const descLines = doc.splitTextToSize(project.description, contentWidth - 10);
        doc.text(descLines, margin + 5, yPosition);
        yPosition += descLines.length * 5;
      }
      
      yPosition += 12;
    });
    
    return yPosition;
  };
  
  // Modern Languages Generator
  const generateModernLanguages = (doc, cvData, yPosition, margin, contentWidth, pageHeight, currentPage) => {
    // Section header with modern styling
    doc.setFontSize(18);
    doc.setFont('Arial', 'bold');
    doc.setTextColor(41, 98, 255);
    doc.text('🌍 Languages', margin, yPosition);
    yPosition += 15;
    
    // Languages content with modern layout
    doc.setFontSize(11);
    doc.setFont('Arial', 'normal');
    doc.setTextColor(55, 65, 81);
    
    const languages = cvData.languages.map(lang => {
      if (typeof lang === 'string') return lang;
      const name = lang.language || lang.name || '';
      const level = lang.proficiency || lang.level || '';
      return level ? `${name} (${level})` : name;
    });
    
    // Create a modern languages grid
    const languagesPerRow = 2;
    for (let i = 0; i < languages.length; i += languagesPerRow) {
      const row = languages.slice(i, i + languagesPerRow);
      let xPos = margin;
      
      row.forEach((lang, index) => {
        // Create language badge effect
        doc.setFillColor(255, 248, 220); // Light yellow background
        doc.roundedRect(xPos - 2, yPosition - 3, doc.getTextWidth(lang) + 8, 12, 3, 3, 'F');
        doc.setTextColor(180, 83, 9); // Orange text
        doc.text(lang, xPos + 2, yPosition + 2);
        xPos += contentWidth / languagesPerRow;
      });
      
      yPosition += 20;
    }
    
    yPosition += 15;
    return yPosition;
  };
  
  // Modern Certifications Generator
  const generateModernCertifications = (doc, cvData, yPosition, margin, contentWidth, pageHeight, currentPage) => {
    // Section header with modern styling
    doc.setFontSize(18);
    doc.setFont('Arial', 'bold');
    doc.setTextColor(41, 98, 255);
    doc.text('🏆 Certifications', margin, yPosition);
    yPosition += 15;
    
    cvData.certifications.forEach((cert, index) => {
      // Check if we need a new page
      if (yPosition > pageHeight - 60) {
        doc.addPage();
        currentPage++;
        yPosition = 35;
      }
      
      // Certification name with modern styling
      doc.setFontSize(14);
      doc.setFont('Arial', 'bold');
      doc.setTextColor(17, 24, 39);
      doc.text(cert.name || 'Certification Name', margin, yPosition);
      yPosition += 10;
      
      // Issuer and date with accent color
      doc.setFontSize(11);
      doc.setFont('Arial', 'normal');
      doc.setTextColor(41, 98, 255);
      const certInfo = [cert.issuer, cert.date].filter(Boolean).join(' • ');
      doc.text(certInfo, margin, yPosition);
      yPosition += 8;
      
      // Description
      if (cert.description) {
        doc.setTextColor(55, 65, 81);
        const descLines = doc.splitTextToSize(cert.description, contentWidth - 10);
        doc.text(descLines, margin + 5, yPosition);
        yPosition += descLines.length * 5;
      }
      
      yPosition += 12;
    });
    
    return yPosition;
  };
  
  // Modern Volunteer Work Generator
  const generateModernVolunteerWork = (doc, cvData, yPosition, margin, contentWidth, pageHeight, currentPage) => {
    // Section header with modern styling
    doc.setFontSize(18);
    doc.setFont('Arial', 'bold');
    doc.setTextColor(41, 98, 255);
    doc.text('🤝 Volunteer Work', margin, yPosition);
    yPosition += 15;
    
    cvData.volunteerWork.forEach((work, index) => {
      // Check if we need a new page
      if (yPosition > pageHeight - 80) {
        doc.addPage();
        currentPage++;
        yPosition = 35;
      }
      
      // Role with modern styling
      doc.setFontSize(14);
      doc.setFont('Arial', 'bold');
      doc.setTextColor(17, 24, 39);
      doc.text(work.role || 'Volunteer Role', margin, yPosition);
      yPosition += 10;
      
      // Organization and duration with accent color
      doc.setFontSize(11);
      doc.setFont('Arial', 'normal');
      doc.setTextColor(41, 98, 255);
      const workInfo = [work.organization, work.duration].filter(Boolean).join(' • ');
      doc.text(workInfo, margin, yPosition);
      yPosition += 8;
      
      // Description
      if (work.description) {
        doc.setTextColor(55, 65, 81);
        const descLines = doc.splitTextToSize(work.description, contentWidth - 10);
        doc.text(descLines, margin + 5, yPosition);
        yPosition += descLines.length * 5;
      }
      
      yPosition += 12;
    });
    
    return yPosition;
  };

  const saveCV = async () => {
    try {
      // Update user profile with CV data
      const updatedUser = {
        ...user,
        // Personal info fields
        fullName: cvData.personalInfo.fullName,
        title: cvData.personalInfo.title,
        email: cvData.personalInfo.email,
        phone: cvData.personalInfo.phone,
        location: cvData.personalInfo.location,
        linkedin: cvData.personalInfo.linkedin,
        github: cvData.personalInfo.github,
        bio: cvData.personalInfo.summary,
        // Profile sections
        education: cvData.education,
        skills: cvData.skills,
        experience: cvData.experience,
        jobExperience: cvData.experience, // Also save as jobExperience for compatibility
        certifications: cvData.certifications,
        projects: cvData.projects,
        achievements: cvData.achievements,
        hobbies: cvData.hobbies,
        languages: cvData.languages,
        volunteerWork: cvData.volunteerWork,
        // Update profile object if it exists
        profile: {
          ...user.profile,
          title: cvData.personalInfo.title,
          location: cvData.personalInfo.location,
          linkedin: cvData.personalInfo.linkedin,
          github: cvData.personalInfo.github,
          bio: cvData.personalInfo.summary,
          skills: cvData.skills,
          languages: cvData.languages,
          volunteerWork: cvData.volunteerWork
        }
      };

      if (onProfileUpdated) {
        onProfileUpdated(updatedUser);
      }

      setIsEditing(false);
    } catch (error) {
      console.error('Error saving CV:', error);
    }
  };

  const sections = [
    { id: 'personalInfo', name: 'Personal Info', icon: '' },
    { id: 'education', name: 'Education', icon: '' },
    { id: 'skills', name: 'Skills', icon: '' },
    { id: 'experience', name: 'Experience', icon: '' },
    { id: 'certifications', name: 'Certifications', icon: '' },
    { id: 'projects', name: 'Projects', icon: '' },
    { id: 'achievements', name: 'Achievements', icon: '' },
    { id: 'languages', name: 'Languages', icon: '' },
    { id: 'volunteerWork', name: 'Volunteer Work', icon: '' },
    { id: 'hobbies', name: 'Hobbies', icon: '' }
  ];

  // Modern Footer Generator
  const addModernFooter = (doc, cvData, pageHeight, margin, contentWidth) => {
    const totalPages = doc.getNumberOfPages();
    
    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      doc.setPage(pageNum);
      
      // Footer line
      doc.setDrawColor(41, 98, 255);
      doc.setLineWidth(0.3);
      doc.line(margin, pageHeight - 25, margin + contentWidth, pageHeight - 25);
      
      // Footer text
      doc.setFontSize(8);
      doc.setFont('Arial', 'normal');
      doc.setTextColor(107, 114, 128); // Gray text
      
      const footerText = `Generated by Job Portal CV Builder | ${cvData.personalInfo.fullName || 'Professional CV'} | Page ${pageNum} of ${totalPages}`;
      const footerWidth = doc.getTextWidth(footerText);
      const footerX = (doc.internal.pageSize.width - footerWidth) / 2;
      
      doc.text(footerText, footerX, pageHeight - 15);
    }
  };

  // Template-based PDF Generation using native PDF elements
  const generateTemplatePDF = () => {
    try {
      console.log('=== STARTING NATIVE PDF GENERATION ===');
      console.log('CV Data:', JSON.stringify(cvData, null, 2));
      
      if (typeof jsPDF === 'undefined') {
        throw new Error('jsPDF is not available');
      }
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 10; // Reduced from 20 to 10 (50% reduction)
      const contentWidth = pageWidth - (2 * margin);
      let yPosition = margin;
      
      // Helper function to check if we need a new page
      const checkNewPage = (requiredHeight) => {
        if (yPosition + requiredHeight > pageHeight - margin) {
          pdf.addPage();
          yPosition = margin;
          return true;
        }
        return false;
      };
      
      // Helper function to add text with word wrapping
      const addWrappedText = (text, x, y, maxWidth, fontSize = 12) => {
        pdf.setFontSize(fontSize);
        const lines = pdf.splitTextToSize(text, maxWidth);
        lines.forEach(line => {
          if (yPosition + 5 > pageHeight - margin) {
            pdf.addPage();
            yPosition = margin;
          }
          pdf.text(line, x, yPosition);
          yPosition += 5;
        });
        return lines.length * 5;
      };
      
      // Helper function to add section header
      const addSectionHeader = (title, icon = '') => {
        checkNewPage(15);
        pdf.setFontSize(16);
        pdf.setFont(undefined, 'bold');
        pdf.setTextColor(44, 62, 80); // #2c3e50
        pdf.text(title, margin, yPosition);
        yPosition += 8;
        
        // Add underline
        pdf.setDrawColor(238, 238, 238); // #eee
        pdf.line(margin, yPosition, margin + contentWidth, yPosition);
        yPosition += 5;
        
        pdf.setFont(undefined, 'normal');
        pdf.setTextColor(0, 0, 0);
        pdf.setFontSize(12);
      };
      
      // Helper function to add skill dots
      const addSkillDots = (level, x, y) => {
        const levels = { 'Beginner': 1, 'Intermediate': 3, 'Advanced': 4, 'Expert': 5 };
        const skillLevel = levels[level] || 3;
        
        for (let i = 0; i < 5; i++) {
          pdf.setFillColor(i < skillLevel ? 51 : 221); // #333 or #ddd
          pdf.rect(x + (i * 4), y, 3, 3, 'F');
        }
      };
      
      // Helper function to add language dots
      const addLanguageDots = (level, x, y) => {
        const levels = { 'Basic': 1, 'Intermediate': 3, 'Advanced': 4, 'Fluent': 5 };
        const langLevel = levels[level] || 3;
        
        for (let i = 0; i < 5; i++) {
          pdf.setFillColor(i < langLevel ? 51 : 221);
          pdf.rect(x + (i * 4), y, 3, 3, 'F');
        }
      };
      
      // Header Section
      checkNewPage(40);
      pdf.setFontSize(24);
      pdf.setFont(undefined, 'bold');
      pdf.setTextColor(44, 62, 80); // #2c3e50
      pdf.text(cvData.personalInfo.fullName || 'Your Name', margin, yPosition);
      yPosition += 8;
      
      // Removed professional title line
      yPosition += 8; // Reduced spacing from 15 to 8
      
      // Contact Information - Compact spacing
      const contactInfo = [];
      if (cvData.personalInfo.phone) contactInfo.push(cvData.personalInfo.phone);
      if (cvData.personalInfo.email) contactInfo.push(cvData.personalInfo.email);
      if (cvData.personalInfo.linkedin) contactInfo.push(cvData.personalInfo.linkedin);
      if (cvData.personalInfo.location) contactInfo.push(cvData.personalInfo.location);
      
      pdf.setFontSize(10);
      pdf.setTextColor(85, 85, 85); // #555
      
      // Use fixed spacing between contact items
      let currentX = margin;
      contactInfo.forEach((info, index) => {
        const text = toText(info);
        pdf.text(text, currentX, yPosition);
        // Add smaller fixed spacing between items
        currentX += pdf.getTextWidth(text) + 15; // 15mm spacing between items
      });
      yPosition += 15;
      
      // Summary
      if (cvData.personalInfo.summary) {
        checkNewPage(30);
        addWrappedText(cvData.personalInfo.summary, margin, yPosition, contentWidth, 12);
        yPosition += 10;
      }
      
      // Experience Section
      if (cvData.experience && cvData.experience.length > 0) {
        addSectionHeader('Experience');
        
        cvData.experience.forEach(exp => {
          checkNewPage(25);
          
          // Job title and date - Fixed alignment
          pdf.setFontSize(13);
          pdf.setFont(undefined, 'bold');
          pdf.setTextColor(44, 62, 80);
          pdf.text(toText(exp.title || 'Job Title'), margin, yPosition);
          
          const dateText = exp.duration || 'Duration';
          const dateWidth = pdf.getTextWidth(dateText);
          pdf.setFont(undefined, 'normal');
          pdf.setTextColor(102, 102, 102);
          pdf.text(toText(dateText), margin + contentWidth - dateWidth, yPosition);
          yPosition += 5;
          
          // Company
          pdf.setFontSize(11);
          pdf.setTextColor(102, 102, 102);
          pdf.setFont(undefined, 'italic');
          pdf.text(`${toText(exp.company || 'Company')}, ${toText(exp.location || 'Location')}`, margin, yPosition);
          yPosition += 8;
          
          // Description
          if (exp.description) {
            pdf.setFont(undefined, 'normal');
            pdf.setTextColor(85, 85, 85);
            const descriptionLines = exp.description.split('\n');
            descriptionLines.forEach(line => {
              if (line.trim()) {
                checkNewPage(5);
                pdf.text(`• ${toText(line).trim()}`, margin + 5, yPosition);
                yPosition += 4;
              }
            });
          }
          yPosition += 5;
        });
      }
      
      // Education Section
      if (cvData.education && cvData.education.length > 0) {
        addSectionHeader('Education');
        
        cvData.education.forEach(edu => {
          checkNewPage(20);
          
          // Degree and year - Fixed alignment
          pdf.setFontSize(13);
          pdf.setFont(undefined, 'bold');
          pdf.setTextColor(44, 62, 80);
          pdf.text(toText(edu.degree || 'Degree'), margin, yPosition);
          
          const yearText = edu.year || 'Year';
          const yearWidth = pdf.getTextWidth(yearText);
          pdf.setFont(undefined, 'normal');
          pdf.setTextColor(102, 102, 102);
          pdf.text(toText(yearText), margin + contentWidth - yearWidth, yPosition);
          yPosition += 5;
          
          // Institution
          pdf.setFontSize(11);
          pdf.setTextColor(102, 102, 102);
          pdf.setFont(undefined, 'italic');
          pdf.text(`${toText(edu.institution || 'Institution')}, ${toText(edu.location || 'Location')}`, margin, yPosition);
          yPosition += 8;
          
          // Description
          if (edu.description) {
            pdf.setFont(undefined, 'normal');
            pdf.setTextColor(85, 85, 85);
            addWrappedText(`Relevant Coursework: ${edu.description}`, margin, yPosition, contentWidth, 11);
            yPosition += 5;
          }
          yPosition += 5;
        });
      }
      
      // Skills Section
      if (cvData.skills && cvData.skills.length > 0) {
        addSectionHeader('Skills');
        
        cvData.skills.forEach(skill => {
          checkNewPage(10);
          
          const skillName = skill.name || skill;
          const skillLevel = skill.level || 'Intermediate';
          
          pdf.setFontSize(11);
          pdf.setTextColor(51, 51, 51);
          pdf.text(toText(skillName), margin, yPosition);
          
          // Align skill dots to the right
          addSkillDots(skillLevel, margin + contentWidth - 25, yPosition - 2);
          yPosition += 8;
        });
      }
      
      // Languages Section
      if (cvData.languages && cvData.languages.length > 0) {
        addSectionHeader('Languages');
        
        cvData.languages.forEach(lang => {
          checkNewPage(15);
          
          const langName = (lang && (lang.language || lang.name)) || lang;
          const langLevel = (lang && (lang.proficiency || lang.level)) || 'Intermediate';
          
          pdf.setFontSize(11);
          pdf.setTextColor(51, 51, 51);
          pdf.text(toText(langName), margin, yPosition);
          
          // Align language dots to the right
          addLanguageDots(langLevel, margin + contentWidth - 25, yPosition - 2);
          yPosition += 5;
          
          if (lang.certification) {
            pdf.setFontSize(9);
            pdf.setTextColor(102, 102, 102);
            pdf.text(toText(lang.certification), margin + contentWidth - 25, yPosition);
          }
          yPosition += 8;
        });
      }
      
      // Certifications Section
      if (cvData.certifications && cvData.certifications.length > 0) {
        addSectionHeader('Certifications');
        
        cvData.certifications.forEach(cert => {
          checkNewPage(20);
          
          // Certification name and date - Fixed alignment
          pdf.setFontSize(13);
          pdf.setFont(undefined, 'bold');
          pdf.setTextColor(44, 62, 80);
          pdf.text(toText(cert.name || 'Certification'), margin, yPosition);
          
          const dateText = cert.date || 'Date';
          const dateWidth = pdf.getTextWidth(dateText);
          pdf.setFont(undefined, 'normal');
          pdf.setTextColor(102, 102, 102);
          pdf.text(toText(dateText), margin + contentWidth - dateWidth, yPosition);
          yPosition += 5;
          
          // Issuer
          pdf.setFontSize(11);
          pdf.setTextColor(102, 102, 102);
          pdf.setFont(undefined, 'italic');
          pdf.text(toText(cert.issuer || 'Issuer'), margin, yPosition);
          yPosition += 8;
          
          // Description
          if (cert.description) {
            pdf.setFont(undefined, 'normal');
            pdf.setTextColor(85, 85, 85);
            addWrappedText(cert.description, margin, yPosition, contentWidth, 11);
            yPosition += 5;
          }
          yPosition += 5;
        });
      }
      
      // Projects Section
      if (cvData.projects && cvData.projects.length > 0) {
        addSectionHeader('Projects');
        
        cvData.projects.forEach(project => {
          checkNewPage(20);
          
          // Project name
          pdf.setFontSize(13);
          pdf.setFont(undefined, 'bold');
          pdf.setTextColor(44, 62, 80);
          pdf.text(toText(project.name || 'Project'), margin, yPosition);
          yPosition += 5;
          
          // Description
          if (project.description) {
            pdf.setFont(undefined, 'normal');
            pdf.setTextColor(85, 85, 85);
            addWrappedText(project.description, margin, yPosition, contentWidth, 11);
            yPosition += 5;
          }
          
          // Technologies
          if (project.technologies) {
            pdf.setFontSize(10);
            pdf.setTextColor(102, 102, 102);
            pdf.setFont(undefined, 'italic');
            pdf.text(`Technologies: ${toText(project.technologies)}`, margin, yPosition);
            yPosition += 5;
          }
          yPosition += 5;
        });
      }
      
      // Volunteer Work Section
      if (cvData.volunteerWork && cvData.volunteerWork.length > 0) {
        addSectionHeader('Volunteer Work');
        
        cvData.volunteerWork.forEach(vol => {
          checkNewPage(20);
          
          // Volunteer position and duration - Fixed alignment
          pdf.setFontSize(13);
          pdf.setFont(undefined, 'bold');
          pdf.setTextColor(44, 62, 80);
          pdf.text(toText(vol.title || 'Volunteer Position'), margin, yPosition);
          
          const durationText = vol.duration || 'Duration';
          const durationWidth = pdf.getTextWidth(durationText);
          pdf.setFont(undefined, 'normal');
          pdf.setTextColor(102, 102, 102);
          pdf.text(toText(durationText), margin + contentWidth - durationWidth, yPosition);
          yPosition += 5;
          
          // Organization
          pdf.setFontSize(11);
          pdf.setTextColor(102, 102, 102);
          pdf.setFont(undefined, 'italic');
          pdf.text(toText(vol.organization || 'Organization'), margin, yPosition);
          yPosition += 8;
          
          // Description
          if (vol.description) {
            pdf.setFont(undefined, 'normal');
            pdf.setTextColor(85, 85, 85);
            addWrappedText(vol.description, margin, yPosition, contentWidth, 11);
            yPosition += 5;
          }
          yPosition += 5;
        });
      }
      
      // Generate filename
      const fileName = cvData.personalInfo.fullName 
        ? `${cvData.personalInfo.fullName.replace(/\s+/g, '_')}_Professional_CV.pdf`
        : `Professional_CV.pdf`;
      
      console.log('Saving PDF with filename:', fileName);
      pdf.save(fileName);
      console.log('=== NATIVE PDF GENERATION COMPLETED SUCCESSFULLY ===');
      
    } catch (error) {
      console.error('=== NATIVE PDF GENERATION FAILED ===');
      console.error('Error:', error);
      console.error('Error name:', error.name);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      
      // Enhanced fallback
      try {
        console.log('Attempting enhanced fallback PDF generation...');
        const pdf = new jsPDF();
        pdf.setFontSize(16);
        pdf.text('CV Generation Debug Report', 20, 20);
        pdf.setFontSize(12);
        pdf.text(`Error: ${error.message}`, 20, 40);
        pdf.text(`Error Type: ${error.name}`, 20, 50);
        pdf.text('CV Data Available:', 20, 70);
        pdf.text(`Name: ${cvData.personalInfo.fullName || 'Not set'}`, 20, 80);
        pdf.text(`Email: ${cvData.personalInfo.email || 'Not set'}`, 20, 90);
        pdf.text(`Skills: ${cvData.skills.length} items`, 20, 100);
        pdf.text(`Experience: ${cvData.experience.length} items`, 20, 110);
        pdf.save('cv_debug_report.pdf');
        console.log('Debug PDF created successfully');
        alert(`PDF generation failed: ${error.message}. Debug report saved.`);
      } catch (fallbackError) {
        console.error('Fallback also failed:', fallbackError);
        alert(`PDF generation failed: ${error.message}. Please check console for details.`);
      }
    }
  };

  // Generate HTML content based on the provided template
  const generateTemplateHTML = () => {
    const { personalInfo, experience, education, skills, languages, certifications, projects, volunteerWork } = cvData;
    
    // Helper function to get skill level dots
    const getSkillDots = (level) => {
      const levels = { 'Beginner': 1, 'Intermediate': 3, 'Advanced': 4, 'Expert': 5 };
      const skillLevel = levels[level] || 3;
      let dots = '';
      for (let i = 0; i < 5; i++) {
        dots += `<span class="skill-dot ${i < skillLevel ? 'filled' : ''}"></span>`;
      }
      return dots;
    };

    // Helper function to get language level dots
    const getLanguageDots = (level) => {
      const levels = { 'Basic': 1, 'Intermediate': 3, 'Advanced': 4, 'Fluent': 5 };
      const langLevel = levels[level] || 3;
      let dots = '';
      for (let i = 0; i < 5; i++) {
        dots += `<span class="skill-dot ${i < langLevel ? 'filled' : ''}"></span>`;
      }
      return dots;
    };

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${personalInfo.fullName || 'Professional CV'}</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: 'Arial', sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 700px;
            margin: 0 auto;
            padding: 30px 25px;
            background-color: #fff;
          }
          .header {
            margin-bottom: 25px;
          }
          .name {
            font-size: 2.2rem;
            font-weight: bold;
            margin-bottom: 5px;
            color: #2c3e50;
          }
          .title {
            font-size: 1.1rem;
            color: #666;
            margin-bottom: 18px;
          }
          .contact-info {
            display: flex;
            flex-wrap: wrap;
            gap: 25px;
            margin-bottom: 25px;
          }
          .contact-item {
            display: flex;
            align-items: center;
            gap: 8px;
            color: #555;
          }
          .contact-icon {
            width: 16px;
            height: 16px;
            background-color: #333;
            display: inline-block;
          }
          .summary {
            margin-bottom: 25px;
            text-align: justify;
            color: #555;
            line-height: 1.7;
          }
          .section {
            margin-bottom: 28px;
          }
          .section-header {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 18px;
            padding-bottom: 6px;
            border-bottom: 2px solid #eee;
          }
          .section-icon {
            width: 20px;
            height: 20px;
            background-color: #333;
            display: inline-block;
          }
          .section-title {
            font-size: 1.4rem;
            font-weight: bold;
            color: #2c3e50;
          }
          .experience-item {
            margin-bottom: 25px;
          }
          .experience-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 5px;
          }
          .job-title {
            font-size: 1.1rem;
            font-weight: bold;
            color: #2c3e50;
          }
          .date-range {
            color: #666;
            font-size: 0.9rem;
            white-space: nowrap;
          }
          .company {
            color: #666;
            font-style: italic;
            margin-bottom: 10px;
          }
          .responsibilities {
            list-style: none;
            margin-bottom: 10px;
          }
          .responsibilities li {
            position: relative;
            padding-left: 15px;
            margin-bottom: 5px;
            color: #555;
          }
          .responsibilities li:before {
            content: "•";
            position: absolute;
            left: 0;
            color: #333;
          }
          .key-achievement {
            font-weight: bold;
            margin-top: 10px;
            margin-bottom: 5px;
            color: #2c3e50;
          }
          .achievement-text {
            color: #555;
          }
          .education-item {
            margin-bottom: 15px;
          }
          .degree {
            font-size: 1.1rem;
            font-weight: bold;
            color: #2c3e50;
            margin-bottom: 5px;
          }
          .university {
            color: #666;
            font-style: italic;
            margin-bottom: 10px;
          }
          .coursework {
            margin-bottom: 5px;
          }
          .coursework-label {
            font-weight: bold;
            color: #333;
          }
          .minor-label {
            font-weight: bold;
            color: #333;
          }
          .skill-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 15px;
          }
          .skill-name {
            color: #333;
            font-weight: 500;
          }
          .skill-bar {
            display: flex;
            gap: 2px;
          }
          .skill-dot {
            width: 12px;
            height: 12px;
            background-color: #ddd;
            border-radius: 2px;
          }
          .skill-dot.filled {
            background-color: #333;
          }
          .language-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 10px;
          }
          .language-name {
            color: #333;
            font-weight: 500;
          }
          .language-level {
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            gap: 2px;
          }
          .language-bar {
            display: flex;
            gap: 2px;
          }
          .certification {
            font-size: 0.8rem;
            color: #666;
          }
          @media (max-width: 600px) {
            .contact-info {
              flex-direction: column;
              gap: 15px;
            }
            .experience-header {
              flex-direction: column;
              align-items: flex-start;
            }
            .name {
              font-size: 2rem;
            }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1 class="name">${personalInfo.fullName || 'Your Name'}</h1>
          <p class="title">${personalInfo.title || 'Professional'}</p>
          <div class="contact-info">
            ${personalInfo.phone ? `<div class="contact-item"><span class="contact-icon"></span><span>${personalInfo.phone}</span></div>` : ''}
            ${personalInfo.email ? `<div class="contact-item"><span class="contact-icon"></span><span>${personalInfo.email}</span></div>` : ''}
            ${personalInfo.linkedin ? `<div class="contact-item"><span class="contact-icon"></span><span>${personalInfo.linkedin}</span></div>` : ''}
            ${personalInfo.location ? `<div class="contact-item"><span class="contact-icon"></span><span>${personalInfo.location}</span></div>` : ''}
          </div>
        </div>
        
        ${personalInfo.summary ? `
        <div class="summary">
          ${personalInfo.summary}
        </div>
        ` : ''}
        
        ${experience && experience.length > 0 ? `
        <div class="section">
          <div class="section-header">
            <span class="section-icon"></span>
            <h2 class="section-title">Experience</h2>
          </div>
          ${experience.map(exp => `
            <div class="experience-item">
              <div class="experience-header">
                <h3 class="job-title">${exp.title || 'Job Title'}</h3>
                <span class="date-range">${exp.duration || 'Duration'}</span>
              </div>
              <p class="company">${exp.company || 'Company'}, ${exp.location || 'Location'}</p>
              ${exp.description ? `
                <ul class="responsibilities">
                  ${exp.description.split('\\n').map(item => `<li>${item.trim()}</li>`).join('')}
                </ul>
              ` : ''}
            </div>
          `).join('')}
        </div>
        ` : ''}
        
        ${education && education.length > 0 ? `
        <div class="section">
          <div class="section-header">
            <span class="section-icon"></span>
            <h2 class="section-title">Education</h2>
          </div>
          ${education.map(edu => `
            <div class="education-item">
              <div class="experience-header">
                <h3 class="degree">${edu.degree || 'Degree'}</h3>
                <span class="date-range">${edu.year || 'Year'}</span>
              </div>
              <p class="university">${edu.institution || 'Institution'}, ${edu.location || 'Location'}</p>
              ${edu.description ? `<p class="coursework"><span class="coursework-label">Relevant Coursework:</span> ${edu.description}</p>` : ''}
            </div>
          `).join('')}
        </div>
        ` : ''}
        
        ${skills && skills.length > 0 ? `
        <div class="section">
          <div class="section-header">
            <span class="section-icon"></span>
            <h2 class="section-title">Skills</h2>
          </div>
          ${skills.map(skill => `
            <div class="skill-item">
              <span class="skill-name">${skill.name || skill}</span>
              <div class="skill-bar">
                ${getSkillDots(skill.level || 'Intermediate')}
              </div>
            </div>
          `).join('')}
        </div>
        ` : ''}
        
        ${languages && languages.length > 0 ? `
        <div class="section">
          <div class="section-header">
            <span class="section-icon"></span>
            <h2 class="section-title">Languages</h2>
          </div>
          ${languages.map(lang => {
            const name = (lang && (lang.language || lang.name)) || String(lang);
            const level = (lang && (lang.proficiency || lang.level)) || 'Intermediate';
            const cert = lang && lang.certification ? `<span class=\"certification\">${lang.certification}</span>` : '';
            return `
            <div class=\"language-item\">
              <span class=\"language-name\">${name}</span>
              <div class=\"language-level\">
                <div class=\"language-bar\">
                  ${getLanguageDots(level)}
                </div>
                ${cert}
              </div>
            </div>`;
          }).join('')}
        </div>
        ` : ''}

        ${hobbies && hobbies.length > 0 ? `
        <div class="section">
          <div class="section-header">
            <span class="section-icon"></span>
            <h2 class="section-title">Hobbies & Interests</h2>
          </div>
          ${hobbies.map(hobby => `
            <div class="experience-item">
              <div class="experience-header">
                <h3 class="job-title">${hobby.name || hobby}</h3>
              </div>
              ${hobby.description ? `<p class="achievement-text">${hobby.description}</p>` : ''}
            </div>
          `).join('')}
        </div>
        ` : ''}
        
        ${certifications && certifications.length > 0 ? `
        <div class="section">
          <div class="section-header">
            <span class="section-icon"></span>
            <h2 class="section-title">Certifications</h2>
          </div>
          ${certifications.map(cert => `
            <div class="experience-item">
              <div class="experience-header">
                <h3 class="job-title">${cert.name || 'Certification'}</h3>
                <span class="date-range">${cert.date || 'Date'}</span>
              </div>
              <p class="company">${cert.issuer || 'Issuer'}</p>
              ${cert.description ? `<p class="achievement-text">${cert.description}</p>` : ''}
            </div>
          `).join('')}
        </div>
        ` : ''}
        
        ${projects && projects.length > 0 ? `
        <div class="section">
          <div class="section-header">
            <span class="section-icon"></span>
            <h2 class="section-title">Projects</h2>
          </div>
          ${projects.map(project => `
            <div class="experience-item">
              <div class="experience-header">
                <h3 class="job-title">${project.name || 'Project'}</h3>
                ${project.link ? `<span class="date-range"><a href="${project.link}" target="_blank">View Project</a></span>` : ''}
              </div>
              ${project.description ? `<p class="achievement-text">${project.description}</p>` : ''}
              ${project.technologies ? `<p class="company">Technologies: ${project.technologies}</p>` : ''}
            </div>
          `).join('')}
        </div>
        ` : ''}
        
        ${volunteerWork && volunteerWork.length > 0 ? `
        <div class="section">
          <div class="section-header">
            <span class="section-icon"></span>
            <h2 class="section-title">Volunteer Work</h2>
          </div>
          ${volunteerWork.map(vol => `
            <div class="experience-item">
              <div class="experience-header">
                <h3 class="job-title">${vol.title || 'Volunteer Position'}</h3>
                <span class="date-range">${vol.duration || 'Duration'}</span>
              </div>
              <p class="company">${vol.organization || 'Organization'}</p>
              ${vol.description ? `<p class="achievement-text">${vol.description}</p>` : ''}
            </div>
          `).join('')}
        </div>
        ` : ''}
      </body>
      </html>
    `;
  };

  // Test function to debug HTML generation
  const testHTMLGeneration = () => {
    try {
      console.log('=== TESTING HTML GENERATION ===');
      const htmlContent = generateTemplateHTML();
      console.log('HTML Content length:', htmlContent.length);
      console.log('HTML Content:', htmlContent);
      
      // Create a test div to see if the HTML renders correctly
      const testDiv = document.createElement('div');
      testDiv.innerHTML = htmlContent;
      testDiv.style.position = 'fixed';
      testDiv.style.top = '50px';
      testDiv.style.left = '50px';
      testDiv.style.width = '400px';
      testDiv.style.height = '600px';
      testDiv.style.backgroundColor = 'white';
      testDiv.style.border = '2px solid red';
      testDiv.style.zIndex = '9999';
      testDiv.style.overflow = 'auto';
      testDiv.style.padding = '20px';
      
      document.body.appendChild(testDiv);
      
      // Add a close button
      const closeBtn = document.createElement('button');
      closeBtn.textContent = 'Close Test Window';
      closeBtn.style.position = 'fixed';
      closeBtn.style.top = '10px';
      closeBtn.style.left = '10px';
      closeBtn.style.zIndex = '10000';
      closeBtn.style.backgroundColor = 'red';
      closeBtn.style.color = 'white';
      closeBtn.style.border = 'none';
      closeBtn.style.padding = '10px';
      closeBtn.style.cursor = 'pointer';
      
      closeBtn.onclick = () => {
        document.body.removeChild(testDiv);
        document.body.removeChild(closeBtn);
      };
      
      document.body.appendChild(closeBtn);
      
      console.log('Test window created. Check the red-bordered window on the screen.');
      
    } catch (error) {
      console.error('Error in HTML generation test:', error);
      alert('HTML generation test failed: ' + error.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 px-6 py-4 text-white rounded-t-lg">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">CV Builder</h1>
                          <div className="flex space-x-3">
                <button
                  onClick={() => setShowSuggestions(!showSuggestions)}
                  className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition duration-200 font-medium"
                >
                  Suggestions
                </button>
                <button
                  onClick={() => setShowAnalytics(!showAnalytics)}
                  className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition duration-200 font-medium"
                >
                  Analytics
                </button>
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-gray-100 transition duration-200 font-medium"
                >
                  Edit CV
                </button>
              ) : (
                <>
                  <button
                    onClick={saveCV}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition duration-200 font-medium"
                  >
                    Save CV
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition duration-200 font-medium"
                  >
                    Cancel
                  </button>
                </>
              )}
              <button
                onClick={generateTemplatePDF}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition duration-200 font-medium"
              >
                Download PDF
              </button>
            </div>
          </div>
        </div>

        {/* Template Selection */}
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Choose CV Template</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(templates).map(([key, template]) => (
              <div 
                key={key}
                className={`template-option p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                  selectedTemplate === key 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedTemplate(key)}
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-900">{template.name}</h3>
                  {selectedTemplate === key && (
                    <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
                <p className="text-sm text-gray-600">{template.description}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {template.sections.map((section, index) => (
                    <span 
                      key={index}
                      className="px-2 py-1 bg-gray-100 text-xs text-gray-600 rounded"
                    >
                      {section}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Smart Suggestions Panel */}
        {showSuggestions && (
          <div className="px-6 py-4 bg-yellow-50 border-b border-yellow-200">
            <div className="flex justify-between items-center mb-4">
                              <h3 className="text-lg font-semibold text-yellow-800">Smart Suggestions</h3>
              <button
                onClick={() => setShowSuggestions(false)}
                className="text-yellow-600 hover:text-yellow-800"
              >
                ✕
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Skills Suggestions */}
              <div>
                <h4 className="font-medium text-yellow-800 mb-2">Popular Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {contentSuggestions.skills.slice(0, 8).map((skill, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        if (!cvData.skills.includes(skill)) {
                          setCvData(prev => ({
                            ...prev,
                            skills: [...prev.skills, skill]
                          }));
                        }
                      }}
                      className="px-3 py-1 bg-yellow-100 text-yellow-800 text-sm rounded-full hover:bg-yellow-200 transition-colors"
                    >
                      + {skill}
                    </button>
                  ))}
                </div>
              </div>

              {/* Achievement Suggestions */}
              <div>
                <h4 className="font-medium text-yellow-800 mb-2">Achievement Templates</h4>
                <div className="space-y-2">
                  {contentSuggestions.achievements.slice(0, 3).map((achievement, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setCvData(prev => ({
                          ...prev,
                          achievements: [...prev.achievements, {
                            id: Date.now() + index,
                            title: `Achievement ${prev.achievements.length + 1}`,
                            description: achievement,
                            date: new Date().toISOString().split('T')[0]
                          }]
                        }));
                      }}
                      className="block w-full text-left p-2 bg-yellow-100 text-yellow-800 text-sm rounded hover:bg-yellow-200 transition-colors"
                    >
                      + {achievement.substring(0, 50)}...
                    </button>
                  ))}
                </div>
              </div>

              {/* Summary Templates */}
              <div>
                <h4 className="font-medium text-yellow-800 mb-2">Summary Templates</h4>
                <div className="space-y-2">
                  {contentSuggestions.summaryTemplates.map((template, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setCvData(prev => ({
                          ...prev,
                          personalInfo: {
                            ...prev.personalInfo,
                            summary: template
                          }
                        }));
                      }}
                      className="block w-full text-left p-2 bg-yellow-100 text-yellow-800 text-sm rounded hover:bg-yellow-200 transition-colors"
                    >
                      Use Template {index + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CV Analytics Panel */}
        {showAnalytics && (
          <div className="px-6 py-4 bg-purple-50 border-b border-purple-200">
            <div className="flex justify-between items-center mb-4">
                              <h3 className="text-lg font-semibold text-purple-800">CV Analytics</h3>
              <button
                onClick={() => setShowAnalytics(false)}
                className="text-purple-600 hover:text-purple-800"
              >
                ✕
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* ATS Score */}
              <div className="bg-white p-4 rounded-lg border border-purple-200">
                <h4 className="font-medium text-purple-800 mb-2">ATS Compatibility Score</h4>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600">
                    {cvAnalytics.calculateATSScore(cvData)}%
                  </div>
                  <div className="text-sm text-purple-600 mt-1">
                    {cvAnalytics.calculateATSScore(cvData) >= 80 ? 'Excellent' : 
                     cvAnalytics.calculateATSScore(cvData) >= 60 ? 'Good' : 
                     cvAnalytics.calculateATSScore(cvData) >= 40 ? 'Fair' : 'Needs Improvement'}
                  </div>
                </div>
              </div>

              {/* Readability Score */}
              <div className="bg-white p-4 rounded-lg border border-purple-200">
                <h4 className="font-medium text-purple-800 mb-2">Readability Score</h4>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600">
                    {Math.round(cvAnalytics.calculateReadabilityScore(cvData))}%
                  </div>
                  <div className="text-sm text-purple-600 mt-1">
                    {cvAnalytics.calculateReadabilityScore(cvData) >= 80 ? 'Very Easy' : 
                     cvAnalytics.calculateReadabilityScore(cvData) >= 60 ? 'Easy' : 
                     cvAnalytics.calculateReadabilityScore(cvData) >= 40 ? 'Moderate' : 'Complex'}
                  </div>
                </div>
              </div>

              {/* Keyword Analysis */}
              <div className="bg-white p-4 rounded-lg border border-purple-200">
                <h4 className="font-medium text-purple-800 mb-2">Top Keywords</h4>
                <div className="space-y-1">
                  {Object.entries(cvAnalytics.calculateKeywordDensity(cvData))
                    .filter(([keyword, count]) => count > 0)
                    .sort(([,a], [,b]) => b - a)
                    .slice(0, 5)
                    .map(([keyword, count]) => (
                      <div key={keyword} className="flex justify-between text-sm">
                        <span className="text-purple-700">{keyword}</span>
                        <span className="text-purple-600 font-medium">{count}</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {/* Improvement Suggestions */}
            <div className="mt-4 bg-white p-4 rounded-lg border border-purple-200">
              <h4 className="font-medium text-purple-800 mb-2">Improvement Suggestions</h4>
              <ul className="text-sm text-purple-700 space-y-1">
                {cvAnalytics.calculateATSScore(cvData) < 80 && (
                  <li>• Add more detailed experience descriptions</li>
                )}
                {cvData.skills.length < 5 && (
                  <li>• Include more relevant skills</li>
                )}
                {!cvData.personalInfo.summary && (
                  <li>• Add a professional summary</li>
                )}
                {cvData.experience.length === 0 && (
                  <li>• Add work experience entries</li>
                )}
                {cvData.education.length === 0 && (
                  <li>• Include education information</li>
                )}
              </ul>
            </div>
          </div>
        )}

        <div className="flex">
          {/* Sidebar */}
          <div className="w-64 bg-gray-50 p-4">
            <nav className="space-y-2">
              {sections.map(section => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full text-left px-4 py-3 rounded-lg transition duration-200 ${
                    activeSection === section.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="mr-3">{section.icon}</span>
                  {section.name}
                </button>
              ))}
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1 p-6">
            {/* Personal Info Section */}
            {activeSection === 'personalInfo' && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-gray-900">Personal Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                    <input
                      type="text"
                      value={cvData.personalInfo.fullName}
                      onChange={(e) => handlePersonalInfoChange('fullName', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Professional Title</label>
                    <input
                      type="text"
                      value={cvData.personalInfo.title}
                      onChange={(e) => handlePersonalInfoChange('title', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      placeholder="e.g., Software Engineer, Sales Representative"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                    <input
                      type="email"
                      value={cvData.personalInfo.email}
                      onChange={(e) => handlePersonalInfoChange('email', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                    <input
                      type="tel"
                      value={cvData.personalInfo.phone}
                      onChange={(e) => handlePersonalInfoChange('phone', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                    <input
                      type="text"
                      value={cvData.personalInfo.location}
                      onChange={(e) => handlePersonalInfoChange('location', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">LinkedIn</label>
                    <input
                      type="url"
                      value={cvData.personalInfo.linkedin}
                      onChange={(e) => handlePersonalInfoChange('linkedin', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">GitHub</label>
                    <input
                      type="url"
                      value={cvData.personalInfo.github}
                      onChange={(e) => handlePersonalInfoChange('github', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Portfolio</label>
                    <input
                      type="url"
                      value={cvData.personalInfo.portfolio}
                      onChange={(e) => handlePersonalInfoChange('portfolio', e.target.value)}
                      disabled={!isEditing}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Professional Summary</label>
                  <textarea
                    value={cvData.personalInfo.summary}
                    onChange={(e) => handlePersonalInfoChange('summary', e.target.value)}
                    disabled={!isEditing}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    placeholder="Write a brief professional summary..."
                  />
                </div>
              </div>
            )}

            {/* Education Section */}
            {activeSection === 'education' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold text-gray-900">Education</h2>
                  {isEditing && (
                    <button
                      onClick={addEducation}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-200"
                    >
                      Add Education
                    </button>
                  )}
                </div>
                
                {isEditing && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-3">Add New Education</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Degree"
                        value={newEducation.degree}
                        onChange={(e) => setNewEducation(prev => ({ ...prev, degree: e.target.value }))}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="Institution"
                        value={newEducation.institution}
                        onChange={(e) => setNewEducation(prev => ({ ...prev, institution: e.target.value }))}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="Year"
                        value={newEducation.year}
                        onChange={(e) => setNewEducation(prev => ({ ...prev, year: e.target.value }))}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="GPA (optional)"
                        value={newEducation.gpa}
                        onChange={(e) => setNewEducation(prev => ({ ...prev, gpa: e.target.value }))}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <textarea
                      placeholder="Description (optional)"
                      value={newEducation.description}
                      onChange={(e) => setNewEducation(prev => ({ ...prev, description: e.target.value }))}
                      rows={3}
                      className="w-full mt-4 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                )}

                <div className="space-y-4">
                  {cvData.education && Array.isArray(cvData.education) && cvData.education.map((edu, index) => (
                    <div key={edu.id || index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-gray-900">{edu.degree}</h3>
                          <p className="text-gray-600">{edu.institution}</p>
                          <p className="text-gray-500">{edu.year} {edu.gpa && `- GPA: ${edu.gpa}`}</p>
                          {edu.description && <p className="text-gray-700 mt-2">{edu.description}</p>}
                        </div>
                        {isEditing && (
                          <button
                            onClick={() => removeItem('education', edu.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skills Section */}
            {activeSection === 'skills' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold text-gray-900">Skills</h2>
                  {isEditing && (
                    <button
                      onClick={addSkill}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-200"
                    >
                      Add Skill
                    </button>
                  )}
                </div>
                
                {isEditing && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-3">Add New Skill</h3>
                    <div className="flex space-x-4">
                      <input
                        type="text"
                        placeholder="Skill name"
                        value={newSkill.name}
                        onChange={(e) => setNewSkill(prev => ({ ...prev, name: e.target.value }))}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <select
                        value={newSkill.level}
                        onChange={(e) => setNewSkill(prev => ({ ...prev, level: e.target.value }))}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                        <option value="Expert">Expert</option>
                      </select>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {cvData.skills && Array.isArray(cvData.skills) && cvData.skills.map((skill, index) => (
                    <div key={skill.id || index} className="flex items-center space-x-2 bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                      <span>{skill.name} ({skill.level})</span>
                      {isEditing && (
                        <button
                          onClick={() => removeItem('skills', skill.id)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Experience Section */}
            {activeSection === 'experience' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold text-gray-900">Experience</h2>
                  {isEditing && (
                    <button
                      onClick={addExperience}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-200"
                    >
                      Add Experience
                    </button>
                  )}
                </div>
                
                {isEditing && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-3">Add New Experience</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Job Title"
                        value={newExperience.title}
                        onChange={(e) => setNewExperience(prev => ({ ...prev, title: e.target.value }))}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="Company"
                        value={newExperience.company}
                        onChange={(e) => setNewExperience(prev => ({ ...prev, company: e.target.value }))}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="Duration (e.g., 2020-2023)"
                        value={newExperience.duration}
                        onChange={(e) => setNewExperience(prev => ({ ...prev, duration: e.target.value }))}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <textarea
                      placeholder="Job Description"
                      value={newExperience.description}
                      onChange={(e) => setNewExperience(prev => ({ ...prev, description: e.target.value }))}
                      rows={3}
                      className="w-full mt-4 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                )}

                <div className="space-y-4">
                  {cvData.experience && Array.isArray(cvData.experience) && cvData.experience.map((exp, index) => (
                    <div key={exp.id || index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-gray-900">{exp.title}</h3>
                          <p className="text-gray-600">{exp.company}</p>
                          <p className="text-gray-500">{exp.duration}</p>
                          {exp.description && <p className="text-gray-700 mt-2">{exp.description}</p>}
                        </div>
                        {isEditing && (
                          <button
                            onClick={() => removeItem('experience', exp.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Certifications Section */}
            {activeSection === 'certifications' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold text-gray-900">Certifications</h2>
                  {isEditing && (
                    <button
                      onClick={addCertification}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-200"
                    >
                      Add Certification
                    </button>
                  )}
                </div>
                
                {isEditing && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-3">Add New Certification</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Certification Name"
                        value={newCertification.name}
                        onChange={(e) => setNewCertification(prev => ({ ...prev, name: e.target.value }))}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="Issuing Organization"
                        value={newCertification.issuer}
                        onChange={(e) => setNewCertification(prev => ({ ...prev, issuer: e.target.value }))}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="Date"
                        value={newCertification.date}
                        onChange={(e) => setNewCertification(prev => ({ ...prev, date: e.target.value }))}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <textarea
                      placeholder="Description (optional)"
                      value={newCertification.description}
                      onChange={(e) => setNewCertification(prev => ({ ...prev, description: e.target.value }))}
                      rows={3}
                      className="w-full mt-4 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                )}

                <div className="space-y-4">
                  {cvData.certifications && Array.isArray(cvData.certifications) && cvData.certifications.map((cert, index) => (
                    <div key={cert.id || index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-gray-900">{cert.name}</h3>
                          <p className="text-gray-600">{cert.issuer}</p>
                          <p className="text-gray-500">{cert.date}</p>
                          {cert.description && <p className="text-gray-700 mt-2">{cert.description}</p>}
                        </div>
                        {isEditing && (
                          <button
                            onClick={() => removeItem('certifications', cert.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Projects Section */}
            {activeSection === 'projects' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold text-gray-900">Projects</h2>
                  {isEditing && (
                    <button
                      onClick={addProject}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-200"
                    >
                      Add Project
                    </button>
                  )}
                </div>
                
                {isEditing && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-3">Add New Project</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Project Name"
                        value={newProject.name}
                        onChange={(e) => setNewProject(prev => ({ ...prev, name: e.target.value }))}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="Technologies Used"
                        value={newProject.technologies}
                        onChange={(e) => setNewProject(prev => ({ ...prev, technologies: e.target.value }))}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="url"
                        placeholder="Project Link (optional)"
                        value={newProject.link}
                        onChange={(e) => setNewProject(prev => ({ ...prev, link: e.target.value }))}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <textarea
                      placeholder="Project Description"
                      value={newProject.description}
                      onChange={(e) => setNewProject(prev => ({ ...prev, description: e.target.value }))}
                      rows={3}
                      className="w-full mt-4 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                )}

                <div className="space-y-4">
                  {cvData.projects && Array.isArray(cvData.projects) && cvData.projects.map((project, index) => (
                    <div key={project.id || index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-gray-900">{project.name}</h3>
                          {project.technologies && <p className="text-gray-600">Technologies: {project.technologies}</p>}
                          {project.link && (
                            <a href={project.link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800">
                              View Project
                            </a>
                          )}
                          {project.description && <p className="text-gray-700 mt-2">{project.description}</p>}
                        </div>
                        {isEditing && (
                          <button
                            onClick={() => removeItem('projects', project.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Hobbies Section */}
            {activeSection === 'hobbies' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold text-gray-900">Hobbies & Interests</h2>
                  {isEditing && (
                    <button
                      onClick={addHobby}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-200"
                    >
                      Add Hobby
                    </button>
                  )}
                </div>
                
                {isEditing && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-3">Add New Hobby</h3>
                    <div className="grid grid-cols-1 gap-4">
                      <input
                        type="text"
                        placeholder="Hobby Name"
                        value={newHobby.name}
                        onChange={(e) => setNewHobby(prev => ({ ...prev, name: e.target.value }))}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <textarea
                        placeholder="Description of your hobby..."
                        value={newHobby.description}
                        onChange={(e) => setNewHobby(prev => ({ ...prev, description: e.target.value }))}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  {cvData.hobbies && Array.isArray(cvData.hobbies) && cvData.hobbies.map((hobby, index) => (
                    <div key={hobby.id || index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-gray-900">{hobby.name}</h3>
                          {hobby.description && <p className="text-gray-700 mt-2">{hobby.description}</p>}
                        </div>
                        {isEditing && (
                          <button
                            onClick={() => removeItem('hobbies', hobby.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Achievements Section */}
            {activeSection === 'achievements' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-xl font-semibold text-gray-900">Achievements</h2>
                  {isEditing && (
                    <button
                      onClick={addAchievement}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-200"
                    >
                      Add Achievement
                    </button>
                  )}
                </div>
                
                {isEditing && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-3">Add New Achievement</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="Achievement Title"
                        value={newAchievement.title}
                        onChange={(e) => setNewAchievement(prev => ({ ...prev, title: e.target.value }))}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        placeholder="Date"
                        value={newAchievement.date}
                        onChange={(e) => setNewAchievement(prev => ({ ...prev, date: e.target.value }))}
                        className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <textarea
                      placeholder="Achievement Description"
                      value={newAchievement.description}
                      onChange={(e) => setNewAchievement(prev => ({ ...prev, description: e.target.value }))}
                      rows={3}
                      className="w-full mt-4 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                )}

                <div className="space-y-4">
                  {cvData.achievements && Array.isArray(cvData.achievements) && cvData.achievements.map((achievement, index) => (
                    <div key={achievement.id || index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-gray-900">{achievement.title}</h3>
                          <p className="text-gray-500">{achievement.date}</p>
                          {achievement.description && <p className="text-gray-700 mt-2">{achievement.description}</p>}
                        </div>
                        {isEditing && (
                          <button
                            onClick={() => removeItem('achievements', achievement.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

                         {/* Languages Section */}
             {activeSection === 'languages' && (
               <div className="space-y-6">
                 <div className="flex justify-between items-center">
                   <h2 className="text-xl font-semibold text-gray-900">Languages</h2>
                   {isEditing && (
                     <button
                       onClick={addLanguage}
                       className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-200"
                     >
                       Add Language
                     </button>
                   )}
                 </div>
                 
                 {isEditing && (
                   <div className="bg-gray-50 p-4 rounded-lg">
                     <h3 className="font-medium text-gray-900 mb-3">Add New Language</h3>
                     <div className="flex space-x-4">
                       <input
                         type="text"
                         placeholder="Language name"
                         value={newLanguage.language}
                         onChange={(e) => setNewLanguage(prev => ({ ...prev, language: e.target.value }))}
                         className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                       />
                       <select
                         value={newLanguage.proficiency}
                         onChange={(e) => setNewLanguage(prev => ({ ...prev, proficiency: e.target.value }))}
                         className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                       >
                         <option value="Beginner">Beginner</option>
                         <option value="Intermediate">Intermediate</option>
                         <option value="Advanced">Advanced</option>
                         <option value="Native">Native</option>
                         <option value="Fluent">Fluent</option>
                       </select>
                     </div>
                   </div>
                 )}

                 <div className="space-y-4">
                   {cvData.languages && Array.isArray(cvData.languages) && cvData.languages.map((language, index) => (
                     <div key={language.id || index} className="border border-gray-200 rounded-lg p-4">
                       <div className="flex justify-between items-start">
                         <div>
                           <h3 className="font-semibold text-gray-900">
                             {typeof language === 'string' ? language : language.language}
                           </h3>
                           {typeof language !== 'string' && language.proficiency && (
                             <p className="text-gray-600">Proficiency: {language.proficiency}</p>
                           )}
                         </div>
                         {isEditing && (
                           <button
                             onClick={() => removeItem('languages', language.id)}
                             className="text-red-600 hover:text-red-800"
                           >
                             Remove
                           </button>
                         )}
                       </div>
                     </div>
                   ))}
                 </div>
               </div>
             )}

                         {/* Volunteer Work Section */}
             {activeSection === 'volunteerWork' && (
               <div className="space-y-6">
                 <div className="flex justify-between items-center">
                   <h2 className="text-xl font-semibold text-gray-900">Volunteer Work</h2>
                   {isEditing && (
                     <button
                       onClick={addVolunteerWork}
                       className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-200"
                     >
                       Add Volunteer Work
                     </button>
                   )}
                 </div>
                 
                 {isEditing && (
                   <div className="bg-gray-50 p-4 rounded-lg">
                     <h3 className="font-medium text-gray-900 mb-3">Add New Volunteer Work</h3>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       <input
                         type="text"
                         placeholder="Role/Position"
                         value={newVolunteerWork.role}
                         onChange={(e) => setNewVolunteerWork(prev => ({ ...prev, role: e.target.value }))}
                         className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                       />
                       <input
                         type="text"
                         placeholder="Organization"
                         value={newVolunteerWork.organization}
                         onChange={(e) => setNewVolunteerWork(prev => ({ ...prev, organization: e.target.value }))}
                         className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                       />
                       <input
                         type="text"
                         placeholder="Duration (e.g., 2020-2023)"
                         value={newVolunteerWork.duration}
                         onChange={(e) => setNewVolunteerWork(prev => ({ ...prev, duration: e.target.value }))}
                         className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                       />
                     </div>
                     <textarea
                       placeholder="Description of your volunteer work..."
                       value={newVolunteerWork.description}
                       onChange={(e) => setNewVolunteerWork(prev => ({ ...prev, description: e.target.value }))}
                       rows={3}
                       className="w-full mt-4 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                     />
                   </div>
                 )}

                 <div className="space-y-4">
                   {cvData.volunteerWork && Array.isArray(cvData.volunteerWork) && cvData.volunteerWork.map((work, index) => (
                     <div key={work.id || index} className="border border-gray-200 rounded-lg p-4">
                       <div className="flex justify-between items-start">
                         <div>
                           <h3 className="font-semibold text-gray-900">{work.role}</h3>
                           <p className="text-gray-600">{work.organization}</p>
                           <p className="text-gray-500">{work.duration}</p>
                           {work.description && <p className="text-gray-700 mt-2">{work.description}</p>}
                         </div>
                         {isEditing && (
                           <button
                             onClick={() => removeItem('volunteerWork', work.id)}
                             className="text-red-600 hover:text-red-800"
                           >
                             Remove
                           </button>
                         )}
                       </div>
                     </div>
                   ))}
                 </div>
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CVBuilder; 