// get the ninja-keys element
const ninja = document.querySelector('ninja-keys');

// add the home and posts menu items
ninja.data = [{
    id: "nav-about",
    title: "about",
    section: "Navigation",
    handler: () => {
      window.location.href = "/";
    },
  },{id: "nav-cv",
          title: "cv",
          description: "",
          section: "Navigation",
          handler: () => {
            window.location.href = "/cv/";
          },
        },{id: "nav-publications",
          title: "publications",
          description: "publications by categories in reversed chronological order.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/publications/";
          },
        },{id: "nav-projects",
          title: "projects",
          description: "A garden for some projects of mine 🍁.",
          section: "Navigation",
          handler: () => {
            window.location.href = "/projects/";
          },
        },{id: "projects-project-canary",
          title: 'project canary',
          description: "Collecting TTPs and behavioural fingerprints from a bunch of AI agents interfacing with vulnerable web apps, and mapping them onto the MITRE ATT&amp;CK matrix.",
          section: "Projects",handler: () => {
              window.location.href = "/projects/canary/";
            },},{id: "projects-film",
          title: 'film',
          description: "I&#39;ve taken my film camera on a few trips now, here are some that I&#39;m particularly fond of.",
          section: "Projects",handler: () => {
              window.location.href = "/projects/craft/";
            },},{id: "projects-fuzzing-harness-generator-for-patch-completeness",
          title: 'fuzzing harness generator for patch completeness',
          description: "Automatically generating fuzzing harnesses conditioned on the root cause of a vulnerability to surface sibling bugs in overfitting patches, and building better fuzzing metrics!",
          section: "Projects",handler: () => {
              window.location.href = "/projects/fuzzing-harness/";
            },},{id: "projects-implementing-pipps-on-smartphone-robots",
          title: 'implementing PIPPS on smartphone robots',
          description: "Implementing PIPPS, a novel RL algorithm, on real-world experiments. My project during my internship at the Neural Computation Unit, Okinawa Institute of Science and Technology, supervised by Prof. Kenji Doya (July ~ September 2021).",
          section: "Projects",handler: () => {
              window.location.href = "/projects/pipps/";
            },},{id: "projects-where-do-reasoning-models-refuse",
          title: 'where do reasoning models refuse?',
          description: "Investigating where safety decisions are made in reasoning models, through statistical and mechanistic techniques, uncovering interesting differences in reasoning patterns. First place for best fellowship presentation at SPAR 2025, research published in ICML 2025 R2-FM and ICML 2026 Mech Interp Workshops.",
          section: "Projects",handler: () => {
              window.location.href = "/projects/reasoning-refusal/";
            },},{id: "projects-playbooks-for-ai-red-and-blue-teaming",
          title: 'playbooks for AI red and blue teaming',
          description: "Summarising the playbooks for AI red and blue teaming developed with my team at The Alan Turing Institute and collaborators from The MITRE Corporation.",
          section: "Projects",handler: () => {
              window.location.href = "/projects/red-blue/";
            },},{id: "projects-who-let-the-bots-out-hardening-agent-sandboxes",
          title: 'who let the bots out? hardening agent sandboxes',
          description: "How we red-teamed sandboxes using agent swarms, selected as a spotlight talk at MATS Autumn 2026 Symposium. Our swarms of eight GPT-6 Sol agents escaped four current-release sandboxes in under ten hours each; vulnerabilities are under coordinated disclosure.",
          section: "Projects",handler: () => {
              window.location.href = "/projects/swarm-dashboard/";
            },},{
        id: 'social-email',
        title: 'email',
        section: 'Socials',
        handler: () => {
          window.open("mailto:%6B%79%32%39%35 [%61%74] %63%61%6E%74%61%62 [%64%6F%74] %61%63 [%64%6F%74] %75%6B", "_blank");
        },
      },{
        id: 'social-github',
        title: 'GitHub',
        section: 'Socials',
        handler: () => {
          window.open("https://github.com/kureha-yamaguchi", "_blank");
        },
      },{
        id: 'social-linkedin',
        title: 'LinkedIn',
        section: 'Socials',
        handler: () => {
          window.open("https://www.linkedin.com/in/kureha-yamaguchi", "_blank");
        },
      },{
        id: 'social-orcid',
        title: 'ORCID',
        section: 'Socials',
        handler: () => {
          window.open("https://orcid.org/0009-0001-4365-5598", "_blank");
        },
      },{
        id: 'social-scholar',
        title: 'Google Scholar',
        section: 'Socials',
        handler: () => {
          window.open("https://scholar.google.com/citations?user=Y_uCdcYAAAAJ", "_blank");
        },
      },{
      id: 'light-theme',
      title: 'Change theme to light',
      description: 'Change the theme of the site to Light',
      section: 'Theme',
      handler: () => {
        setThemeSetting("light");
      },
    },
    {
      id: 'dark-theme',
      title: 'Change theme to dark',
      description: 'Change the theme of the site to Dark',
      section: 'Theme',
      handler: () => {
        setThemeSetting("dark");
      },
    },
    {
      id: 'system-theme',
      title: 'Use system default theme',
      description: 'Change the theme of the site to System Default',
      section: 'Theme',
      handler: () => {
        setThemeSetting("system");
      },
    },];
