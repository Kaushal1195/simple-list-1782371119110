-- Schema for the Simple To-Do List Application

-- Table: users
-- Stores user authentication information.
CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: tasks
-- Stores individual to-do items.
CREATE TABLE IF NOT EXISTS tasks (
    id BIGSERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Index: idx_tasks_is_completed
-- Improves performance for queries that filter tasks by their completion status.
CREATE INDEX IF NOT EXISTS idx_tasks_is_completed ON tasks (is_completed);

-- Function: update_updated_at_column
-- A PL/pgSQL function to automatically update the 'updated_at' column
-- whenever a row in the 'tasks' table is modified.
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger: update_tasks_updated_at
-- Attaches the 'update_updated_at_column' function to the 'tasks' table.
-- This trigger fires BEFORE any UPDATE operation on a row in the 'tasks' table.
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_tasks_updated_at') THEN
        CREATE TRIGGER update_tasks_updated_at
        BEFORE UPDATE ON tasks
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;
