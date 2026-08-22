import React, { useState } from 'react';
import { useRoleFlow } from './hooks/useRoleFlow';
import Navbar from './components/Navbar';
import FilterToolbar from './components/FilterToolbar';
import OrgGraphView from './components/OrgGraphView';
import NodeInspector from './components/NodeInspector';
import TimeScrubber from './components/TimeScrubber';
import IngestEventModal from './components/IngestEventModal';
import CsvImportModal from './components/CsvImportModal';
import IntegrityCenterModal from './components/IntegrityCenterModal';
import ExportReportModal from './components/ExportReportModal';
import EmployeeDossierView from './components/EmployeeDossierView';
import LandingPage from './components/LandingPage';
import DiffCompareModal from './components/DiffCompareModal';

export default function App() {
  const {
    // Current State
    dataset,
    currentDate,
    availableDates,
    currentDateIndex,
    selectedNodeId,
    selectedNode,
    highlightedNodeId,
    highlightedPersonId,
    searchQuery,
    selectedDepartment,
    departmentsList,

    // Computed Graph & Org Model
    orgState,
    layoutedNodes,
    layoutedEdges,
    displayedNodes,
    activeCount,
    totalRolesCount,
    flaggedCount,
    changesInPeriod,
    historyByRole,
    historyByPerson,

    // Actions & Setters
    setCurrentDate,
    setSelectedNodeId,
    setSearchQuery,
    setSelectedDepartment,
    goToNextDate,
    goToPrevDate,
    triggerConnectionHighlight,
    addHrEvent,
    ingestCsvString,
    extractFromUnstructuredMemo,
    resetToDefaultDataset,
  } = useRoleFlow();

  // Navigation View State ('landing' | 'org' | 'employee')
  const [currentView, setCurrentView] = useState('landing');

  // PDPA Role-Based Access Control State ('hr_admin' | 'employee')
  const [userRole, setUserRole] = useState('hr_admin');

  // Modals & Drawer State
  const [isIngestModalOpen, setIsIngestModalOpen] = useState(false);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [isIntegrityModalOpen, setIsIntegrityModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isDiffModalOpen, setIsDiffModalOpen] = useState(false);
  const [isInspectorOpen, setIsInspectorOpen] = useState(true);

  const handleNodeSelect = (nodeId) => {
    setSelectedNodeId(nodeId);
    setIsInspectorOpen(true);
  };

  const handleToggleUserRole = () => {
    setUserRole((prev) => (prev === 'hr_admin' ? 'employee' : 'hr_admin'));
  };

  const handleResetData = () => {
    if (window.confirm('Reset organizational data to factory default? This will clear locally saved changes.')) {
      resetToDefaultDataset();
    }
  };

  // If on Landing Page, render the welcome hero page
  if (currentView === 'landing') {
    return <LandingPage onEnterApp={() => setCurrentView('org')} />;
  }

  return (
    <div className="app-container">
      {/* 1. Top Navbar */}
      <Navbar
        currentView={currentView}
        onSelectView={setCurrentView}
        onNavigateLanding={() => setCurrentView('landing')}
        userRole={userRole}
        onToggleUserRole={handleToggleUserRole}
        onResetData={handleResetData}
        onOpenDiffModal={() => setIsDiffModalOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAiModal={() => setIsIngestModalOpen(true)}
        onOpenCsvModal={() => setIsCsvModalOpen(true)}
        activeCount={activeCount}
        totalRolesCount={totalRolesCount}
        onExportData={() => setIsExportModalOpen(true)}
      />

      {/* VIEW 1: Organization Graph & Hierarchy Tree */}
      {currentView === 'org' && (
        <>
          {/* Sub-Header Toolbar & Department Filters */}
          <FilterToolbar
            departmentsList={departmentsList}
            selectedDepartment={selectedDepartment}
            onSelectDepartment={setSelectedDepartment}
          />

          {/* Main Workspace: Canvas + Inspector Drawer */}
          <main className="main-workspace">
            <OrgGraphView
              nodes={displayedNodes}
              edges={layoutedEdges}
              selectedNodeId={selectedNodeId}
              highlightedNodeId={highlightedNodeId}
              highlightedPersonId={highlightedPersonId}
              onSelectNode={handleNodeSelect}
            />

            {isInspectorOpen && selectedNode && (
              <NodeInspector
                selectedNode={selectedNode}
                allNodes={displayedNodes}
                historyByRole={historyByRole}
                historyByPerson={historyByPerson}
                onClose={() => setIsInspectorOpen(false)}
                onSelectNode={handleNodeSelect}
                onHighlightConnection={triggerConnectionHighlight}
              />
            )}
          </main>

          {/* Bottom Time Scrubber */}
          <TimeScrubber
            currentDate={currentDate}
            availableDates={availableDates}
            currentDateIndex={currentDateIndex}
            onDateSelect={setCurrentDate}
            onNext={goToNextDate}
            onPrev={goToPrevDate}
            onOpenDiffModal={() => setIsDiffModalOpen(true)}
          />
        </>
      )}

      {/* VIEW 2: Individual Employee Dossier & Talent Hub */}
      {currentView === 'employee' && (
        <EmployeeDossierView
          nodes={displayedNodes}
          dataset={dataset}
          historyByPerson={historyByPerson}
          historyByRole={historyByRole}
          currentDate={currentDate}
          departmentsList={departmentsList}
          userRole={userRole}
        />
      )}

      {/* Modals & Dialogs (Accessible from anywhere) */}
      <DiffCompareModal
        isOpen={isDiffModalOpen}
        onClose={() => setIsDiffModalOpen(false)}
        dataset={dataset}
        availableDates={availableDates}
        currentDate={currentDate}
        departmentsList={departmentsList}
      />

      <IngestEventModal
        isOpen={isIngestModalOpen}
        onClose={() => setIsIngestModalOpen(false)}
        departments={departmentsList}
        existingRoles={displayedNodes}
        onApplyEvent={addHrEvent}
        onExtractAi={extractFromUnstructuredMemo}
      />

      <CsvImportModal
        isOpen={isCsvModalOpen}
        onClose={() => setIsCsvModalOpen(false)}
        onParseCsv={ingestCsvString}
        onApplyCsvEvents={addHrEvent}
      />

      <IntegrityCenterModal
        isOpen={isIntegrityModalOpen}
        onClose={() => setIsIntegrityModalOpen(false)}
        nodes={displayedNodes}
        currentDate={currentDate}
        onSelectNode={handleNodeSelect}
      />

      <ExportReportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        currentDate={currentDate}
        nodes={displayedNodes}
        edges={layoutedEdges}
        dataset={dataset}
        historyByRole={historyByRole}
        historyByPerson={historyByPerson}
        selectedNodeId={selectedNodeId}
        activeCount={activeCount}
        totalRolesCount={totalRolesCount}
        flaggedCount={flaggedCount}
        changesInPeriod={changesInPeriod}
      />
    </div>
  );
}
