
import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { getMockUser } from '../services/mockDataService';
import { Bell, ChevronDown } from 'lucide-react';

const Header: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    setUser(getMockUser());
  }, []);

  return (
    <header className="h-20 bg-white shadow-md flex items-center justify-between px-8">
      <div>
        <h2 className="text-2xl font-semibold text-gray-800">Welcome back, {user?.name.split(' ')[0]}!</h2>
        <p className="text-sm text-gray-500">Let's continue your placement journey.</p>
      </div>
      <div className="flex items-center space-x-6">
        <button className="relative text-gray-500 hover:text-primary">
          <Bell className="w-6 h-6" />
          <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>
        </button>
        <div className="flex items-center space-x-3">
          <img src={user?.avatarUrl} alt="User Avatar" className="w-10 h-10 rounded-full" />
          <div>
            <div className="font-semibold text-gray-800">{user?.name}</div>
            <div className="text-xs text-gray-500">Student</div>
          </div>
          <ChevronDown className="w-5 h-5 text-gray-400" />
        </div>
      </div>
    </header>
  );
};

export default Header;
