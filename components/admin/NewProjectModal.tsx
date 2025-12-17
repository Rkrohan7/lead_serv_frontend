
import React from 'react';
import { NewProjectData, ProjectStatus, ProjectType } from '../../types';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddProject: (projectData: NewProjectData) => void;
}

const NewProjectModal: React.FC<NewProjectModalProps> = ({ isOpen, onClose, onAddProject }) => {
  const [name, setName] = React.useState('');
  const [companyName, setCompanyName] = React.useState('');
  const [location, setLocation] = React.useState('');
  const [reraNumber, setReraNumber] = React.useState('');
  const [projectType, setProjectType] = React.useState<ProjectType>('Residential');
  const [projectStatus, setProjectStatus] = React.useState<ProjectStatus>('Pre-launch');
  const [description, setDescription] = React.useState('');
  const [totalFloors, setTotalFloors] = React.useState('');
  const [wings, setWings] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const floors = parseInt(totalFloors, 10);
    const wingsArray = wings.split(',').map(w => w.trim()).filter(Boolean);

    if (name.trim() && companyName.trim() && location.trim() && reraNumber.trim() && description.trim() && !isNaN(floors) && floors > 0) {
      onAddProject({ 
        name, 
        companyName,
        location, 
        reraNumber,
        projectType,
        projectStatus,
        description,
        totalFloors: floors, 
        wings: wingsArray,
      });
      // Reset form
      setName('');
      setCompanyName('');
      setLocation('');
      setReraNumber('');
      setProjectType('Residential');
      setProjectStatus('Pre-launch');
      setDescription('');
      setTotalFloors('');
      setWings('');
      onClose();
    } else {
      alert('Please fill all fields. Floors must be a positive number.');
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 animate-fadeIn"
      onClick={onClose}
      aria-labelledby="newProjectModalTitle"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-[var(--medium-bg)] p-6 sm:p-8 rounded-lg shadow-xl w-11/12 max-w-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="newProjectModalTitle" className="text-xl sm:text-2xl font-bold mb-6 text-[var(--text-primary)] text-center">Register New Project</h3>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="projectName" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Project Name</label>
              <input type="text" id="projectName" value={name} onChange={e => setName(e.target.value)} placeholder="Enter project name" required className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]" />
            </div>
            <div>
              <label htmlFor="companyName" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Project Company Name</label>
              <input type="text" id="companyName" value={companyName} onChange={e => setCompanyName(e.target.value)} placeholder="Enter company name" required className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]" />
            </div>
          </div>
          <div>
              <label htmlFor="reraNumber" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">RERA Number</label>
              <input type="text" id="reraNumber" value={reraNumber} onChange={e => setReraNumber(e.target.value)} placeholder="e.g., A51800000000" required className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="projectType" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Project Type</label>
              <select id="projectType" value={projectType} onChange={e => setProjectType(e.target.value as ProjectType)} required className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]">
                  <option value="Residential">Residential</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Mixed-Use">Mixed-Use</option>
              </select>
            </div>
            <div>
              <label htmlFor="projectStatus" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Project Status</label>
              <select id="projectStatus" value={projectStatus} onChange={e => setProjectStatus(e.target.value as ProjectStatus)} required className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]">
                  <option value="Pre-launch">Pre-launch</option>
                  <option value="Under Construction">Under Construction</option>
                  <option value="Ready to Move">Ready to Move</option>
              </select>
            </div>
             <div>
              <label htmlFor="projectLocation" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Location</label>
              <input type="text" id="projectLocation" value={location} onChange={e => setLocation(e.target.value)} placeholder="Enter project location" required className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]" />
            </div>
             <div>
              <label htmlFor="totalFloors" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Total Floors</label>
              <input type="number" id="totalFloors" value={totalFloors} onChange={e => setTotalFloors(e.target.value)} placeholder="e.g., 20" required min="1" className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]" />
            </div>
          </div>
          <div>
            <label htmlFor="wings" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Wings (comma separated)</label>
            <input type="text" id="wings" value={wings} onChange={e => setWings(e.target.value)} placeholder="e.g. A, B, C" className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]" />
          </div>
           <div>
              <label htmlFor="description" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Description</label>
              <textarea id="description" value={description} onChange={e => setDescription(e.target.value)} placeholder="A brief description of the project..." required rows={3} className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)] resize-y" />
            </div>
          <div className="flex justify-end gap-3 mt-4">
            <button type="button" onClick={onClose} className="px-5 py-2 rounded-md bg-gray-700 text-[var(--text-primary)] font-medium hover:bg-gray-600 transition-colors">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-md bg-[var(--primary-color)] text-white font-medium hover:bg-[#128c7e] transition-colors">Add Project</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewProjectModal;
