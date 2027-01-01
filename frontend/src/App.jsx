import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider, useNotifications } from './context/NotificationContext';
import { api } from './services/api';

import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DamageDetailModal } from './components/DamageDetailModal';
import { RepairVerificationModal } from './components/RepairVerificationModal';
import { CreateWorkOrderModal } from './components/CreateWorkOrderModal';
import { NewReportModal } from './components/NewReportModal';
import { DemoSimulationModal } from './components/DemoSimulationModal';
import { GISMap } from './components/GISMap';
import { MitraAIAssistant } from './components/MitraAIAssistant';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { AuthorityDashboard } from './pages/AuthorityDashboard';
import { RoadReportsPage } from './pages/RoadReportsPage';
import { WorkOrdersPage } from './pages/WorkOrdersPage';
import { AIDetectionPage } from './pages/AIDetectionPage';
import { PredictiveMaintenancePage } from './pages/PredictiveMaintenancePage';
import { VehiclesPage } from './pages/VehiclesPage';
import { CitizenPortal } from './pages/CitizenPortal';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { DepartmentsPage } from './pages/DepartmentsPage';
import { UsersMgmtPage } from './pages/UsersMgmtPage';
import { BudgetPage } from './pages/BudgetPage';
import { SettingsPage } from './pages/SettingsPage';
import { SafetyPage } from './pages/SafetyPage';

