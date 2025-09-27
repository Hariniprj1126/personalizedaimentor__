
import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Code, ClipboardList, FileText, MessageSquare, Bot } from 'lucide-react';

const navItems = [
  { path: '/dashboard', icon: Home, label: 'Dashboard' },
  { path: '/coding', icon: Code, label: 'Coding Practice' },
  { path: '/aptitude', icon: ClipboardList, label: 'Aptitude Tests' },
  { path: '/resume', icon: FileText, label: 'Resume Builder' },
  { path: '/interview', icon: MessageSquare, label: 'Mock Interviews' },
  { path: '/mentor', icon: Bot, label: 'AI Mentor' },
];

const Sidebar: React.FC = () => {
  return (
    <div className="w-64 bg-primary text-white flex flex-col">
      <div className="flex items-center justify-center h-20 border-b border-blue-800">
        <h1 className="text-2xl font-bold">AI Mentor</h1>
      </div>
      <nav className="flex-1 px-4 py-6">
        <ul>
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center px-4 py-3 my-1 rounded-lg transition-colors duration-200 ${
                    isActive
                      ? 'bg-blue-700 text-white'
                      : 'text-blue-100 hover:bg-blue-600 hover:text-white'
                  }`
                }
              >
                <item.icon className="w-5 h-5 mr-3" />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="p-4 border-t border-blue-800">
        <div className="text-center text-xs text-blue-300">
            &copy; {new Date().getFullYear()} AI Placement Mentor
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
