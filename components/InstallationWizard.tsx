
import React from 'react';
import { NewUserData } from '../types';

interface InstallationWizardProps {
  onComplete: (adminData: NewUserData) => void;
  onGoToLogin: () => void;
}

type Plan = 'Starter' | 'Professional' | 'Enterprise';

const VerticalStepper: React.FC<{ currentStep: number }> = ({ currentStep }) => {
  const steps = [
    { title: 'Company Details', description: 'Setup your workspace' },
    { title: 'Admin Account', description: 'Create your profile' },
    { title: 'Subscription', description: 'Choose a plan' },
    { title: 'Confirmation', description: 'Review and finish' },
  ];

  return (
    <div className="flex flex-col gap-6 py-4">
      {steps.map((step, index) => {
        const stepNum = index + 1;
        const isActive = stepNum === currentStep;
        const isCompleted = stepNum < currentStep;

        return (
          <div key={index} className="flex items-start gap-4 relative">
            {/* Line connecting steps */}
            {index < steps.length - 1 && (
                <div className={`absolute left-[15px] top-8 bottom-[-24px] w-0.5 ${isCompleted ? 'bg-[var(--primary-color)]' : 'bg-[var(--light-bg)]'} transition-colors duration-300`}></div>
            )}
            
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center border-2 flex-shrink-0 z-10 transition-all duration-300 ${
                isActive 
                  ? 'bg-[var(--primary-color)] border-[var(--primary-color)] text-white shadow-lg shadow-[var(--primary-color)]/30' 
                  : isCompleted 
                    ? 'bg-[var(--primary-color)] border-[var(--primary-color)] text-white'
                    : 'bg-[var(--medium-bg)] border-[var(--light-bg)] text-[var(--text-secondary)]'
              }`}
            >
              {isCompleted ? <i className="fas fa-check text-xs"></i> : <span className="text-xs font-bold">{stepNum}</span>}
            </div>
            <div className={`flex flex-col pt-1 transition-all duration-300 ${isActive ? 'opacity-100 translate-x-1' : 'opacity-60'}`}>
              <span className={`text-sm font-bold leading-none mb-1 ${isActive ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>{step.title}</span>
              <span className="text-xs text-[var(--text-secondary)]">{step.description}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const InstallationWizard: React.FC<InstallationWizardProps> = ({ onComplete, onGoToLogin }) => {
    const [step, setStep] = React.useState(1);
    const [formData, setFormData] = React.useState({
        plan: 'Professional' as Plan,
        companyName: '',
        companyAddress: '',
        companyPhone: '',
        companyWebsite: '',
        subdomain: '',
        logo: null as string | null,
        adminName: '',
        adminEmail: '',
        adminPhone: '',
        adminUsername: '',
        adminPassword: '',
        adminConfirmPassword: '',
    });
    const [errors, setErrors] = React.useState<Record<string, string>>({});
    const [isFinalizing, setIsFinalizing] = React.useState(false);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateStep1 = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.companyName.trim()) newErrors.companyName = 'Company name is required.';
        if (!formData.companyAddress.trim()) newErrors.companyAddress = 'Company address is required.';
        if (!formData.subdomain.trim()) {
            newErrors.subdomain = 'Subdomain is required.';
        } else if (!/^[a-z0-9-]+$/.test(formData.subdomain)) {
            newErrors.subdomain = 'Use only lowercase letters, numbers, and hyphens.';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const validateStep2 = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.adminName.trim()) newErrors.adminName = 'Your name is required.';
        if (!formData.adminUsername.trim()) newErrors.adminUsername = 'Username is required.';
        if (!formData.adminEmail.trim()) {
            newErrors.adminEmail = 'Email is required.';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.adminEmail)) {
            newErrors.adminEmail = 'Please enter a valid email.';
        }
        if (!formData.adminPhone.trim()) newErrors.adminPhone = 'Phone number is required.';
        if (formData.adminPassword.length < 6) {
            newErrors.adminPassword = 'Password must be at least 6 characters.';
        }
        if (formData.adminPassword !== formData.adminConfirmPassword) {
            newErrors.adminConfirmPassword = 'Passwords do not match.';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const nextStep = () => {
        if (step === 1 && !validateStep1()) return;
        if (step === 2 && !validateStep2()) return;
        setStep(s => s + 1);
    };

    const prevStep = () => setStep(s => s - 1);

    const handleFinalize = () => {
        setIsFinalizing(true);
        setTimeout(() => {
            const adminData: NewUserData = {
                name: formData.adminName,
                email: formData.adminEmail,
                phone: formData.adminPhone,
                username: formData.adminUsername,
                password: formData.adminPassword,
                role: 'Admin',
            };
            onComplete(adminData);
        }, 2000); // Simulate network request
    };

    const renderStep = () => {
        switch (step) {
            case 1: return <Step2 formData={formData} onChange={handleInputChange} errors={errors} />;
            case 2: return <Step3 formData={formData} onChange={handleInputChange} errors={errors} />;
            case 3: return <Step1 selectedPlan={formData.plan} onSelectPlan={(plan) => setFormData(p => ({...p, plan}))} />;
            case 4: return <Step4 formData={formData} />;
            default: return null;
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--dark-bg)] p-4 bg-opacity-90 backdrop-blur-sm">
            <div className="w-full max-w-6xl bg-[var(--medium-bg)] rounded-2xl shadow-2xl border border-[var(--light-bg)] flex flex-col md:flex-row overflow-hidden h-[90vh] md:h-[650px]">
                
                {/* Left Sidebar */}
                <div className="w-full md:w-1/3 lg:w-1/4 bg-[var(--dark-bg)] p-8 flex flex-col border-b md:border-b-0 md:border-r border-[var(--light-bg)] relative overflow-hidden">
                     {/* Background Pattern */}
                     <div className="absolute inset-0 opacity-5 pointer-events-none bg-[url('data:image/svg+xml,%3Csvg%20width=%2720%27%20height=%2720%27%20viewBox=%270%200%2020%2020%27%20xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cg%20fill=%27%23ffffff%27%20fill-opacity=%271%27%20fill-rule=%27evenodd%27%3E%3Ccircle%20cx=%273%27%20cy=%273%27%20r=%273%27/%3E%3Ccircle%20cx=%2713%27%20cy=%2713%27%20r=%273%27/%3E%3C/g%3E%3C/svg%3E')]"></div>

                    <div className="mb-8 z-10">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 bg-[var(--primary-color)] rounded-lg flex items-center justify-center text-white text-xl shadow-lg">
                                <i className="fas fa-cube"></i>
                            </div>
                            <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">LeadSarv</h1>
                        </div>
                        <p className="text-sm text-[var(--text-secondary)] font-medium">Workspace Setup Wizard</p>
                    </div>
                    
                    <div className="flex-1 z-10">
                        <VerticalStepper currentStep={step} />
                    </div>

                    <div className="mt-auto pt-6 text-xs text-[var(--text-secondary)] z-10 border-t border-[var(--light-bg)]">
                         <p>Have an account?</p>
                         <button
                            onClick={onGoToLogin}
                            className="font-semibold text-[var(--primary-color)] hover:underline focus:outline-none mt-1"
                        >
                            Back to Login
                        </button>
                    </div>
                </div>

                {/* Right Content Area */}
                <div className="flex-1 flex flex-col bg-[var(--medium-bg)] relative min-w-0">
                    <div className="flex-1 overflow-y-auto p-6 md:p-12">
                         <div className="max-w-3xl mx-auto animate-fadeIn">
                             {renderStep()}
                         </div>
                    </div>

                    {/* Footer Buttons */}
                    {!isFinalizing && (
                        <div className="p-6 border-t border-[var(--light-bg)] flex justify-between items-center bg-[var(--medium-bg)] z-20">
                             <button 
                                onClick={step === 1 ? onGoToLogin : prevStep} 
                                className="px-6 py-2.5 rounded-lg border border-[var(--light-bg)] text-[var(--text-secondary)] font-medium hover:bg-[var(--dark-bg)] hover:text-[var(--text-primary)] transition-all"
                            >
                               {step === 1 ? 'Cancel' : 'Back'}
                            </button>
                            
                            {step < 4 ? (
                                <button 
                                    onClick={nextStep} 
                                    className="px-8 py-2.5 rounded-lg bg-[var(--primary-color)] text-white font-medium hover:bg-[#128c7e] shadow-lg shadow-[var(--primary-color)]/20 transition-all transform hover:-translate-y-0.5"
                                >
                                    Next Step <i className="fas fa-arrow-right ml-2 text-xs"></i>
                                </button>
                            ) : (
                                <button 
                                    onClick={handleFinalize} 
                                    className="px-8 py-2.5 rounded-lg bg-gradient-to-r from-[var(--primary-color)] to-[#128c7e] text-white font-bold hover:opacity-90 shadow-lg shadow-[var(--primary-color)]/20 transition-all transform hover:-translate-y-0.5"
                                >
                                    Complete Setup
                                </button>
                            )}
                        </div>
                    )}
                    
                    {isFinalizing && (
                        <div className="absolute inset-0 bg-[var(--medium-bg)] z-30 flex items-center justify-center">
                            <Finalizing />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const PlanCard: React.FC<{title: Plan, features: string[], price: string, isSelected: boolean, onSelect: () => void}> = ({ title, features, price, isSelected, onSelect }) => (
    <div 
        onClick={onSelect} 
        className={`p-6 border rounded-xl cursor-pointer transition-all duration-200 relative overflow-hidden group ${
            isSelected 
            ? 'border-[var(--primary-color)] bg-[var(--dark-bg)] shadow-md' 
            : 'border-[var(--light-bg)] hover:border-[var(--primary-color)] hover:bg-[var(--dark-bg)]/50'
        }`}
    >
        {isSelected && <div className="absolute top-0 right-0 w-0 h-0 border-t-[40px] border-t-[var(--primary-color)] border-l-[40px] border-l-transparent"><i className="fas fa-check text-white absolute -top-[32px] -right-[8px] text-xs"></i></div>}
        
        <h3 className={`text-lg font-bold ${isSelected ? 'text-[var(--primary-color)]' : 'text-[var(--text-primary)]'}`}>{title}</h3>
        <div className="my-3 flex items-baseline">
            <span className="text-3xl font-bold text-[var(--text-primary)]">{price}</span>
            {price !== 'Custom' && <span className="text-sm text-[var(--text-secondary)] ml-1">/mo</span>}
        </div>
        <ul className="space-y-2.5 text-sm text-[var(--text-secondary)] mt-4">
            {features.map(f => (
                <li key={f} className="flex items-start">
                    <i className={`fas fa-check-circle mt-0.5 mr-2.5 ${isSelected ? 'text-[var(--primary-color)]' : 'text-gray-500 group-hover:text-[var(--primary-color)]'} transition-colors`}></i>
                    <span>{f}</span>
                </li>
            ))}
        </ul>
    </div>
);

const Step1: React.FC<{selectedPlan: Plan, onSelectPlan: (plan: Plan) => void}> = ({ selectedPlan, onSelectPlan }) => (
    <div className="h-full flex flex-col">
        <h2 className="text-2xl font-bold mb-2 text-[var(--text-primary)]">Choose Your Plan</h2>
        <p className="text-[var(--text-secondary)] mb-8">Select a plan that best fits your team size and project needs.</p>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <PlanCard title="Starter" price="$49" features={['5 Users', '10 Projects', 'Basic Lead Management', 'Email Support']} isSelected={selectedPlan === 'Starter'} onSelect={() => onSelectPlan('Starter')} />
            <PlanCard title="Professional" price="$99" features={['15 Users', 'Unlimited Projects', 'Advanced CRM Tools', 'Connect Sarv Integrations', 'Priority Support']} isSelected={selectedPlan === 'Professional'} onSelect={() => onSelectPlan('Professional')} />
            <PlanCard title="Enterprise" price="Custom" features={['Unlimited Users', 'Dedicated Account Manager', 'Custom Branding & Domain', 'Advanced Analytics & API Access']} isSelected={selectedPlan === 'Enterprise'} onSelect={() => onSelectPlan('Enterprise')} />
        </div>
    </div>
);

const FormField: React.FC<{label: string, name: string, value: string, onChange: any, placeholder: string, error?: string, type?: string, children?: React.ReactNode}> = 
({ label, name, value, onChange, placeholder, error, type = 'text', children }) => (
    <div className="w-full">
        <label htmlFor={name} className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">{label}</label>
        <div className="relative flex items-center">
            <input 
                type={type} 
                id={name} 
                name={name} 
                value={value} 
                onChange={onChange} 
                placeholder={placeholder} 
                className={`w-full p-3 rounded-lg border ${error ? 'border-red-500 focus:border-red-500' : 'border-[var(--light-bg)] focus:border-[var(--primary-color)]'} bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none transition-colors`} 
            />
            {children}
        </div>
        {error && <p className="text-red-500 text-xs mt-1 flex items-center"><i className="fas fa-exclamation-circle mr-1"></i>{error}</p>}
    </div>
);

const Step2: React.FC<{formData: any, onChange: any, errors: any}> = ({ formData, onChange, errors }) => (
    <div>
        <h2 className="text-2xl font-bold mb-2 text-[var(--text-primary)]">Company Details</h2>
        <p className="text-[var(--text-secondary)] mb-8">Tell us about your organization to customize your workspace.</p>
        
        <div className="space-y-5">
            <FormField label="Company Name" name="companyName" value={formData.companyName} onChange={onChange} placeholder="e.g., Acme Real Estate" error={errors.companyName} />
            
            <div>
                <label htmlFor="companyAddress" className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Company Address</label>
                <textarea 
                    id="companyAddress" 
                    name="companyAddress" 
                    value={formData.companyAddress} 
                    onChange={onChange} 
                    placeholder="123 Property Lane, Real Estate City, 12345" 
                    rows={3}
                    className={`w-full p-3 rounded-lg border ${errors.companyAddress ? 'border-red-500' : 'border-[var(--light-bg)]'} bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)] resize-y transition-colors`} 
                />
                {errors.companyAddress && <p className="text-red-500 text-xs mt-1 flex items-center"><i className="fas fa-exclamation-circle mr-1"></i>{errors.companyAddress}</p>}
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
                <FormField label="Company Phone (Optional)" name="companyPhone" value={formData.companyPhone} onChange={onChange} placeholder="+1 (555) 000-0000" error={errors.companyPhone} type="tel" />
                <FormField label="Company Website (Optional)" name="companyWebsite" value={formData.companyWebsite} onChange={onChange} placeholder="www.yourcompany.com" error={errors.companyWebsite} type="url" />
            </div>

            <FormField label="Workspace URL" name="subdomain" value={formData.subdomain} onChange={onChange} placeholder="your-company" error={errors.subdomain}>
                 <div className="absolute right-3 text-[var(--text-secondary)] text-sm pointer-events-none bg-[var(--dark-bg)] pl-2 border-l border-[var(--light-bg)]">.leadsarv.com</div>
            </FormField>
            
            <div>
                 <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">Company Logo (Optional)</label>
                 <div className="flex items-center justify-center p-6 border-2 border-dashed border-[var(--light-bg)] rounded-lg cursor-pointer hover:border-[var(--primary-color)] hover:bg-[var(--dark-bg)] transition-all group">
                    <div className="text-center">
                        <div className="w-12 h-12 mx-auto bg-[var(--light-bg)] rounded-full flex items-center justify-center mb-2 group-hover:bg-[var(--primary-color)] group-hover:text-white transition-colors text-[var(--text-secondary)]">
                             <i className="fas fa-cloud-upload-alt text-lg"></i>
                        </div>
                        <p className="text-sm text-[var(--text-primary)] font-medium">Click to upload logo</p>
                        <p className="text-xs text-[var(--text-secondary)]">SVG, PNG, JPG or GIF (max. 2MB)</p>
                    </div>
                 </div>
            </div>
        </div>
    </div>
);

const Step3: React.FC<{formData: any, onChange: any, errors: any}> = ({ formData, onChange, errors }) => (
     <div>
        <h2 className="text-2xl font-bold mb-2 text-[var(--text-primary)]">Create Admin Account</h2>
        <p className="text-[var(--text-secondary)] mb-8">Set up your primary administrator account for full access.</p>
        
        <div className="grid sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2">
                <FormField label="Full Name" name="adminName" value={formData.adminName} onChange={onChange} placeholder="e.g., Jane Doe" error={errors.adminName} />
            </div>
             <div className="sm:col-span-2">
                <FormField label="Username" name="adminUsername" value={formData.adminUsername} onChange={onChange} placeholder="e.g., janedoe" error={errors.adminUsername} />
            </div>
            <div className="sm:col-span-2">
                <FormField label="Email Address" name="adminEmail" value={formData.adminEmail} onChange={onChange} placeholder="jane@company.com" error={errors.adminEmail} type="email" />
            </div>
             <div className="sm:col-span-2">
                <FormField label="Mobile Number" name="adminPhone" value={formData.adminPhone} onChange={onChange} placeholder="+1 (555) 000-0000" error={errors.adminPhone} type="tel" />
            </div>
            <FormField label="Password" name="adminPassword" value={formData.adminPassword} onChange={onChange} placeholder="••••••••" error={errors.adminPassword} type="password" />
            <FormField label="Confirm Password" name="adminConfirmPassword" value={formData.adminConfirmPassword} onChange={onChange} placeholder="••••••••" error={errors.adminConfirmPassword} type="password" />
        </div>
    </div>
);

const Step4: React.FC<{formData: any}> = ({ formData }) => (
     <div>
        <h2 className="text-2xl font-bold mb-2 text-[var(--text-primary)]">Review & Confirm</h2>
        <p className="text-[var(--text-secondary)] mb-8">Please review your information before we create your workspace.</p>
        
        <div className="space-y-6">
            <div className="bg-[var(--dark-bg)] rounded-xl border border-[var(--light-bg)] overflow-hidden">
                <div className="px-6 py-4 border-b border-[var(--light-bg)] flex justify-between items-center bg-[var(--dark-bg)]/50">
                    <h3 className="font-semibold text-[var(--text-primary)]"><i className="fas fa-building mr-2 text-[var(--primary-color)]"></i> Company Profile</h3>
                </div>
                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-y-4 text-sm">
                    <div>
                        <span className="block text-[var(--text-secondary)] text-xs mb-0.5">Company Name</span>
                        <span className="font-medium text-[var(--text-primary)]">{formData.companyName}</span>
                    </div>
                    <div>
                        <span className="block text-[var(--text-secondary)] text-xs mb-0.5">Workspace URL</span>
                        <span className="font-medium text-[var(--text-primary)]">{formData.subdomain}.leadsarv.com</span>
                    </div>
                    <div className="sm:col-span-2">
                        <span className="block text-[var(--text-secondary)] text-xs mb-0.5">Address</span>
                        <span className="font-medium text-[var(--text-primary)] whitespace-pre-line">{formData.companyAddress}</span>
                    </div>
                </div>
            </div>

            <div className="bg-[var(--dark-bg)] rounded-xl border border-[var(--light-bg)] overflow-hidden">
                <div className="px-6 py-4 border-b border-[var(--light-bg)] flex justify-between items-center bg-[var(--dark-bg)]/50">
                    <h3 className="font-semibold text-[var(--text-primary)]"><i className="fas fa-user-shield mr-2 text-[var(--primary-color)]"></i> Administrator</h3>
                </div>
                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-y-4 text-sm">
                    <div>
                        <span className="block text-[var(--text-secondary)] text-xs mb-0.5">Name</span>
                        <span className="font-medium text-[var(--text-primary)]">{formData.adminName}</span>
                    </div>
                     <div>
                        <span className="block text-[var(--text-secondary)] text-xs mb-0.5">Username</span>
                        <span className="font-medium text-[var(--text-primary)]">{formData.adminUsername}</span>
                    </div>
                    <div>
                        <span className="block text-[var(--text-secondary)] text-xs mb-0.5">Email</span>
                        <span className="font-medium text-[var(--text-primary)]">{formData.adminEmail}</span>
                    </div>
                     <div>
                        <span className="block text-[var(--text-secondary)] text-xs mb-0.5">Phone</span>
                        <span className="font-medium text-[var(--text-primary)]">{formData.adminPhone}</span>
                    </div>
                </div>
            </div>

            <div className="bg-[var(--dark-bg)] rounded-xl border border-[var(--light-bg)] overflow-hidden">
                <div className="px-6 py-4 border-b border-[var(--light-bg)] flex justify-between items-center bg-[var(--dark-bg)]/50">
                    <h3 className="font-semibold text-[var(--text-primary)]"><i className="fas fa-credit-card mr-2 text-[var(--primary-color)]"></i> Subscription</h3>
                </div>
                 <div className="p-6 flex items-center justify-between">
                    <div>
                        <span className="text-[var(--text-secondary)] text-xs block mb-0.5">Selected Plan</span>
                        <span className="text-xl font-bold text-[var(--primary-color)]">{formData.plan}</span>
                    </div>
                    <div className="text-right">
                         {formData.plan === 'Starter' && <span className="text-lg font-bold">$49<span className="text-sm font-normal text-[var(--text-secondary)]">/mo</span></span>}
                         {formData.plan === 'Professional' && <span className="text-lg font-bold">$99<span className="text-sm font-normal text-[var(--text-secondary)]">/mo</span></span>}
                         {formData.plan === 'Enterprise' && <span className="text-lg font-bold">Custom</span>}
                    </div>
                </div>
            </div>
        </div>
    </div>
);

const Finalizing: React.FC = () => (
    <div className="text-center animate-fadeIn p-8">
        <div className="relative w-24 h-24 mx-auto mb-6">
             <div className="absolute inset-0 border-4 border-[var(--light-bg)] rounded-full"></div>
             <div className="absolute inset-0 border-4 border-[var(--primary-color)] rounded-full border-t-transparent animate-spin"></div>
             <i className="fas fa-rocket absolute inset-0 flex items-center justify-center text-2xl text-[var(--primary-color)]"></i>
        </div>
        <h3 className="text-2xl font-bold mb-2 text-[var(--text-primary)]">Creating Workspace...</h3>
        <p className="text-[var(--text-secondary)]">We are setting up your database, user accounts, and environment.</p>
        <p className="text-[var(--text-secondary)] text-sm mt-4">This may take a few seconds.</p>
    </div>
);

export default InstallationWizard;
