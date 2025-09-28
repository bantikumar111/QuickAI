import React from 'react';
import { Protect, useClerk, useUser } from '@clerk/clerk-react';
import { Eraser, FileText, Hash, House, Image, LogOut, Scissors, SquarePen, Users } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/ai', label: 'Dashboard', Icon: House },
  { to: '/ai/write-article', label: 'Write Article', Icon: SquarePen },
  { to: '/ai/blog-titles', label: 'Blog Titles', Icon: Hash },

  { to: '/ai/remove-background', label: 'Remove Background', Icon: Eraser },
  { to: '/ai/remove-object', label: 'Remove Object', Icon: Scissors },
  { to: '/ai/review-resume', label: 'Review Resume', Icon: FileText },
    { to: '/ai/generate-images', label: 'Generate Images', Icon: Image },
  { to: '/ai/community', label: 'Community', Icon: Users },
];

const Sidebar = ({ sidebar, setSidebar }) => {
  const { user } = useUser();
  const { signOut, openUserProfile } = useClerk();

  return (
    <div
      className={`w-60 bg-white border-r border-gray-200 flex flex-col justify-between items-center max-sm:absolute top-14 bottom-0 ${
        sidebar ? 'translate-x-0' : 'max-sm:-translate-x-full'
      } transition-transform duration-300 ease-in-out`}
    >
   
{/* Navigation */}
<div className="px-6 mt-5 text-sm text-gray-600 font-medium">
  {navItems.map(({ to, label, Icon }) => (
    <NavLink
      key={to}
      to={to}
      end={to === '/ai'}
      onClick={() => setSidebar(false)}
      className={({ isActive }) =>
        `px-4 py-2.5 flex items-center gap-3 rounded-lg transition-colors ${
          isActive
            ? 'bg-gradient-to-r from-[#3C81F6] to-[#9234EA] text-white shadow-md'
            : 'text-gray-700 hover:bg-gray-100'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={`w-5 h-5 ${
              isActive ? 'text-white' : 'text-gray-500'
            }`}
          />
          <span className="text-sm font-medium">{label}</span>
        </>
      )}
    </NavLink>
  ))}
</div>


     {/* User Profile
<div className="mt-3 mb-2 w-full flex flex-col items-center">
  <img
    src={user.imageUrl}
    alt="User"
    className="w-14 h-14 rounded-full object-cover shadow-md"
  />
  <h1 className="mt-1 text-center text-sm font-medium text-gray-700">
    {user.fullName}
  </h1>
</div> */}

      <div className="w-full border-t border-gray-200 p-4 px-7 flex items-center justify-between">
          <div onClick={openUserProfile} className="flex items-center cursor-pointer">
              <img src={user.imageUrl} className="w-8 rounded-full" alt=""/>
              <div>
                  <h1 className="text-sm font-medium">{user.fullName}</h1>
                  <p className="text-xs text-gray-500">
                      <Protect plan='premium' fallback='Free'>Premium</Protect> Plan
                  </p>
              </div>
          </div>
          <LogOut onClick={signOut} className="w-4.5 text-gray-400 hover:text-gray-700 transition cursor-pointer"/>

      </div>
        
</div>
  );
};

export default Sidebar;
