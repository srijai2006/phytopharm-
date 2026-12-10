# Repository Configuration Guide (`srijai2006/phytopharm-`)

1. **GitHub Pages (`Settings -> Pages`)**:
   - **Source**: `GitHub Actions`
   - Live App URL: `https://srijai2006.github.io/phytopharm-/`
   - Master QA Portal URL: `https://srijai2006.github.io/phytopharm-/qa-portal/`
   - Latest Mobile Report URL: `https://srijai2006.github.io/phytopharm-/reports/latest/execution-report.html`

2. **Workflow Permissions (`Settings -> Actions -> General`)**:
   - Select **Read and write permissions** so workflows can archive reports into `qa-reports-data` and deploy Pages.

3. **Required Repository Secrets (`Settings -> Secrets and variables -> Actions -> Secrets`)**:
   - `SUPABASE_URL`: `https://rbghaclvqzflynawigqz.supabase.co`
   - `SUPABASE_ANON_KEY`: Your Supabase anon/public key
   - `DATABASE_URL`: Supabase Postgres pooler URI
   - `JWT_SECRET`: Strong random HMAC secret (optional; auto-generated in ephemeral CI if omitted)
   - Optional notification secrets: `SMTP_USER`, `SMTP_PASS`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`

4. **Optional Repository Variables (`Settings -> Secrets and variables -> Actions -> Variables`)**:
   - `BASE_URL`: Override live web test URL (defaults to `https://srijai2006.github.io/phytopharm-/`)
   - `NEXT_PUBLIC_API_URL`: Hosted FastAPI backend URL
   - `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`
