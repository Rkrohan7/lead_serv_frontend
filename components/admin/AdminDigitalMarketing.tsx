
import React from 'react';
import { Project, FacebookPage, FacebookForm, FacebookLeadRaw, Lead } from '../../types';

interface AdminDigitalMarketingProps {
  activeItem: string;
  projects: Project[];
}

const CRM_FIELDS = [
    { key: 'name', label: 'Full Name', icon: 'fas fa-user', type: 'string' },
    { key: 'email', label: 'Email Address', icon: 'fas fa-envelope', type: 'email' },
    { key: 'phone', label: 'Phone Number', icon: 'fas fa-phone', type: 'phone' },
    { key: 'budget', label: 'Budget', icon: 'fas fa-wallet', type: 'string' },
    { key: 'preferredLocation', label: 'Preferred Location', icon: 'fas fa-map-marker-alt', type: 'string' },
    { key: 'message', label: 'Notes / Message', icon: 'fas fa-comment-alt', type: 'text' },
    { key: 'leadSource', label: 'Source Name', icon: 'fas fa-tag', type: 'string' },
];

// --- Mock Data & Graph API Simulation ---

const MOCK_LEAD_DATA: Record<string, FacebookLeadRaw[]> = {
    'form_1': [
        { id: 'l_001', created_time: new Date().toISOString(), form_id: 'form_1', field_data: [{ name: 'full_name', values: ['Alice Johnson'] }, { name: 'email', values: ['alice@example.com'] }, { name: 'phone_number', values: ['+15550199'] }, { name: 'city', values: ['Downtown'] }, { name: 'budget_select', values: ['$750k'] }] },
        { id: 'l_002', created_time: new Date(Date.now() - 86400000).toISOString(), form_id: 'form_1', field_data: [{ name: 'full_name', values: ['Bob Smith'] }, { name: 'email', values: ['bob@test.com'] }, { name: 'phone_number', values: ['+15550200'] }, { name: 'city', values: ['Suburbs'] }, { name: 'budget_select', values: ['$1M+'] }] },
    ],
    'form_2': [
        { id: 'l_003', created_time: new Date().toISOString(), form_id: 'form_2', field_data: [{ name: 'name', values: ['Charlie Brown'] }, { name: 'user_email', values: ['charlie@peanuts.com'] }] }
    ]
};

const MockGraphAPI = {
    login: () => new Promise<{accessToken: string, userID: string}>(resolve => setTimeout(() => resolve({ accessToken: 'mock_access_token_123', userID: '8837462910' }), 1500)),
    getPages: () => new Promise<FacebookPage[]>(resolve => setTimeout(() => resolve([
        {
            id: '1001',
            name: 'LeadSarv Realty',
            category: 'Real Estate Agent',
            imageUrl: 'https://ui-avatars.com/api/?name=LeadSarv+Realty&background=1877F2&color=fff',
            forms: [
                { 
                    id: 'form_1', 
                    name: 'Summer Villa Inquiry', 
                    status: 'ACTIVE', 
                    leadCount: 124, 
                    mappedProjectId: '', 
                    isSyncing: false,
                    fields: [
                        { key: 'full_name', label: 'Full Name', example: 'John Doe' },
                        { key: 'email', label: 'Email', example: 'john@example.com' },
                        { key: 'phone_number', label: 'Phone Number', example: '+1 555 0123' },
                        { key: 'city', label: 'City', example: 'New York' },
                        { key: 'budget_select', label: 'Your Budget', example: '$500k - $1M' }
                    ],
                    fieldMapping: {
                        'full_name': 'name',
                        'email': 'email',
                        'phone_number': 'phone'
                    }
                },
                { 
                    id: 'form_2', 
                    name: 'Downtown Apartment Interest', 
                    status: 'ACTIVE', 
                    leadCount: 85, 
                    mappedProjectId: '', 
                    isSyncing: false,
                    fields: [
                        { key: 'name', label: 'Name', example: 'Jane Smith' },
                        { key: 'user_email', label: 'User Email', example: 'jane@test.com' }
                    ],
                    fieldMapping: {}
                }
            ]
        },
        {
            id: '1002',
            name: 'Metropolis Living',
            category: 'Property Management',
            imageUrl: 'https://ui-avatars.com/api/?name=Metropolis+Living&background=1877F2&color=fff',
            forms: []
        }
    ]), 1000)),
    getLeads: (formId: string) => new Promise<FacebookLeadRaw[]>(resolve => setTimeout(() => resolve(MOCK_LEAD_DATA[formId] || []), 800))
};

