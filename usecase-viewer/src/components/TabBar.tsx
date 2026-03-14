import React from 'react';
import { tabNames } from '../data/useCasesData';
import './TabBar.css';

interface TabBarProps {
    activeTab: string;
    onTabChange: (tabId: string) => void;
}

const TabBar: React.FC<TabBarProps> = ({ activeTab, onTabChange }) => {
    return (
        <nav className="tab-bar" role="tablist">
            <div className="tab-bar-inner">
                {tabNames.map((tab) => (
                    <button
                        key={tab.id}
                        role="tab"
                        aria-selected={activeTab === tab.id}
                        className={`tab-item ${activeTab === tab.id ? 'tab-active' : ''}`}
                        onClick={() => onTabChange(tab.id)}
                        id={`tab-${tab.id}`}
                    >
                        <span className="tab-icon">{getTabIcon(tab.id)}</span>
                        <span className="tab-label">{tab.label}</span>
                    </button>
                ))}
            </div>
        </nav>
    );
};

function getTabIcon(tabId: string): string {
    const icons: Record<string, string> = {
        overview: '📊',
        guest: '🧑',
        owner: '🏠',
        tenant: '🔑',
        partners: '✅',
        support: '🎧',
        financial: '💰',
        admin: '⚙️',
        all: '🗺️',
    };
    return icons[tabId] || '📋';
}

export default TabBar;
