# Seth MacFarlane Unlimited

Run `npm ci` and `npm run dev`. Use Node 22 LTS for deployment. Set ADMIN_PASSWORD in .env.local to a unique random password of at least 16 characters. The proof already has a local password. Never commit it. ADMIN_PASSWORD is the initial password and remains the server secret for seven-day sessions. Once the editor changes the password, only the new password works.

## Editing at /admin

- Choose Posts and New post. Type a title and story, optionally add a photo or links, then Preview. Save draft keeps it private. Publish puts it on the homepage immediately. The date is for display only.
- Choose Pages to edit text or create a page. Check Show in the main menu so visitors can find it. Titles can change without breaking the original address.
- Use Unpublish to hide an item. It stays in the editor. Update links to hidden pages separately.
- Under Banner, choose a wide JPG, PNG or WebP up to 3.5 MB. Check the preview and save. Both starter banners are available to restore.
- Under Footer links, add a name and full web address, then save. For a site page, use its path such as /shows.
- In Settings, pick a swatch or choose Custom color. Check it against the current banner, then use Save color. Restore original pink returns the picker to #d90757. Save to apply it.
- To change the password, enter the current one and type the new one twice in Settings. Use at least 12 characters. Other devices will need to sign in again.
- Use View site to check your work. Text is plain text with paragraph breaks. Links appear below the text.

## Hosting

1. Import [Tutle-AI/macfarlane](https://github.com/Tutle-AI/macfarlane) in Vercel. Use the Next.js defaults, repository root, and main branch.
2. Set a unique random ADMIN_PASSWORD of at least 16 characters in Production only. Keep it in a password manager. Never give it a NEXT_PUBLIC_ prefix.
3. Create a dedicated **private** Vercel Blob store. Connect it to Production only, with the default environment variable names. [Vercel supplies BLOB_STORE_ID and OIDC credentials](https://vercel.com/docs/vercel-blob#oidc-access-by-default). A legacy BLOB_READ_WRITE_TOKEN connection also works. No database or manual import is needed.
4. Redeploy after connecting storage and setting the password. Unconfigured previews use the original content and disable editing. For editable previews, use separate credentials and a separate private store.
5. Before switching DNS, sign in at /admin. Save a draft with a photo, reload, verify the image and draft, and check that a signed-out visitor cannot read the draft. Check /bio.html redirects to /biography. Change the password under Settings and test sign-in again. Set a login rate limit at the hosting layer.

This is a single-editor CMS with no email password reset. Use a production-specific store. Restoring the app code does not roll back CMS changes.

The private admin.json stores a salt and password hash separately from site content. For a forgotten password, set a fresh random ADMIN_PASSWORD and redeploy first, then move admin.json out of the active store to return to the new initial password. Keep the server secret private. Local password changes stay local.

The app reads app/seed.json until the first save. Local changes live in .local and do not travel with a Git push. To promote a local proof with edits, transfer .local/site.json and the referenced WebP files to the new empty store under their existing names. Each later save archives the previous JSON under backup-*.json. To restore, keep a copy of the current site.json and replace it with the desired backup while the editor is closed. Keep referenced uploads. Backups have no automatic expiry. Uploaded images can be viewed by anyone who has their individual URL.

## Migration notes

The original homepage and Shows, Biography, Media, Affiliates and Audio pages came from https://www.sethmacfarlane.net/. The 12 dated posts are archival. Some spelling and formatting were cleaned up. Original snapshots remain locally in source, excluded from Git. The forum and gallery returned 404 and Q&A was a placeholder. Audio listings are preserved without the ZIP downloads. Review historic external links and artwork rights before publishing. The pink header is AI-generated. The other header and three story images come from the old site. Dads and American Dad! artwork came via TVmaze at https://static.tvmaze.com/uploads/images/original_untouched/1/2831.jpg and https://static.tvmaze.com/uploads/images/original_untouched/219/547721.jpg.

Run `npm run typecheck` and `npm run build` before deployment.