// --- Helper Functions ---

const processLeads = (rawLeads: FacebookLeadRaw[], mapping: Record<string, string>): Partial<Lead>[] => {
    return rawLeads.map(raw => {
        const processed: any = {
            id: `fb_${raw.id}`, // Prefix to avoid collision
            leadSource: 'Facebook Ads',
            leadDate: raw.created_time.split('T')[0],
            leadStatus: 'New'
        };
        
        raw.field_data.forEach(field => {
            const crmField = mapping[field.name];
            if (crmField && field.values.length > 0) {
                processed[crmField] = field.values[0];
            }
        });
        
        // Fill required display fields if missing
        if (!processed.name) processed.name = 'Unknown Lead';
        if (!processed.email) processed.email = 'No Email';
        if (!processed.phone) processed.phone = '';

        return processed as Partial<Lead>;
    });
};

// --- Sub-Components ---

const LeadsSheetModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    form: FacebookForm;
    rawLeads: FacebookLeadRaw[];
}> = ({ isOpen, onClose, form, rawLeads }) => {
    const processedLeads = React.useMemo(() => processLeads(rawLeads, form.fieldMapping), [rawLeads, form.fieldMapping]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex justify-center items-center z-50 p-4 animate-fadeIn backdrop-blur-sm">
             <div className="bg-[var(--medium-bg)] rounded-xl shadow-2xl w-full max-w-6xl border border-[var(--light-bg)] flex flex-col h-[85vh]">
                <div className="p-6 border-b border-[var(--light-bg)] flex justify-between items-center bg-[var(--dark-bg)] rounded-t-xl">
                    <div>
                        <h3 className="text-xl font-bold text-[var(--text-primary)] flex items-center gap-2">
                            <i className="fab fa-facebook text-[#1877F2]"></i> Leads from "{form.name}"
                        </h3>
                        <p className="text-sm text-[var(--text-secondary)] mt-1">
                            Showing {processedLeads.length} fetched leads based on current mapping.
                        </p>
                    </div>
                    <button onClick={onClose} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                        <i className="fas fa-times text-xl"></i>
                    </button>
                </div>
                
                <div className="flex-1 overflow-auto p-0">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-[var(--light-bg)] text-[var(--text-primary)] sticky top-0 z-10 shadow-sm">
                            <tr>
                                <th className="p-4 font-semibold whitespace-nowrap">Date</th>
                                <th className="p-4 font-semibold whitespace-nowrap">Name (Mapped)</th>
                                <th className="p-4 font-semibold whitespace-nowrap">Email (Mapped)</th>
                                <th className="p-4 font-semibold whitespace-nowrap">Phone (Mapped)</th>
                                <th className="p-4 font-semibold whitespace-nowrap">Other Fields</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--light-bg)]">
                            {processedLeads.map((lead) => (
                                <tr key={lead.id} className="hover:bg-[var(--dark-bg)] transition-colors">
                                    <td className="p-4 text-[var(--text-secondary)] whitespace-nowrap font-mono text-xs">{new Date(lead.leadDate!).toLocaleDateString()}</td>
                                    <td className="p-4 text-[var(--text-primary)] font-medium">{lead.name}</td>
                                    <td className="p-4 text-[var(--text-secondary)]">{lead.email}</td>
                                    <td className="p-4 text-[var(--text-secondary)]">{lead.phone}</td>
                                    <td className="p-4 text-[var(--text-secondary)] text-xs">
                                        {/* Display fields that were mapped to other CRM fields */}
                                        {Object.entries(lead).map(([k, v]) => {
                                            if (['id', 'name', 'email', 'phone', 'leadSource', 'leadDate', 'leadStatus', 'avatarInitials'].includes(k)) return null;
                                            return (
                                                <span key={k} className="inline-block bg-[var(--light-bg)] px-2 py-1 rounded mr-2 mb-1">
                                                    {k}: {String(v)}
                                                </span>
                                            );
                                        })}
                                    </td>
                                </tr>
                            ))}
                            {processedLeads.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-[var(--text-secondary)]">
                                        No leads found or mapping is incomplete.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                
                <div className="p-4 border-t border-[var(--light-bg)] bg-[var(--dark-bg)] rounded-b-xl flex justify-between items-center">
                    <p className="text-xs text-[var(--text-secondary)]">
                        <i className="fas fa-info-circle mr-1"></i> Syncing will automatically import these leads into the main database.
                    </p>
                    <button className="px-5 py-2 rounded-lg bg-[var(--primary-color)] text-white font-bold hover:bg-[#128c7e] transition-colors shadow-md">
                        Import {processedLeads.length} Leads
                    </button>
                </div>
             </div>
        </div>
    );
};

const MappingModal: React.FC<{ 
    isOpen: boolean; 
    onClose: () => void; 
    form: FacebookForm; 
    onSave: (formId: string, mapping: Record<string, string>) => void; 
}> = ({ isOpen, onClose, form, onSave }) => {
    const [mapping, setMapping] = React.useState<Record<string, string>>(form.fieldMapping || {});

    React.useEffect(() => {
        setMapping(form.fieldMapping || {});
    }, [form]);

    const handleMapChange = (fbFieldKey: string, crmFieldKey: string) => {
        setMapping(prev => ({ ...prev, [fbFieldKey]: crmFieldKey }));
    };

    const handleSave = () => {
        onSave(form.id, mapping);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex justify-center items-center z-50 p-4 animate-fadeIn backdrop-blur-sm">
            <div className="bg-[var(--medium-bg)] rounded-xl shadow-2xl w-full max-w-4xl border border-[var(--light-bg)] flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-[var(--light-bg)] flex justify-between items-center bg-[var(--dark-bg)] rounded-t-xl">
                    <div>
                        <h3 className="text-xl font-bold text-[var(--text-primary)] flex items-center gap-2">
                            <i className="fas fa-random text-[var(--primary-color)]"></i> Parameter Mapping
                        </h3>
                        <p className="text-sm text-[var(--text-secondary)]">Map <strong>{form.name}</strong> fields to LeadSarv</p>
                    </div>
                    <button onClick={onClose} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                        <i className="fas fa-times text-xl"></i>
                    </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-8 bg-[var(--medium-bg)] relative">
                    {/* Visual Flow Header */}
                    <div className="flex items-center justify-between mb-8 px-4">
                         <div className="flex flex-col items-center gap-2">
                             <div className="w-12 h-12 rounded-full bg-[#1877F2] flex items-center justify-center text-white text-xl shadow-lg">
                                 <i className="fab fa-facebook-f"></i>
                             </div>
                             <span className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wide">Source</span>
                         </div>
                         <div className="flex-1 h-0.5 bg-gradient-to-r from-[#1877F2] via-[var(--text-secondary)] to-[var(--primary-color)] mx-4 relative opacity-30">
                              <i className="fas fa-chevron-right absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 text-[var(--text-secondary)] bg-[var(--medium-bg)] px-2"></i>
                         </div>
                         <div className="flex flex-col items-center gap-2">
                             <div className="w-12 h-12 rounded-full bg-[var(--primary-color)] flex items-center justify-center text-white text-xl shadow-lg">
                                 <i className="fas fa-database"></i>
                             </div>
                             <span className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wide">Destination</span>
                         </div>
                    </div>

                    <div className="space-y-4">
                        {form.fields.map((fbField) => {
                            const isMapped = !!mapping[fbField.key];
                            return (
                                <div key={fbField.key} className={`flex flex-col md:flex-row items-center gap-4 p-4 rounded-lg border transition-all duration-300 ${isMapped ? 'bg-[var(--dark-bg)] border-[var(--primary-color)]/30' : 'bg-[var(--dark-bg)]/50 border-[var(--light-bg)]'}`}>
                                    
                                    {/* Source Field (FB) */}
                                    <div className="flex-1 w-full">
                                        <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">Facebook Field</label>
                                        <div className="flex items-center gap-3 p-3 bg-[var(--medium-bg)] rounded-md border border-[var(--light-bg)]">
                                            <i className="fas fa-tag text-blue-400"></i>
                                            <div>
                                                <p className="text-sm font-semibold text-[var(--text-primary)]">{fbField.label}</p>
                                                <p className="text-[10px] text-[var(--text-secondary)] font-mono">{fbField.key} (e.g., {fbField.example})</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Connector */}
                                    <div className="text-[var(--text-secondary)]">
                                        <i className="fas fa-arrow-right transform rotate-90 md:rotate-0"></i>
                                    </div>

                                    {/* Destination Field (CRM) */}
                                    <div className="flex-1 w-full">
                                        <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase mb-1">LeadSarv Field</label>
                                        <div className="relative">
                                            <select
                                                value={mapping[fbField.key] || ''}
                                                onChange={(e) => handleMapChange(fbField.key, e.target.value)}
                                                className={`w-full p-3 pl-10 rounded-md border appearance-none focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] transition-all cursor-pointer font-medium text-sm ${mapping[fbField.key] ? 'bg-[var(--primary-color)]/10 border-[var(--primary-color)] text-[var(--text-primary)]' : 'bg-[var(--medium-bg)] border-[var(--light-bg)] text-[var(--text-secondary)]'}`}
                                            >
                                                <option value="">-- Select Field --</option>
                                                <option value="ignore" className="text-gray-400 italic">-- Ignore Field --</option>
                                                {CRM_FIELDS.map(field => (
                                                    <option key={field.key} value={field.key}>
                                                        {field.label}
                                                    </option>
                                                ))}
                                            </select>
                                            <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                                                 {mapping[fbField.key] ? (
                                                     <i className={`${CRM_FIELDS.find(f => f.key === mapping[fbField.key])?.icon} text-[var(--primary-color)]`}></i>
                                                 ) : (
                                                     <i className="fas fa-question-circle text-[var(--text-secondary)]"></i>
                                                 )}
                                            </div>
                                            <i className="fas fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--text-secondary)] pointer-events-none"></i>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="p-6 border-t border-[var(--light-bg)] bg-[var(--dark-bg)] rounded-b-xl flex justify-end gap-3">
                    <button onClick={onClose} className="px-6 py-2 rounded-lg border border-[var(--light-bg)] text-[var(--text-secondary)] hover:bg-[var(--medium-bg)] hover:text-[var(--text-primary)] transition-colors font-medium">
                        Cancel
                    </button>
                    <button onClick={handleSave} className="px-6 py-2 rounded-lg bg-[var(--primary-color)] text-white font-bold hover:bg-[#128c7e] shadow-lg transition-all transform hover:-translate-y-0.5">
                        Save Mapping
                    </button>
                </div>
            </div>
        </div>
    );
};


const AdminDigitalMarketing: React.FC<AdminDigitalMarketingProps> = ({ activeItem, projects }) => {
    // State for Meta Integration
    const [isFbConnected, setIsFbConnected] = React.useState(false);
    const [isFbLoading, setIsFbLoading] = React.useState(false);
    const [fbPages, setFbPages] = React.useState<FacebookPage[]>([]);
    const [searchTerm, setSearchTerm] = React.useState('');
    const [editingForm, setEditingForm] = React.useState<{ pageId: string; form: FacebookForm } | null>(null);
    const [viewingLeadsForm, setViewingLeadsForm] = React.useState<{ form: FacebookForm; leads: FacebookLeadRaw[] } | null>(null);

    const handleFacebookLogin = async () => {
        setIsFbLoading(true);
        try {
            const authData = await MockGraphAPI.login();
            if (authData.accessToken) {
                const pages = await MockGraphAPI.getPages();
                setFbPages(pages);
                setIsFbConnected(true);
            }
        } catch (error) {
            console.error("FB Login Failed", error);
            alert("Failed to connect to Facebook.");
        } finally {
            setIsFbLoading(false);
        }
    };

    const handleDisconnect = () => {
        if(window.confirm("Are you sure you want to disconnect Facebook? Lead syncing will stop.")) {
            setIsFbConnected(false);
            setFbPages([]);
        }
    };

    const handleProjectMappingChange = (pageId: string, formId: string, projectId: string) => {
        setFbPages(prevPages => prevPages.map(page => {
            if (page.id === pageId) {
                return {
                    ...page,
                    forms: page.forms.map(form => 
                        form.id === formId ? { ...form, mappedProjectId: projectId } : form
                    )
                };
            }
            return page;
        }));
    };

    const handleFieldMappingSave = (formId: string, mapping: Record<string, string>) => {
         if (!editingForm) return;
         setFbPages(prevPages => prevPages.map(page => {
            if (page.id === editingForm.pageId) {
                return {
                    ...page,
                    forms: page.forms.map(form => 
                        form.id === formId ? { ...form, fieldMapping: mapping } : form
                    )
                };
            }
            return page;
        }));
        setEditingForm(null);
    };

    const toggleSync = (pageId: string, formId: string) => {
        setFbPages(prevPages => prevPages.map(page => {
            if (page.id === pageId) {
                return {
                    ...page,
                    forms: page.forms.map(form => 
                        form.id === formId ? { ...form, isSyncing: !form.isSyncing } : form
                    )
                };
            }
            return page;
        }));
    };
    
    const handleFetchLeads = async (form: FacebookForm) => {
        try {
            const leads = await MockGraphAPI.getLeads(form.id);
            // Update local state to cache the leads
            setFbPages(prev => prev.map(p => ({
                ...p,
                forms: p.forms.map(f => f.id === form.id ? { ...f, leads } : f)
            })));
            setViewingLeadsForm({ form, leads });
        } catch (e) {
            console.error(e);
            alert("Failed to fetch leads.");
        }
    };

    const filteredPages = React.useMemo(() => {
        if (!searchTerm) return fbPages;
        return fbPages.map(page => ({
            ...page,
            forms: page.forms.filter(form => 
                form.name.toLowerCase().includes(searchTerm.toLowerCase())
            )
        })).filter(page => page.forms.length > 0);
    }, [fbPages, searchTerm]);

    const renderContent = () => {
        switch (activeItem) {
            case 'meta':
                return (
                    <div className="space-y-8 animate-fadeIn">
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                            <div>
                                <h4 className="text-xl font-bold text-[var(--text-primary)] mb-2 flex items-center gap-3">
                                    <div className="bg-[#1877F2] text-white p-2 rounded-lg shadow-md">
                                        <i className="fab fa-facebook-f text-xl"></i>
                                    </div>
                                    Meta (Facebook) Integration
                                </h4>
                                <p className="text-sm text-[var(--text-secondary)] max-w-2xl">
                                    Connect your Facebook Lead Ads to automatically create leads in LeadSarv. Map specific forms to projects and define how data fields align.
                                </p>
                            </div>
                            {isFbConnected && (
                                <div className="flex gap-3">
                                    <button 
                                        onClick={handleFacebookLogin} 
                                        className="px-4 py-2 rounded-md bg-[var(--light-bg)] text-[var(--text-primary)] hover:bg-[var(--medium-bg)] border border-[var(--light-bg)] transition-colors text-sm font-medium flex items-center gap-2"
                                    >
                                        <i className="fas fa-sync-alt"></i> Refresh
                                    </button>
                                </div>
                            )}
                        </div>

                        {!isFbConnected ? (
                            <div className="bg-[var(--dark-bg)] p-12 rounded-xl border border-[var(--light-bg)] text-center flex flex-col items-center justify-center shadow-inner relative overflow-hidden group">
                                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-cyan-400"></div>
                                <div className="w-24 h-24 bg-[#1877F2]/10 rounded-full flex items-center justify-center mb-6 border border-[#1877F2]/20 group-hover:scale-110 transition-transform duration-500">
                                    <i className="fab fa-facebook-f text-5xl text-[#1877F2]"></i>
                                </div>
                                <h5 className="text-2xl font-bold text-[var(--text-primary)] mb-3">Connect Your Account</h5>
                                <p className="text-[var(--text-secondary)] mb-8 max-w-md leading-relaxed">
                                    To start syncing leads, we need permission to access your Facebook Pages and Lead Gen Forms. This connection is secure.
                                </p>
                                <button 
                                    onClick={handleFacebookLogin}
                                    disabled={isFbLoading}
                                    className="px-8 py-4 rounded-lg bg-[#1877F2] text-white font-bold text-lg hover:bg-[#166fe5] transition-all flex items-center gap-3 shadow-xl hover:shadow-2xl disabled:opacity-70 disabled:cursor-not-allowed transform hover:-translate-y-1"
                                >
                                    {isFbLoading ? (
                                        <>
                                            <i className="fas fa-circle-notch fa-spin"></i> Connecting...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fab fa-facebook-square text-2xl"></i> Login with Facebook
                                        </>
                                    )}
                                </button>
                                <p className="mt-6 text-xs text-[var(--text-secondary)] flex items-center gap-1 opacity-60">
                                    <i className="fas fa-lock"></i> Authenticated via Graph API
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {/* Connected Account Status */}
                                <div className="bg-[var(--medium-bg)] border border-[var(--light-bg)] p-5 rounded-xl flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm">
                                    <div className="flex items-center gap-4">
                                        <div className="relative">
                                            <img src="https://ui-avatars.com/api/?name=Admin+User&background=1877F2&color=fff&size=128" alt="Profile" className="w-14 h-14 rounded-full border-2 border-[#1877F2] shadow-sm" />
                                            <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-[var(--medium-bg)]" title="Active"></div>
                                        </div>
                                        <div>
                                            <p className="text-lg font-bold text-[var(--text-primary)]">LeadSarv Admin</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-xs font-mono bg-[#1877F2]/10 text-[#1877F2] px-2 py-0.5 rounded border border-[#1877F2]/20">ID: 8837462910</span>
                                                <span className="text-xs text-green-500 font-medium flex items-center gap-1"><i className="fas fa-check-circle"></i> Connected via Graph API</span>
                                            </div>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={handleDisconnect}
                                        className="text-sm text-red-400 hover:text-red-300 font-medium hover:bg-red-400/10 px-4 py-2 rounded-lg transition-colors border border-transparent hover:border-red-400/20"
                                    >
                                        Disconnect Account
                                    </button>
                                </div>

                                {/* Filter & Search */}
                                <div className="relative group">
                                    <input 
                                        type="text" 
                                        placeholder="Search pages or forms..." 
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="w-full p-3 pl-10 rounded-lg bg-[var(--dark-bg)] border border-[var(--light-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)] transition-all focus:ring-1 focus:ring-[var(--primary-color)]"
                                    />
                                    <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] group-hover:text-[var(--primary-color)] transition-colors"></i>
                                </div>

                                {/* Forms List */}
                                <div className="space-y-6">
                                    {filteredPages.map(page => (
                                        <div key={page.id} className="border border-[var(--light-bg)] rounded-xl overflow-hidden bg-[var(--medium-bg)] shadow-sm transition-shadow hover:shadow-md">
                                            {/* Page Header */}
                                            <div className="p-4 bg-[var(--dark-bg)] border-b border-[var(--light-bg)] flex items-center gap-3">
                                                <img src={page.imageUrl} alt={page.name} className="w-10 h-10 rounded-lg object-cover shadow-sm" />
                                                <div>
                                                    <h3 className="font-bold text-[var(--text-primary)]">{page.name}</h3>
                                                    <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wider font-semibold">{page.category}</p>
                                                </div>
                                            </div>
                                            
                                            {/* Forms */}
                                            <div className="divide-y divide-[var(--light-bg)]">
                                                {page.forms.map(form => (
                                                    <div key={form.id} className={`p-4 transition-colors ${form.isSyncing ? 'bg-[var(--primary-color)]/5' : ''}`}>
                                                        <div className="flex flex-col xl:flex-row xl:items-center gap-6">
                                                            
                                                            {/* Form Info */}
                                                            <div className="flex-1 min-w-0">
                                                                <div className="flex items-center gap-2 mb-1">
                                                                    <div className={`p-1.5 rounded bg-[var(--light-bg)] text-[var(--text-secondary)]`}>
                                                                        <i className="fab fa-wpforms"></i>
                                                                    </div>
                                                                    <p className="font-bold text-[var(--text-primary)] truncate text-base">{form.name}</p>
                                                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${form.status === 'ACTIVE' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-gray-500/10 text-gray-500 border border-gray-500/20'}`}>
                                                                        {form.status}
                                                                    </span>
                                                                </div>
                                                                <div className="flex items-center gap-4 text-xs text-[var(--text-secondary)] pl-8">
                                                                    <span title="Form ID">ID: <span className="font-mono opacity-80">{form.id}</span></span>
                                                                    <span className="flex items-center gap-1"><i className="fas fa-users"></i> <strong>{form.leadCount}</strong> Leads</span>
                                                                </div>
                                                            </div>

                                                            {/* Workflow Visualizer (Make.com style) */}
                                                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full xl:w-auto">
                                                                
                                                                {/* Step 1: Mapper */}
                                                                <div className="relative group w-full sm:w-auto">
                                                                    <button
                                                                        onClick={() => setEditingForm({ pageId: page.id, form: form })}
                                                                        className={`flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg border w-full sm:w-48 text-sm font-medium transition-all ${
                                                                             Object.keys(form.fieldMapping).length > 0 
                                                                                ? 'bg-purple-500/10 border-purple-500/30 text-purple-300 hover:bg-purple-500/20'
                                                                                : 'bg-[var(--dark-bg)] border-[var(--light-bg)] text-[var(--text-primary)] hover:border-[var(--primary-color)]'
                                                                        }`}
                                                                    >
                                                                        <span className="truncate">
                                                                            {Object.keys(form.fieldMapping).length > 0 ? `${Object.keys(form.fieldMapping).length} Fields Mapped` : 'Map Fields'}
                                                                        </span>
                                                                        <i className={`fas fa-sliders-h ${Object.keys(form.fieldMapping).length > 0 ? 'text-purple-400' : 'text-[var(--text-secondary)]'}`}></i>
                                                                    </button>
                                                                </div>

                                                                {/* Step 2: Project */}
                                                                <div className="relative w-full sm:w-auto">
                                                                    <select 
                                                                        value={form.mappedProjectId}
                                                                        onChange={(e) => handleProjectMappingChange(page.id, form.id, e.target.value)}
                                                                        className={`w-full sm:w-56 p-2.5 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] transition-all cursor-pointer bg-[var(--dark-bg)] border-[var(--light-bg)] text-[var(--text-primary)] hover:border-[var(--primary-color)]`}
                                                                    >
                                                                        <option value="">-- Select Project --</option>
                                                                        {projects.map(proj => (
                                                                            <option key={proj.id} value={proj.id}>{proj.name}</option>
                                                                        ))}
                                                                    </select>
                                                                </div>
                                                                
                                                                {/* Step 3: Leads Viewer */}
                                                                <button
                                                                    onClick={() => handleFetchLeads(form)}
                                                                    className="px-4 py-2.5 rounded-lg bg-[var(--dark-bg)] border border-[var(--light-bg)] text-[var(--text-secondary)] hover:text-[var(--primary-color)] hover:border-[var(--primary-color)] text-sm font-medium transition-all"
                                                                    title="View Fetched Leads"
                                                                >
                                                                    <i className="fas fa-table"></i>
                                                                </button>

                                                                {/* Step 4: Toggle */}
                                                                <div className="flex items-center gap-3 pl-2 border-l border-[var(--light-bg)] ml-2">
                                                                    <label className="relative inline-flex items-center cursor-pointer" title={form.isSyncing ? 'Disable Sync' : 'Enable Sync'}>
                                                                        <input 
                                                                            type="checkbox" 
                                                                            className="sr-only peer" 
                                                                            checked={form.isSyncing}
                                                                            onChange={() => toggleSync(page.id, form.id)}
                                                                        />
                                                                        <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500 shadow-inner"></div>
                                                                    </label>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {editingForm && (
                                    <MappingModal 
                                        isOpen={!!editingForm} 
                                        onClose={() => setEditingForm(null)} 
                                        form={editingForm.form} 
                                        onSave={handleFieldMappingSave} 
                                    />
                                )}
                                
                                {viewingLeadsForm && (
                                    <LeadsSheetModal
                                        isOpen={!!viewingLeadsForm}
                                        onClose={() => setViewingLeadsForm(null)}
                                        form={viewingLeadsForm.form}
                                        rawLeads={viewingLeadsForm.leads}
                                    />
                                )}

                            </div>
                        )}
                    </div>
                );
            case 'google':
            case 'linkedin':
            case 'portals':
                return (
                    <div className="flex flex-col items-center justify-center h-[60vh] text-center animate-fadeIn">
                        <div className="w-24 h-24 bg-[var(--dark-bg)] rounded-full flex items-center justify-center border-2 border-dashed border-[var(--light-bg)] mb-6">
                            <i className={`fab fa-${activeItem === 'portals' ? 'houzz' : activeItem} text-4xl text-[var(--text-secondary)]`}></i>
                        </div>
                        <h3 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Coming Soon</h3>
                        <p className="text-[var(--text-secondary)] max-w-md">
                            We are working hard to bring {activeItem === 'portals' ? 'Property Portals' : activeItem.charAt(0).toUpperCase() + activeItem.slice(1)} integration to LeadSarv. Stay tuned for updates!
                        </p>
                        <button 
                            onClick={() => alert('You will be notified when this feature is available.')}
                            className="mt-8 px-6 py-2.5 rounded-lg bg-[var(--light-bg)] text-[var(--text-secondary)] hover:bg-[var(--medium-bg)] hover:text-[var(--text-primary)] transition-all font-medium border border-[var(--light-bg)]"
                        >
                            Notify Me
                        </button>
                    </div>
                );
            default:
                return null;
        }
    };

  return (
    <div className="p-4 bg-[var(--medium-bg)] rounded-lg shadow-md h-full">
        {renderContent()}
    </div>
  );
};

export default AdminDigitalMarketing;
