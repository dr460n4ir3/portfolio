function Bio() {
  return (
    <div className="p-4 max-w-3xl mx-auto">
      <h1 className="text-4xl font-bold">Stephen McNeilly</h1>
      <p className="text-brand font-bold">AI Solutions and Integrations Engineer · Washington, DC</p>

      <p className="mt-4">
        I design and build internal tools, API integrations, and governed AI systems, and I work
        directly with the people who use them.
      </p>
      <p className="mt-4">
        At PowerSchool I own Tier 2 integration escalations for large US school districts, and I
        built the production REST client my team uses in place of Postman.
      </p>
      <p className="mt-4">
        In 2019 I founded Dragonfire Labs, a consultancy that helps small businesses, marketing
        teams and B2B SaaS companies put AI to work responsibly. I advise on AI integration and
        build governance frameworks, and I deliver REST APIs, databases and websites. I lead a
        small team of contractors and take each project from discovery through deployment and
        handoff.
      </p>

      <h2 className="text-2xl font-bold mt-6">Projects</h2>
      <ul className="list-disc ml-6 mt-2">
        <li>
          <a href="https://cullrix.com" className="underline">CullRix</a>: a governed AI runtime
          written in Rust, where every model call passes a policy check and is recorded in a
          tamper-evident audit ledger.
        </li>
        <li>
          Utopia (in development): a game engine in Rust built around reusable game mechanics that
          creators combine through natural-language chat.
        </li>
        <li>
          REST API client: a Postman replacement with OAuth 1.0 and 2.0, bulk requests from CSV,
          and 150+ automated tests. Used in production by my team at PowerSchool.
        </li>
        <li>
          This site: React, Express, TypeScript and PostgreSQL on AWS EC2.
        </li>
      </ul>

      <h2 className="text-2xl font-bold mt-6">Skills</h2>
      <ul className="list-disc ml-6 mt-2">
        <li>Integrations: REST APIs, OAuth, LTI 1.3, OneRoster, SIS integrations</li>
        <li>AI systems: LLM APIs, RAG, agent workflows, MCP servers, local LLMs</li>
        <li>Languages and data: Python, SQL, TypeScript, Rust, PostgreSQL, MySQL</li>
        <li>Web and delivery: React, Next.js, Node.js, Express, AWS EC2, GitHub Actions</li>
      </ul>

      <p className="mt-6">
        <a href="https://github.com/Dr460n4ir3" className="underline">GitHub</a>
      </p>
    </div>
  )
}

export default Bio
