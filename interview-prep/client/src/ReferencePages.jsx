const pageData = {
  Roadmap: {
    eyebrow: 'ENGINEERING ROADMAP', title: 'Full-stack backend engineering roadmap',
    intro: 'A reference map from programming foundations to designing, shipping and operating reliable backend systems.',
    groups: [
      ['Programming foundations', 'Python syntax, data types, collections, functions, OOP, exceptions, modules, typing, memory and concurrency.'],
      ['Problem solving', 'Complexity analysis, arrays, hashing, strings, linked lists, stacks, queues, trees, heaps, graphs, greedy algorithms and dynamic programming.'],
      ['Backend engineering', 'HTTP, REST, FastAPI, Flask, validation, authentication, authorization, async I/O, SQLAlchemy and API design.'],
      ['Data platforms', 'SQL, PostgreSQL, query planning, indexes, transactions, MongoDB, Redis, data modelling and ETL pipelines.'],
      ['Distributed architecture', 'Microservices, service boundaries, messaging, Kafka, consistency, replication, idempotency, Saga, CQRS and resilience.'],
      ['Cloud and delivery', 'AWS, Docker, CI/CD, Terraform, Linux, security, testing, observability, incident response and production operations.']
    ]
  },
  'Python core lab': {
    eyebrow: 'PYTHON LANGUAGE REFERENCE', title: 'Python core lab',
    intro: 'A practical index of Python language features, built-in collections, methods and runtime behavior.',
    groups: [
      ['Numbers and strings', 'int, float, complex, bool, str, bytes, formatting, slicing, encoding and common string methods: lower, upper, strip, split, join, replace, find, startswith and endswith.'],
      ['Lists and tuples', 'List operations: append, extend, insert, remove, pop, clear, index, count, sort, reverse and copy. Tuple creation, packing, unpacking, immutability, count and index.'],
      ['Sets and dictionaries', 'Set methods: add, update, remove, discard, pop, union, intersection, difference and symmetric_difference. Dict methods: get, keys, values, items, update, setdefault, pop, popitem and fromkeys.'],
      ['Functions and objects', 'Positional-only and keyword-only arguments, *args, **kwargs, scope, closures, decorators, classes, inheritance, composition, properties, dataclasses and special methods.'],
      ['Python runtime', 'Iterables, iterators, generators, context managers, exceptions, imports, virtual environments, garbage collection, shallow/deep copy, GIL, threads, processes and asyncio.'],
      ['Professional Python', 'Type hints, Protocol, generics, pytest, packaging, logging, profiling, memory optimization, clean architecture and reusable modules.']
    ]
  },
  Complexity: {
    eyebrow: 'ALGORITHM ANALYSIS', title: 'Time and space complexity reference',
    intro: 'Understand how an algorithm scales before selecting a data structure or implementation.',
    groups: [
      ['Common growth rates', 'O(1) constant, O(log n) logarithmic, O(n) linear, O(n log n) linearithmic, O(n²) quadratic, O(2ⁿ) exponential and O(n!) factorial.'],
      ['Data structure operations', 'Compare lookup, insertion, deletion, traversal and access for arrays, dynamic arrays, linked lists, hash tables, stacks, queues, heaps, balanced trees and graphs.'],
      ['Algorithm patterns', 'Binary search O(log n), sorting commonly O(n log n), BFS/DFS O(V + E), hash-based lookup average O(1), and nested iteration often O(n²).'],
      ['Space analysis', 'Count auxiliary arrays, recursion stack depth, hash maps, graph adjacency structures, copied values and retained objects. Distinguish input space from auxiliary space.'],
      ['Interview method', 'State input size, define the dominant operation, count loop iterations, analyze nested and sequential loops, include recursion and explain best, average and worst cases.']
    ]
  },
  'All-in-one library': {
    eyebrow: 'COMPLETE KNOWLEDGE BASE', title: 'All-in-one engineering library',
    intro: 'A consolidated index of the core technologies used to build, scale, secure and operate Python backend platforms.',
    groups: [
      ['Python and DSA', 'Language fundamentals, collections, algorithms, typing, OOP, concurrency, testing and performance.'],
      ['API and persistence', 'FastAPI, Flask, REST, Pydantic, SQLAlchemy, PostgreSQL, SQL tuning, MongoDB, Redis and data migrations.'],
      ['Architecture and messaging', 'Microservices, distributed systems, Kafka, event-driven design, API gateways, Saga, outbox, CQRS and caching.'],
      ['Cloud and infrastructure', 'AWS IAM, S3, Lambda, EC2, RDS, SQS, SNS, Step Functions, API Gateway, CloudWatch, Docker and Terraform.'],
      ['Engineering excellence', 'Pytest, integration and contract testing, OWASP, OAuth2, JWT, observability, OpenTelemetry, CI/CD and SRE practices.']
    ]
  },
  'Classic workspace': {
    eyebrow: 'WORKSPACE GUIDE', title: 'Classic PrepStack workspace',
    intro: 'The original learning workflow is retained as a React page. Use the current workspace navigation to reach each capability.',
    groups: [
      ['Dashboard', 'Track learning progress, see available tracks and jump into a topic.'],
      ['Curriculum', 'Search the concept library, filter by technology and open reference articles.'],
      ['Code lab', 'Practice coding exercises, inspect starter code and copy reference solutions.'],
      ['Questions', 'Review interview questions and explanations, then mark them as reviewed.'],
      ['Study plan', 'Browse the original day-by-day learning schedule.'],
      ['Progress', 'Review completed lessons, challenges and questions. Progress and notes sync through the FastAPI service when configured.']
    ]
  }
}

export default function ReferencePages({ page, onOpenCurriculum, onToggle, done = {} }) {
  const data = pageData[page]
  if (!data) return null
  return <section className="page-content">
    <div className="page-intro"><span className="eyebrow">{data.eyebrow}</span><h2>{data.title}</h2><p>{data.intro}</p></div>
    <div className="reference-page-grid">
      {data.groups.map(([title, description], index) => {
        const id = 'ref:' + page.toLowerCase().replaceAll(' ', '-') + ':' + index
        return <article className="reference-page-card" key={title}>
          <div className="exercise-meta"><span>SECTION {String(index + 1).padStart(2, '0')}</span><span>{done[id] ? 'Completed' : 'Reference'}</span></div>
          <h3>{title}</h3><p>{description}</p>
          <div className="reference-page-actions">
            <button className="text-button" onClick={() => onToggle(id)}>{done[id] ? '✓ Completed' : 'Mark reviewed'}</button>
            <button className="text-button" onClick={onOpenCurriculum}>Explore curriculum →</button>
          </div>
        </article>
      })}
    </div>
  </section>
}
