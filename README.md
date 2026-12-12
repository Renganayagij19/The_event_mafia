# The Event Mafia — Owner and Developer Guide

Premium event-management portfolio and enquiry website for **THE EVENT MAFIA**.

**Current public website:** https://the-event-mafia.lovable.app  
**Custom domain:** not confirmed yet. Update `SITE_URL` in `src/lib/site.ts` after the domain is connected.

## Business details

- Phone and WhatsApp: **+91 91767 62501**
- Email: **theeventmafia2026@gmail.com**
- Instagram: https://www.instagram.com/the_event_mafia_25/
- Coverage: Tamil Nadu, Karnataka, Kerala, Andhra Pradesh and Telangana

These values live in `src/lib/site.ts`. The default WhatsApp message is also defined there.

## What is included

- Home, Events & Services, Our Work, About and Contact pages
- Authentic owner-supplied photographs, optimized as WebP and hosted as CDN assets
- Original transparent gold emblem in the header, footer, sign-in page and favicon
- Filterable gallery with an accessible lightbox, previous/next controls and keyboard navigation
- Validated enquiry form with Indian mobile-number normalization, duplicate detection, a honeypot, minimum completion time and per-number rate limiting
- Enquiry references and a post-submission WhatsApp option
- Protected owner area for enquiries, photographs, YouTube videos and the homepage/About introductions
- Unique metadata, canonical URLs, Open Graph tags, structured business data, sitemap and robots rules
- Responsive layouts, reduced-motion support and mobile-friendly controls

No pricing, payments, shopping, customer accounts, CRM or large analytics dashboard is included.

## 1. Local installation

Requirements: Git, Bun, and the latest source export. Keep `bun.lock` and install its pinned dependency versions. This is TanStack Start with React, not Next.js.

```bash
git clone <repository-url>
cd <project-folder>
cp .env.example .env.local
# Populate .env.local privately using the receiving backend credentials.
bun install --frozen-lockfile
bun run dev
```

Production build and local production preview (commands for the receiving developer; not rerun during this documentation-only handover):

```bash
bun run build
bun run preview
# Optional regression checks after deployment changes:
bun run test
```

## 2. Environment variables

Lovable Cloud supplies these automatically; never commit secret values:

### Browser-safe

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `VITE_SUPABASE_PROJECT_ID`

### Server-only

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

### Optional enquiry email through Resend

- `RESEND_API_KEY`
- `NOTIFY_EMAIL` (use `theeventmafia2026@gmail.com`)
- `NOTIFY_FROM` (a verified sender such as `The Event Mafia <enquiries@your-domain.com>`)

**Email notification is not active until a supported email provider and verified sender are configured.** Enquiries are still saved securely in the database and visible in the owner area. The website does not claim an email was sent.

## 3. Database setup and security

Lovable Cloud already contains the required tables:

- `enquiries`: private customer submissions and status
- `media`: gallery photographs and video links
- `services`: event categories and service descriptions
- `site_settings`: editable homepage and About text
- `user_roles`: protected administrator roles

Public visitors can read only public services, media metadata and the two public text settings. They cannot read, change or delete enquiries. Only authenticated administrators can manage private data. Every owner-area server function checks both the session and admin role.

Schema changes must use Lovable's database migration workflow. Do not disable row-level security or place service credentials in browser code.

## 4. Owner login instructions

Open **/auth** on the website.

1. While no owner account exists, the one-time **Create owner account** option is available.
2. Use `theeventmafia2026@gmail.com` and a unique password of at least 10 characters.
3. If email confirmation is requested, confirm the account and return to sign in.
4. The first eligible account becomes the administrator. Afterwards, public account creation is hidden.
5. Open **/admin** to manage enquiries, media and text.

Complete this one-time setup promptly so an unauthorized visitor cannot claim the first owner account. Keep the password private. To regain access later, use Lovable's account recovery or ask the project editor for assistance.

## 5. Managing photographs and videos

In **Owner area → Photos & Videos**:

- Add a JPG, PNG or WebP photograph up to 10 MB, with an accurate category and short visible description.
- Add a YouTube video using its normal watch, Shorts or share link.
- Delete an item using its Delete button and confirmation prompt.
- New photographs use private cloud storage; time-limited secure links are generated for approved public gallery rows.

The original 23 supplied photographs are also represented in the media library. The static homepage and category selections are defined in `src/lib/real-media.ts` and `src/lib/site.ts`. Do not assign a photograph to a category it does not genuinely show.

