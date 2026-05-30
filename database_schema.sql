-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index on email for faster lookup during login
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- 2. ESTIMATES TABLE
CREATE TABLE IF NOT EXISTS estimates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    area DOUBLE PRECISION NOT NULL,
    building_type VARCHAR(100) NOT NULL,
    floors INT NOT NULL,
    quality VARCHAR(100) NOT NULL,
    location VARCHAR(100) NOT NULL,
    has_basement BOOLEAN DEFAULT FALSE,
    has_parking BOOLEAN DEFAULT FALSE,
    interior_finish VARCHAR(100) NOT NULL,
    estimated_cost DOUBLE PRECISION NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index on user_id for history and dashboard aggregation
CREATE INDEX IF NOT EXISTS idx_estimates_user_id ON estimates(user_id);

-- 3. REPORTS TABLE (Gemini AI analysis findings)
CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    estimate_id UUID REFERENCES estimates(id) ON DELETE CASCADE UNIQUE,
    executive_summary TEXT NOT NULL,
    cost_breakdown_analysis TEXT NOT NULL,
    major_cost_drivers TEXT NOT NULL,
    budget_evaluation TEXT NOT NULL,
    cost_saving_suggestions TEXT NOT NULL,
    construction_risks TEXT NOT NULL,
    recommended_buffer TEXT NOT NULL,
    final_recommendation TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index on estimate_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_reports_estimate_id ON reports(estimate_id);
