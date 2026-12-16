# Supabase security policies

Migrations are in `../migrations/`.

They must ensure that:

- Public users can only read published categories and photographs, including their associated image objects.
- Administrative mutations require an authenticated administrator profile.
- Storage writes are restricted to administrators and rate limited.
- No service-role key is shipped to browser code.