For a major redesign or replacement of the built-in hero/category selections, update those two files through the Lovable editor.

## 6. Editing website text

In **Owner area → Website Text**, edit the homepage and About introductions and save. Event categories and service descriptions remain in the `services` table and can be managed through **More → Database** or by asking the Lovable editor.

## 7. Enquiry workflow

Customer submits the Contact form → input is validated → the enquiry is stored → a reference is shown → it appears in **Owner area → Enquiries**. The owner can mark it New, Contacted or Closed, call/email the customer, or delete it when appropriate.

The database is the source of truth. Email is an optional notification layer; a failed email never removes a saved enquiry.

## 8. Publishing and deployment

1. Commit the current source changes.
2. In Lovable, choose **Publish → Publish changes**.
3. Wait for deployment and test the published URL, not just the editor preview.
4. Re-publish after later code changes. Database and storage changes apply independently.

For source handover, use **Project settings → Git → Download codebase**, or **Download codebase** at the bottom of the Code editor file tree (paid plans). Alternatively use the latest connected Git repository. Source download does not export the database or storage files; see the independent handover section below. Exclude all populated environment files.

## 9. Custom domain and HTTPS

No custom domain is connected yet. After the business owner confirms a domain:

1. Open **Project Settings → Project → Domains**, or the Publish dialog.
2. Add the exact root domain and follow the displayed DNS instructions.
3. Add `www` only if desired and supported by the selected setup.
4. Use only DNS values shown by Lovable for that domain; do not invent records.
5. Wait for DNS verification and managed HTTPS.
6. Update `SITE_URL` in `src/lib/site.ts`, then publish again so canonical URLs, Open Graph URLs and structured data use the final domain.
7. The sitemap uses the request origin automatically.

The owner should retain registrar/DNS control. No domain purchase or paid upgrade is required by this guide without explicit approval.

## 10. Google Search Console

After the final custom domain is live:

1. Open Google Search Console and add a **Domain** property for the final domain.
2. Complete the DNS verification shown by Google.
3. Submit `https://<final-domain>/sitemap.xml`.
4. Inspect the homepage and request indexing.
5. Check Coverage/Pages and enhancements periodically.

Search Console setup does not guarantee rankings or first-page placement.

## 11. Handover checklist

- Create the first owner account at `/auth` and confirm `/admin` access.
- Verify that owner sign-out and sign-in work.
- Submit a genuine test enquiry, confirm its reference and database/owner-area entry, then delete only that test row.
- Configure and verify a sender before relying on enquiry email notifications.
- Confirm all call, WhatsApp, email and Instagram buttons.
- Review every real photo category and remove anything the owner does not want public.
- Connect the owner's domain, update `SITE_URL`, publish and submit the final sitemap.
- Ensure the business owner has Lovable project, GitHub, registrar/DNS and email-provider access.
- Record any recurring Lovable hosting, domain and optional email-provider costs in the owner's chosen accounts.

## Project structure

```text
src/
  assets/                  CDN pointers for transparent logo and real photographs
  components/              Shared navigation, footer and contact buttons
  integrations/supabase/   Generated Cloud clients and authentication middleware
  lib/
    admin.functions.ts     Protected owner actions
    enquiry.functions.ts   Enquiry validation, storage and optional notification
    public.functions.ts    Public content and secure media URLs
    real-media.ts          Authentic built-in photograph selections
    site.ts                Business details, categories and public URL
  routes/
    index.tsx              Home
    events.tsx             Events and services
    work.tsx               Gallery and lightbox
    about.tsx              About
    contact.tsx            Enquiry form
    auth.tsx               Owner sign-in and one-time setup
    _authenticated/        Protected owner area
  test/                    Validation, contact-link and routing tests
public/                    Favicon and crawler rules
```


## 12. Independent developer handover

### Scope and current state

The approved website has not been redesigned or republished for this handover. This update changes documentation and adds a blank `.env.example` only. Existing page, form, gallery, owner-area, mobile and security checks were completed previously; they were not repeated. Independent deployment has not been performed or verified.

The receiving developer owns hosting selection, domain registration, deployment, Google Search Console verification and indexing. No domain is confirmed and no purchase is authorized. Keep the existing live website and backend running until the replacement has been accepted.

### Source download checklist

