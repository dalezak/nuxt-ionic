export default defineAppConfig({
  name: "Ionic",
  description: "Nuxt Ionic",
  theme: "default",
  dark: false,
  // Copy for the `/your-data` page (export + delete account). Each is optional:
  // null falls back to a neutral default naming `name` above. Apps override the
  // lines where their data needs naming — e.g. an app that stores notes about
  // someone's kids should say so in the delete description.
  yourData: {
    lede: null,
    exportDescription: null,
    deleteDescription: null,
    deleteConfirm: null,
  },
  // Facts for the Privacy Policy and Terms of Use (useLegal → /privacy,
  // /terms, the legal modal). The TEXT is the layer's; these are the facts
  // only the app knows. Layers add the outside services they send data to
  // under `processors.<key>` = { name, purpose, url, ai? } in their own
  // app.config, so each app's policy lists exactly the services its layers
  // use. See use-legal.js for every field.
  legal: {
    entity: null,
    contact: null,
    effective: null,
    jurisdiction: null,
    minimumAge: 16,
    collects: [],
    sharing: [],
    device: [],
    processors: {},
    sections: { privacy: [], terms: [] },
  },
  tabs: [
    // {
    //   name: "login",
    //   label: "Login",
    //   path: "/login",
    //   icon: "key",
    //   public: true
    // }
  ]
})