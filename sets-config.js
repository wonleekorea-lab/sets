// =============================================================
// SETS — cloud sync settings (public-safe values only)
// =============================================================
// Same Supabase project and the same login as SOKUGAN. The publishable (anon) key is meant to be public:
// the table only lets a signed-in user read and write their own row (supabase/schema.sql).
// NEVER put a service_role / secret key here. Leave both empty to turn sync off.
window.SETS_CONFIG = {
  supabaseUrl: "https://weanydapeersamxlphku.supabase.co",
  supabaseAnonKey: "sb_publishable_r6wpQOCf9TI3jPDYMlCl6A_dmIYfswF"
};