1. Download the latest code using the Git settings / Code editor options above, or clone the connected repository after its latest save has synced. Repository connection is managed in Lovable's Git settings, not through source code.
2. Include `src`, `public`, `drizzle`, `supabase`, `package.json`, `bun.lock`, configuration files, README and `.env.example`, including hidden configuration files needed by the build.
3. Exclude `.git`, `.env`, `.env.local`, all other populated environment/credential files, `node_modules`, caches and generated build output from a handover archive. The current `.gitignore` does not exclude every `.env` filename; do not stage private credentials. The existing generated `.env` contains Cloud connection configuration and is not the portable setup template.
4. Transfer the database export, storage downloads, original photo ZIP, original logo and media licence records separately through encrypted, access-controlled sharing. A source ZIP alone is not the complete functioning site.

### Hosting and build requirements

- Run `bun install --frozen-lockfile`, populate `.env.local`, then `bun run dev`. Use the address printed by Vite; outside Lovable it need not use the preview's port.
- Run `bun run build` for production and `bun run preview` for a local preview. Preview is not a production server and is not proof that a target host is configured correctly.
- This is a full-stack TanStack Start application. Hosting must execute SSR and server functions as well as serve static assets. Uploading only a static client directory loses enquiry saving, secure media links and owner actions.
- `vite.config.ts` delegates its plugins and build setup to `@lovable.dev/vite-tanstack-config`, with `src/server.ts` as the server entry. Its documented default production target is Cloudflare via Nitro. The developer must inspect the generated output and use the matching Worker/Nitro deployment adapter; do not assume there is a `start` script, a Next.js deployment or a universal Node entry filename.
- For another hosting target, the receiving developer must configure a compatible TanStack Start/Nitro adapter, preserving the existing router, SSR, server entry, authentication and CSRF middleware. The source has not been converted to a different host in this handover.
- Supply `VITE_*` values before building; they are compiled into the browser bundle and must contain only public connection values. Supply private server variables through the host's encrypted runtime secrets. Confirm the chosen adapter exposes them to the existing server handlers, then rebuild when public configuration changes.
- After the final domain is selected, the developer should configure HTTPS and auth redirect allowlists, update `SITE_URL` in `src/lib/site.ts`, and follow sections 9–10 for canonical URLs and Google indexing. No domain or SEO changes were made here.

### Existing backend and functional boundaries

| Area | Existing behavior / code |
| --- | --- |
| Public pages | SSR Home, Events, Work, About and Contact; unique metadata, sitemap, robots and business structured data |
| Public content | `public.functions.ts` reads public categories/services and approved text; generates secure URLs for private uploaded gallery files |
| Enquiries | `enquiry.functions.ts` validates Indian mobiles, honeypot and minimum completion time; checks duplicates and per-number limits; stores private rows and returns a reference; optional Resend notification |
| Owner authentication | `/auth` email/password sign-in and first-owner setup; `/_authenticated` client session gate; server actions recheck the admin role through `has_role` |
| Owner management | `/admin` enquiry status/deletion, photo and YouTube addition/deletion, homepage/About text editing; no payments, customer accounts or CRM |
| Database | `enquiries`, `media`, `services`, `site_settings`, `user_roles`; retain functions such as `has_role` and `claim_first_admin`, grants and row-level policies |
| File storage | Private `media` bucket, owner-only writes; uploads use `photos/<uuid>.<extension>` paths and public gallery rows receive expiring signed links |
| Built-in portfolio | 23 optimized original event photos and transparent gold emblem referenced by CDN pointer files; static selections in `real-media.ts` |
| Illustrative categories | Licensed illustrative photos in `illustrative-media.ts`, visibly distinguished from completed Event Mafia work; source photo IDs and Unsplash licence link are recorded there |

Public visitors must never gain access to enquiry records or admin writes. Public text access is limited to `home_intro` and `about_text`. Preserve existing permissions, role checks, private storage and server-only privileged clients during migration. Do not grant an admin role based on editable user metadata or expose a service credential in a `VITE_*` variable.

### Secure backend ownership and data transfer

**Option A — keep Lovable Cloud:** keep backend continuity under the business owner's Lovable account/workspace and grant the developer only necessary project access through workspace/project settings. Independent frontend hosting does not transfer the backend. The existing private Cloud service credential and database password are not available for extraction, so do not promise this source can operate its privileged server actions from an external host using Cloud credentials. A supported backend-access arrangement or the independent migration below is required.

**Option B — migrate to an owner-controlled compatible backend:**

