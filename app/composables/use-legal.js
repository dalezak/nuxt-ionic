// The Privacy Policy and Terms of Use, assembled from config.
//
//   const { privacy, terms, missing } = useLegal();
//   // privacy.value → { title, effective, intro, sections: [{ heading, body }] }
//   // body items: a paragraph string, or { list: [strings] }
//
// WHY ASSEMBLED, NOT WRITTEN PER APP: most of a policy is the same in every
// app on this stack — the rights, the security model, the account deletion,
// the store terms. What differs is a short list of facts: who runs the app,
// what it stores, which outside services touch the data. Those are config, so
// three apps get three accurate policies from one text, and a fix to the text
// reaches all of them.
//
// THE FACTS COME FROM THREE PLACES, merged by app.config's normal layering:
//   • nuxt-ionic (here): defaults, all empty.
//   • each LAYER that sends data somewhere declares it under
//     `legal.processors.<key>` in its own app.config — the meditations layer
//     declares ElevenLabs, the conversations layer Anthropic. Keyed objects,
//     not an array, so two layers declaring the same service merge into one
//     entry instead of listing it twice. An app that adds a layer gets its
//     disclosure with it; one that drops a layer loses it.
//   • the APP: who runs it, contact, governing law, what it stores, any
//     sharing between users, on-device integrations, and overrides of a
//     layer's wording where its own use differs.
//
//   legal: {
//     entity: 'Jane Doe',                 // who people are agreeing with
//     contact: 'privacy@example.com',
//     effective: '2026-11-01',            // bump when the text changes materially
//     jurisdiction: 'the Province of X, Country',
//     minimumAge: 16,
//     collects: ['Journal entries you write', …],
//     sharing: ['When you pair with someone, …'],
//     device: ['If you turn it on, … Apple Health …'],
//     processors: { sentry: { name, purpose, url, ai? } },   // ai: true → listed under "AI features"; name: '' drops a layer's entry
//     sections: { privacy: [{ heading, body }], terms: [...] },   // appended
//   }
//
// `missing` lists the facts still unset. The pages show a notice while it is
// non-empty, so an unfinished policy can't quietly ship.
//
// Not legal advice: a careful, honest starting text that still wants a
// lawyer's read for each jurisdiction an app is sold in.

export function useLegal() {
  const config = useAppConfig();

  const facts = computed(() => {
    const legal = config.legal ?? {};
    return {
      app: config.name ?? 'this app',
      entity: legal.entity || null,
      contact: legal.contact || null,
      effective: legal.effective || null,
      jurisdiction: legal.jurisdiction || null,
      minimumAge: legal.minimumAge ?? 16,
      collects: legal.collects ?? [],
      sharing: legal.sharing ?? [],
      device: legal.device ?? [],
      processors: Object.values(legal.processors ?? {}).filter(p => p?.name),
      sections: legal.sections ?? {},
      disclaimer: config.aiDisclaimer ?? null,
      paid: (config.plans ?? []).some(p => (p.price ?? 0) > 0),
    };
  });

  const missing = computed(() =>
    ['entity', 'contact', 'effective', 'jurisdiction'].filter(key => !facts.value[key]));

  const privacy = computed(() => privacyPolicy(facts.value));
  const terms = computed(() => termsOfUse(facts.value));

  return { privacy, terms, missing, facts };
}

const who = f => f.entity ?? `the makers of ${f.app}`;
const reach = f => (f.contact ? `email ${f.contact}` : 'use the contact details in the app');
const usesAi = f => f.processors.some(p => p.ai);

