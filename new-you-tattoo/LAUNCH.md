# Launch plan

Work top to bottom. Steps marked **Owner** need your accounts, your money or your signature.

## 1. Accounts (Owner)
- **Apple Developer Program**, enrolled as an organization so the business name shows as the seller. Needs a D-U-N-S number, which can take days. Start first.
- **Google Play Console**, organization account. Newer personal accounts must run a 14-day closed test with at least 12 testers before release; organization accounts do not.
- **Supabase** project for the database and sign-in. Use a paid plan for production: free projects pause when idle.
- **Expo** account for cloud builds.
- **A support email** that someone reads daily, and a **web address** for the privacy and deletion pages.
- Confirm the app IDs in `app.config.ts` (`com.newyoutattoo.app`). They can never change after the first release.

## 2. Backend
```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT
npx supabase db push        # tables, security rules, starter videos
npx supabase config push    # sign-in settings and code emails; review the diff first
```
- Add a custom SMTP sender in Supabase (Auth settings). The built-in one is for testing and is heavily rate limited.
- Join in the app, then make yourself staff in the SQL editor:
  `insert into public.staff select id from auth.users where email = 'YOU';`
- Turn on CAPTCHA only after adding support for it in the app. Keep Supabase's default sign-in rate limits on.

## 3. Web pages
`npm run build:web` creates `dist/`. Host it at your web address. The stores will ask for `/privacy`, `/delete-account` and `/support`.

## 4. Test builds
```bash
npx eas-cli init            # put the project ID in EAS_PROJECT_ID
npx eas-cli env:create      # add the .env.example values for preview and production
npx eas-cli build --profile preview --platform all
```
On a real iPhone and a real Android phone: join with an emailed code, reset a password, post, report, block, log hours, share the log, open a video, use VoiceOver or TalkBack, set the largest text size, go offline and open the guide, delete the account.

## 5. Before you submit (Owner)
- [ ] A Missouri attorney has read the privacy policy, terms and guide.
- [ ] At least five real mentors are verified and listed. An empty directory is a weak first impression and a review risk.
- [ ] You have started eight to ten real discussions under your own name.
- [ ] One New You video is published from the Review desk.
- [ ] Two people can act on reports, so the 24-hour promise holds on weekends.
- [ ] Contact the Office of Tattooing to introduce the app and invite corrections. Do not say or imply the state endorses it.

## 6. Submit (Owner)
```bash
npx eas-cli build --profile production --platform all
npx eas-cli submit --platform all
```
Production builds stop if the backend or support email is missing. Use the text and answers in STORE.md.

## Running it
**Daily:** clear the Review desk. Child-safety reports come first: preserve the details and report apparent child sexual abuse material to NCMEC's CyberTipline.

**Verifying artists:** match the name, number and status on the state's public license search. If they don't match, decline.

**Verifying state oversight:** write to the government address and wait for a reply from it. Typing an address proves nothing.

**Quarterly:** compare every guide page with its source, then update `VERIFIED_ON` in `src/content/guide.ts` and ship an update.

## Going national
Community, mentors, videos and tips already work in all 50 states and DC. Legal guidance does not transfer: each state needs its own researched, sourced guide. Add one only when it has been checked to the same standard, starting with the states where members are already joining. Until then, the app tells members outside Missouri that the guide does not cover them.
