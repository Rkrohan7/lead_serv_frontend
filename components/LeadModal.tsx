import React from 'react';
import { Lead, NewLeadData, LeadStatus, UnitType, Source, LocationSetting, Budget, ClientProfile, LivingPlace } from '../types';

interface LeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddLead?: (leadData: NewLeadData) => void;
  onUpdateLead?: (leadData: Lead) => void;
  leadToEdit?: Lead | null;
  unitTypes: UnitType[];
  locationSettings: LocationSetting[];
  sources: Source[];
  budgets: Budget[];
  clientProfiles: ClientProfile[];
  livingPlaces: LivingPlace[];
}

const LeadModal: React.FC<LeadModalProps> = ({ isOpen, onClose, onAddLead, onUpdateLead, leadToEdit, unitTypes, locationSettings, sources, budgets, clientProfiles, livingPlaces }) => {
  const isEditing = !!leadToEdit;

  const [firstName, setFirstName] = React.useState('');
  const [lastName, setLastName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [initialInterest, setInitialInterest] = React.useState<string[]>([]);
  const [preferredLocation, setPreferredLocation] = React.useState('');
  const [budget, setBudget] = React.useState('');
  const [clientProfile, setClientProfile] = React.useState('');
  const [livingPlace, setLivingPlace] = React.useState('');
  const [leadStatus, setLeadStatus] = React.useState<LeadStatus>('New');
  const [channelSource, setChannelSource] = React.useState('');
  const [sourceName, setSourceName] = React.useState('');
  const [message, setMessage] = React.useState('');
  const [emailError, setEmailError] = React.useState<string | null>(null);
  const [isInterestDropdownOpen, setIsInterestDropdownOpen] = React.useState(false);
  const interestDropdownRef = React.useRef<HTMLDivElement>(null);


  const channelSources = React.useMemo(() => [...new Set(sources.map(s => s.channelSource))], [sources]);
  const sourceNames = React.useMemo(() => {
    if (!channelSource) return [];
    return sources.filter(s => s.channelSource === channelSource);
  }, [sources, channelSource]);

  React.useEffect(() => {
    if (channelSource) {
      if (!isEditing) { // Only auto-select source name if not in edit mode to preserve saved data
        const details = sources.filter(s => s.channelSource === channelSource);
        setSourceName(details[0]?.name || '');
      }
    } else {
      setSourceName('');
    }
  }, [channelSource, sources, isEditing]);
  
  React.useEffect(() => {
    if (isOpen) {
      if (isEditing && leadToEdit) {
        const nameParts = leadToEdit.name.split(' ');
        const first = nameParts.shift() || '';
        const last = nameParts.join(' ');
        setFirstName(first);
        setLastName(last);
        setEmail(leadToEdit.email);
        setPhone(leadToEdit.phone);
        setInitialInterest(leadToEdit.initialInterest);
        setPreferredLocation(leadToEdit.preferredLocation);
        setBudget(leadToEdit.budget || '');
        setClientProfile(leadToEdit.clientProfile || '');
        setLivingPlace(leadToEdit.livingPlace || '');
        setLeadStatus(leadToEdit.leadStatus);
        setChannelSource(leadToEdit.channelSource);
        setSourceName(leadToEdit.leadSource);
        setMessage(''); // Message is for new leads only
        setEmailError(null);
      } else {
        // Reset form for new lead
        setFirstName('');
        setLastName('');
        setEmail('');
        setPhone('');
        setInitialInterest([]);
        setPreferredLocation(locationSettings[0]?.name || '');
        setBudget(budgets[0]?.name || '');
        setClientProfile(clientProfiles[0]?.name || '');
        setLivingPlace(livingPlaces[0]?.name || '');
        setLeadStatus('New');
        setChannelSource(channelSources[0] || '');
        setMessage('');
        setEmailError(null);
      }
      setIsInterestDropdownOpen(false);
    }
  }, [isOpen, isEditing, leadToEdit, unitTypes, locationSettings, channelSources, budgets, clientProfiles, livingPlaces]);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (interestDropdownRef.current && !interestDropdownRef.current.contains(event.target as Node)) {
            setIsInterestDropdownOpen(false);
        }
    };
    if (isInterestDropdownOpen) {
        document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
        document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isInterestDropdownOpen]);


  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.trim() && !emailRegex.test(email)) {
      setEmailError('Please enter a valid email address.');
      return false;
    }
    setEmailError(null);
    return true;
  };

  const handleEmailChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    if (emailError) {
      setEmailError(null);
    }
  }, [emailError]);

  const handleInterestChange = (interest: string) => {
    setInitialInterest(prev =>
      prev.includes(interest)
        ? prev.filter(i => i !== interest)
        : [...prev, interest]
    );
  };

  const handleSubmit = React.useCallback((e: React.FormEvent) => {
    e.preventDefault();
    
    const isEmailValid = validateEmail(email);

    if (firstName.trim() && email.trim() && phone.trim() && initialInterest.length > 0 && preferredLocation.trim() && channelSource.trim() && sourceName.trim() && isEmailValid) {
      if (isEditing && onUpdateLead && leadToEdit) {
        const updatedLead: Lead = {
          ...leadToEdit,
          name: `${firstName} ${lastName}`.trim(),
          avatarInitials: `${firstName[0] || ''}${lastName[0] || ''}`.toUpperCase(),
          email,
          phone,
          initialInterest,
          preferredLocation,
          budget,
          clientProfile,
          livingPlace,
          leadStatus,
          channelSource,
          leadSource: sourceName,
        };
        onUpdateLead(updatedLead);
      } else if (!isEditing && onAddLead) {
        onAddLead({ firstName, lastName, email, phone, initialInterest, preferredLocation, budget, clientProfile, livingPlace, leadStatus, channelSource, sourceName, message });
      }
      onClose();
    } else {
      alert('Please fill in all required fields correctly.');
    }
  }, [firstName, lastName, email, phone, initialInterest, preferredLocation, budget, clientProfile, livingPlace, leadStatus, channelSource, sourceName, message, emailError, onAddLead, onUpdateLead, onClose, isEditing, leadToEdit]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 animate-fadeIn"
      onClick={onClose}
      aria-labelledby="leadModalTitle"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-[var(--medium-bg)] p-6 sm:p-8 rounded-lg shadow-xl w-11/12 max-w-2xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="leadModalTitle" className="text-xl sm:text-2xl font-bold mb-6 text-[var(--text-primary)] text-center flex-shrink-0">
          {isEditing ? 'Edit Lead' : 'Create New Lead'}
        </h3>
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto pr-4 -mr-4 flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="leadFirstName" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                First Name
              </label>
              <input
                type="text"
                id="leadFirstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Enter first name"
                className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]"
                required
                aria-required="true"
              />
            </div>
            <div>
              <label htmlFor="leadLastName" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                Last Name
              </label>
              <input
                type="text"
                id="leadLastName"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Enter last name"
                className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="leadPhone" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  id="leadPhone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter phone number"
                  className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]"
                  required
                  aria-required="true"
                />
              </div>
              <div>
                <label htmlFor="leadEmail" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                  Email
                </label>
                <input
                  type="email"
                  id="leadEmail"
                  value={email}
                  onChange={handleEmailChange}
                  onBlur={() => validateEmail(email)}
                  placeholder="Enter email address"
                  className={`w-full p-3 rounded-md border ${emailError ? 'border-red-500' : 'border-[var(--light-bg)]'} bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]`}
                  required
                  aria-required="true"
                  aria-invalid={emailError ? "true" : "false"}
                  aria-describedby={emailError ? "email-error" : undefined}
                />
                {emailError && (
                  <span id="email-error" className="text-red-500 text-xs mt-1 block" role="alert">
                    {emailError}
                  </span>
                )}
              </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                Initial Interest*
              </label>
              <div className="relative" ref={interestDropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsInterestDropdownOpen(prev => !prev)}
                  className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)] text-left flex justify-between items-center"
                  aria-haspopup="listbox"
                  aria-expanded={isInterestDropdownOpen}
                >
                  <span className="truncate">
                    {initialInterest.length > 0 ? initialInterest.join(', ') : 'Select Interests'}
                  </span>
                  <i className={`fas fa-chevron-down text-xs text-[var(--text-secondary)] transition-transform ${isInterestDropdownOpen ? 'rotate-180' : ''}`}></i>
                </button>
                {isInterestDropdownOpen && (
                  <div className="absolute z-10 w-full mt-1 bg-[var(--dark-bg)] border border-[var(--light-bg)] rounded-md shadow-lg max-h-60 overflow-y-auto animate-fadeInPopup">
                    <ul role="listbox" className="p-1">
                      {unitTypes.map(ut => (
                        <li key={ut.id} >
                          <label className="flex items-center gap-2 text-sm text-[var(--text-primary)] cursor-pointer w-full p-2 rounded-md hover:bg-[var(--light-bg)]">
                            <input
                              type="checkbox"
                              value={ut.name}
                              checked={initialInterest.includes(ut.name)}
                              onChange={() => handleInterestChange(ut.name)}
                              className="h-4 w-4 rounded border-gray-300 text-[var(--primary-color)] focus:ring-[var(--primary-color)] bg-[var(--dark-bg)]"
                            />
                            {ut.name}
                          </label>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
            <div>
              <label htmlFor="preferredLocation" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                Preferred Location
              </label>
              <select
                id="preferredLocation"
                value={preferredLocation}
                onChange={(e) => setPreferredLocation(e.target.value)}
                className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]"
                required
                aria-required="true"
              >
                <option value="" disabled>Select Location</option>
                {locationSettings.map(ls => <option key={ls.id} value={ls.name}>{ls.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="budget" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                Budget
              </label>
              <select id="budget" value={budget} onChange={e => setBudget(e.target.value)} className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]" required>
                <option value="" disabled>Select Budget</option>
                {budgets.map(b => <option key={b.id} value={b.name}>{b.name}</option>)}
              </select>
            </div>
             <div>
                <label htmlFor="clientProfile" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                    Client Profile
                </label>
                <select id="clientProfile" value={clientProfile} onChange={e => setClientProfile(e.target.value)} className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]" required>
                    <option value="" disabled>Select Profile</option>
                    {clientProfiles.map(cp => <option key={cp.id} value={cp.name}>{cp.name}</option>)}
                </select>
             </div>
           </div>
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
             <div>
                <label htmlFor="livingPlace" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                    Current Living Place
                </label>
                <select id="livingPlace" value={livingPlace} onChange={e => setLivingPlace(e.target.value)} className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]" required>
                    <option value="" disabled>Select Living Place</option>
                    {livingPlaces.map(lp => <option key={lp.id} value={lp.name}>{lp.name}</option>)}
                </select>
             </div>
              <div>
                <label htmlFor="channelSource" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                  Channel Source
                </label>
                <select
                  id="channelSource"
                  value={channelSource}
                  onChange={(e) => setChannelSource(e.target.value)}
                  className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]"
                  required
                  aria-required="true"
                >
                  <option value="" disabled>Select Channel</option>
                  {channelSources.map(cs => <option key={cs} value={cs}>{cs}</option>)}
                </select>
              </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="sourceName" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                  Source Name
                </label>
                <select
                  id="sourceName"
                  value={sourceName}
                  onChange={(e) => setSourceName(e.target.value)}
                  className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]"
                  required
                  disabled={!channelSource}
                  aria-required="true"
                >
                  <option value="" disabled>Select Source</option>
                  {sourceNames.map(sd => <option key={sd.id} value={sd.name}>{sd.name}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="leadStatus" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                  Lead Status
                </label>
                <select
                  id="leadStatus"
                  value={leadStatus}
                  onChange={(e) => setLeadStatus(e.target.value as LeadStatus)}
                  className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]"
                  required
                  aria-required="true"
                >
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Qualified">Qualified</option>
                  <option value="Unqualified">Unqualified</option>
                  <option value="Converted">Converted</option>
                </select>
              </div>
          </div>
          
          {!isEditing && (
            <div>
                <label htmlFor="leadMessage" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                Message
                </label>
                <textarea
                id="leadMessage"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                placeholder="Enter any initial message or notes..."
                className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)] resize-y"
                ></textarea>
            </div>
          )}


          <div className="flex justify-end gap-3 mt-4 flex-shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-md bg-gray-700 text-[var(--text-primary)] font-medium hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-md bg-[var(--primary-color)] text-white font-medium hover:bg-[#128c7e] transition-colors"
            >
              {isEditing ? 'Save Changes' : 'Create Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LeadModal;