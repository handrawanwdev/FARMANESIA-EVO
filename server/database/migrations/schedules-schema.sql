-- Schema definition for SCHEDULES service
-- Created: 2025-05-05

-- Create schema if not exists
CREATE SCHEMA IF NOT EXISTS schedules;

-- Set search path
SET search_path TO schedules, public;

-- Employees table
CREATE TABLE IF NOT EXISTS schedules.employees (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('PHARMACIST', 'CASHIER', 'ADMIN', 'MANAGER', 'STAFF')),
    email VARCHAR(100),
    phone VARCHAR(20) NOT NULL,
    address TEXT,
    user_id INTEGER,
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'on_leave')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index on employees table
CREATE INDEX IF NOT EXISTS idx_employees_tenant_id ON schedules.employees(tenant_id);
CREATE INDEX IF NOT EXISTS idx_employees_role ON schedules.employees(role);
CREATE INDEX IF NOT EXISTS idx_employees_status ON schedules.employees(status);

-- Employee schedules table
CREATE TABLE IF NOT EXISTS schedules.employee_schedules (
    id SERIAL PRIMARY KEY,
    employee_id INTEGER NOT NULL REFERENCES schedules.employees(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    shift VARCHAR(10) NOT NULL CHECK (shift IN ('Pagi', 'Siang', 'Malam', 'Libur')),
    start_time TIME,
    end_time TIME,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(employee_id, date)
);

-- Index on employee_schedules table
CREATE INDEX IF NOT EXISTS idx_employee_schedules_employee_id ON schedules.employee_schedules(employee_id);
CREATE INDEX IF NOT EXISTS idx_employee_schedules_date ON schedules.employee_schedules(date);

-- Services table
CREATE TABLE IF NOT EXISTS schedules.services (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    duration INTEGER NOT NULL DEFAULT 30,
    price DECIMAL(15, 2),
    required_role VARCHAR(20) NOT NULL DEFAULT 'ANY' CHECK (required_role IN ('PHARMACIST', 'CASHIER', 'ADMIN', 'MANAGER', 'STAFF', 'ANY')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index on services table
CREATE INDEX IF NOT EXISTS idx_services_tenant_id ON schedules.services(tenant_id);
CREATE INDEX IF NOT EXISTS idx_services_required_role ON schedules.services(required_role);

-- Appointments table
CREATE TABLE IF NOT EXISTS schedules.appointments (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL,
    customer_id INTEGER NOT NULL,
    employee_id INTEGER NOT NULL REFERENCES schedules.employees(id),
    service_id INTEGER NOT NULL REFERENCES schedules.services(id),
    scheduled_date TIMESTAMP WITH TIME ZONE NOT NULL,
    duration INTEGER NOT NULL DEFAULT 30,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
    notes TEXT,
    created_by INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index on appointments table
CREATE INDEX IF NOT EXISTS idx_appointments_tenant_id ON schedules.appointments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_appointments_customer_id ON schedules.appointments(customer_id);
CREATE INDEX IF NOT EXISTS idx_appointments_employee_id ON schedules.appointments(employee_id);
CREATE INDEX IF NOT EXISTS idx_appointments_service_id ON schedules.appointments(service_id);
CREATE INDEX IF NOT EXISTS idx_appointments_scheduled_date ON schedules.appointments(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON schedules.appointments(status);

-- Schedule exchanges table
CREATE TABLE IF NOT EXISTS schedules.schedule_exchanges (
    id SERIAL PRIMARY KEY,
    requester_id INTEGER NOT NULL REFERENCES schedules.employees(id),
    requested_id INTEGER NOT NULL REFERENCES schedules.employees(id),
    requester_schedule_id INTEGER NOT NULL REFERENCES schedules.employee_schedules(id),
    requested_schedule_id INTEGER NOT NULL REFERENCES schedules.employee_schedules(id),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    reason TEXT,
    response_note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index on schedule_exchanges table
CREATE INDEX IF NOT EXISTS idx_schedule_exchanges_requester_id ON schedules.schedule_exchanges(requester_id);
CREATE INDEX IF NOT EXISTS idx_schedule_exchanges_requested_id ON schedules.schedule_exchanges(requested_id);
CREATE INDEX IF NOT EXISTS idx_schedule_exchanges_status ON schedules.schedule_exchanges(status);

-- Insert sample data
-- Sample employees
INSERT INTO schedules.employees (tenant_id, name, role, email, phone, address, status)
VALUES 
    (1, 'Dr. Anisa Wijaya', 'PHARMACIST', 'anisa.wijaya@farmanesia.com', '081234567800', 'Jl. Kesehatan No. 10, Jakarta', 'active'),
    (1, 'Rudi Hartono', 'CASHIER', 'rudi.hartono@farmanesia.com', '081234567801', 'Jl. Kebon Jeruk No. 15, Jakarta', 'active'),
    (1, 'Dewi Sartika', 'ADMIN', 'dewi.sartika@farmanesia.com', '081234567802', 'Jl. Sudirman No. 45, Jakarta', 'active'),
    (1, 'Hadi Sudrajat', 'MANAGER', 'hadi.sudrajat@farmanesia.com', '081234567803', 'Jl. Gatot Subroto No. 67, Jakarta', 'active'),
    (1, 'Siti Aminah', 'PHARMACIST', 'siti.aminah@farmanesia.com', '081234567804', 'Jl. Asia Afrika No. 89, Bandung', 'active'),
    (1, 'Budi Susanto', 'STAFF', 'budi.susanto@farmanesia.com', '081234567805', 'Jl. Diponegoro No. 32, Surabaya', 'active')
ON CONFLICT (id) DO NOTHING;

-- Sample services
INSERT INTO schedules.services (tenant_id, name, description, duration, price, required_role)
VALUES 
    (1, 'Konsultasi Obat', 'Konsultasi mengenai obat dan dosis', 30, 50000, 'PHARMACIST'),
    (1, 'Pengukuran Tekanan Darah', 'Pemeriksaan tekanan darah rutin', 15, 25000, 'ANY'),
    (1, 'Tes Gula Darah', 'Pemeriksaan kadar gula darah', 20, 35000, 'PHARMACIST'),
    (1, 'Suntik Vitamin', 'Injeksi vitamin dan suplemen', 15, 100000, 'PHARMACIST'),
    (1, 'Konsultasi Diet', 'Konsultasi pola makan sehat', 45, 75000, 'PHARMACIST')
ON CONFLICT (id) DO NOTHING;

-- Sample employee schedules (for next 7 days)
INSERT INTO schedules.employee_schedules (employee_id, date, shift, start_time, end_time)
VALUES 
    (1, CURRENT_DATE, 'Pagi', '08:00', '14:00'),
    (2, CURRENT_DATE, 'Pagi', '08:00', '14:00'),
    (3, CURRENT_DATE, 'Siang', '14:00', '20:00'),
    (4, CURRENT_DATE, 'Siang', '14:00', '20:00'),
    (5, CURRENT_DATE, 'Malam', '20:00', '02:00'),
    (6, CURRENT_DATE, 'Libur', NULL, NULL),
    
    (1, CURRENT_DATE + INTERVAL '1 day', 'Pagi', '08:00', '14:00'),
    (2, CURRENT_DATE + INTERVAL '1 day', 'Siang', '14:00', '20:00'),
    (3, CURRENT_DATE + INTERVAL '1 day', 'Malam', '20:00', '02:00'),
    (4, CURRENT_DATE + INTERVAL '1 day', 'Libur', NULL, NULL),
    (5, CURRENT_DATE + INTERVAL '1 day', 'Pagi', '08:00', '14:00'),
    (6, CURRENT_DATE + INTERVAL '1 day', 'Siang', '14:00', '20:00')
ON CONFLICT (employee_id, date) DO NOTHING;

-- Sample appointments
INSERT INTO schedules.appointments (tenant_id, customer_id, employee_id, service_id, scheduled_date, duration, status, notes)
VALUES 
    (1, 1, 1, 1, CURRENT_TIMESTAMP + INTERVAL '1 day', 30, 'confirmed', 'Konsultasi obat diabetes'),
    (1, 2, 5, 3, CURRENT_TIMESTAMP + INTERVAL '2 days', 20, 'pending', 'Cek gula darah rutin'),
    (1, 3, 1, 4, CURRENT_TIMESTAMP + INTERVAL '3 days', 15, 'confirmed', 'Suntik vitamin C'),
    (1, 4, 5, 2, CURRENT_TIMESTAMP + INTERVAL '1 day', 15, 'pending', 'Cek tekanan darah'),
    (1, 5, 1, 5, CURRENT_TIMESTAMP + INTERVAL '4 days', 45, 'confirmed', 'Konsultasi diet untuk diabetes')
ON CONFLICT (id) DO NOTHING;