function privacyPolicy(f) {
  const ai = f.processors.filter(p => p.ai);
  const sections = [
    {
      heading: 'What we collect',
      body: [
        'Your account: your email address, the name you give, and a password, which is stored only as a one-way hash we cannot read.',
        ...(f.collects.length ? ['What you create in the app, which is the point of it:', { list: f.collects }] : []),
        `Technical details: your time zone (so "today" starts at your midnight), a notification token if you turn notifications on, and the device and app version when something crashes.`,
        ...(f.paid ? ['Your subscription status and when it renews. Payment itself happens in the App Store, Google Play or our web checkout — we never see or store your card.'] : []),
      ],
    },
    {
      heading: 'How we use it',
      body: [
        `To run ${f.app} for you: to save what you write, show it back to you, and make the features that read it work. That is the only reason we hold it.`,
        { list: [
          'We do not sell your data, or share it for advertising.',
          'There are no ads, and no tracking across other apps or websites.',
          'We do not read your entries ourselves, except where you ask us to for support, or where the law requires it.',
        ] },
      ],
    },
    ...(ai.length ? [{
      heading: 'AI features',
      body: [
        `Some features use AI to respond to what you write. When you use one, the text it needs is sent to ${ai.map(p => p.name).join(' and ')} to produce the response, and the response is stored with your account.`,
        'AI providers process it on our behalf under commercial terms that do not allow them to train their models on it.',
        'AI can be wrong. Treat what it says as a perspective to weigh, not a fact or a professional opinion.',
      ],
    }] : []),
    {
      heading: 'Who else handles it',
      body: [
        ...(f.processors.length ? [
          'A small number of services run parts of the app for us. Each processes data only to provide its service:',
          { list: f.processors.map(p => `${p.name} — ${p.purpose}${p.url ? ` (${p.url})` : ''}`) },
        ] : []),
        ...f.sharing,
        'We may disclose information if the law requires it, or to protect someone from serious harm. If the app is ever sold or merged, your data would move only under this policy, and we would tell you first.',
      ],
    },
    ...(f.device.length ? [{ heading: 'On your device', body: f.device }] : []),
    {
      heading: 'Your choices and rights',
      body: [{ list: [
        'See and download everything we keep about you from Profile → Your Data.',
        'Delete your account from the same page. It removes your data from the app at once, permanently; routine backups that still contain it expire within 30 days.',
        'Edit or remove anything you have written, at any time.',
        'Turn notifications, and any device integration, off in Settings or in your device settings.',
        `Ask us to correct, restrict or explain how we handle your data — ${reach(f)}. Depending on where you live (for example under the GDPR, UK GDPR, PIPEDA or California law) you have these rights in law, and we honour them wherever you live.`,
      ] }],
    },
    {
      heading: 'How long we keep it',
      body: [
        'For as long as you have an account. When you delete it, your data is deleted with it. A record that a subscription existed may be kept where tax law requires.',
      ],
    },
    {
      heading: 'Security',
      body: [
        'Data travels encrypted, and is encrypted at rest. What you create can be read only by you — and, for anything you choose to share, the person you share it with. The database itself enforces that, not just the app. Access by the people who run the service is limited to what is needed to keep it running.',
      ],
    },
    {
      heading: 'Children',
      body: [`${f.app} is not meant for anyone under ${f.minimumAge}, and we do not knowingly collect their data. If you believe a child has an account, ${reach(f)} and we will delete it.`],
    },
    {
      heading: 'Where it is processed',
      body: ['Our providers may store and process data outside your country, including in the United States. Where the law requires it, transfers rely on safeguards such as standard contractual clauses.'],
    },
    ...(f.sections.privacy ?? []),
    {
      heading: 'Changes to this policy',
      body: ['If we change it, the date above changes. If a change matters to how your data is used, we will tell you in the app before it applies.'],
    },
    {
      heading: 'Contact',
      body: [`${f.app} is run by ${who(f)}. For anything about your data, ${reach(f)}.`],
    },
  ];
  return {
    title: 'Privacy Policy',
    effective: f.effective,
    intro: `This explains what ${f.app} collects, why, who helps us run it, and the control you have. The short version: what you write is yours, it is used only to run the app for you, and you can take it with you or delete it whenever you want.`,
    sections,
  };
}

