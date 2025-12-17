import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { WorkspaceProvider } from './context/WorkspaceContext';
import { Layout } from './components/Layout';
import { Planning } from './pages/Planning';
import { StatsDashboard } from './pages/StatsDashboard';
import { ProcessStudio } from './pages/ProcessStudio';
import { KPIStudio } from './pages/KPIStudio';
import { Settings } from './pages/Settings';
import { RolesStudio } from './pages/RolesStudio';
import { RoleProfilePage } from './pages/RoleProfilePage';
import { ResponsibilityMatrix } from './pages/ResponsibilityMatrix'; 
import { PeopleDirectory } from './pages/PeopleDirectory';
import { PersonProfilePage } from './pages/PersonProfilePage';
import { PersonOnboardingPage } from './pages/PersonOnboardingPage';
import { CompetencyLibrary } from './pages/CompetencyLibrary';
import { PersonCompetenciesPage } from './pages/PersonCompetenciesPage';
import { PersonDevelopmentPlanPage } from './pages/PersonDevelopmentPlanPage';
import { Artifacts } from './pages/Artifacts'; 
import { Toaster } from 'sonner';
import { ErrorBoundary } from './components/ErrorBoundary';

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <WorkspaceProvider>
        <Toaster position="bottom-right" theme="dark" closeButton />
        <HashRouter>
          <Layout>
            <Routes>
              {/* Planning is now the Home/Root */}
              <Route path="/" element={<Planning />} />
              {/* Stats Dashboard separate */}
              <Route path="/dashboard" element={<StatsDashboard />} />
              
              <Route path="/process" element={<ProcessStudio />} />
              <Route path="/people" element={<PeopleDirectory />} />
              <Route path="/people/:id" element={<PersonProfilePage />} />
              <Route path="/people/:id/onboarding" element={<PersonOnboardingPage />} />
              <Route path="/people/:id/competencies" element={<PersonCompetenciesPage />} />
              <Route path="/people/:id/development" element={<PersonDevelopmentPlanPage />} />
              <Route path="/kpi" element={<KPIStudio />} />
              <Route path="/roles" element={<RolesStudio />} />
              <Route path="/roles/:id" element={<RoleProfilePage />} />
              <Route path="/competencies" element={<CompetencyLibrary />} />
              <Route path="/matrix" element={<ResponsibilityMatrix />} />
              <Route path="/artifacts" element={<Artifacts />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </Layout>
        </HashRouter>
      </WorkspaceProvider>
    </ErrorBoundary>
  );
};

export default App;