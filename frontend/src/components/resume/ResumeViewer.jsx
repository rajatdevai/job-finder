import React, { useState, useEffect } from 'react';
import { useResumeStore } from '../../store/resumeStore';
import { Edit2, Save, Trash2, Mail, Phone, MapPin, Plus, X, GraduationCap, Briefcase, Award } from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * ResumeViewer component rendering parsed resume information with verification/editing.
 */
export default function ResumeViewer() {
  const { parsedResume, setParsedResume, clearResume } = useResumeStore();
  const [isEditing, setIsEditing] = useState(false);
  const [edited, setEdited] = useState({});
  const [newSkill, setNewSkill] = useState('');
  const [newTech, setNewTech] = useState('');

  useEffect(() => {
    if (parsedResume) {
      setEdited({ ...parsedResume });
    }
  }, [parsedResume]);

  if (!parsedResume) return null;

  const handleSave = () => {
    setParsedResume(edited);
    setIsEditing(false);
    toast.success('Resume details saved successfully!');
  };

  const handleReset = () => {
    setEdited({ ...parsedResume });
    setIsEditing(false);
  };

  const handleFieldChange = (key, value) => {
    setEdited(prev => ({ ...prev, [key]: value }));
  };

  // Helper lists modifications
  const addSkill = () => {
    if (!newSkill.trim()) return;
    setEdited(prev => ({ ...prev, skills: [...(prev.skills || []), newSkill.trim()] }));
    setNewSkill('');
  };

  const removeSkill = (idx) => {
    setEdited(prev => ({ ...prev, skills: prev.skills.filter((_, i) => i !== idx) }));
  };

  const addTech = () => {
    if (!newTech.trim()) return;
    setEdited(prev => ({ ...prev, tech_stack: [...(prev.tech_stack || []), newTech.trim()] }));
    setNewTech('');
  };

  const removeTech = (idx) => {
    setEdited(prev => ({ ...prev, tech_stack: prev.tech_stack.filter((_, i) => i !== idx) }));
  };

  // Lists inside edited
  const skillsList = edited.skills || [];
  const techStack = edited.tech_stack || [];
  const experiences = edited.experience || [];
  const educations = edited.education || [];

  return (
    <div className="space-y-6 max-w-5xl mx-auto text-textPrimary">
      {/* Header controls card */}
      <div className="bg-bgCard border border-borderMain rounded-xl p-5 flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-xl font-bold font-heading">{isEditing ? 'Verify & Edit Profile' : edited.name || 'Candidate Name'}</h2>
          <p className="text-sm text-textSecondary font-medium">{edited.current_title || 'Parsed Candidate Profile'}</p>
        </div>

        <div className="flex gap-2">
          {isEditing ? (
            <>
              <button
                onClick={handleReset}
                className="border border-borderMain hover:bg-bgMain px-4 py-2 rounded-lg text-sm text-textSecondary hover:text-textPrimary transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="bg-accentPrimary hover:bg-accentHover text-white px-4 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-1.5"
              >
                <Save size={15} />
                Save Changes
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="border border-borderMain hover:bg-bgMain px-4 py-2 rounded-lg text-sm text-textSecondary hover:text-textPrimary transition flex items-center gap-1.5"
              >
                <Edit2 size={15} />
                Edit Profile
              </button>
              <button
                onClick={() => {
                  if (confirm('Are you sure you want to clear this resume?')) {
                    clearResume();
                    toast.success('Resume profile cleared');
                  }
                }}
                className="border border-error/30 hover:bg-error/10 text-error px-4 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-1.5"
              >
                <Trash2 size={15} />
                Delete Profile
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Personal info & tags */}
        <div className="lg:col-span-1 space-y-6">
          {/* Personal details card */}
          <div className="bg-bgCard border border-borderMain rounded-xl p-5 space-y-4">
            <h3 className="text-xs uppercase font-bold tracking-wider text-accentPrimary border-b border-borderMain/50 pb-2">
              Contact Information
            </h3>

            <div className="space-y-3 text-sm">
              <div className="space-y-1">
                <span className="text-[10px] text-textSecondary uppercase font-bold">Full Name</span>
                {isEditing ? (
                  <input
                    type="text"
                    value={edited.name || ''}
                    onChange={(e) => handleFieldChange('name', e.target.value)}
                    className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2 text-textPrimary focus:outline-none focus:border-accentPrimary"
                  />
                ) : (
                  <div className="font-semibold">{edited.name || 'N/A'}</div>
                )}
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-textSecondary uppercase font-bold">Email Address</span>
                {isEditing ? (
                  <input
                    type="text"
                    value={edited.email || ''}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2 text-textPrimary focus:outline-none focus:border-accentPrimary"
                  />
                ) : (
                  <div className="flex items-center gap-1.5 font-medium">
                    <Mail size={14} className="text-accentPrimary shrink-0" />
                    <span>{edited.email || 'N/A'}</span>
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-textSecondary uppercase font-bold">Phone Number</span>
                {isEditing ? (
                  <input
                    type="text"
                    value={edited.phone || ''}
                    onChange={(e) => handleFieldChange('phone', e.target.value)}
                    className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2 text-textPrimary focus:outline-none focus:border-accentPrimary"
                  />
                ) : (
                  <div className="flex items-center gap-1.5 font-medium">
                    <Phone size={14} className="text-accentPrimary shrink-0" />
                    <span>{edited.phone || 'N/A'}</span>
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-textSecondary uppercase font-bold">Location</span>
                {isEditing ? (
                  <input
                    type="text"
                    value={edited.location || ''}
                    onChange={(e) => handleFieldChange('location', e.target.value)}
                    className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2 text-textPrimary focus:outline-none focus:border-accentPrimary"
                  />
                ) : (
                  <div className="flex items-center gap-1.5 font-medium">
                    <MapPin size={14} className="text-accentPrimary shrink-0" />
                    <span>{edited.location || 'N/A'}</span>
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-textSecondary uppercase font-bold">Total Experience (Years)</span>
                {isEditing ? (
                  <input
                    type="number"
                    value={edited.total_experience_years || ''}
                    onChange={(e) => handleFieldChange('total_experience_years', parseFloat(e.target.value) || 0)}
                    className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-2 text-textPrimary focus:outline-none focus:border-accentPrimary"
                  />
                ) : (
                  <div className="font-semibold">{edited.total_experience_years || 0} years</div>
                )}
              </div>
            </div>
          </div>

          {/* Skills & Tech stack card */}
          <div className="bg-bgCard border border-borderMain rounded-xl p-5 space-y-4">
            <h3 className="text-xs uppercase font-bold tracking-wider text-accentPrimary border-b border-borderMain/50 pb-2">
              Skills & Tech Stack
            </h3>

            {/* Core Tech Stack */}
            <div className="space-y-2">
              <span className="text-[10px] text-textSecondary uppercase font-bold block">Tech Stack</span>
              <div className="flex flex-wrap gap-1.5">
                {techStack.map((tech, idx) => (
                  <span
                    key={idx}
                    className="bg-accentPrimary/10 border border-accentPrimary/25 text-accentPrimary text-[11px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1"
                  >
                    {tech}
                    {isEditing && (
                      <button onClick={() => removeTech(idx)} className="hover:text-error">
                        <X size={10} />
                      </button>
                    )}
                  </span>
                ))}
              </div>
              {isEditing && (
                <div className="flex gap-1.5 mt-2">
                  <input
                    type="text"
                    value={newTech}
                    onChange={(e) => setNewTech(e.target.value)}
                    placeholder="Add technology..."
                    className="flex-1 bg-bgMain border border-borderMain/50 rounded-lg p-1.5 text-xs text-textPrimary focus:outline-none focus:border-accentPrimary"
                  />
                  <button onClick={addTech} className="p-2 bg-accentPrimary hover:bg-accentHover rounded-lg text-white">
                    <Plus size={12} />
                  </button>
                </div>
              )}
            </div>

            {/* Core Skills */}
            <div className="space-y-2 pt-2 border-t border-borderMain/30">
              <span className="text-[10px] text-textSecondary uppercase font-bold block">Core Skills</span>
              <div className="flex flex-wrap gap-1.5">
                {skillsList.map((skill, idx) => (
                  <span
                    key={idx}
                    className="bg-bgMain border border-borderMain text-textSecondary text-[11px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1"
                  >
                    {skill}
                    {isEditing && (
                      <button onClick={() => removeSkill(idx)} className="hover:text-error">
                        <X size={10} />
                      </button>
                    )}
                  </span>
                ))}
              </div>
              {isEditing && (
                <div className="flex gap-1.5 mt-2">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    placeholder="Add skill..."
                    className="flex-1 bg-bgMain border border-borderMain/50 rounded-lg p-1.5 text-xs text-textPrimary focus:outline-none focus:border-accentPrimary"
                  />
                  <button onClick={addSkill} className="p-2 bg-accentPrimary hover:bg-accentHover rounded-lg text-white">
                    <Plus size={12} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Experience, education & Summary */}
        <div className="lg:col-span-2 space-y-6">
          {/* Summary Card */}
          <div className="bg-bgCard border border-borderMain rounded-xl p-5 space-y-3">
            <h3 className="text-xs uppercase font-bold tracking-wider text-accentPrimary border-b border-borderMain/50 pb-2">
              Professional Summary
            </h3>
            {isEditing ? (
              <textarea
                value={edited.summary || ''}
                onChange={(e) => handleFieldChange('summary', e.target.value)}
                rows={4}
                className="w-full bg-bgMain border border-borderMain/50 rounded-lg p-3 text-sm text-textPrimary focus:outline-none focus:border-accentPrimary resize-y leading-relaxed"
              />
            ) : (
              <p className="text-sm text-textSecondary leading-relaxed">{edited.summary || 'No summary available.'}</p>
            )}
          </div>

          {/* Work Experience */}
          <div className="bg-bgCard border border-borderMain rounded-xl p-5 space-y-4">
            <h3 className="text-xs uppercase font-bold tracking-wider text-accentPrimary border-b border-borderMain/50 pb-2 flex items-center gap-1.5">
              <Briefcase size={14} />
              Professional Experience
            </h3>

            <div className="space-y-4">
              {experiences.map((exp, idx) => (
                <div key={idx} className="relative pl-4 border-l-2 border-borderMain/60 py-1 space-y-1">
                  <div className="absolute w-2.5 h-2.5 rounded-full bg-accentPrimary -left-[6px] top-2" />
                  <div className="flex justify-between items-start gap-2 flex-wrap">
                    <h4 className="text-sm font-bold text-textPrimary">{exp.title}</h4>
                    <span className="text-xs text-textSecondary font-semibold">{exp.duration}</span>
                  </div>
                  <p className="text-xs font-semibold text-accentPrimary/90">{exp.company}</p>
                  
                  {exp.highlights && exp.highlights.length > 0 && (
                    <ul className="list-disc pl-4 space-y-1 text-xs text-textSecondary mt-2">
                      {exp.highlights.map((bullet, bIdx) => (
                        <li key={bIdx} className="leading-relaxed">{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
              {experiences.length === 0 && (
                <p className="text-xs text-textSecondary">No experience listed.</p>
              )}
            </div>
          </div>

          {/* Education */}
          <div className="bg-bgCard border border-borderMain rounded-xl p-5 space-y-4">
            <h3 className="text-xs uppercase font-bold tracking-wider text-accentPrimary border-b border-borderMain/50 pb-2 flex items-center gap-1.5">
              <GraduationCap size={15} />
              Education
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {educations.map((edu, idx) => (
                <div key={idx} className="bg-bgMain/40 border border-borderMain/50 rounded-xl p-3.5 space-y-1.5">
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span className="text-accentPrimary">{edu.degree}</span>
                    <span className="text-textSecondary">{edu.year}</span>
                  </div>
                  <p className="text-xs text-textPrimary font-bold">{edu.institution}</p>
                </div>
              ))}
              {educations.length === 0 && (
                <p className="text-xs text-textSecondary">No education history available.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
