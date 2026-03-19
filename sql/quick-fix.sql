-- Quick fix for RLS - run this in Supabase SQL Editor
-- This allows authenticated users to insert businesses and profiles

-- Disable and re-enable RLS with permissive policies
ALTER TABLE businesses DISABLE ROW LEVEL SECURITY;
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Business policies - allow authenticated users full access
DROP POLICY IF EXISTS "anyone_auth_businesses" ON businesses;
CREATE POLICY "anyone_auth_businesses" ON businesses
    FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Profile policies - allow authenticated users full access
DROP POLICY IF EXISTS "anyone_auth_profiles" ON profiles;
CREATE POLICY "anyone_auth_profiles" ON profiles
    FOR ALL TO authenticated USING (true) WITH CHECK (true);
