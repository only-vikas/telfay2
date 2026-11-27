import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import DashboardPage from '@/app/dashboard/page';

describe('Telfay Authenticated Dashboard Control Room Suite', () => {
  beforeEach(() => {
    render(<DashboardPage />);
  });

  it('renders every single sidebar section cleanly with non-blank domain data (all 8 views)', () => {
    // 1. Overview (default)
    expect(screen.getByRole('heading', { name: /Fleet Operations Control Room/i })).toBeVisible();
    expect(screen.getByText(/Recent CAN Bus Telemetry Events/i)).toBeVisible();

    // 2. Vehicles Fleet
    fireEvent.click(screen.getAllByRole('button', { name: /Vehicles Fleet/i })[0]);
    expect(screen.getByRole('heading', { name: /Active Fleet Inventory & Status/i })).toBeVisible();
    expect(screen.getByText('Freightliner Heavy Hauler')).toBeVisible();

    // 3. CAN Diagnostics (verifies previously missing view is present)
    fireEvent.click(screen.getAllByRole('button', { name: /CAN Diagnostics/i })[0]);
    expect(screen.getByRole('heading', { name: /CAN Bus \/ OBD-II Telematics Stream/i })).toBeVisible();
    expect(screen.getByText(/Active & Logged DTC Fault Codes/i)).toBeVisible();
    expect(screen.getByText('P0552')).toBeVisible();
    expect(screen.getByText('P0128')).toBeVisible();

    // 4. AI Diagnostic Agent
    fireEvent.click(screen.getAllByRole('button', { name: /AI Diagnostic Agent/i })[0]);
    expect(screen.getByRole('heading', { name: /AI Telematics Diagnostic Agent/i })).toBeVisible();
    expect(screen.getByText(/Hydraulic Pressure Sensor Diaphragm Seal Fatigue/i)).toBeVisible();

    // 5. Service Requests
    fireEvent.click(screen.getAllByRole('button', { name: /Service Requests/i })[0]);
    expect(screen.getByRole('heading', { name: /Service Work Orders & Bay Routing/i })).toBeVisible();
    expect(screen.getByText('Front Rotor & Caliper Replacement')).toBeVisible();

    // 6. Maintenance Log
    fireEvent.click(screen.getAllByRole('button', { name: /Maintenance Log/i })[0]);
    expect(screen.getByRole('heading', { name: /Depot Maintenance Ledger & Certs/i })).toBeVisible();
    expect(screen.getByText(/Cryptographic Maintenance Audit Trail/i)).toBeVisible();

    // 7. Parts Inventory
    fireEvent.click(screen.getAllByRole('button', { name: /Parts Inventory/i })[0]);
    expect(screen.getByRole('heading', { name: /Depot Parts Catalog & Stock Lockers/i })).toBeVisible();
    expect(screen.getByText('BRK-CAL-99')).toBeVisible();

    // 8. Compliance & Audit
    fireEvent.click(screen.getAllByRole('button', { name: /Compliance & Audit/i })[0]);
    expect(screen.getByRole('heading', { name: /Compliance Ledger & Audit Trails/i })).toBeVisible();
    expect(screen.getByText('Rotor Spec Calibration Sign-off')).toBeVisible();
  });

  it('creates a new Workshop Service Request via Swiss Modal and updates live queue & KPI count', () => {
    fireEvent.click(screen.getAllByRole('button', { name: /Service Requests/i })[0]);
    fireEvent.click(screen.getAllByRole('button', { name: /\+ Create Service Request/i })[0]);

    const dialog = screen.getByRole('dialog', { name: /Create Workshop Service Request/i });
    expect(dialog).toBeVisible();

    fireEvent.change(screen.getByPlaceholderText(/Brake Caliper & Fluid Replacement/i), {
      target: { value: 'Replace Air Brake Dryer Valve' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Dispatch Ticket' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('Replace Air Brake Dryer Valve')).toBeVisible();
    expect(screen.getByText(/WO-8825/)).toBeVisible();
  });
});
