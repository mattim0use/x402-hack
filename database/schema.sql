-- BoredFi Database Schema

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wallet_address VARCHAR(44) UNIQUE NOT NULL,
    total_earned DECIMAL(20, 10) DEFAULT 0,
    total_activities INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_active TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_banned BOOLEAN DEFAULT FALSE
);

CREATE INDEX idx_users_wallet ON users(wallet_address);
CREATE INDEX idx_users_last_active ON users(last_active);

-- Projects table
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    ticker VARCHAR(20) NOT NULL,
    description TEXT,
    website_url VARCHAR(500),
    token_address VARCHAR(44),
    logo_url VARCHAR(500),
    listing_fee DECIMAL(20, 10) NOT NULL,
    payment_token VARCHAR(44) NOT NULL, -- Token address used for payments
    pay_in_project_token BOOLEAN DEFAULT FALSE,
    reward_per_view DECIMAL(20, 10) DEFAULT 0.0001,
    status VARCHAR(20) DEFAULT 'active', -- active, expired, removed
    featured BOOLEAN DEFAULT FALSE,
    expires_at TIMESTAMP,
    created_by VARCHAR(44) NOT NULL, -- wallet address
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total_views INTEGER DEFAULT 0,
    total_clicks INTEGER DEFAULT 0
);

CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_featured ON projects(featured);
CREATE INDEX idx_projects_created_at ON projects(created_at DESC);

-- Surveys table
CREATE TABLE IF NOT EXISTS surveys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    reward DECIMAL(20, 10) NOT NULL,
    payment_token VARCHAR(44) NOT NULL,
    questions JSONB NOT NULL, -- Array of question objects
    status VARCHAR(20) DEFAULT 'active', -- active, closed
    max_responses INTEGER,
    current_responses INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_surveys_project ON surveys(project_id);
CREATE INDEX idx_surveys_status ON surveys(status);

-- Survey responses table
CREATE TABLE IF NOT EXISTS survey_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    survey_id UUID REFERENCES surveys(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    responses JSONB NOT NULL, -- Array of answer objects
    reward_paid DECIMAL(20, 10) NOT NULL,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(survey_id, user_id) -- One response per user per survey
);

CREATE INDEX idx_survey_responses_survey ON survey_responses(survey_id);
CREATE INDEX idx_survey_responses_user ON survey_responses(user_id);

-- Sentiment votes table (pump.fun Yes/No votes)
CREATE TABLE IF NOT EXISTS sentiment_votes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token_address VARCHAR(44) NOT NULL,
    token_name VARCHAR(255),
    vote VARCHAR(10) NOT NULL, -- 'yes' or 'no'
    reward_paid DECIMAL(20, 10) NOT NULL,
    voted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sentiment_votes_token ON sentiment_votes(token_address);
CREATE INDEX idx_sentiment_votes_user ON sentiment_votes(user_id);
CREATE INDEX idx_sentiment_votes_time ON sentiment_votes(voted_at DESC);

-- Activities table (browsing, clicking, watching)
CREATE TABLE IF NOT EXISTS activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    activity_type VARCHAR(50) NOT NULL, -- 'browse', 'view_project', 'watch_stream', 'click'
    project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
    duration_seconds INTEGER,
    earnings DECIMAL(20, 10) DEFAULT 0,
    metadata JSONB, -- Additional context
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_activities_user ON activities(user_id);
CREATE INDEX idx_activities_type ON activities(activity_type);
CREATE INDEX idx_activities_project ON activities(project_id);
CREATE INDEX idx_activities_time ON activities(created_at DESC);

-- Sessions table (user browsing sessions)
CREATE TABLE IF NOT EXISTS sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    session_token VARCHAR(100) UNIQUE NOT NULL,
    start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP,
    total_earnings DECIMAL(20, 10) DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    last_heartbeat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sessions_user ON sessions(user_id);
CREATE INDEX idx_sessions_token ON sessions(session_token);
CREATE INDEX idx_sessions_active ON sessions(is_active);

-- Payments table (x402 payment records)
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    amount DECIMAL(20, 10) NOT NULL,
    token_address VARCHAR(44) NOT NULL,
    payment_type VARCHAR(50) NOT NULL, -- 'browsing', 'survey', 'vote', 'ad_watch'
    transaction_signature VARCHAR(100),
    status VARCHAR(20) DEFAULT 'pending', -- pending, completed, failed
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

CREATE INDEX idx_payments_user ON payments(user_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_time ON payments(created_at DESC);

-- Project listings payments (from projects to platform)
CREATE TABLE IF NOT EXISTS listing_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    payer_wallet VARCHAR(44) NOT NULL,
    amount DECIMAL(20, 10) NOT NULL,
    token_address VARCHAR(44) NOT NULL,
    transaction_signature VARCHAR(100),
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_listing_payments_project ON listing_payments(project_id);
CREATE INDEX idx_listing_payments_status ON listing_payments(status);

-- Analytics aggregations (for quick queries)
CREATE TABLE IF NOT EXISTS daily_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date DATE NOT NULL,
    total_users INTEGER DEFAULT 0,
    active_users INTEGER DEFAULT 0,
    total_earnings DECIMAL(20, 10) DEFAULT 0,
    total_votes INTEGER DEFAULT 0,
    total_surveys_completed INTEGER DEFAULT 0,
    total_projects_listed INTEGER DEFAULT 0,
    revenue_generated DECIMAL(20, 10) DEFAULT 0,
    UNIQUE(date)
);

CREATE INDEX idx_daily_stats_date ON daily_stats(date DESC);

-- Fraud detection / rate limiting
CREATE TABLE IF NOT EXISTS user_rate_limits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    action_type VARCHAR(50) NOT NULL,
    count INTEGER DEFAULT 0,
    window_start TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, action_type)
);

CREATE INDEX idx_rate_limits_user ON user_rate_limits(user_id);

