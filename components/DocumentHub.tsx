
import React from 'react';
import { Lead, Project, CustomerDocument, Applicant } from '../types';
import DocumentPreviewModal from './modals/DocumentPreviewModal';
import UnitDocumentViewerModal from './modals/UnitDocumentViewerModal';

interface DocumentHubProps {
  lead: Lead;
  project: Project | null;
  onUpdateApplicantDocument: (leadId: string, applicantId: string, docType: string, newDoc: CustomerDocument) => void;
}

type DocHubTab = 'Customer KYC' | 'Unit Documents' | 'Project Documents';
type UnitDocTemplate = 'Booking Form' | 'Allotment Letter' | 'Possession Letter' | 'Agreement Draft' | 'Parking Allotment Letter' | 'Possession Receipt' | 'Flat NOC';


const CustomerDocumentsTab: React.FC<{ lead: Lead; onUpdate: DocumentHubProps['onUpdateApplicantDocument']; }> = ({ lead, onUpdate }) => {
    const fileInputRef = React.useRef<HTMLInputElement | null>(null);
    const [docToUpload, setDocToUpload] = React.useState<{applicantId: string, docType: string} | null>(null);
    const [previewingDoc, setPreviewingDoc] = React.useState<{ docName: string; fileName: string; fileUrl: string; } | null>(null);

    const applicants: Applicant[] = lead.bookingDetails ? [lead.bookingDetails.primaryApplicant, ...lead.bookingDetails.coApplicants] : [];
    const [activeApplicantId, setActiveApplicantId] = React.useState<string | null>(applicants[0]?.id || null);

    const activeApplicant = applicants.find(app => app.id === activeApplicantId);

    const requiredDocs = ['PAN Card', 'Aadhaar Card', 'Address Proof', 'Passport Size Photo', 'Bank Statement', 'ITR / Salary Slip'];

    const getStatusInfo = (status: CustomerDocument['status']) => {
        switch (status) {
            case 'Pending': return { chip: 'bg-gray-600/50 text-gray-200 ring-gray-500/30', icon: 'fas fa-clock', iconColor: 'text-gray-400' };
            case 'Uploaded': return { chip: 'bg-blue-600/30 text-blue-200 ring-blue-500/40', icon: 'fas fa-cloud-upload-alt', iconColor: 'text-blue-400' };
            case 'Verified': return { chip: 'bg-green-600/30 text-green-200 ring-green-500/40', icon: 'fas fa-check-circle', iconColor: 'text-green-400' };
            case 'Rejected': return { chip: 'bg-red-600/30 text-red-200 ring-red-500/40', icon: 'fas fa-times-circle', iconColor: 'text-red-400' };
            default: return { chip: 'bg-gray-600/20 text-gray-300 ring-gray-500/30', icon: 'fas fa-question-circle', iconColor: 'text-gray-400' };
        }
    };

    const handleUploadClick = (applicantId: string, docType: string) => {
        setDocToUpload({applicantId, docType});
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0] && docToUpload) {
            const file = event.target.files[0];
            const reader = new FileReader();
            reader.onload = (e) => {
                const fileUrl = e.target?.result as string;
                onUpdate(lead.id, docToUpload.applicantId, docToUpload.docType, {
                    status: 'Uploaded',
                    fileName: file.name,
                    fileUrl: fileUrl,
                });
            };
            reader.readAsDataURL(file);
        }
        if(fileInputRef.current) fileInputRef.current.value = "";
        setDocToUpload(null);
    };

    const handleVerify = (applicantId: string, docType: string) => {
        const currentDoc = applicants.find(a => a.id === applicantId)?.customerDocuments?.[docType];
        if (currentDoc) {
            onUpdate(lead.id, applicantId, docType, { ...currentDoc, status: 'Verified' });
        }
    };

    const handleReject = (applicantId: string, docType: string) => {
        const currentDoc = applicants.find(a => a.id === applicantId)?.customerDocuments?.[docType];
        if (currentDoc) {
            onUpdate(lead.id, applicantId, docType, { ...currentDoc, status: 'Rejected' });
        }
    };
    
    const handlePreview = (docName: string, doc: CustomerDocument) => {
        if (doc.fileName && doc.fileUrl) {
            setPreviewingDoc({ docName, fileName: doc.fileName, fileUrl: doc.fileUrl });
        } else {
            alert("Preview is not available for this document. Please upload the file first.");
        }
    };

    if (!lead.bookingDetails) {
      return (
        <div className="p-8 text-center text-[var(--text-secondary)] flex flex-col items-center justify-center h-full">
            <i className="fas fa-file-alt text-4xl mb-4"></i>
            <h4 className="font-semibold text-[var(--text-primary)]">KYC documents can be managed after booking.</h4>
            <p className="text-sm mt-1 max-w-xs">Once a booking is created, you can manage documents for all applicants here.</p>
        </div>
      );
    }
    
    const verifiedCount = activeApplicant ? requiredDocs.filter(docType => activeApplicant.customerDocuments?.[docType]?.status === 'Verified').length : 0;
    const progress = activeApplicant ? (verifiedCount / requiredDocs.length) * 100 : 0;
    
    return (
        <div className="p-4 sm:p-6">
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
            
            {/* Applicant Tabs */}
            <div className="flex border-b border-[var(--light-bg)] mb-6">
                {applicants.map((app, index) => (
                    <button 
                        key={app.id} 
                        onClick={() => setActiveApplicantId(app.id)}
                        className={`px-4 py-2 text-sm font-medium transition-colors ${app.id === activeApplicantId ? 'border-b-2 border-[var(--primary-color)] text-[var(--primary-color)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                    >
                        {index === 0 ? 'Primary Applicant' : `Co-Applicant ${index}`}
                    </button>
                ))}
            </div>

            {activeApplicant && (
                <div className="animate-fadeIn">
                    {/* Progress Bar */}
                    <div className="mb-6">
                        <div className="flex justify-between items-center mb-2">
                            <h4 className="font-semibold text-[var(--text-primary)]">KYC Completion for {activeApplicant.fullName}</h4>
                            <span className="text-sm font-bold text-[var(--primary-color)]">{verifiedCount} / {requiredDocs.length} Verified</span>
                        </div>
                        <div className="w-full bg-[var(--dark-bg)] rounded-full h-2.5">
                            <div className="bg-[var(--primary-color)] h-2.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                        </div>
                    </div>

                    {/* Document List */}
                    <ul className="space-y-3">
                        {requiredDocs.map(docType => {
                            const doc = activeApplicant.customerDocuments?.[docType] || { status: 'Pending' };
                            const statusInfo = getStatusInfo(doc.status);
                            return (
                                <li key={docType} className="bg-[var(--dark-bg)] p-3 rounded-lg border border-[var(--light-bg)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="flex items-center gap-4 flex-1 min-w-0">
                                        <i className={`${statusInfo.icon} ${statusInfo.iconColor} text-xl w-6 text-center`}></i>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-[var(--text-primary)] truncate">{docType}</p>
                                            {doc.fileName ? (
                                                <p className="text-xs text-[var(--text-primary)] mt-1 truncate opacity-90 font-medium" title={doc.fileName}>
                                                    <i className="fas fa-paperclip mr-1"></i> {doc.fileName}
                                                </p>
                                            ) : (
                                                <p className="text-xs text-[var(--text-secondary)] italic mt-1 opacity-80">No file uploaded</p>
                                            )}
                                        </div>
                                        <span className={`px-2 py-0.5 text-[10px] rounded-full font-semibold ring-1 ring-inset ${statusInfo.chip} sm:hidden`}>
                                            {doc.status}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-center">
                                        <span className={`px-2 py-0.5 text-[10px] rounded-full font-semibold ring-1 ring-inset ${statusInfo.chip} hidden sm:inline-block`}>
                                            {doc.status}
                                        </span>
                                        {doc.fileName && (
                                            <button onClick={() => handlePreview(docType, doc)} className="px-2 py-1 text-[10px] rounded-md bg-gray-500/80 text-white font-semibold hover:bg-gray-600 transition-colors">
                                                Preview
                                            </button>
                                        )}
                                        {doc.status === 'Uploaded' && (
                                            <>
                                                <button onClick={() => handleVerify(activeApplicant.id, docType)} className="px-2 py-1 text-[10px] rounded-md bg-green-600/80 text-white font-semibold hover:bg-green-700 transition-colors">Verify</button>
                                                <button onClick={() => handleReject(activeApplicant.id, docType)} className="px-2 py-1 text-[10px] rounded-md bg-red-600/80 text-white font-semibold hover:bg-red-700 transition-colors">Reject</button>
                                            </>
                                        )}
                                        <button onClick={() => handleUploadClick(activeApplicant.id, docType)} className="px-2 py-1 text-[10px] rounded-md bg-blue-600/80 text-white font-semibold hover:bg-blue-700 transition-colors">
                                            <i className="fas fa-upload mr-1"></i>
                                            {doc.status === 'Pending' || doc.status === 'Rejected' ? 'Upload' : 'Re-upload'}
                                        </button>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
            
            {previewingDoc && (
                <DocumentPreviewModal 
                    isOpen={!!previewingDoc}
                    onClose={() => setPreviewingDoc(null)}
                    docName={previewingDoc.docName}
                    fileName={previewingDoc.fileName}
                    fileUrl={previewingDoc.fileUrl}
                />
            )}
        </div>
    );
};

const DocumentCard: React.FC<{ name: string; icon: string; description: string; onView: () => void }> = ({ name, icon, description, onView }) => (
    <div className="bg-[var(--dark-bg)] p-4 rounded-lg border border-[var(--light-bg)] flex flex-col justify-between group hover:border-[var(--primary-color)] transition-colors">
        <div>
            <div className="flex items-start justify-between">
                <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-[var(--light-bg)] text-[var(--primary-color)] text-xl">
                    <i className={icon}></i>
                </div>
            </div>
            <h4 className="font-semibold text-[var(--text-primary)] mt-3">{name}</h4>
            <p className="text-xs text-[var(--text-secondary)] mt-1 h-16">{description}</p>
        </div>
         <button
            onClick={onView}
            className="w-full mt-3 text-center py-1.5 rounded text-xs bg-gray-600/50 text-gray-200 font-semibold group-hover:bg-[var(--primary-color)] group-hover:text-white transition-colors"
        >
            View Document
        </button>
    </div>
);


const UnitDocumentsTab: React.FC<{ lead: Lead; project: Project | null }> = ({ lead, project }) => {
    const [viewingTemplate, setViewingTemplate] = React.useState<UnitDocTemplate | null>(null);

    const documents: { name: UnitDocTemplate; icon: string; description: string; }[] = [
        { name: 'Booking Form', icon: 'fas fa-pen-to-square', description: 'The initial application form signed by the customer.' },
        { name: 'Agreement Draft', icon: 'fas fa-file-signature', description: 'The draft of the main sale agreement for review.' },
        { name: 'Allotment Letter', icon: 'fas fa-envelope-open-text', description: 'Official letter confirming the allotment of the specific unit.' },
        { name: 'Parking Allotment Letter', icon: 'fas fa-car', description: 'Letter confirming the allotment of the parking space.' },
        { name: 'Possession Receipt', icon: 'fas fa-receipt', description: 'Acknowledgment of payment towards possession charges.' },
        { name: 'Possession Letter', icon: 'fas fa-key', description: 'Official letter for handing over the property keys.' },
        { name: 'Flat NOC', icon: 'fas fa-check-double', description: 'No Objection Certificate for the flat, if applicable.' },
    ];
    
    if (lead.bookingStatus !== 'Booked') {
        return (
             <div className="p-8 text-center text-[var(--text-secondary)] flex flex-col items-center justify-center h-full">
                <i className="fas fa-lock text-4xl mb-4"></i>
                <h4 className="font-semibold text-[var(--text-primary)]">Unit Documents are Locked</h4>
                <p className="text-sm mt-1 max-w-xs">These documents become available once the lead's booking is confirmed.</p>
            </div>
        )
    }

    return (
        <div className="p-4 sm:p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {documents.map(doc => (
                    <DocumentCard 
                        key={doc.name}
                        {...doc}
                        onView={() => setViewingTemplate(doc.name)}
                    />
                ))}
            </div>
            {viewingTemplate && (
                <UnitDocumentViewerModal
                    isOpen={!!viewingTemplate}
                    onClose={() => setViewingTemplate(null)}
                    templateType={viewingTemplate}
                    lead={lead}
                    project={project}
                />
            )}
        </div>
    );
};

const ProjectDocumentsTab: React.FC<{ project: Project | null }> = ({ project }) => {
    const documents = [
        { name: 'Project Brochure', icon: 'fas fa-book-open', description: 'Marketing material with project details and images.' },
        { name: 'RERA Certificate', icon: 'fas fa-certificate', description: 'Official RERA registration certificate for the project.' },
        { name: 'Floor Plans', icon: 'fas fa-ruler-combined', description: 'Architectural drawings of the unit layouts.' },
        { name: 'Legal Title Report', icon: 'fas fa-gavel', description: 'Report verifying the legal ownership of the land.' },
        { name: 'Commencement Certificate', icon: 'fas fa-hard-hat', description: 'Approval from authorities to begin construction.' },
    ];

    if (!project) {
        return (
             <div className="p-8 text-center text-[var(--text-secondary)] flex flex-col items-center justify-center h-full">
                <i className="fas fa-folder-minus text-4xl mb-4"></i>
                <h4 className="font-semibold text-[var(--text-primary)]">No Project Assigned</h4>
                <p className="text-sm mt-1 max-w-xs">This lead is not yet assigned to a project. Project-level documents will appear here once assigned.</p>
            </div>
        )
    }

    return (
        <div className="p-4 sm:p-6">
            <p className="text-sm text-[var(--text-secondary)] mb-4">
                Showing documents for project: <strong className="text-[var(--text-primary)]">{project.name}</strong>
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                 {documents.map(doc => (
                    <DocumentCard 
                        key={doc.name}
                        {...doc}
                        onView={() => alert(`Viewing ${doc.name}... (This is a simulation)`)}
                    />
                ))}
            </div>
        </div>
    );
};


// --- Main DocumentHub Component ---

const DocumentHub: React.FC<DocumentHubProps> = ({ lead, project, onUpdateApplicantDocument }) => {
  const [activeTab, setActiveTab] = React.useState<DocHubTab>('Customer KYC');

  const tabs: { key: DocHubTab; label: string; icon: string }[] = [
    { key: 'Customer KYC', label: 'Customer KYC', icon: 'fas fa-id-card' },
    { key: 'Unit Documents', label: 'Unit Documents', icon: 'fas fa-file-contract' },
    { key: 'Project Documents', label: 'Project Documents', icon: 'fas fa-building-flag' },
  ];

  const renderContent = () => {
    switch (activeTab) {
        case 'Customer KYC':
            return <CustomerDocumentsTab lead={lead} onUpdate={onUpdateApplicantDocument} />;
        case 'Unit Documents':
            return <UnitDocumentsTab lead={lead} project={project} />;
        case 'Project Documents':
            return <ProjectDocumentsTab project={project} />;
        default:
            return null;
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--medium-bg)]">
        <div className="border-b border-[var(--light-bg)] flex-shrink-0">
            <nav className="flex flex-wrap -mb-px px-4">
                {tabs.map(tab => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                            activeTab === tab.key
                                ? 'border-[var(--primary-color)] text-[var(--text-primary)]'
                                : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                    >
                        <i className={tab.icon}></i>
                        <span>{tab.label}</span>
                    </button>
                ))}
            </nav>
        </div>
        <div className="flex-1 overflow-y-auto">
            {renderContent()}
        </div>
    </div>
  );
};

export default DocumentHub;
