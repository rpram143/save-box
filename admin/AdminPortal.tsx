import React, { useState, useEffect } from 'react';
import { AdminLogin } from './AdminLogin';
import { AdminDashboard } from './AdminDashboard';

interface AdminPortalProps {
    onExit: () => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({ onExit }) => {
    const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);

    // Simple session persistence for admin
    useEffect(() => {
        const adminSession = localStorage.getItem('savebox_admin_session');
        if (adminSession === 'active') {
            setIsAdminAuthenticated(true);
        }
    }, []);

    const handleLoginSuccess = () => {
        setIsAdminAuthenticated(true);
        localStorage.setItem('savebox_admin_session', 'active');
    };

    const handleLogout = () => {
        setIsAdminAuthenticated(false);
        localStorage.removeItem('savebox_admin_session');
        onExit();
    };

    if (!isAdminAuthenticated) {
        return <AdminLogin onLoginSuccess={handleLoginSuccess} onCancel={onExit} />;
    }

    return <AdminDashboard onLogout={handleLogout} />;
};
