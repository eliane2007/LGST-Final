// NIST Cybersecurity Framework 2.0 — Govern (GV) function.
// Six categories with representative sub-controls phrased as self-assessment questions.
// Source reference: NIST CSF 2.0 (Feb 2024), "GOVERN" function.

const FRAMEWORK = {
  name: "NIST CSF 2.0 — Govern Function",
  tiers: [
    { value: 0, label: "Not Performed", description: "No evidence of the practice." },
    { value: 1, label: "Ad Hoc",        description: "Performed informally, inconsistent across the org." },
    { value: 2, label: "Repeatable",    description: "Documented process, applied consistently." },
    { value: 3, label: "Defined",       description: "Integrated with risk management and business context." },
    { value: 4, label: "Managed",       description: "Measured, reviewed, and continuously improved." }
  ],
  categories: [
    {
      id: "GV.OC",
      name: "Organizational Context",
      intent: "The circumstances — mission, stakeholders, legal/regulatory, and contractual — surrounding cybersecurity decisions are understood.",
      controls: [
        { id: "GV.OC-01", q: "The organizational mission is understood and informs cybersecurity risk management." },
        { id: "GV.OC-02", q: "Internal and external stakeholders are identified, and their needs and expectations regarding cybersecurity are understood." },
        { id: "GV.OC-03", q: "Legal, regulatory, and contractual requirements — including privacy and civil liberties obligations — are managed." },
        { id: "GV.OC-04", q: "Critical objectives, capabilities, and services that stakeholders depend on are identified and communicated." },
        { id: "GV.OC-05", q: "Outcomes, capabilities, and services that the organization depends on are determined and communicated." }
      ]
    },
    {
      id: "GV.RM",
      name: "Risk Management Strategy",
      intent: "The organization's priorities, constraints, risk tolerance, and assumptions are established, communicated, and used to support operational risk decisions.",
      controls: [
        { id: "GV.RM-01", q: "Risk management objectives are established and agreed to by organizational stakeholders." },
        { id: "GV.RM-02", q: "Risk appetite and risk tolerance statements are established, communicated, and maintained." },
        { id: "GV.RM-03", q: "Cybersecurity risk management activities and outcomes are included in enterprise risk management processes." },
        { id: "GV.RM-04", q: "Strategic direction describes appropriate risk response options (accept, mitigate, transfer, avoid)." },
        { id: "GV.RM-05", q: "Lines of communication across the organization are established for cybersecurity risk, including from suppliers and third parties." },
        { id: "GV.RM-06", q: "A standardized method for calculating, documenting, categorizing, and prioritizing cybersecurity risk is established and communicated." },
        { id: "GV.RM-07", q: "Strategic opportunities (i.e., positive risks) are characterized and included in risk discussions." }
      ]
    },
    {
      id: "GV.RR",
      name: "Roles, Responsibilities, and Authorities",
      intent: "Cybersecurity roles, responsibilities, and authorities are established, communicated, understood, and enforced to foster accountability.",
      controls: [
        { id: "GV.RR-01", q: "Organizational leadership is accountable for cybersecurity risk and fosters a culture that is risk-aware, ethical, and continually improving." },
        { id: "GV.RR-02", q: "Roles, responsibilities, and authorities related to cybersecurity risk management are established, communicated, and enforced." },
        { id: "GV.RR-03", q: "Adequate resources (people, funding, tooling) are allocated commensurate with cybersecurity risk strategy, roles, and policies." },
        { id: "GV.RR-04", q: "Cybersecurity is included in human resources practices (e.g., screening, onboarding, offboarding, performance)." }
      ]
    },
    {
      id: "GV.PO",
      name: "Policy",
      intent: "Organizational cybersecurity policy is established, communicated, and enforced.",
      controls: [
        { id: "GV.PO-01", q: "A policy for managing cybersecurity risks is established based on organizational context, strategy, and priorities." },
        { id: "GV.PO-02", q: "Policy for managing cybersecurity risks is reviewed, updated, communicated, and enforced to reflect changes in requirements, threats, technology, and mission." }
      ]
    },
    {
      id: "GV.OV",
      name: "Oversight",
      intent: "Results of organization-wide cybersecurity risk management activities and performance are used to inform, improve, and adjust the strategy.",
      controls: [
        { id: "GV.OV-01", q: "Cybersecurity risk management strategy outcomes are reviewed to inform and adjust strategy and direction." },
        { id: "GV.OV-02", q: "The cybersecurity risk management strategy is reviewed and adjusted to ensure coverage of organizational requirements and risks." },
        { id: "GV.OV-03", q: "Organizational cybersecurity risk management performance is evaluated and reviewed for adjustments needed." }
      ]
    },
    {
      id: "GV.SC",
      name: "Cybersecurity Supply Chain Risk Management",
      intent: "Cyber supply chain risk management processes are identified, established, managed, monitored, and improved by stakeholders.",
      controls: [
        { id: "GV.SC-01", q: "A cybersecurity supply chain risk management program, strategy, objectives, policies, and processes are established and agreed to by stakeholders." },
        { id: "GV.SC-02", q: "Cybersecurity roles and responsibilities for suppliers, customers, and partners are established, communicated, and coordinated." },
        { id: "GV.SC-03", q: "Cybersecurity supply chain risk management is integrated into cybersecurity and enterprise risk management, risk assessment, and improvement processes." },
        { id: "GV.SC-04", q: "Suppliers are known and prioritized by criticality." },
        { id: "GV.SC-05", q: "Requirements to address cybersecurity risks in supply chains are established, prioritized, and integrated into contracts and other agreements with suppliers and other third parties." },
        { id: "GV.SC-06", q: "Planning and due diligence are performed to reduce risks before entering into formal supplier or other third-party relationships." },
        { id: "GV.SC-07", q: "Risks posed by a supplier, their products and services, and other third parties are understood, recorded, prioritized, assessed, responded to, and monitored over the course of the relationship." },
        { id: "GV.SC-08", q: "Relevant suppliers and other third parties are included in incident planning, response, and recovery activities." },
        { id: "GV.SC-09", q: "Supply chain security practices are integrated into cybersecurity and enterprise risk management programs, and their performance is monitored throughout the technology product and service lifecycle." },
        { id: "GV.SC-10", q: "Cybersecurity supply chain risk management plans include provisions for activities that occur after the conclusion of a partnership or service agreement." }
      ]
    }
  ]
};

