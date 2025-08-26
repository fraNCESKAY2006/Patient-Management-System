import React from 'react';
import { ShieldIcon } from './icons/ShieldIcon';

interface HeaderProps {
  onSignOut: () => void;
}

const Header: React.FC<HeaderProps> = ({ onSignOut }) => {
  return (
    <header className="bg-white px-8 py-4 flex justify-between items-center">
      <div className="flex items-center gap-3">
        <div className="bg-blue-600 p-2 rounded-lg">
          <ShieldIcon className="h-6 w-6 text-white" />
        </div>
        <h1 className="text-xl font-bold text-slate-800">MediCare Hospital <span className="font-normal text-slate-500 text-lg">Patient Management System</span></h1>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-medium text-slate-700">Welcome back</p>
          <p className="text-xs text-slate-500">Hospital Staff</p>
        </div>
        <button 
          onClick={onSignOut}
          className="text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors"
        >
          Sign out
        </button>
      </div>
    </header>
  );
};

export default Header;