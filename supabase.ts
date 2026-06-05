import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://zezjvluderdwfbuhyhnj.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inplemp2bHVkZXJkd2ZidWh5aG5qIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzOTIzODYsImV4cCI6MjA5NTk2ODM4Nn0.VkJh9plI4d9VGe8GnDXA4SfCANSvHOkPGFJeXlUwWzI";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