// Recommendation library — keyed by category id + tier band.
// Keeps advice actionable rather than tautological.
const RECOMMENDATIONS = {
  "GV.OC": {
    low:  "Run a one-page mission / stakeholder / obligations mapping workshop. Identify the top 10 laws, regulations, and contractual security clauses you must satisfy and assign an owner to each.",
    mid:  "Formalize the stakeholder register and obligations inventory into a living document reviewed quarterly by a named owner. Tie each obligation to an internal control.",
    high: "Integrate context reviews into strategic planning cycles (annually) and link changes to downstream control updates automatically."
  },
  "GV.RM": {
    low:  "Publish a short risk appetite statement approved by executive leadership, even if qualitative. Without it, every downstream decision re-litigates first principles.",
    mid:  "Standardize a single risk scoring model (likelihood × impact) and require its use across cyber, privacy, and third-party risk. Track top risks in an executive-visible register.",
    high: "Calibrate your scoring model with historical loss data, add quantitative (e.g., FAIR) analysis for top risks, and report risk posture trends to the board."
  },
  "GV.RR": {
    low:  "Publish a RACI for the top 15 cybersecurity decisions (access approvals, exceptions, incident calls). Ambiguity here is the single biggest cause of stalled response.",
    mid:  "Add cybersecurity objectives to leadership performance reviews. Confirm the CISO (or equivalent) has a documented reporting line with authority to halt risky changes.",
    high: "Tie resourcing decisions to documented risk reduction. Publish an annual cyber accountability report alongside financial reporting."
  },
  "GV.PO": {
    low:  "Adopt a single, short cybersecurity policy (5–10 pages) approved by leadership. Avoid copy-pasted templates — align it to your context and obligations.",
    mid:  "Establish an annual policy review cycle with a formal exception process. Track exceptions and expiry dates.",
    high: "Automate policy-to-control mappings so policy changes propagate to technical standards and measurement."
  },
  "GV.OV": {
    low:  "Stand up a monthly security review with a fixed agenda: top risks, incidents, exceptions, key metrics. Document decisions.",
    mid:  "Define 5–8 governance KPIs (e.g., % exceptions overdue, % critical assets covered) and report them to executives quarterly.",
    high: "Benchmark metrics externally (peers, ISACs) and use variance to adjust the strategy. Tie oversight outputs to budget decisions."
  },
  "GV.SC": {
    low:  "Build a tiered supplier inventory. You cannot govern what you cannot see — start with all suppliers that touch regulated data or production systems.",
    mid:  "Standardize contract language for security, incident notification, and right-to-audit clauses. Require due diligence proportional to supplier tier before onboarding.",
    high: "Include critical suppliers in tabletop exercises, monitor their posture continuously (attestations, telemetry), and plan formally for off-boarding and data destruction."
  }
};

const SECTOR_NOTES = {
  healthcare: "Healthcare note: map obligations against HIPAA Security Rule, HHS 405(d) HICP, and state breach laws. Supplier governance (GV.SC) is often the weakest link — medical device vendors and BA agreements deserve extra attention.",
  financial:  "Financial services note: align governance outputs with FFIEC CAT / GLBA Safeguards / NYDFS Part 500 / DORA where applicable. Board-level oversight (GV.OV) is typically required, not optional.",
  public:     "Public sector note: ensure Authorization to Operate (ATO) boundaries and system-of-record definitions flow into GV.OC and GV.RR. FISMA / FedRAMP Low/Mod baselines are a useful cross-reference.",
  critical:   "Critical infrastructure note: incorporate sector-specific guidance (e.g., TSA Security Directives, NERC CIP, CISA Performance Goals). Incident reporting timelines (CIRCIA) should be embedded in GV.OV.",
  tech:       "SaaS / tech note: map GV.SC to your sub-processor program and customer security addenda. Product security ownership should be reflected in GV.RR alongside enterprise IT.",
  generic:    ""
};
