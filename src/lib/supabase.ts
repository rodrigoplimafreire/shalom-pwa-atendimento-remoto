import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jwptalvudnoeaowifldm.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp3cHRhbHZ1ZG5vZWFvd2lmbGRtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc0ODYzOTEsImV4cCI6MjA5MzA2MjM5MX0.XR7T9sTyr382byfkzQgbgBOCSBDpCxY3sWAY-CQ7314';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);