function termsOfUse(f) {
  const sections = [
    {
      heading: 'Agreement',
      body: [`These terms are an agreement between you and ${who(f)} ("we"). By creating an account or using ${f.app}, you accept them and our Privacy Policy.`],
    },
    {
      heading: 'Who can use it',
      body: [`You must be at least ${f.minimumAge}. Keep your sign-in details to yourself; you are responsible for what happens under your account.`],
    },
    ...(f.disclaimer ? [{
      heading: 'Not professional care',
      body: [
        `${f.disclaimer} ${f.app} offers education and self-reflection; it does not diagnose, treat or give medical, psychological or legal advice.`,
        'If you are in crisis or at risk of harm, contact your local emergency number or a crisis line now. In the U.S. and Canada, call or text 988.',
      ],
    }] : []),
    ...(usesAi(f) ? [{
      heading: 'AI features',
      body: ['AI responses are generated, not written by a person, and can be wrong, incomplete or a poor fit for your situation. You decide what to do with them.'],
    }] : []),
    {
      heading: 'Your content',
      body: [
        `What you write stays yours. You give us permission to store, process and display it only so we can run ${f.app} for you — including sending it to the services named in the Privacy Policy when you use a feature that needs them. That permission ends when you delete the content or your account.`,
      ],
    },
    {
      heading: 'Our content',
      body: [`The courses, lessons, practices, audio and other material in ${f.app} are ours or licensed to us. You may use them for your own personal, non-commercial use; please don't copy, resell or redistribute them.`],
    },
    {
      heading: 'Acceptable use',
      body: [{ list: [
        'Don\'t use the app to harass, threaten or harm anyone, including anyone you are paired or connected with.',
        'Don\'t try to access another person\'s account or data, probe or disrupt the service, or get around its limits.',
        'Don\'t use it for anything unlawful.',
      ] }],
    },
    ...(f.paid ? [{
      heading: 'Subscriptions',
      body: [{ list: [
        'Paid plans are billed through the App Store, Google Play or our web checkout, to the account you buy with.',
        'A subscription renews automatically at the end of each period unless you cancel at least 24 hours before it ends. You keep what you paid for until the period ends.',
        'If a free trial is offered, you are charged when it ends unless you cancel before then.',
        'Cancel in your App Store or Google Play subscription settings, or from Manage subscription in the app for a web purchase. Deleting the app or your account does not cancel a store subscription.',
        'Refunds follow the policy of the store you paid through. We will tell you before a price change applies to you.',
        'Everything that teaches — the lessons, practices and daily rhythm — stays available on the free plan.',
      ] }],
    }] : []),
    {
      heading: 'Ending your use',
      body: [`You can stop at any time and delete your account from Profile → Your Data. We may suspend or close an account that breaks these terms or puts others at risk, and will tell you why unless the law or someone's safety prevents it.`],
    },
    {
      heading: 'Disclaimers',
      body: [`${f.app} is provided "as is". We work to keep it available and accurate, but we don't promise it will always be uninterrupted, error-free or right for your circumstances. Nothing in these terms limits rights you have under consumer law that cannot be limited.`],
    },
    {
      heading: 'Limitation of liability',
      body: ['To the extent the law allows, we are not liable for indirect or consequential losses, and our total liability to you is limited to what you paid us in the 12 months before the claim.'],
    },
    {
      heading: 'App Store terms',
      body: ['If you downloaded the app from Apple\'s App Store: these terms are between you and us, not Apple. Apple has no obligation to provide support or maintenance, and is not responsible for claims about the app — including product liability, legal compliance or intellectual-property claims. Apple and its subsidiaries are third-party beneficiaries of these terms and may enforce them. Your use must also follow the App Store\'s Usage Rules.'],
    },
    ...(f.jurisdiction ? [{
      heading: 'Governing law',
      body: [`These terms are governed by the laws of ${f.jurisdiction}, without limiting any consumer protections of the place you live.`],
    }] : []),
    ...(f.sections.terms ?? []),
    {
      heading: 'Changes',
      body: ['If we change these terms, the date above changes. For a significant change we will tell you in the app before it applies; continuing to use the app afterwards means you accept it.'],
    },
    {
      heading: 'Contact',
      body: [`Questions about these terms — ${reach(f)}.`],
    },
  ];
  return {
    title: 'Terms of Use',
    effective: f.effective,
    intro: `The agreement for using ${f.app}, in plain language.`,
    sections,
  };
}
