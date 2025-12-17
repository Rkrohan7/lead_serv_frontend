
import React from 'react';
import { NewUserData, User, UserRole } from '../../types';

interface NewUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddUser: (userData: NewUserData) => void;
  users: User[];
}

const NewUserModal: React.FC<NewUserModalProps> = ({ isOpen, onClose, onAddUser, users }) => {
  const [name, setName] = React.useState('');
  const [username, setUsername] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [role, setRole] = React.useState<UserRole>('User');
  const [reportsTo, setReportsTo] = React.useState<string>('');
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.trim() && !emailRegex.test(email)) {
      newErrors.email = 'Please enter a valid email address.';
    }
    if (password.length < 6) {
        newErrors.password = 'Password must be at least 6 characters long.';
    }
    if (password !== confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (setter: React.Dispatch<React.SetStateAction<string>>, field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setter(e.target.value);
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };


  const handleSubmit = React.useCallback((e: React.FormEvent) => {
    e.preventDefault();

    if (validate() && name.trim() && username.trim() && email.trim() && phone.trim()) {
      onAddUser({ name: name.trim(), username: username.trim(), password, email: email.trim(), phone: phone.trim(), role, reportsTo: reportsTo || null });
      setName('');
      setUsername('');
      setEmail('');
      setPhone('');
      setPassword('');
      setConfirmPassword('');
      setRole('User');
      setReportsTo('');
      setErrors({});
      onClose();
    } else if (Object.keys(errors).length === 0) {
      alert('Please fill in all required fields correctly.');
    }
  }, [name, username, email, phone, role, password, confirmPassword, reportsTo, errors, onAddUser, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 animate-fadeIn"
      onClick={onClose}
      aria-labelledby="newUserModalTitle"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-[var(--medium-bg)] p-6 sm:p-8 rounded-lg shadow-xl w-11/12 max-w-lg relative"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="newUserModalTitle" className="text-xl sm:text-2xl font-bold mb-6 text-[var(--text-primary)] text-center">
          Add New User
        </h3>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
                <label htmlFor="userName" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Full Name</label>
                <input type="text" id="userName" value={name} onChange={handleInputChange(setName, 'name')} placeholder="Enter user's full name" className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]" required />
            </div>
            <div>
                <label htmlFor="userUsername" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Username</label>
                <input type="text" id="userUsername" value={username} onChange={handleInputChange(setUsername, 'username')} placeholder="Enter a username" className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]" required />
            </div>
          </div>
          <div>
            <label htmlFor="userEmail" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Email</label>
            <input type="email" id="userEmail" value={email} onChange={handleInputChange(setEmail, 'email')} onBlur={validate} placeholder="Enter user's email address" className={`w-full p-3 rounded-md border ${errors.email ? 'border-red-500' : 'border-[var(--light-bg)]'} bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]`} required />
            {errors.email && <span className="text-red-500 text-xs mt-1 block">{errors.email}</span>}
          </div>
          <div>
            <label htmlFor="userPhone" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Mobile Number</label>
            <input type="tel" id="userPhone" value={phone} onChange={handleInputChange(setPhone, 'phone')} placeholder="Enter user's mobile number" className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]" required />
          </div>
           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="userPassword" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Password</label>
                <input type="password" id="userPassword" value={password} onChange={handleInputChange(setPassword, 'password')} onBlur={validate} placeholder="••••••••" className={`w-full p-3 rounded-md border ${errors.password ? 'border-red-500' : 'border-[var(--light-bg)]'} bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]`} required />
                {errors.password && <span className="text-red-500 text-xs mt-1 block">{errors.password}</span>}
              </div>
              <div>
                <label htmlFor="userConfirmPassword" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Confirm Password</label>
                <input type="password" id="userConfirmPassword" value={confirmPassword} onChange={handleInputChange(setConfirmPassword, 'confirmPassword')} onBlur={validate} placeholder="••••••••" className={`w-full p-3 rounded-md border ${errors.confirmPassword ? 'border-red-500' : 'border-[var(--light-bg)]'} bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]`} required />
                {errors.confirmPassword && <span className="text-red-500 text-xs mt-1 block">{errors.confirmPassword}</span>}
              </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="userRole" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Role</label>
              <select id="userRole" value={role} onChange={(e) => setRole(e.target.value as UserRole)} className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]" required>
                <option value="User">User</option>
                <option value="Sales">Sales</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
            <div>
              <label htmlFor="reportsTo" className="block text-sm font-medium text-[var(--text-secondary)] mb-1">Reports To (Optional)</label>
              <select id="reportsTo" value={reportsTo} onChange={(e) => setReportsTo(e.target.value)} className="w-full p-3 rounded-md border border-[var(--light-bg)] bg-[var(--dark-bg)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--primary-color)]">
                <option value="">-- None --</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-4">
            <button type="button" onClick={onClose} className="px-5 py-2 rounded-md bg-gray-700 text-[var(--text-primary)] font-medium hover:bg-gray-600 transition-colors">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-md bg-[var(--primary-color)] text-white font-medium hover:bg-[#128c7e] transition-colors">Add User</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewUserModal;
