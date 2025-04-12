import React, { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { FaUser, FaCog, FaSignOutAlt, FaChevronDown } from 'react-icons/fa';
import UserProfileModal from './UserProfileModal';

// Mock user data - this would typically come from authentication context
const mockUser = {
  id: "1",
  name: "Admin Pharmacy",
  email: "admin@farmax.com",
  role: "Administrator",
  phone: "081234567890",
  imageUrl: "",
};

export default function UserProfileDropdown() {
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };
  
  const handleLogout = () => {
    // Implement logout functionality here
    console.log("Logging out...");
    // Example: router.push('/login');
  };
  
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center space-x-1 p-1 rounded-md hover:bg-red-50 transition-colors">
            <span className="relative flex shrink-0 overflow-hidden rounded-full h-7 w-7 border border-gray-200">
              <Avatar>
                <AvatarImage src={mockUser.imageUrl} alt={mockUser.name} />
                <AvatarFallback className="bg-red-100 text-red-600 text-xs">
                  {getInitials(mockUser.name)}
                </AvatarFallback>
              </Avatar>
            </span>
            <FaChevronDown className="h-3 w-3 text-gray-500" />
          </button>
        </DropdownMenuTrigger>
        
        <DropdownMenuContent align="end" className="w-56 bg-white shadow-lg rounded-lg border border-gray-200 py-1.5">
          <DropdownMenuLabel className="flex items-center p-3">
            <Avatar className="h-8 w-8 mr-2">
              <AvatarImage src={mockUser.imageUrl} alt={mockUser.name} />
              <AvatarFallback className="bg-gradient-to-r from-red-600 to-orange-500 text-white text-xs">
                {getInitials(mockUser.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="font-medium text-sm text-gray-900">{mockUser.name}</span>
              <span className="text-xs text-gray-500">{mockUser.role}</span>
            </div>
          </DropdownMenuLabel>
          
          <DropdownMenuSeparator className="bg-gray-100" />
          
          <DropdownMenuItem 
            onClick={() => setIsProfileModalOpen(true)}
            className="text-sm px-4 py-2 cursor-pointer hover:bg-red-50 flex items-center"
          >
            <FaUser className="mr-2 text-red-600" size={14} />
            <span>Profil Saya</span>
          </DropdownMenuItem>
          
          <DropdownMenuItem 
            className="text-sm px-4 py-2 cursor-pointer hover:bg-red-50 flex items-center"
          >
            <FaCog className="mr-2 text-red-600" size={14} />
            <span>Pengaturan</span>
          </DropdownMenuItem>
          
          <DropdownMenuSeparator className="bg-gray-100" />
          
          <DropdownMenuItem 
            onClick={handleLogout}
            className="text-sm px-4 py-2 cursor-pointer hover:bg-red-50 flex items-center text-red-600"
          >
            <FaSignOutAlt className="mr-2" size={14} />
            <span>Keluar</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      
      <UserProfileModal 
        open={isProfileModalOpen} 
        onOpenChange={setIsProfileModalOpen} 
        user={mockUser} 
      />
    </>
  );
}