1. Have the business owner create and retain ownership of the destination backend, hosting and billing accounts. Give the developer individual access, not shared owner passwords.
2. In Lovable open **More → Database → Manage → Settings → Export project data → Export data**. In the Database card choose **Export → Start export**, then download the emailed export (also saved under More → Storage). Exports are limited to one per 24 hours and require the backend to be running.
3. This export includes database structure, data and user accounts with password hashes. It does **not** include storage files, secrets, sign-in provider configuration or provider API keys. Treat it as confidential customer/account data.
4. Import into an isolated compatible destination following that provider's restore process. Preserve table IDs, references, role rows, functions, grants and RLS. `drizzle/schema.ts`, generated types and the single settings-policy migration are useful references, **not** a complete recreation of all backend policies/functions, auth configuration or current data. Use the full export as the source of truth.
5. Separately download every file from **More → Storage**, preserving the private `media` bucket name and exact object paths. Restore bucket restrictions and policies at the destination; migrate `media.storage_path` records consistently. Never store expiring signed URLs as permanent migration assets.
6. Reconfigure email/password authentication, confirmation/recovery mail and redirect URLs. Recreate any enabled social providers with owner-controlled credentials. Transfer existing users from the supported export rather than asking for passwords; compatibility and password-preserving import must be checked by the developer. Retain existing admin roles, or establish the intended owner securely before opening the new website; do not leave first-owner registration publicly unclaimed.
7. Set destination connection values in `.env.example`'s corresponding variables, generate new destination server credentials and transfer them only through a secrets manager. Cloud's private credential/password cannot be retrieved; never copy credentials into the repository. Reconfigure optional Resend with a verified sender.
8. Before final cutover, the developer must confirm restored row/file counts, sign-in, existing admin access, enquiry save/readback, gallery images and owner actions on the destination. Arrange a short agreed write freeze or final data reconciliation so new enquiries are not lost between export and cutover. These migration checks have not been performed here.
9. Rotate temporary developer credentials, remove unnecessary access and obtain owner acceptance. Do not remove Cloud or delete old storage until the replacement and independent backups are confirmed: removing Cloud permanently deletes its database, accounts, storage and backups.

### Photographs, logo and external media portability

`src/assets/**/*.asset.json` files are **pointers, not the image bytes**. Their relative `/__l5e/assets-v1/...` URLs depend on Lovable's asset-serving infrastructure and will not automatically work on another host.

Before leaving Lovable, the developer should inventory all pointer files and download their public image URLs using the current published website origin, preserving filenames and a pointer-to-file mapping. Include all 23 originals in their optimized form, the transparent emblem and all illustrative photos. Retain the owner's original uploaded ZIP/HEIC/JPG files and official logo as a separate master archive; temporary conversion files are not guaranteed to be included in a source export.

On the independent host, serve the same optimized bytes from local public assets or an owner-controlled CDN and consistently map pointer URLs/static media references and database `media.url` rows to their replacement locations. Preserve image labels, cropping and layout; this is a hosting portability task for the receiving developer, not a redesign. Confirm no old `/__l5e/` paths remain unresolved. Database/storage exports do not include these separate CDN assets.

Keep the Unsplash licence link and source IDs in `illustrative-media.ts`; the developer should retain licence evidence and check any applicable rights for identifiable people/trademarks. Do not relabel illustrative photos as completed company work. YouTube embeds are external links, not downloadable video files in the project. Google Fonts are loaded externally as well.

### Known limitations and outstanding owner/developer actions

- Enquiry email notifications remain unconfigured unless a supported Resend key and verified sender are supplied. Enquiries still save and remain visible to the owner; email delivery is not guaranteed merely by source export.
- Owner-account completion was previously left to the business owner; current live account status was not rechecked during this handover. Confirm secure ownership before launch.
- Custom domain, independent hosting, backend migration and Google indexing are not completed; the receiving developer will handle them.
- Lovable-specific dependencies include the Vite configuration package, CDN asset URLs, automatic Cloud environment injection and generated Cloud clients. Generated auth storage uses the editor broker only on preview surfaces and otherwise falls back to local browser storage. Runtime-error reporting hooks are optional editor telemetry, not business functionality.
- There is no portable deployment adapter configuration, independent backend credential bundle, full database export or complete binary media archive created by this documentation update. Export/download them as described above. Package availability and the chosen host's runtime behavior must be checked by the receiving developer.
- Daily Cloud database backups exclude storage files; source Git sync also excludes database contents and remote binary assets. Keep encrypted independent copies with restricted access and an agreed retention period.
