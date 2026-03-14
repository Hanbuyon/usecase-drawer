import { useState } from 'react';
import TabBar from './components/TabBar';
import UMLDiagram from './components/UMLDiagram';
import ExportButton from './components/ExportButton';
import SequenceViewer from './components/SequenceViewer';
import ActivityViewer from './components/ActivityViewer';
import { actors, tabNames } from './data/useCasesData';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('overview');

  const currentTabName = tabNames.find(t => t.id === activeTab)?.label || '';
  const currentActor = actors.find(a => a.id === activeTab);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-title-section">
            <div className="logo-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
            <div>
              <h1 className="app-title">منصة منازل</h1>
              <p className="app-subtitle">مخططات حالات الاستخدام (Use Case Diagrams)</p>
            </div>
          </div>
          <div className="header-actions">
            {(activeTab !== 'sequence' && activeTab !== 'activity') && <ExportButton diagramKey={activeTab} />}
          </div>
        </div>
      </header>

      <TabBar activeTab={activeTab} onTabChange={setActiveTab} />

      {(activeTab !== 'sequence' && activeTab !== 'activity') && (
        <div className="info-bar">
          <div className="info-bar-content">
            <div className="info-badge">
              <span className="badge-icon">📋</span>
              <span className="badge-text">{currentTabName}</span>
            </div>
            {currentActor && (
              <>
                <div className="info-separator">|</div>
                <div className="info-stat">
                  <span className="stat-number">{currentActor.useCases.length}</span>
                  <span className="stat-label">حالة استخدام</span>
                </div>
                <div className="info-separator">|</div>
                <div className="info-stat">
                  <span className="stat-desc">{currentActor.description}</span>
                </div>
              </>
            )}
            {activeTab === 'overview' && (
              <>
                <div className="info-separator">|</div>
                <div className="info-stat">
                  <span className="stat-number">7</span>
                  <span className="stat-label">ممثلين</span>
                </div>
                <div className="info-separator">|</div>
                <div className="info-stat">
                  <span className="stat-number">22</span>
                  <span className="stat-label">حالة استخدام رئيسية</span>
                </div>
              </>
            )}
            {activeTab === 'all' && (
              <>
                <div className="info-separator">|</div>
                <div className="info-stat">
                  <span className="stat-number">174</span>
                  <span className="stat-label">حالة استخدام</span>
                </div>
                <div className="info-separator">|</div>
                <div className="info-stat">
                  <span className="stat-number">7</span>
                  <span className="stat-label">ممثلين</span>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <main className="diagram-area" style={{ padding: (activeTab === 'sequence' || activeTab === 'activity') ? 0 : '', display: (activeTab === 'sequence' || activeTab === 'activity') ? 'block' : '' }}>
        {activeTab === 'sequence' ? (
          <SequenceViewer />
        ) : activeTab === 'activity' ? (
          <ActivityViewer />
        ) : (
          <UMLDiagram activeTab={activeTab} />
        )}
      </main>

      <footer className="app-footer">
        <p>منصة منازل - مخططات حالات الاستخدام | مشروع التخرج 2026</p>
      </footer>
    </div>
  );
}

export default App;
