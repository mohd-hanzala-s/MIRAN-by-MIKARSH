import React from 'react';
import { OrbitProvider, useOrbit } from './context/OrbitContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { FilterBar } from './components/FilterBar';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { EvidenceDrawer } from './components/EvidenceDrawer';
import { EmployeeDetailDrawer } from './components/EmployeeDetailDrawer';
import { PresentationModal } from './views/PresentationModal';
import { NasaqLinkModal } from './components/NasaqLinkModal';

import { ErrorBoundary } from './components/ErrorBoundary';
import Toasts from './components/Toasts';
import { EmptyWorkspace } from './components/EmptyWorkspace';

// Views
import { OverviewView } from './views/OverviewView';
import { WorkforceView } from './views/WorkforceView';
import { WorkUniverseView } from './views/WorkUniverseView';
import { FocusGroupView } from './views/FocusGroupView';
import { SkillsView } from './views/SkillsView';
import { RoleArchitectureView } from './views/RoleArchitectureView';
import { OrgDesignView } from './views/OrgDesignView';
import { TalentView } from './views/TalentView';
import { LearningView } from './views/LearningView';
import { ExecutiveStoryView } from './views/ExecutiveStoryView';
import { DataUpdatesView } from './views/DataUpdatesView';
import { GuideView } from './views/GuideView';
import { AboutView } from './views/AboutView';

const MainContent: React.FC = () => {
  const {
    activeTab,
    hasSavedDataset,
    employees,
    isNasaqModalOpen,
    closeNasaqModal,
    nasaqBrokenMessage
  } = useOrbit();

  // Data-dependent views show a coherent empty state on first run / after reset.
  const isDataView = activeTab !== 'overview' && activeTab !== 'guide' && activeTab !== 'about';
  const renderActiveView = () => {
    if (isDataView && !hasSavedDataset) {
      return <EmptyWorkspace />;
    }
    switch (activeTab) {
      case 'guide':
        return <GuideView />;
      case 'about':
        return <AboutView />;
      case 'overview':
        return <OverviewView />;
      case 'workforce':
        return <WorkforceView />;
      case 'work-universe':
        return <WorkUniverseView />;
      case 'focus-group':
        return <FocusGroupView />;
      case 'skills':
        return <SkillsView />;
      case 'roles':
        return <RoleArchitectureView />;
      case 'org-design':
      case 'org-studio':
      case 'scenarios':
        return <OrgDesignView />;
      case 'talent':
        return <TalentView />;
      case 'learning':
        return <LearningView />;
      case 'executive-story':
        return <ExecutiveStoryView />;
      case 'data-updates':
        return <DataUpdatesView />;
      default:
        return <OverviewView />;
    }
  };

  return (
    <div className="h-screen bg-[#f4f6fb] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col overflow-hidden">
      {/* Top Header */}
      <Header />

      {/* Main Body with Sidebar & Center Canvas */}
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col overflow-y-auto bg-[#f4f6fb] dark:bg-slate-950">
          <FilterBar />
          <div className="flex-1 pb-12 w-full">
            <ErrorBoundary>
              {renderActiveView()}
            </ErrorBoundary>
          </div>
        </main>
      </div>

      {/* Global Drawers & Modals */}
      <GlobalSearchModal />
      <EvidenceDrawer />
      <EmployeeDetailDrawer />
      <PresentationModal />
      <NasaqLinkModal
        isOpen={isNasaqModalOpen}
        onClose={closeNasaqModal}
        employees={employees}
        initialBrokenMessage={nasaqBrokenMessage}
      />
      <Toasts />
    </div>
  );
};

export default function App() {
  return (
    <OrbitProvider>
      <MainContent />
    </OrbitProvider>
  );
}

