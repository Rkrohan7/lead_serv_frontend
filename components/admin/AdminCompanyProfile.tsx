import React from 'react';
import { CompanyProfile } from '../../types';

interface AdminCompanyProfileProps {
  profile: CompanyProfile;
  onUpdateProfile: (updatedProfile: CompanyProfile) => void;
}

const AdminCompanyProfile: React.FC<AdminCompanyProfileProps> = ({ profile, onUpdateProfile }) => {
  const [formData, setFormData] = React.useState(profile);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(formData);
    alert('Company profile updated successfully!');
  };

  return (
    <div className="p-4 bg-[var(--medium-bg)] rounded-lg shadow-md h-full flex flex-col">
      <h3 className="text-xl font-bold mb-6 text-[var(--text-primary)]">Company Profile</h3>

      <div className="flex-1 overflow-y-auto pr-2">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-6">
          <fieldset className="border border-[var(--light-bg)] p-6 rounded-lg">
            <legend className="px-2 text-lg font-semibold text-[var(--text-primary)]">Basic Information</legend>
            <div className="space-y-4 mt-4">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Company Name</label>
                    <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]" />
                </div>
                <div>
                    <label htmlFor="address" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Company Address</label>
                    <textarea id="address" name="address" value={formData.address} onChange={handleChange} required rows={3} className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)] resize-y" />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Phone Number</label>
                        <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]" />
                    </div>
                     <div>
                        <label htmlFor="website" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Website</label>
                        <input type="url" id="website" name="website" value={formData.website} onChange={handleChange} className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]" />
                    </div>
                </div>
            </div>
          </fieldset>
          
          <fieldset className="border border-[var(--light-bg)] p-6 rounded-lg">
            <legend className="px-2 text-lg font-semibold text-[var(--text-primary)]">Branding</legend>
             <div className="mt-4">
                 <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Company Logo</label>
                 <div className="mt-1 flex items-center justify-center p-4 border-2 border-dashed border-[var(--light-bg)] rounded-md cursor-pointer hover:border-[var(--primary-color)] transition-colors">
                    <div className="text-center">
                        <i className="fas fa-cloud-upload-alt text-3xl mb-2 text-[var(--primary-color)]"></i>
                        <p className="text-sm">Click to upload new logo (PNG, JPG)</p>
                         <input type="file" className="hidden" />
                    </div>
                 </div>
            </div>
          </fieldset>

          <div className="flex justify-end pt-6 mt-6 border-t border-[var(--light-bg)]">
            <button type="submit" className="px-6 py-2 rounded-md bg-[var(--primary-color)] text-white font-medium hover:bg-[#128c7e] transition-colors">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminCompanyProfile;