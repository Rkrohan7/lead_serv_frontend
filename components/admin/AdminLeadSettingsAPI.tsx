import React, { useState, useEffect, useCallback } from 'react';
import {
    leadSettingsService,
    ChannelSourceResponse,
    SourceNameResponse,
    LeadStatusResponse,
    SiteVisitStatusResponse,
    TaskPriorityResponse,
    BudgetResponse,
    ClientProfileResponse,
    PreferredLocationResponse,
    CurrentLivingPlaceResponse,
} from '../../services/leadSettings.service';

// ============================================
// Types
// ============================================

type SettingType =
    | 'channel-source'
    | 'source-name'
    | 'lead-status'
    | 'site-visit-status'
    | 'task-priority'
    | 'budget'
    | 'client-profile'
    | 'preferred-location'
    | 'current-living-place';

interface SettingConfig {
    key: SettingType;
    title: string;
    icon: string;
    nameField: string;
    descField?: string;
    namePlaceholder: string;
    descPlaceholder?: string;
}

interface NormalizedItem {
    id: number;
    name: string;
    description: string;
    status: number;
    createdOn: string;
    createdBy: number;
    updatedOn: string | null;
    updatedBy: number | null;
}

// ============================================
// Configuration for all setting types
// ============================================

const SETTINGS_CONFIG: SettingConfig[] = [
    {
        key: 'channel-source',
        title: 'Channel Source',
        icon: 'fas fa-broadcast-tower',
        nameField: 'channelSource',
        namePlaceholder: 'e.g., Website, Social Media',
    },
    {
        key: 'source-name',
        title: 'Source Name',
        icon: 'fas fa-bullhorn',
        nameField: 'sourseName',
        descField: 'sourseDetails',
        namePlaceholder: 'e.g., Facebook, Google Ads',
        descPlaceholder: 'Details about the source',
    },
    {
        key: 'lead-status',
        title: 'Lead Status',
        icon: 'fas fa-flag',
        nameField: 'leadStatuse',
        descField: 'leadDesc',
        namePlaceholder: 'e.g., New, Contacted, Qualified',
        descPlaceholder: 'Description of the status',
    },
    {
        key: 'site-visit-status',
        title: 'Site Visit Status',
        icon: 'fas fa-calendar-check',
        nameField: 'siteVisitStatus',
        descField: 'siteVisitStatusDesc',
        namePlaceholder: 'e.g., Scheduled, Completed',
        descPlaceholder: 'Description of the status',
    },
    {
        key: 'task-priority',
        title: 'Task Priority',
        icon: 'fas fa-exclamation-circle',
        nameField: 'taskPriority',
        descField: 'taskPriorityDesc',
        namePlaceholder: 'e.g., High, Medium, Low',
        descPlaceholder: 'Description of the priority level',
    },
    {
        key: 'budget',
        title: 'Budget',
        icon: 'fas fa-wallet',
        nameField: 'leadBudget',
        descField: 'desc',
        namePlaceholder: 'e.g., 50L - 1Cr',
        descPlaceholder: 'Budget range description',
    },
    {
        key: 'client-profile',
        title: 'Client Profile',
        icon: 'fas fa-user-tie',
        nameField: 'leadClientProfile',
        descField: 'desc',
        namePlaceholder: 'e.g., Investor, End User',
        descPlaceholder: 'Profile description',
    },
    {
        key: 'preferred-location',
        title: 'Preferred Location',
        icon: 'fas fa-map-marker-alt',
        nameField: 'leadPreferredLocation',
        descField: 'desc',
        namePlaceholder: 'e.g., Noida Sector 150',
        descPlaceholder: 'Location details',
    },
    {
        key: 'current-living-place',
        title: 'Current Living Place',
        icon: 'fas fa-home',
        nameField: 'leadCurrentLivingPlace',
        descField: 'desc',
        namePlaceholder: 'e.g., Delhi, Mumbai',
        descPlaceholder: 'Living place details',
    },
];

// ============================================
// Main Component
// ============================================

const AdminLeadSettingsAPI: React.FC = () => {
    const [activeSettingType, setActiveSettingType] = useState<SettingType>('channel-source');
    const [items, setItems] = useState<NormalizedItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Modal states
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingItem, setEditingItem] = useState<NormalizedItem | null>(null);

    // Form states
    const [formName, setFormName] = useState('');
    const [formDesc, setFormDesc] = useState('');
    const [formStatus, setFormStatus] = useState(1);
    const [formLoading, setFormLoading] = useState(false);

    const currentConfig = SETTINGS_CONFIG.find(c => c.key === activeSettingType)!;

    // ============================================
    // Normalize API response to unified format
    // ============================================

    const normalizeItem = useCallback((item: any, type: SettingType): NormalizedItem => {
        const config = SETTINGS_CONFIG.find(c => c.key === type)!;
        return {
            id: item.id,
            name: item[config.nameField] || '',
            description: config.descField ? (item[config.descField] || '') : '',
            status: item.status,
            createdOn: item.createdOn,
            createdBy: item.createdBy,
            updatedOn: item.updatedOn,
            updatedBy: item.updatedBy,
        };
    }, []);

    // ============================================
    // Fetch data based on active setting type
    // ============================================

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            let data: any[] = [];
            switch (activeSettingType) {
                case 'channel-source':
                    data = await leadSettingsService.channelSource.getAll();
                    break;
                case 'source-name':
                    data = await leadSettingsService.sourceName.getAll();
                    break;
                case 'lead-status':
                    data = await leadSettingsService.leadStatus.getAll();
                    break;
                case 'site-visit-status':
                    data = await leadSettingsService.siteVisitStatus.getAll();
                    break;
                case 'task-priority':
                    data = await leadSettingsService.taskPriority.getAll();
                    break;
                case 'budget':
                    data = await leadSettingsService.budget.getAll();
                    break;
                case 'client-profile':
                    data = await leadSettingsService.clientProfile.getAll();
                    break;
                case 'preferred-location':
                    data = await leadSettingsService.preferredLocation.getAll();
                    break;
                case 'current-living-place':
                    data = await leadSettingsService.currentLivingPlace.getAll();
                    break;
            }
            const normalized = data.map(item => normalizeItem(item, activeSettingType));
            setItems(normalized);
        } catch (err: any) {
            setError(err.message || 'Failed to fetch data');
            setItems([]);
        } finally {
            setLoading(false);
        }
    }, [activeSettingType, normalizeItem]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // ============================================
    // Create request body for API
    // ============================================

    const buildRequestBody = (name: string, desc: string, status: number): any => {
        const config = currentConfig;
        const body: any = { status };
        body[config.nameField] = name;
        if (config.descField) {
            body[config.descField] = desc;
        }
        return body;
    };

    // ============================================
    // CRUD Operations
    // ============================================

    const handleCreate = async () => {
        if (!formName.trim()) {
            alert('Name is required');
            return;
        }
        setFormLoading(true);
        try {
            const body = buildRequestBody(formName, formDesc, formStatus);
            switch (activeSettingType) {
                case 'channel-source':
                    await leadSettingsService.channelSource.create(body);
                    break;
                case 'source-name':
                    await leadSettingsService.sourceName.create(body);
                    break;
                case 'lead-status':
                    await leadSettingsService.leadStatus.create(body);
                    break;
                case 'site-visit-status':
                    await leadSettingsService.siteVisitStatus.create(body);
                    break;
                case 'task-priority':
                    await leadSettingsService.taskPriority.create(body);
                    break;
                case 'budget':
                    await leadSettingsService.budget.create(body);
                    break;
                case 'client-profile':
                    await leadSettingsService.clientProfile.create(body);
                    break;
                case 'preferred-location':
                    await leadSettingsService.preferredLocation.create(body);
                    break;
                case 'current-living-place':
                    await leadSettingsService.currentLivingPlace.create(body);
                    break;
            }
            setShowAddModal(false);
            resetForm();
            fetchData();
        } catch (err: any) {
            alert(err.message || 'Failed to create');
        } finally {
            setFormLoading(false);
        }
    };

    const handleUpdate = async () => {
        if (!editingItem || !formName.trim()) {
            alert('Name is required');
            return;
        }
        setFormLoading(true);
        try {
            const body = buildRequestBody(formName, formDesc, formStatus);
            switch (activeSettingType) {
                case 'channel-source':
                    await leadSettingsService.channelSource.update(editingItem.id, body);
                    break;
                case 'source-name':
                    await leadSettingsService.sourceName.update(editingItem.id, body);
                    break;
                case 'lead-status':
                    await leadSettingsService.leadStatus.update(editingItem.id, body);
                    break;
                case 'site-visit-status':
                    await leadSettingsService.siteVisitStatus.update(editingItem.id, body);
                    break;
                case 'task-priority':
                    await leadSettingsService.taskPriority.update(editingItem.id, body);
                    break;
                case 'budget':
                    await leadSettingsService.budget.update(editingItem.id, body);
                    break;
                case 'client-profile':
                    await leadSettingsService.clientProfile.update(editingItem.id, body);
                    break;
                case 'preferred-location':
                    await leadSettingsService.preferredLocation.update(editingItem.id, body);
                    break;
                case 'current-living-place':
                    await leadSettingsService.currentLivingPlace.update(editingItem.id, body);
                    break;
            }
            setShowEditModal(false);
            setEditingItem(null);
            resetForm();
            fetchData();
        } catch (err: any) {
            alert(err.message || 'Failed to update');
        } finally {
            setFormLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this item?')) return;
        try {
            switch (activeSettingType) {
                case 'channel-source':
                    await leadSettingsService.channelSource.delete(id);
                    break;
                case 'source-name':
                    await leadSettingsService.sourceName.delete(id);
                    break;
                case 'lead-status':
                    await leadSettingsService.leadStatus.delete(id);
                    break;
                case 'site-visit-status':
                    await leadSettingsService.siteVisitStatus.delete(id);
                    break;
                case 'task-priority':
                    await leadSettingsService.taskPriority.delete(id);
                    break;
                case 'budget':
                    await leadSettingsService.budget.delete(id);
                    break;
                case 'client-profile':
                    await leadSettingsService.clientProfile.delete(id);
                    break;
                case 'preferred-location':
                    await leadSettingsService.preferredLocation.delete(id);
                    break;
                case 'current-living-place':
                    await leadSettingsService.currentLivingPlace.delete(id);
                    break;
            }
            fetchData();
        } catch (err: any) {
            alert(err.message || 'Failed to delete');
        }
    };

    // ============================================
    // Form Helpers
    // ============================================

    const resetForm = () => {
        setFormName('');
        setFormDesc('');
        setFormStatus(1);
    };

    const openEditModal = (item: NormalizedItem) => {
        setEditingItem(item);
        setFormName(item.name);
        setFormDesc(item.description);
        setFormStatus(item.status);
        setShowEditModal(true);
    };

    const openAddModal = () => {
        resetForm();
        setShowAddModal(true);
    };

    // ============================================
    // Filtered items based on search
    // ============================================

    const filteredItems = items.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // ============================================
    // Render
    // ============================================

    return (
        <div className="flex flex-col lg:flex-row h-full gap-4">
            {/* Sidebar - Setting Type Selector */}
            <div className="lg:w-64 bg-[var(--medium-bg)] rounded-lg p-4">
                <h3 className="text-lg font-bold text-[var(--text-primary)] mb-4">Lead Settings</h3>
                <nav className="space-y-1">
                    {SETTINGS_CONFIG.map(config => (
                        <button
                            key={config.key}
                            onClick={() => {
                                setActiveSettingType(config.key);
                                setSearchTerm('');
                            }}
                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-left transition-colors ${
                                activeSettingType === config.key
                                    ? 'bg-[var(--primary-color)] text-white'
                                    : 'text-[var(--text-secondary)] hover:bg-[var(--light-bg)] hover:text-[var(--text-primary)]'
                            }`}
                        >
                            <i className={config.icon}></i>
                            <span className="text-sm">{config.title}</span>
                        </button>
                    ))}
                </nav>
            </div>

            {/* Main Content */}
            <div className="flex-1 bg-[var(--medium-bg)] rounded-lg p-4 flex flex-col">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <h3 className="text-xl font-bold text-[var(--text-primary)] flex items-center gap-2">
                        <i className={currentConfig.icon}></i>
                        {currentConfig.title} Management
                    </h3>
                    <button
                        onClick={openAddModal}
                        className="px-4 py-2 rounded-md bg-[var(--primary-color)] text-white font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
                    >
                        <i className="fas fa-plus-circle"></i>
                        Add New
                    </button>
                </div>

                {/* Search */}
                <div className="mb-4">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search by name or description..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full p-3 pl-10 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]"
                        />
                        <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"></i>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-4 p-3 bg-red-500/20 border border-red-500 rounded-md text-red-400">
                        {error}
                        <button onClick={fetchData} className="ml-2 underline">
                            Retry
                        </button>
                    </div>
                )}

                {/* Loading State */}
                {loading ? (
                    <div className="flex-1 flex items-center justify-center">
                        <div className="text-[var(--text-secondary)]">
                            <i className="fas fa-spinner fa-spin mr-2"></i>
                            Loading...
                        </div>
                    </div>
                ) : (
                    /* Data Table */
                    <div className="flex-1 overflow-auto">
                        <table className="min-w-full divide-y divide-[var(--light-bg)]">
                            <thead className="bg-[var(--dark-bg)]">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                                        ID
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                                        Name
                                    </th>
                                    {currentConfig.descField && (
                                        <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                                            Description
                                        </th>
                                    )}
                                    <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                                        Created On
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--light-bg)]">
                                {filteredItems.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={currentConfig.descField ? 6 : 5}
                                            className="text-center py-8 text-[var(--text-secondary)]"
                                        >
                                            {searchTerm
                                                ? 'No items match your search.'
                                                : 'No items found. Click "Add New" to create one.'}
                                        </td>
                                    </tr>
                                ) : (
                                    filteredItems.map(item => (
                                        <tr key={item.id} className="hover:bg-[var(--dark-bg)] transition-colors">
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-[var(--text-secondary)]">
                                                {item.id}
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-[var(--text-primary)]">
                                                {item.name}
                                            </td>
                                            {currentConfig.descField && (
                                                <td className="px-4 py-4 text-sm text-[var(--text-secondary)]">
                                                    {item.description || '-'}
                                                </td>
                                            )}
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <span
                                                    className={`px-2 py-1 text-xs rounded-full ${
                                                        item.status === 1
                                                            ? 'bg-green-500/20 text-green-400'
                                                            : 'bg-red-500/20 text-red-400'
                                                    }`}
                                                >
                                                    {item.status === 1 ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-[var(--text-secondary)]">
                                                {item.createdOn ? new Date(item.createdOn).toLocaleDateString() : '-'}
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => openEditModal(item)}
                                                        className="text-sm px-3 py-1 rounded-md bg-blue-500 hover:bg-blue-600 text-white transition-colors"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(item.id)}
                                                        className="text-sm px-3 py-1 rounded-md bg-red-500 hover:bg-red-600 text-white transition-colors"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Add Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-[var(--medium-bg)] rounded-lg p-6 w-full max-w-md">
                        <h3 className="text-lg font-bold text-[var(--text-primary)] mb-4">
                            Add New {currentConfig.title}
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                                    Name *
                                </label>
                                <input
                                    type="text"
                                    value={formName}
                                    onChange={e => setFormName(e.target.value)}
                                    placeholder={currentConfig.namePlaceholder}
                                    className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]"
                                />
                            </div>
                            {currentConfig.descField && (
                                <div>
                                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                                        Description
                                    </label>
                                    <textarea
                                        value={formDesc}
                                        onChange={e => setFormDesc(e.target.value)}
                                        placeholder={currentConfig.descPlaceholder}
                                        rows={3}
                                        className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]"
                                    />
                                </div>
                            )}
                            <div>
                                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                                    Status
                                </label>
                                <select
                                    value={formStatus}
                                    onChange={e => setFormStatus(Number(e.target.value))}
                                    className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]"
                                >
                                    <option value={1}>Active</option>
                                    <option value={0}>Inactive</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => setShowAddModal(false)}
                                className="px-4 py-2 rounded-md border border-[var(--light-bg)] text-[var(--text-secondary)] hover:bg-[var(--light-bg)] transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreate}
                                disabled={formLoading}
                                className="px-4 py-2 rounded-md bg-[var(--primary-color)] text-white hover:opacity-90 transition-opacity disabled:opacity-50"
                            >
                                {formLoading ? (
                                    <>
                                        <i className="fas fa-spinner fa-spin mr-2"></i>
                                        Creating...
                                    </>
                                ) : (
                                    'Create'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {showEditModal && editingItem && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-[var(--medium-bg)] rounded-lg p-6 w-full max-w-md">
                        <h3 className="text-lg font-bold text-[var(--text-primary)] mb-4">
                            Edit {currentConfig.title}
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                                    Name *
                                </label>
                                <input
                                    type="text"
                                    value={formName}
                                    onChange={e => setFormName(e.target.value)}
                                    placeholder={currentConfig.namePlaceholder}
                                    className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]"
                                />
                            </div>
                            {currentConfig.descField && (
                                <div>
                                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                                        Description
                                    </label>
                                    <textarea
                                        value={formDesc}
                                        onChange={e => setFormDesc(e.target.value)}
                                        placeholder={currentConfig.descPlaceholder}
                                        rows={3}
                                        className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]"
                                    />
                                </div>
                            )}
                            <div>
                                <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1">
                                    Status
                                </label>
                                <select
                                    value={formStatus}
                                    onChange={e => setFormStatus(Number(e.target.value))}
                                    className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]"
                                >
                                    <option value={1}>Active</option>
                                    <option value={0}>Inactive</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => {
                                    setShowEditModal(false);
                                    setEditingItem(null);
                                }}
                                className="px-4 py-2 rounded-md border border-[var(--light-bg)] text-[var(--text-secondary)] hover:bg-[var(--light-bg)] transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUpdate}
                                disabled={formLoading}
                                className="px-4 py-2 rounded-md bg-[var(--primary-color)] text-white hover:opacity-90 transition-opacity disabled:opacity-50"
                            >
                                {formLoading ? (
                                    <>
                                        <i className="fas fa-spinner fa-spin mr-2"></i>
                                        Updating...
                                    </>
                                ) : (
                                    'Update'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminLeadSettingsAPI;
