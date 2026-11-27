'use client';

import React, { useState } from 'react';
import Link from 'next/link';

type DashboardSection =
  | 'overview'
  | 'vehicles'
  | 'diagnostics'
  | 'ai-agent'
  | 'maintenance'
  | 'requests'
  | 'parts'
  | 'reports';

export default function DashboardPage() {
  const [activeSection, setActiveSection] = useState<DashboardSection>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState('KA-01-MX-3434');

  const [workOrders, setWorkOrders] = useState([
    {
      id: 'WO-8821',
      vehicle: 'KA-01-MX-3434',
      title: 'Front Rotor & Caliper Replacement',
      tech: 'Marco Rossi',
      bay: 'Bay 2',
      status: 'In Bay',
      statusType: 'attention',
      eta: '45 min',
    },
    {
      id: 'WO-8820',
      vehicle: 'MH-02-EA-9081',
      title: '30,000 km Scheduled Service',
      tech: 'Elena Rostova',
      bay: 'Bay 4',
      status: 'Completed',
      statusType: 'healthy',
      eta: 'Done',
    },
    {
      id: 'WO-8819',
      vehicle: 'DL-04-AB-1102',
      title: 'Alternator Line Sensor Voltage Drift',
      tech: 'Devon Vance',
      bay: 'Bay 1',
      status: 'Pending Tech',
      statusType: 'attention',
      eta: '1.5 hrs',
    },
  ]);

  const [modalTitle, setModalTitle] = useState('');
  const [modalBay, setModalBay] = useState('Bay 2');

  const handleSelectSection = (id: DashboardSection) => {
    setActiveSection(id);
    setMobileNavOpen(false);
  };

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = `WO-${8822 + workOrders.length}`;
    setWorkOrders((prev) => [
      {
        id: newId,
        vehicle: selectedVehicle,
        title: modalTitle || 'Urgent Triage & Safety Inspection',
        tech: 'Unassigned (Auto-Routing)',
        bay: modalBay,
        status: 'In Queue',
        statusType: 'attention',
        eta: 'Immediate',
      },
      ...prev,
    ]);
    setIsModalOpen(false);
    setModalTitle('');
  };

  const sidebarContent = (
    <>
      <div className="space-y-6">
        <div className="px-3">
          <div className="px-3 pb-2 text-[11px] font-medium tracking-eyebrow text-muted uppercase">
            Operations Desk
          </div>
          <nav className="space-y-1" aria-label="Operations Desk">
            {[
              { id: 'overview', label: 'Overview & Hub', count: '18' },
              { id: 'vehicles', label: 'Vehicles Fleet', count: '18' },
              { id: 'diagnostics', label: 'CAN Diagnostics', count: '1' },
              { id: 'ai-agent', label: 'AI Diagnostic Agent', count: 'Live' },
            ].map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSection(item.id as DashboardSection)}
                  className={`w-full h-9 px-3 rounded-[3px] text-[13px] flex items-center justify-between transition-colors ${
                    isActive
                      ? 'bg-activeRow text-charcoal font-medium border-l-2 border-vermilion'
                      : 'text-secondary hover:bg-hover hover:text-charcoal'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="tabular-data text-[11px] text-muted">{item.count}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="px-3">
          <div className="px-3 pb-2 text-[11px] font-medium tracking-eyebrow text-muted uppercase">
            Workshop &amp; Bay
          </div>
          <nav className="space-y-1" aria-label="Workshop & Bay">
            {[
              { id: 'requests', label: 'Service Requests', count: `${workOrders.length}` },
              { id: 'maintenance', label: 'Maintenance Log', count: '100%' },
              { id: 'parts', label: 'Parts Inventory', count: '6' },
              { id: 'reports', label: 'Compliance & Audit', count: 'SHA' },
            ].map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSection(item.id as DashboardSection)}
                  className={`w-full h-9 px-3 rounded-[3px] text-[13px] flex items-center justify-between transition-colors ${
                    isActive
                      ? 'bg-activeRow text-charcoal font-medium border-l-2 border-vermilion'
                      : 'text-secondary hover:bg-hover hover:text-charcoal'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="tabular-data text-[11px] text-muted">{item.count}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="p-3">
        <div className="p-3 bg-surface border border-hairline rounded-panel space-y-2">
          <div className="text-[11px] font-semibold text-charcoal flex items-center justify-between">
            <span>
              Depot Bay <span className="tabular-data">2</span>
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-vermilion"></span>
          </div>
          <p className="text-[11px] text-muted leading-tight">
            Active tech Marco Rossi working on <span className="tabular-data">#WO-8821</span>.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveSection('requests');
              setMobileNavOpen(false);
              setIsModalOpen(true);
            }}
            className="btn-swiss-primary w-full py-1.5 text-xs font-semibold"
          >
            + Create Service Request
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-canvas text-charcoal flex flex-col antialiased">
      {/* TOP ACTION BAR (Fixed 52px, 1px border-bottom hairline) */}
      <header className="h-[52px] bg-canvas border-b border-hairline sticky top-0 z-40 flex items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          {/* Mobile Slide-Over Drawer Button (< 768px) */}
          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            className="md:hidden w-8 h-8 rounded-tag border border-hairline bg-surface flex items-center justify-center text-charcoal hover:bg-hover"
            aria-label="Toggle dashboard navigation"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-7 h-7 rounded-tag border border-hairline bg-surface flex items-center justify-center p-1 text-vermilion group-hover:border-vermilion transition-colors">
              <svg className="w-full h-full" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2L4 5.5V11.5C4 16.5 7.5 20.8 12 22C16.5 20.8 20 16.5 20 11.5V5.5L12 2Z"
                  stroke="#181816"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M8.5 12.5L12 9M12 9L15.5 12.5M12 9V17"
                  stroke="#D9481E"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="font-display font-bold text-sm text-charcoal tracking-tight">Telfay</span>
          </Link>

          <span className="text-hairline">/</span>

          <span className="text-xs text-secondary font-medium uppercase tracking-eyebrow">
            {activeSection.replace('-', ' ')}
          </span>
        </div>

        {/* Center Live Gateway Telemetry Tag */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-surface border border-hairline rounded-[4px] text-xs">
          <span className="w-2 h-2 rounded-full bg-healthy-dot"></span>
          <span className="text-secondary">CAN Telematics Gateway:</span>
          <span className="text-charcoal font-semibold">
            <span className="tabular-data">18/18</span> Online
          </span>
          <span className="text-muted">
            · <span className="tabular-data">124ms</span> Latency
          </span>
        </div>

        {/* Right Workspace Account & Navigation */}
        <div className="flex items-center gap-3 sm:gap-4 text-xs">
          <div className="hidden sm:flex items-center gap-2 text-muted">
            <span>Org:</span>
            <span className="text-charcoal font-semibold">Apex Logistics North</span>
          </div>

          <Link
            href="/"
            className="px-2.5 py-1 rounded-tag border border-borderStrong text-secondary hover:text-charcoal hover:bg-hover transition-colors font-medium"
          >
            Exit to Home
          </Link>
        </div>
      </header>

      {/* INVERTED-L APP SHELL: SIDEBAR (240px) + WORK SURFACE */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex w-60 bg-canvas border-r border-hairline flex-col justify-between py-4 flex-shrink-0 overflow-y-auto">
          {sidebarContent}
        </aside>

        {/* Mobile Slide-Over Drawer (< 768px) */}
        {mobileNavOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-[#181816]/40"
              onClick={() => setMobileNavOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 w-60 bg-canvas border-r border-hairline flex flex-col justify-between py-4 overflow-y-auto h-full">
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* MAIN ACTIVE WORK SURFACE */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6">
          {/* SECTION HEADER PANEL */}
          <div className="bg-surface rounded-panel border border-hairline p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[11px] font-medium tracking-eyebrow text-muted uppercase">
                OPERATIONAL DESK · {activeSection.toUpperCase()}
              </div>
              <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-charcoal heading-balanced">
                {activeSection === 'overview' && 'Fleet Operations Control Room'}
                {activeSection === 'vehicles' && 'Active Fleet Inventory & Status'}
                {activeSection === 'diagnostics' && 'CAN Bus / OBD-II Telematics Stream'}
                {activeSection === 'ai-agent' && 'AI Telematics Diagnostic Agent'}
                {activeSection === 'maintenance' && 'Depot Maintenance Ledger & Certs'}
                {activeSection === 'requests' && 'Service Work Orders & Bay Routing'}
                {activeSection === 'parts' && 'Depot Parts Catalog & Stock Lockers'}
                {activeSection === 'reports' && 'Compliance Ledger & Audit Trails'}
              </h1>
              <p className="text-sm text-secondary">
                Swiss Triage instrument panel running continuous CAN-stream synchronization.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="btn-swiss-primary px-4 py-2 text-xs font-semibold flex items-center gap-1.5"
              >
                <span>+ Create Service Request</span>
              </button>
            </div>
          </div>

          {/* KPI STAT CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-surface rounded-panel border border-hairline p-4">
              <div className="text-[11px] font-medium tracking-eyebrow text-secondary uppercase">
                TOTAL FLEET
              </div>
              <div className="text-2xl sm:text-[28px] font-bold tabular-data text-charcoal mt-1">
                18
              </div>
              <div className="text-xs text-muted mt-1 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-healthy-dot"></span>
                <span>
                  <span className="tabular-data">15</span> Active · <span className="tabular-data">3</span> In Depot
                </span>
              </div>
            </div>

            <div className="bg-surface rounded-panel border border-hairline p-4">
              <div className="text-[11px] font-medium tracking-eyebrow text-secondary uppercase">
                CRITICAL DTC FAULTS
              </div>
              <div className="text-2xl sm:text-[28px] font-bold tabular-data text-critical-text mt-1">
                1
              </div>
              <div className="text-xs text-critical-text mt-1 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-critical-dot"></span>
                <span>
                  <span className="tabular-data">KA-01-MX-3434</span> (Brake Pressure)
                </span>
              </div>
            </div>

            <div className="bg-surface rounded-panel border border-hairline p-4">
              <div className="text-[11px] font-medium tracking-eyebrow text-secondary uppercase">
                ACTIVE WORK ORDERS
              </div>
              <div className="text-2xl sm:text-[28px] font-bold tabular-data text-attention-text mt-1">
                {workOrders.length}
              </div>
              <div className="text-xs text-attention-text mt-1 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-attention-dot"></span>
                <span>
                  Bays <span className="tabular-data">1, 2, 4</span> Allocated
                </span>
              </div>
            </div>

            <div className="bg-surface rounded-panel border border-hairline p-4">
              <div className="text-[11px] font-medium tracking-eyebrow text-secondary uppercase">
                COMPLIANCE PASS
              </div>
              <div className="text-2xl sm:text-[28px] font-bold tabular-data text-healthy-text mt-1">
                100%
              </div>
              <div className="text-xs text-healthy-text mt-1 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-healthy-dot"></span>
                <span>All road-ready certified</span>
              </div>
            </div>
          </div>

          {/* VIEW 1: OVERVIEW & HUB */}
          {activeSection === 'overview' && (
            <div className="space-y-6">
              <div className="p-4 rounded-panel bg-[#FEF5F1] border border-[#F5C7B8] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="w-3 h-3 rounded-full bg-vermilion flex-shrink-0"></span>
                  <div>
                    <span className="font-semibold text-charcoal text-xs sm:text-sm">
                      Vehicle <span className="tabular-data">KA-01-MX-3434</span> Triggered Pre-Dawn Hydraulic Line Dip (<span className="tabular-data">-14%</span>)
                    </span>
                    <div className="text-xs text-secondary mt-0.5">
                      DTC <span className="tabular-data">P0552</span> parsed. Auto-dispatched to Marco Rossi (Bay <span className="tabular-data">2</span>). Caliper kit reserved.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSection('requests')}
                  className="btn-swiss-primary px-3 py-1.5 text-xs whitespace-nowrap self-start sm:self-center"
                >
                  Inspect Work Order
                </button>
              </div>

              <div className="bg-surface rounded-panel border border-hairline overflow-hidden">
                <div className="px-5 py-3.5 bg-canvas border-b border-hairline flex items-center justify-between text-xs">
                  <span className="font-semibold text-charcoal">Recent CAN Bus Telemetry Events</span>
                  <span className="text-muted">
                    Continuous Stream · <span className="tabular-data">60 FPS</span>
                  </span>
                </div>

                <div className="divide-y divide-hairline text-xs">
                  {[
                    {
                      plate: 'KA-01-MX-3434',
                      name: 'Heavy Freightliner #14',
                      code: 'DTC P0552',
                      issue: 'Brake Line Fluid Pressure Sensor Circuit Low',
                      time: '06:12:04 AM',
                      status: 'Critical Alert',
                      statusType: 'critical',
                    },
                    {
                      plate: 'MH-02-EA-9081',
                      name: 'Freightline Express #02',
                      code: 'CAN NOMINAL',
                      issue: 'Engine Warm-up Cycle Passed (98.4 kPa)',
                      time: '06:14:22 AM',
                      status: 'Healthy',
                      statusType: 'healthy',
                    },
                    {
                      plate: 'DL-04-AB-1102',
                      name: 'Metro Carrier #09',
                      code: 'DTC P0128',
                      issue: 'Coolant Temp Below Regulating Threshold',
                      time: '05:48:10 AM',
                      status: 'Due Soon',
                      statusType: 'attention',
                    },
                    {
                      plate: 'KA-05-ZZ-9944',
                      name: 'Depot Shifter #01',
                      code: 'CAN NOMINAL',
                      issue: 'Depot Yard Cycling Nominal',
                      time: '05:30:00 AM',
                      status: 'Healthy',
                      statusType: 'healthy',
                    },
                  ].map((row, idx) => (
                    <div
                      key={idx}
                      className="min-h-[44px] py-2 px-5 flex items-center justify-between hover:bg-hover transition-colors gap-3"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <span className="tabular-data font-semibold text-charcoal w-28 flex-shrink-0">
                          {row.plate}
                        </span>
                        <span className="text-secondary truncate hidden sm:inline w-40">
                          {row.name}
                        </span>
                        <span className="tabular-data px-2 py-0.5 rounded-[4px] bg-hover border border-hairline text-[11px] font-semibold text-charcoal flex-shrink-0">
                          {row.code}
                        </span>
                        <span className="text-secondary truncate hidden md:inline">
                          {row.issue}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 flex-shrink-0">
                        <span className="tabular-data text-muted hidden sm:inline">{row.time}</span>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] text-[11px] font-medium whitespace-nowrap ${
                            row.statusType === 'critical'
                              ? 'bg-critical-bg text-critical-text border border-critical-border'
                              : row.statusType === 'attention'
                              ? 'bg-attention-bg text-attention-text border border-attention-border'
                              : 'bg-healthy-bg text-healthy-text border border-healthy-border'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              row.statusType === 'critical'
                                ? 'bg-critical-dot'
                                : row.statusType === 'attention'
                                ? 'bg-attention-dot'
                                : 'bg-healthy-dot'
                            }`}
                          ></span>
                          <span>{row.status}</span>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: VEHICLES FLEET */}
          {activeSection === 'vehicles' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { plate: 'KA-01-MX-3434', name: 'Freightliner Heavy Hauler', odo: '42,890 KM', status: 'Critical Alert', type: 'critical' },
                { plate: 'MH-02-EA-9081', name: 'Freightline Express #02', odo: '29,410 KM', status: 'Healthy', type: 'healthy' },
                { plate: 'DL-04-AB-1102', name: 'Metro Distribution Van', odo: '61,200 KM', status: 'Due Soon', type: 'attention' },
                { plate: 'KA-05-ZZ-9944', name: 'Depot Yard Shifter', odo: '18,340 KM', status: 'Healthy', type: 'healthy' },
                { plate: 'TN-07-JK-3091', name: 'Intercity Cargo Transporter', odo: '84,100 KM', status: 'Healthy', type: 'healthy' },
                { plate: 'UP-14-BT-5561', name: 'Cold Chain Delivery 03', odo: '33,950 KM', status: 'Healthy', type: 'healthy' },
              ].map((veh) => (
                <div key={veh.plate} className="p-5 rounded-panel bg-surface border border-hairline space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="tabular-data font-bold text-charcoal text-base">
                        {veh.plate}
                      </div>
                      <div className="text-xs text-secondary mt-0.5">{veh.name}</div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] text-[11px] font-medium ${
                        veh.type === 'critical'
                          ? 'bg-critical-bg text-critical-text border border-critical-border'
                          : veh.type === 'attention'
                          ? 'bg-attention-bg text-attention-text border border-attention-border'
                          : 'bg-healthy-bg text-healthy-text border border-healthy-border'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          veh.type === 'critical'
                            ? 'bg-critical-dot'
                            : veh.type === 'attention'
                            ? 'bg-attention-dot'
                            : 'bg-healthy-dot'
                        }`}
                      ></span>
                      <span>{veh.status}</span>
                    </span>
                  </div>

                  <div className="pt-2 border-t border-hairline flex items-center justify-between text-xs text-muted">
                    <span>
                      Odometer: <span className="tabular-data text-charcoal font-medium">{veh.odo}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedVehicle(veh.plate);
                        setIsModalOpen(true);
                      }}
                      className="text-cobalt hover:underline font-medium"
                    >
                      Dispatch →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* VIEW 3: CAN DIAGNOSTICS (Previously missing view!) */}
          {activeSection === 'diagnostics' && (
            <div className="space-y-4">
              <div className="bg-surface rounded-panel border border-hairline overflow-hidden">
                <div className="px-5 py-3.5 bg-canvas border-b border-hairline flex items-center justify-between text-xs">
                  <span className="font-semibold text-charcoal">Active &amp; Logged DTC Fault Codes</span>
                  <span className="text-muted">
                    J1939 Telemetry · <span className="tabular-data">124 ms</span> Polling
                  </span>
                </div>

                <div className="divide-y divide-hairline text-xs">
                  {[
                    {
                      code: 'P0552',
                      plate: 'KA-01-MX-3434',
                      subsystem: 'Power Steering / Brake Hydraulic Circuit Low',
                      pressure: '812 kPa',
                      severity: 'High',
                      severityType: 'critical',
                    },
                    {
                      code: 'P0128',
                      plate: 'DL-04-AB-1102',
                      subsystem: 'Coolant Thermostat Regulating Threshold',
                      pressure: '74 °C',
                      severity: 'Medium',
                      severityType: 'attention',
                    },
                    {
                      code: 'U0100',
                      plate: 'MH-02-EA-9081',
                      subsystem: 'ECM / PCM Heartbeat Verification',
                      pressure: 'Nominal',
                      severity: 'Cleared',
                      severityType: 'healthy',
                    },
                  ].map((diag) => (
                    <div
                      key={diag.code}
                      className="min-h-[44px] py-2.5 px-5 flex items-center justify-between gap-4 hover:bg-hover transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="tabular-data px-2 py-0.5 rounded-[4px] bg-hover border border-hairline text-[12px] font-semibold text-charcoal">
                          {diag.code}
                        </span>
                        <span className="tabular-data font-semibold text-charcoal w-28 flex-shrink-0">
                          {diag.plate}
                        </span>
                        <span className="text-secondary truncate">{diag.subsystem}</span>
                      </div>

                      <div className="flex items-center gap-4 flex-shrink-0">
                        <span className="tabular-data text-muted hidden sm:inline">{diag.pressure}</span>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] text-[11px] font-medium ${
                            diag.severityType === 'critical'
                              ? 'bg-critical-bg text-critical-text border border-critical-border'
                              : diag.severityType === 'attention'
                              ? 'bg-attention-bg text-attention-text border border-attention-border'
                              : 'bg-healthy-bg text-healthy-text border border-healthy-border'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              diag.severityType === 'critical'
                                ? 'bg-critical-dot'
                                : diag.severityType === 'attention'
                                ? 'bg-attention-dot'
                                : 'bg-healthy-dot'
                            }`}
                          ></span>
                          <span>{diag.severity}</span>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VIEW 4: SERVICE REQUESTS & WORK ORDERS */}
          {activeSection === 'requests' && (
            <div className="bg-surface rounded-panel border border-hairline overflow-hidden">
              <div className="px-5 py-3.5 bg-canvas border-b border-hairline flex items-center justify-between text-xs">
                <span className="font-semibold text-charcoal">Active Workshop Work Orders</span>
                <span className="text-muted">
                  <span className="tabular-data font-semibold text-charcoal">{workOrders.length}</span> in maintenance pipeline
                </span>
              </div>

              <div className="divide-y divide-hairline text-xs">
                {workOrders.map((wo) => (
                  <div key={wo.id} className="min-h-[52px] py-2 px-5 flex items-center justify-between hover:bg-hover transition-colors gap-3">
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="tabular-data text-vermilion font-bold w-20 flex-shrink-0">
                        {wo.id}
                      </span>
                      <span className="tabular-data font-semibold text-charcoal w-28 flex-shrink-0">
                        {wo.vehicle}
                      </span>
                      <div className="truncate">
                        <div className="font-semibold text-charcoal">{wo.title}</div>
                        <div className="text-[11px] text-muted">
                          {wo.tech} · {wo.bay}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 flex-shrink-0">
                      <span className="text-muted hidden sm:inline">
                        ETA: <span className="tabular-data">{wo.eta}</span>
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] text-[11px] font-medium ${
                          wo.statusType === 'healthy'
                            ? 'bg-healthy-bg text-healthy-text border border-healthy-border'
                            : 'bg-attention-bg text-attention-text border border-attention-border'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            wo.statusType === 'healthy' ? 'bg-healthy-dot' : 'bg-attention-dot'
                          }`}
                        ></span>
                        <span>{wo.status}</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* VIEW 5: AI DIAGNOSTIC AGENT */}
          {activeSection === 'ai-agent' && (
            <div className="space-y-4">
              <div className="p-4 rounded-panel bg-[#FEF5F1] border border-[#F5C7B8] text-xs text-secondary italic">
                AI Diagnostic Telemetry Agent automatically parses unformatted CAN bus frames and correlates with historical maintenance logs to predict mean-time-to-failure (MTTF).
              </div>

              <div className="bg-surface rounded-panel border border-hairline p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-hairline pb-3">
                  <div>
                    <span className="text-[10px] text-vermilion font-bold uppercase tracking-eyebrow">
                      Target Vehicle Analysis
                    </span>
                    <h3 className="text-base font-bold text-charcoal mt-0.5">
                      <span className="tabular-data">KA-01-MX-3434</span> (CAN Stream <span className="tabular-data">0x7E0</span>)
                    </h3>
                  </div>
                  <span className="px-2.5 py-1 rounded-[4px] bg-vermilion text-white text-xs font-semibold">
                    Fault Level <span className="tabular-data">2</span>
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="font-semibold text-charcoal">Root Cause Probability:</div>
                  <div className="p-3 bg-canvas rounded-tag border border-hairline space-y-1">
                    <div className="flex justify-between font-semibold text-charcoal">
                      <span>Hydraulic Pressure Sensor Diaphragm Seal Fatigue</span>
                      <span className="tabular-data text-vermilion">94.2%</span>
                    </div>
                    <p className="text-secondary leading-relaxed">
                      Recommended Action: Replace sensor part <span className="tabular-data">#BRK-CAL-99</span> and bleed hydraulic circuit in Bay <span className="tabular-data">2</span> before releasing to Route <span className="tabular-data">14A</span>.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 6: PARTS INVENTORY */}
          {activeSection === 'parts' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { sku: 'BRK-CAL-99', name: 'OEM Caliper Assembly Kit', qty: '4 in stock', locker: 'Shelf B-12' },
                { sku: 'FLT-OIL-04', name: 'Heavy Fleet 15W-40 Synthetic', qty: '28 barrels', locker: 'Depot Drum Bay' },
                { sku: 'PAD-CER-12', name: 'Ceramic Brake Pad Set', qty: '12 sets', locker: 'Shelf A-04' },
                { sku: 'SEN-PSI-88', name: 'Line Pressure Transducer', qty: '2 in stock', locker: 'Locker C-01' },
                { sku: 'ALT-REG-20', name: '12V Alternator Voltage Regulator', qty: '5 in stock', locker: 'Shelf D-08' },
                { sku: 'BEL-SER-03', name: 'Serpentine Accessory Belt', qty: '9 in stock', locker: 'Shelf B-02' },
              ].map((p) => (
                <div key={p.sku} className="p-4 rounded-panel bg-surface border border-hairline space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="tabular-data text-muted font-semibold">{p.sku}</span>
                    <span className="text-healthy-text font-bold">{p.qty}</span>
                  </div>
                  <div className="font-semibold text-charcoal text-sm">{p.name}</div>
                  <div className="text-secondary">Depot Location: {p.locker}</div>
                </div>
              ))}
            </div>
          )}

          {/* VIEW 7: REPORTS & AUDIT LEDGER */}
          {(activeSection === 'reports' || activeSection === 'maintenance') && (
            <div className="bg-surface rounded-panel border border-hairline p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-hairline pb-3">
                <div>
                  <div className="text-[10px] text-healthy-text font-bold uppercase tracking-eyebrow">
                    Compliance Certificate Registry
                  </div>
                  <h3 className="text-base font-bold text-charcoal mt-0.5">Cryptographic Maintenance Audit Trail</h3>
                </div>
                <span className="text-xs text-muted">
                  Ledger Version <span className="tabular-data">1.4</span>
                </span>
              </div>

              <div className="divide-y divide-hairline text-xs">
                {[
                  { hash: '8bfa92...ec41', plate: 'KA-01-MX-3434', title: 'Rotor Spec Calibration Sign-off', cert: 'ISO 9001 Pass' },
                  { hash: '4f2011...aa98', plate: 'MH-02-EA-9081', title: '30,000 km Scheduled Inspection Pass', cert: 'DOT Certified' },
                  { hash: '11029e...cc32', plate: 'DL-04-AB-1102', title: 'Cooling Loop Pressure Integrity Check', cert: 'Regulatory Pass' },
                ].map((row, i) => (
                  <div key={i} className="py-3 flex items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="font-semibold text-charcoal">{row.title}</div>
                      <div className="text-muted">
                        Vehicle: <span className="tabular-data">{row.plate}</span> · SHA-256:{' '}
                        <span className="tabular-data">{row.hash}</span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-[4px] bg-healthy-bg text-healthy-text border border-healthy-border font-medium whitespace-nowrap">
                      {row.cert}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* SWISS MODAL: CREATE SERVICE REQUEST (480px, 6px radius) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#181816]/40 backdrop-blur-[2px]"
            onClick={() => setIsModalOpen(false)}
          ></div>

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Create Workshop Service Request"
            className="relative z-10 w-full max-w-[480px] bg-surface rounded-panel border border-borderStrong overflow-hidden"
          >
            <div className="px-6 py-4 bg-canvas border-b border-hairline flex items-center justify-between">
              <span className="font-display font-semibold text-sm text-charcoal">
                + Create Workshop Service Request
              </span>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                className="w-7 h-7 rounded-tag flex items-center justify-center text-muted hover:text-charcoal"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateRequest} className="p-6 space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold text-charcoal">Target Vehicle Registration</label>
                <select
                  value={selectedVehicle}
                  onChange={(e) => setSelectedVehicle(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAFAF9] border border-borderStrong rounded-tag tabular-data text-charcoal focus:border-vermilion focus:outline-none"
                >
                  <option value="KA-01-MX-3434">KA-01-MX-3434 (Critical Fault)</option>
                  <option value="MH-02-EA-9081">MH-02-EA-9081</option>
                  <option value="DL-04-AB-1102">DL-04-AB-1102</option>
                  <option value="KA-05-ZZ-9944">KA-05-ZZ-9944</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-charcoal">Service Description</label>
                <input
                  type="text"
                  required
                  value={modalTitle}
                  onChange={(e) => setModalTitle(e.target.value)}
                  placeholder="e.g. Brake Caliper & Fluid Replacement"
                  className="w-full px-3 py-2 bg-[#FAFAF9] border border-borderStrong rounded-tag text-charcoal focus:border-vermilion focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-charcoal">Target Shop Bay Allocation</label>
                <select
                  value={modalBay}
                  onChange={(e) => setModalBay(e.target.value)}
                  className="w-full px-3 py-2 bg-[#FAFAF9] border border-borderStrong rounded-tag text-charcoal focus:border-vermilion focus:outline-none"
                >
                  <option value="Bay 1">Bay 1 (Light Inspection)</option>
                  <option value="Bay 2">Bay 2 (Heavy Mechanical)</option>
                  <option value="Bay 3">Bay 3 (Diagnostics &amp; CAN)</option>
                  <option value="Bay 4">Bay 4 (Scheduled Lube &amp; Oil)</option>
                </select>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-swiss-secondary px-4 py-2"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-swiss-primary px-5 py-2 font-semibold">
                  Dispatch Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