function MainApp() {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useNotifications();

  // Navigation State (require real login before accessing dashboards)
  const [activeTab, setActiveTab] = useState(() => {
    if (!user) return 'login';
    if (user.role === 'Admin') return 'admin_dashboard';
    if (user.role === 'Citizen') return 'citizen_portal';
    return 'authority_dashboard';
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Data Stores
  const [damages, setDamages] = useState([]);
  const [workOrders, setWorkOrders] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [citizenReports, setCitizenReports] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [kpis, setKpis] = useState(null);
  const [charts, setCharts] = useState(null);

  // Modals
  const [selectedDamage, setSelectedDamage] = useState(null);
  const [selectedWorkOrder, setSelectedWorkOrder] = useState(null);
  const [damageForWorkOrder, setDamageForWorkOrder] = useState(null);
  const [isNewReportOpen, setIsNewReportOpen] = useState(false);
  const [isDemoOpen, setIsDemoOpen] = useState(false);

  // Fetch initial data
  const refreshAllData = async () => {
    try {
      const [dmgRes, woRes, vehRes, citRes, logRes, kpiRes, chartRes] = await Promise.all([
        api.getDamageReports(),
        api.getWorkOrders(),
        api.getVehicles(),
        api.getCitizenReports(),
        api.getAuditLogs(),
        api.getKPIs(),
        api.getCharts()
      ]);

      if (dmgRes?.damages) setDamages(dmgRes.damages);
      if (woRes?.work_orders) setWorkOrders(woRes.work_orders);
      if (vehRes?.vehicles) setVehicles(vehRes.vehicles);
      if (citRes?.reports) setCitizenReports(citRes.reports);
      if (logRes?.audit_logs) setAuditLogs(logRes.audit_logs);
      if (kpiRes) setKpis(kpiRes);
      if (chartRes) setCharts(chartRes);
    } catch (e) {
      console.error("Data refresh error:", e);
    }
  };

  useEffect(() => {
    refreshAllData();
  }, []);

  // Handlers
  const handleCreateWorkOrder = async (orderData) => {
    const res = await api.createWorkOrder(orderData);
    if (res?.success) {
      showToast(`Work Order #${res.work_order.id} dispatched!`, 'success');
      refreshAllData();
    }
    setDamageForWorkOrder(null);
  };

  const handleCreateDamage = async (damageData) => {
    const res = await api.createDamageReport(damageData);
    if (res?.success) {
      showToast(`Road hazard ${res.damage.id} logged!`, 'success');
      refreshAllData();
    }
  };

  const handleRegisterVehicle = async (vehData) => {
    const res = await api.registerVehicle(vehData);
    if (res?.success) {
      showToast(`Vehicle ${res.vehicle.vehicle_number} registered!`, 'success');
      refreshAllData();
    }
  };

  const handleRepairVerified = async (woId, verificationResult) => {
    await api.updateWorkOrder(woId, {
      status: 'Verified & Closed',
      ai_verification_score: verificationResult.ai_verification_score,
      ai_verification_status: verificationResult.verification_status
    });
    showToast(`Work Order #${woId} Certified & Closed by AI!`, 'success');
    refreshAllData();
  };

  const effectiveTab = !isAuthenticated && activeTab !== 'home' ? 'login' : activeTab;
  const isPublicPage = effectiveTab === 'home' || effectiveTab === 'login';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      {/* Top Navbar */}
      <Navbar
        onOpenDemo={() => setIsDemoOpen(true)}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        isSidebarOpen={isSidebarOpen}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Layout Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar for authenticated views */}
        {!isPublicPage && (
          <Sidebar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            isOpen={isSidebarOpen}
            setIsOpen={setIsSidebarOpen}
          />
        )}

        {/* Page Content Body */}
        <main className={`flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 ${isPublicPage ? 'max-w-7xl mx-auto w-full' : ''}`}>
          {effectiveTab === 'home' && (
            <LandingPage
              onNavigate={(tab) => setActiveTab(tab)}
              onOpenDemo={() => setIsDemoOpen(true)}
            />
          )}

          {effectiveTab === 'login' && (
            <LoginPage
              onLoginSuccess={(targetDashboard) => setActiveTab(targetDashboard)}
            />
          )}

          {effectiveTab === 'admin_dashboard' && (
            <AdminDashboard
              damages={damages}
              vehicles={vehicles}
              workOrders={workOrders}
              onSelectDamage={(dmg) => setSelectedDamage(dmg)}
              onNavigate={(tab) => setActiveTab(tab)}
            />
          )}

          {effectiveTab === 'authority_dashboard' && (
            <AuthorityDashboard
              damages={damages}
              workOrders={workOrders}
              onSelectDamage={(dmg) => setSelectedDamage(dmg)}
              onCreateWorkOrder={(dmg) => setDamageForWorkOrder(dmg)}
              onNavigate={(tab) => setActiveTab(tab)}
            />
          )}

          {effectiveTab === 'live_map' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Full Screen GIS Live Map</h2>
                <p className="text-xs text-slate-500">Interactive spatial layer with real-time hazard markers</p>
              </div>
              <div className="h-[75vh] w-full">
                <GISMap
                  damages={damages}
                  onSelectDamage={(dmg) => setSelectedDamage(dmg)}
                />
              </div>
            </div>
          )}

          {effectiveTab === 'reports' && (
            <RoadReportsPage
              damages={damages}
              onSelectDamage={(dmg) => setSelectedDamage(dmg)}
              onCreateWorkOrder={(dmg) => setDamageForWorkOrder(dmg)}
              onOpenNewReportModal={() => setIsNewReportOpen(true)}
            />
          )}

          {effectiveTab === 'work_orders' && (
            <WorkOrdersPage
              workOrders={workOrders}
              onVerifyRepair={(wo) => setSelectedWorkOrder(wo)}
              onUpdateStatus={() => refreshAllData()}
            />
          )}

          {effectiveTab === 'ai_detection' && (
            <AIDetectionPage />
          )}

          {effectiveTab === 'predictive_maintenance' && (
            <PredictiveMaintenancePage 
              onCreateWorkOrder={(dmg) => setDamageForWorkOrder(dmg)}
              onNavigate={(tab) => setActiveTab(tab)}
            />
          )}

          {effectiveTab === 'vehicles' && (
            <VehiclesPage
              vehicles={vehicles}
              onRegisterVehicle={handleRegisterVehicle}
            />
          )}

          {/* Citizen Sub-routes */}
          {effectiveTab === 'citizen_portal' && (
            <CitizenPortal
              citizenReports={citizenReports}
              onSubmitReport={() => refreshAllData()}
              activeSubTab="report"
            />
          )}
          {effectiveTab === 'citizen_report' && (
            <CitizenPortal
              citizenReports={citizenReports}
              onSubmitReport={() => refreshAllData()}
              activeSubTab="report"
            />
          )}
          {effectiveTab === 'citizen_track' && (
            <CitizenPortal
              citizenReports={citizenReports}
              onSubmitReport={() => refreshAllData()}
              activeSubTab="track"
            />
          )}
          {effectiveTab === 'citizen_my_reports' && (
            <CitizenPortal
              citizenReports={citizenReports}
              onSubmitReport={() => refreshAllData()}
              activeSubTab="my_reports"
            />
          )}
          {effectiveTab === 'citizen_complaints' && (
            <CitizenPortal
              citizenReports={citizenReports}
              onSubmitReport={() => refreshAllData()}
              activeSubTab="my_reports"
            />
          )}
          {effectiveTab === 'citizen_safety' && (
            <SafetyPage />
          )}

          {/* Admin & Authority Auxiliary Management Pages */}
          {effectiveTab === 'departments' && (
            <DepartmentsPage />
          )}

          {effectiveTab === 'users_mgmt' && (
            <UsersMgmtPage />
          )}

          {effectiveTab === 'budget' && (
            <BudgetPage />
          )}

          {effectiveTab === 'settings' && (
            <SettingsPage />
          )}

          {effectiveTab === 'analytics' && (
            <AnalyticsPage kpis={kpis} chartData={charts} />
          )}

          {effectiveTab === 'audit_logs' && (
            <AuditLogsPage auditLogs={auditLogs} />
          )}
        </main>
      </div>

      {/* Global Interactive Modals */}
      {selectedDamage && (
        <DamageDetailModal
          damage={selectedDamage}
          isOpen={!!selectedDamage}
          onClose={() => setSelectedDamage(null)}
          onCreateWorkOrder={(dmg) => {
            setSelectedDamage(null);
            setDamageForWorkOrder(dmg);
          }}
          onVerifyRepair={(dmg) => {
            setSelectedDamage(null);
            const matchingWo = workOrders.find(w => w.road_damage_id === dmg.id) || {
              id: `WO-${dmg.id}`,
              road_damage_id: dmg.id,
              before_image_url: dmg.image_url
            };
            setSelectedWorkOrder(matchingWo);
          }}
        />
      )}

      {selectedWorkOrder && (
        <RepairVerificationModal
          workOrder={selectedWorkOrder}
          isOpen={!!selectedWorkOrder}
          onClose={() => setSelectedWorkOrder(null)}
          onVerified={handleRepairVerified}
        />
      )}

      {damageForWorkOrder && (
        <CreateWorkOrderModal
          damage={damageForWorkOrder}
          isOpen={!!damageForWorkOrder}
          onClose={() => setDamageForWorkOrder(null)}
          onSubmit={handleCreateWorkOrder}
        />
      )}

      {isNewReportOpen && (
        <NewReportModal
          isOpen={isNewReportOpen}
          onClose={() => setIsNewReportOpen(false)}
          onSubmit={handleCreateDamage}
        />
      )}

      {isDemoOpen && (
        <DemoSimulationModal
          isOpen={isDemoOpen}
          onClose={() => {
            setIsDemoOpen(false);
            refreshAllData();
          }}
        />
      )}

      {/* Global Mitra AI Copilot Assistant */}
      {isAuthenticated && <MitraAIAssistant />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <MainApp />
      </NotificationProvider>
    </AuthProvider>
  );
}
