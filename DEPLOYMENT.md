# PingPop Deployment Notes

PingPop is currently a deploy-ready static front end. It can be hosted globally on Vercel, Netlify, Cloudflare Pages, or GitHub Pages.

## Recommended Launch Stack

- Frontend: Next.js or this static prototype
- Hosting: Vercel
- AI generation: OpenAI API through a server route
- Accounts and saved drafts: Supabase
- Payments: Stripe Checkout
- Analytics: Plausible, PostHog, or Vercel Analytics

## Fastest Public Launch

1. Create a GitHub repository.
2. Upload the `pingpop` folder.
3. Connect the repository to Vercel.
4. Set the build command to empty/static and the output directory to this folder.
5. Add a custom domain when ready.

## Free Test Launch

Use this path before paying for AI, a custom domain, or ads.

1. Deploy the static site on Vercel's free plan.
2. Share the free Vercel URL with friends, students, and early testers.
3. Ask them to try the tool and fill out the feedback section.
4. For public feedback collection, replace the local waitlist form with a free Google Form, Tally form, or similar form link.
5. Track which email templates people ask for most.
6. Add real AI only after people show they would actually use it.

## Launch Checklist

- Confirm the app name and domain.
- Replace prototype AI logic with a backend OpenAI call.
- Connect Stripe Checkout for Pro upgrades.
- Add privacy policy, terms, and support email.
- Add analytics for signups, drafts generated, copy clicks, and upgrade clicks.
- Test mobile, desktop, and common browsers before sharing publicly.

## Real AI Step

Replace the local demo generator in `script.js` with a backend endpoint:

```text
POST /api/generate-email
```

The backend should call the OpenAI API and return:

```json
{
  "subject": "Following Up on Internship Application",
  "body": "..."
}
```

## Real Payment Step

The checkout section should call a backend endpoint:

```text
POST /api/create-checkout-session
```

That endpoint creates a Stripe Checkout session for the selected plan and redirects the user to Stripe.
