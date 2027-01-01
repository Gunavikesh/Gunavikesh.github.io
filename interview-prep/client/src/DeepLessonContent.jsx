import React from 'react'

const references = [
  {
    match: /\blists?\b|list methods|dynamic array/i,
    title: 'Python list — complete reference',
    intro: 'A list is an ordered, mutable, heterogeneous sequence. It stores references to Python objects, supports indexed access and slicing, and grows dynamically. Use it when order matters and the collection must change.',
    mental: 'A list is a resizable array of object references. The list owns a contiguous array of pointers; the referenced objects may live elsewhere in memory. Resizing can allocate a larger pointer array and copy references, but it does not normally copy the objects themselves.',
    syntax: 'items = [10, 20, 30]\nitems.append(40)\nitems[1] = 25\nsubset = items[1:3]',
    operations: [
      ['append(x)', 'Add x as one element at the end. Mutates the list; returns None.', 'Amortized O(1); occasional resize O(n).'],
      ['extend(iterable)', 'Append each element from an iterable. A string contributes individual characters.', 'O(k), where k is the number of added elements.'],
      ['insert(i, x)', 'Insert x before index i. Existing elements at and after i shift right.', 'O(n).'],
      ['remove(x)', 'Remove the first element equal to x. Raises ValueError when absent.', 'O(n) search plus shifting.'],
      ['pop([i])', 'Remove and return item at i; default is the last item. Raises IndexError if empty.', 'O(1) at end; O(n) near front.'],
      ['clear()', 'Remove all elements in place. Existing aliases observe the empty list.', 'O(n) to release references.'],
      ['index(x[, start[, end]])', 'Return the first matching index. Raises ValueError if not found.', 'O(n).'],
      ['count(x)', 'Count values equal to x.', 'O(n).'],
      ['sort(key=None, reverse=False)', 'Sort in place; stable; returns None. key is called once per element.', 'O(n log n) worst case; adaptive on existing order.'],
      ['reverse()', 'Reverse the list in place; returns None.', 'O(n).'],
      ['copy()', 'Create a shallow copy of the outer list.', 'O(n). Nested mutable objects remain shared.']
    ],
    examples: [
      ['append versus extend', 'a = [1, 2]\na.append([3, 4])\nprint(a)  # [1, 2, [3, 4]]\nb = [1, 2]\nb.extend([3, 4])\nprint(b)  # [1, 2, 3, 4]', 'append adds one object; extend consumes an iterable and adds its members.'],
      ['Safe removal while iterating', 'values = [1, 2, 3, 4, 5]\nvalues = [value for value in values if value % 2]\nprint(values)  # [1, 3, 5]', 'Build a new filtered list rather than mutating the same list while iterating over it.'],
      ['Shallow copy trap', 'matrix = [[1], [2]]\nshallow = matrix.copy()\nshallow[0].append(99)\nprint(matrix)  # [[1, 99], [2]]', 'copy() duplicates only the outer container. Use copy.deepcopy only when recursive copying is truly required.']
    ],
    production: 'Use lists for ordered request batches, validation errors, API response items, bounded in-memory work queues and transformation pipelines. For large datasets, stream rows or use a generator rather than loading everything into a list. For frequent membership checks, pair the list with a set or use a dictionary keyed by a stable identifier.',
    pitfalls: ['append(generator) stores the generator object; extend(generator) consumes it.', 'sort() and reverse() mutate and return None—do not assign the result back to the list.', 'Removing elements during a for loop can skip elements because indices shift.', 'A list used as a default argument is shared between calls.', 'A shallow copy does not isolate nested dictionaries or lists.', 'Repeated front insertions/deletions are expensive; consider collections.deque.'],
    tests: 'Test empty and one-element lists; duplicate values; missing remove/index targets; negative and out-of-range indexes; generators passed to extend; stable sort ties; nested mutable values; and alias behavior.',
    questions: [['What is the difference between append and extend?', 'append stores its argument as one element. extend iterates over its argument and appends each yielded element.'], ['Why is list append amortized O(1)?', 'Dynamic arrays over-allocate capacity. Most appends write one pointer; occasional growth allocates a larger array and copies n references, so the occasional O(n) resize is spread over many appends.'], ['Why is pop(0) slower than pop()?', 'Removing the first item shifts all remaining references left. Removing the final item does not require shifting.'], ['Does list.copy create a deep copy?', 'No. It creates a shallow outer copy. Nested objects remain shared.']]
  },
  {
    match: /\btuples?\b/i,
    title: 'Python tuple — complete reference',
    intro: 'A tuple is an ordered sequence whose length and element references cannot be reassigned after construction. Tuples are useful for fixed records, multiple return values and hashable composite keys when every contained value is hashable.',
    mental: 'Tuple immutability is shallow: the tuple cannot replace an element, but a mutable object stored inside it can still change. A one-element tuple requires a trailing comma.',
    syntax: 'point = (10, 20)\nsingle = (10,)\nx, y = point\nrecord = ("SKU-1", 4, True)',
    operations: [
      ['count(x)', 'Count equal values.', 'O(n).'],
      ['index(x[, start[, end]])', 'Find the first equal value or raise ValueError.', 'O(n).'],
      ['Packing', 'Comma-separated expressions form a tuple: point = x, y.', 'O(1) to bind references.'],
      ['Unpacking', 'Bind tuple elements to names; starred target captures remaining values.', 'O(n) for starred collection.'],
      ['Concatenation (+)', 'Create a new tuple containing both sequences.', 'O(n + m).'],
      ['Repetition (*)', 'Create a new tuple with repeated references.', 'O(k × n).'],
      ['Slicing', 'Create a new tuple containing selected references.', 'O(k) for k selected elements.']
    ],
    examples: [['Unpacking with a remainder', 'first, *middle, last = (10, 20, 30, 40)\nprint(first, middle, last)', 'The starred target is always a list.'], ['Composite dictionary key', 'prices = {("IN", "standard"): 50, ("US", "express"): 200}\nprint(prices[("IN", "standard")])', 'Every component of a tuple key must be hashable.']],
    production: 'Use tuples for immutable result rows, coordinates, fixed configuration values and return values with a stable shape. Prefer a dataclass or Pydantic model when fields need names, validation, defaults or schema evolution.',
    pitfalls: ['(5) is an integer; (5,) is a tuple.', 'A tuple containing a list is not safely hashable.', 'Immutability does not recursively freeze nested values.', 'Long positional tuples are hard to maintain when field order is not obvious.'],
    tests: 'Test unpacking arity, starred unpacking, nested mutable members, hashability and use as dictionary keys.',
    questions: [['List versus tuple?', 'Lists are mutable and suited to changing collections. Tuples are fixed sequences and communicate record-like or immutable intent.'], ['Can a tuple contain a list?', 'Yes, but the list can mutate. The tuple itself remains unchanged, and the tuple is not hashable in that case.']]
  },
  {
    match: /\bdictionaries\b|\bdict\b|hash map|hash table/i,
    title: 'Python dictionary — complete reference',
    intro: 'A dict maps unique hashable keys to values. It preserves insertion order, supports average-case constant-time lookup and is the standard tool for indexing records by an identifier.',
    mental: 'Dictionaries use a hash table. Python hashes a key, probes the table and confirms equality when hashes collide. Equal keys must have equal hashes. Keys must not change their hash/equality behavior while stored.',
    syntax: 'stock = {"SKU-1": 12, "SKU-2": 0}\nquantity = stock.get("SKU-3", 0)\nstock["SKU-3"] = 8',
    operations: [
      ['get(key[, default])', 'Return value or default without raising KeyError.', 'Average O(1).'],
      ['keys() / values() / items()', 'Return dynamic view objects reflecting dictionary changes.', 'O(1) to create view; O(n) to traverse.'],
      ['update(other, **kwargs)', 'Merge key/value pairs; later values overwrite earlier ones.', 'O(k) average for k incoming pairs.'],
      ['setdefault(key[, default])', 'Return existing value or insert and return default.', 'Average O(1).'],
      ['pop(key[, default])', 'Remove and return key value; raises KeyError unless default supplied.', 'Average O(1).'],
      ['popitem()', 'Remove and return the most recently inserted pair (LIFO).', 'Average O(1).'],
      ['clear()', 'Remove all entries in place.', 'O(n) to release references.'],
      ['copy()', 'Shallow copy of mapping.', 'O(n).'],
      ['fromkeys(iterable, value=None)', 'Create a dictionary with keys mapped to the same value object.', 'O(n); beware shared mutable value.']
    ],
    examples: [['Count records', 'from collections import Counter\ncounts = Counter(["A", "B", "A"])\nprint(counts["A"])  # 2', 'Counter is specialized for frequency counting and supports most_common.'], ['Group rows by customer', 'orders = [("c1", 10), ("c2", 5), ("c1", 7)]\ngroups = {}\nfor customer, amount in orders:\n    groups.setdefault(customer, []).append(amount)\nprint(groups)', 'For complex grouping, collections.defaultdict(list) can make intent clearer.']],
    production: 'Build an in-memory lookup from SKU to stock, user ID to authorization context, status to handler, or external code to normalized value. For data larger than memory or shared across workers, use a database/cache rather than a process-local dict.',
    pitfalls: ['dict.fromkeys(keys, []) shares the same list for every key.', 'A missing key and a key mapped to None are different states; use key in mapping when that distinction matters.', 'Views are live, not snapshots; mutating a dict during iteration can raise RuntimeError.', 'Untrusted user-controlled keys can create memory pressure; validate payload size and cardinality.'],
    tests: 'Test missing versus None-valued keys, collisions through custom key classes, overwrite behavior, mutation during iteration, nested shallow copies and large cardinality.',
    questions: [['What is the average and worst-case lookup complexity?', 'Average O(1), with collision-heavy worst cases potentially O(n). Python uses hashing and probing to make typical lookups constant time.'], ['Why must dictionary keys be hashable?', 'The dictionary uses a stable hash to locate a slot. A mutable key whose hash changes could become unreachable in the table.'], ['What does setdefault do?', 'It returns the existing value or inserts the supplied default when the key is absent.']]
  },
  {
    match: /\bsets?\b|set operations|frozenset/i,
    title: 'Python set and frozenset — complete reference',
    intro: 'A set is an unordered collection of distinct hashable values. It is designed for uniqueness, membership tests and mathematical set operations. frozenset provides the immutable variant.',
    mental: 'Sets use hashing, like dictionaries. Membership and insertion are average O(1), while iteration order is not a contract and should not be used as business ordering.',
    syntax: 'requested = {"A", "B", "B"}\nknown = {"A", "C"}\nmissing = requested - known\nprint(missing)',
    operations: [
      ['add(x)', 'Insert one element.', 'Average O(1).'],
      ['update(iterable)', 'Insert all values from one or more iterables.', 'Average O(k).'],
      ['remove(x)', 'Remove value or raise KeyError.', 'Average O(1).'],
      ['discard(x)', 'Remove value if present; no error if absent.', 'Average O(1).'],
      ['pop()', 'Remove and return an arbitrary element; raises KeyError when empty.', 'Average O(1).'],
      ['union(other) / |', 'Return all distinct elements from both sets.', 'O(n + m) expected.'],
      ['intersection(other) / &', 'Return elements common to both.', 'Typically O(min(n,m)) membership checks.'],
      ['difference(other) / -', 'Return elements in left but not right.', 'O(n) expected.'],
      ['symmetric_difference(other) / ^', 'Return elements in exactly one set.', 'O(n + m) expected.'],
      ['issubset / issuperset / isdisjoint', 'Test set relationships.', 'Expected O(n) or better depending on sizes.']
    ],
    examples: [['Find unknown codes', 'feed = {"A", "B", "X"}\nmaster = {"A", "B", "C"}\nprint(feed - master)  # {"X"}\nprint(master - feed)  # {"C"}', 'Set comparison finds missing and unexpected codes without nested loops.'], ['Preserve order while deduplicating', 'values = ["A", "B", "A", "C"]\nunique_in_order = list(dict.fromkeys(values))', 'A set alone loses the original sequence.']],
    production: 'Use sets for duplicate detection, permission intersections, feature-flag membership, changed-record comparison and validating a batch against a master key set. Keep a separate list when input order or repeated occurrences are meaningful.',
    pitfalls: ['An empty set is set(), not {} (which creates a dict).', 'Set members must be hashable.', 'Do not rely on set iteration order.', 'Do not use set conversion if duplicate counts or input order matter.'],
    tests: 'Test duplicate insertion, empty sets, unhashable values, disjoint/intersecting sets, subset boundaries and order preservation when converting back to a list.',
    questions: [['Set versus list membership?', 'List membership is O(n) average because it scans. Set membership is O(1) average using hashing, with additional memory overhead.'], ['remove versus discard?', 'remove raises KeyError when absent; discard is a no-op.']]
  },
  {
    match: /function|arguments|scope|closure|lambda|decorator/i,
    title: 'Python functions and callables — deep reference',
    intro: 'Functions are first-class objects: they can be assigned, passed as arguments, returned and stored. A well-designed function has an explicit contract covering inputs, outputs, exceptions, side effects and complexity.',
    mental: 'A function call creates a local execution frame. Names bind to objects; Python passes object references by assignment. Mutating a passed mutable object is observable by the caller, while rebinding a local name is not.',
    syntax: 'def calculate_total(lines, *, tax_rate=0):\n    subtotal = sum(line["price"] * line["qty"] for line in lines)\n    return subtotal * (1 + tax_rate)',
    operations: [
      ['Positional parameters', 'Bind arguments by position.', 'Call-site contract depends on parameter order.'],
      ['Keyword-only parameters', 'Parameters after * must be supplied by name.', 'Improves readability for optional behavior.'],
      ['*args', 'Collect extra positional arguments into a tuple.', 'Tuple allocation proportional to argument count.'],
      ['**kwargs', 'Collect extra keyword arguments into a dict.', 'Dictionary allocation proportional to keyword count.'],
      ['Default values', 'Evaluated once when def executes, not on each call.', 'Mutable defaults can retain state between calls.'],
      ['Closure', 'Inner function retains access to enclosing scope bindings.', 'Captured objects can extend lifetime.'],
      ['Decorator', 'Callable that wraps or replaces another callable.', 'Wrapper should preserve metadata with functools.wraps.'],
      ['Generator function', 'Calling it returns a lazy generator; execution advances on next().', 'Retains frame state while suspended.']
    ],
    examples: [['Avoid mutable defaults', 'def add_item(item, items=None):\n    if items is None:\n        items = []\n    items.append(item)\n    return items', 'A list default would be shared by every call.'], ['Preserve decorator metadata', 'from functools import wraps\ndef timed(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        return fn(*args, **kwargs)\n    return wrapper', 'For async functions, the wrapper must itself be async and await fn.']],
    production: 'Keep route handlers thin and move business decisions into independently testable functions/services. Inject clocks, repositories and HTTP clients instead of hiding them in globals. Make side effects explicit and keep pure calculations deterministic.',
    pitfalls: ['Mutable default arguments persist across calls.', 'A decorator can accidentally hide __name__, annotations and docstrings.', 'Late binding in closures can capture a loop variable unexpectedly.', 'Catching Exception broadly can hide programming errors.', 'A function that returns None on one path and a value on another has an unstable contract.'],
    tests: 'Test positional and keyword-only calls, defaults, invalid types, exception contracts, side effects, closure behavior and decorator metadata. Use parametrized tests for boundary values.',
    questions: [['Is Python pass-by-reference?', 'Python uses call-by-object-sharing (assignment): the parameter is bound to the same object. Mutating that object is visible to the caller; rebinding the parameter is local.'], ['When are default arguments evaluated?', 'When the function definition executes. The same default object is reused across calls.'], ['Why use functools.wraps?', 'It copies wrapper metadata and exposes __wrapped__, helping documentation, debugging and introspection.']]
  },
  {
    match: /class|object|inheritance|polymorphism|composition|solid|mro|dataclass/i,
    title: 'Python object-oriented programming — deep reference',
    intro: 'OOP models behavior and state behind explicit interfaces. The key design choice is not inheritance versus no inheritance; it is how to express invariants, ownership and substitutable behavior without coupling unrelated components.',
    mental: 'An instance stores attributes; methods are functions bound to that instance. Attribute lookup follows instance/class lookup and the method resolution order. Inheritance reuses behavior but also couples subclasses to base-class assumptions.',
    syntax: 'from dataclasses import dataclass\n@dataclass(frozen=True)\nclass Money:\n    amount_minor: int\n    currency: str\n\nclass PaymentGateway:\n    def charge(self, money: Money) -> str:\n        raise NotImplementedError',
    operations: [
      ['__init__', 'Initialize a newly allocated instance; should establish valid invariants.', 'Avoid network or database side effects in constructors.'],
      ['@property', 'Expose computed or validated attribute access.', 'Use when access semantics remain inexpensive and unsurprising.'],
      ['@classmethod', 'Receive the class as cls; often used for alternate constructors.', 'Useful for named creation paths.'],
      ['@staticmethod', 'No implicit instance/class argument.', 'Use sparingly; module-level functions may be clearer.'],
      ['__repr__ / __str__', 'Developer-oriented and user-oriented string representations.', 'Never include secrets or sensitive data.'],
      ['__eq__ / __hash__', 'Define equality and hashing behavior.', 'Equal objects must have equal hashes.'],
      ['super()', 'Continue method lookup through the MRO.', 'Cooperative multiple inheritance requires compatible signatures.'],
      ['dataclass', 'Generate methods such as __init__, __repr__ and equality.', 'Choose frozen/slots deliberately; mutable defaults need default_factory.']
    ],
    examples: [['Prefer composition for variable behavior', 'class Checkout:\n    def __init__(self, payment_gateway):\n        self.payment_gateway = payment_gateway\n\n    def pay(self, amount):\n        return self.payment_gateway.charge(amount)', 'Tests can inject a fake gateway; production can inject a real provider adapter.']],
    production: 'Use domain objects for invariants and value objects, service objects for orchestration, repository interfaces for persistence and adapters for external providers. Prefer composition when behavior changes independently or multiple implementations must be swapped.',
    pitfalls: ['Deep inheritance trees make behavior difficult to trace.', 'Do not use inheritance only to share a few utility methods.', 'Avoid mutable class attributes for per-instance state.', 'Dataclass mutable fields require field(default_factory=list).', 'Do not expose internal mutable collections when callers can violate invariants.'],
    tests: 'Test invariants at construction, equality/hash consistency, subclass substitutability, fake dependency behavior and serialization boundaries.',
    questions: [['Composition versus inheritance?', 'Composition delegates to contained collaborators and usually reduces coupling. Inheritance models an is-a relationship and should preserve the base contract.'], ['What is MRO?', 'Method Resolution Order is the deterministic order Python follows for attribute/method lookup, computed using C3 linearization.'], ['What does frozen=True mean for a dataclass?', 'It prevents normal attribute reassignment, but does not recursively freeze mutable objects stored in fields.']]
  },
  {
    match: /generator|iterator|iterable|yield|itertools/i,
    title: 'Python iteration, iterators and generators',
    intro: 'An iterable can produce an iterator. An iterator implements __next__ and raises StopIteration when exhausted. A generator function creates an iterator whose execution is suspended at each yield.',
    mental: 'Iteration is a protocol, not a collection type. for obtains an iterator and repeatedly requests the next item. Generators retain local state between yields and compute values on demand, reducing peak memory for streaming workloads.',
    syntax: 'def read_batches(rows, size):\n    batch = []\n    for row in rows:\n        batch.append(row)\n        if len(batch) == size:\n            yield batch\n            batch = []\n    if batch:\n        yield batch',
    operations: [
      ['iter(obj)', 'Obtain an iterator via __iter__ or legacy sequence protocol.', 'Usually O(1).'],
      ['next(iterator[, default])', 'Request next value; StopIteration signals exhaustion.', 'Depends on source.'],
      ['yield value', 'Suspend generator and return one item to caller.', 'Retains generator frame state.'],
      ['yield from iterable', 'Delegate iteration and generator control to another iterable.', 'Streams delegated values.'],
      ['send(value)', 'Resume generator and make value the result of suspended yield expression.', 'Advanced coroutine-style generator control.'],
      ['close()', 'Raise GeneratorExit inside generator for cleanup.', 'Use try/finally around acquired resources.']
    ],
    examples: [['Generator versus list', 'squares = (n*n for n in range(1_000_000))\nfirst_three = [next(squares) for _ in range(3)]\nprint(first_three)', 'The generator does not allocate one million squares up front.'], ['One-shot iterator', 'items = iter([1, 2, 3])\nprint(list(items))\nprint(list(items))  # []', 'Once consumed, an iterator is exhausted. Create a fresh iterator when a second pass is required.']],
    production: 'Use generators for CSV ingestion, database cursor processing, large file parsing, paginated API traversal and streaming transformations. Bound batch size and ensure the producer can be cancelled or closed.',
    pitfalls: ['A generator is usually single-use.', 'list(generator) materializes all values and defeats streaming.', 'Do not retain every yielded batch in another list.', 'Generator cleanup must release files/cursors on close or failure.', 'An async generator requires async for and yields asynchronously.'],
    tests: 'Test empty input, exact batch boundaries, partial final batches, early consumer cancellation, exceptions from the source and resource cleanup.',
    questions: [['Iterable versus iterator?', 'An iterable can return an iterator. An iterator is stateful, implements __next__ and is generally consumed once.'], ['Why use yield?', 'It provides lazy production, lower peak memory and natural streaming/backpressure boundaries.'], ['Can a generator be restarted?', 'No. Call the generator function again to create a new generator.']]
  },
  {
    match: /asyncio|async|await|event loop|concurrency|thread|process|gil/i,
    title: 'Python concurrency and asyncio — deep reference',
    intro: 'Concurrency structures overlapping work; parallelism executes work simultaneously. asyncio is cooperative concurrency for I/O-bound workloads. Threads are useful for blocking I/O libraries; processes can use multiple CPU cores for Python CPU-bound work.',
    mental: 'An event loop runs tasks until they await. At an await point, another ready task may run. A blocking call inside async code blocks the event-loop thread and delays every task on that loop.',
    syntax: 'import asyncio\n\nasync def fetch_one(client, url):\n    response = await client.get(url, timeout=5)\n    response.raise_for_status()\n    return response.json()\n\nasync def main(client, urls):\n    async with asyncio.TaskGroup() as group:\n        tasks = [group.create_task(fetch_one(client, url)) for url in urls]\n    return [task.result() for task in tasks]',
    operations: [
      ['async def', 'Define coroutine function; calling it creates a coroutine object.', 'No body execution until awaited or scheduled.'],
      ['await', 'Suspend current coroutine until awaitable completes.', 'Allows other loop tasks to progress.'],
      ['create_task', 'Schedule coroutine to run concurrently on loop.', 'Manage task lifetime and exceptions.'],
      ['gather', 'Run awaitables concurrently and collect results.', 'By default propagates first exception; understand cancellation behavior.'],
      ['TaskGroup', 'Structured concurrency scope; waits for child tasks and cancels siblings on failure.', 'Prefer for related task lifetimes in modern Python.'],
      ['Semaphore', 'Bound concurrent access to a resource.', 'Choose limit from downstream capacity.'],
      ['to_thread', 'Run blocking function in a worker thread.', 'Useful for blocking I/O, not general CPU acceleration.'],
      ['asyncio.timeout', 'Cancel overdue work within a timeout scope.', 'Timeout does not prove remote side effect did not happen.']
    ],
    examples: [['Bound fan-out', 'sem = asyncio.Semaphore(10)\nasync def bounded(url, client):\n    async with sem:\n        return await fetch_one(client, url)', 'Bound concurrency to protect downstream services and local connection pools.']],
    production: 'Use one long-lived async HTTP client per application lifespan, configure connection limits and timeouts, bound fan-out, propagate cancellation and close clients on shutdown. Use a worker queue for durable background jobs rather than creating untracked fire-and-forget tasks in request handlers.',
    pitfalls: ['Calling time.sleep, requests.get or synchronous database code blocks the event loop.', 'Creating unbounded tasks can exhaust sockets, memory and downstream quotas.', 'A timeout can leave the remote operation outcome unknown.', 'Do not share non-thread-safe clients across threads without checking their contract.', 'CPU-heavy Python code can starve the event loop; move it to a process/worker.'],
    tests: 'Test cancellation, timeout, partial downstream failure, concurrency limits, client cleanup and task exceptions. Use async-aware pytest fixtures and deterministic fake clients.',
    questions: [['Does async make CPU work faster?', 'No. asyncio is cooperative concurrency and is most useful for overlapping I/O waits. CPU-heavy work needs processes, native code or an external worker.'], ['What happens if blocking code runs in an async endpoint?', 'It blocks the event-loop thread and prevents other coroutines on that loop from progressing.'], ['Why bound concurrency?', 'To protect connection pools, memory, rate limits and downstream capacity.']]
  },
  {
    match: /fastapi|pydantic|dependency injection|rest api|http api|api design/i,
    title: 'FastAPI and production API engineering',
    intro: 'FastAPI builds HTTP APIs using Python type hints, Pydantic validation and ASGI. Production design requires explicit request/response contracts, dependency lifetimes, authentication and authorization, database transaction boundaries, timeouts and observability.',
    mental: 'ASGI server accepts connections and invokes the application. Middleware wraps the request lifecycle; routing selects an endpoint; dependencies resolve shared resources; Pydantic validates and serializes data. The endpoint should orchestrate a use case rather than contain all business and persistence logic.',
    syntax: 'from fastapi import FastAPI, Depends, HTTPException\nfrom pydantic import BaseModel, Field\n\napp = FastAPI()\nclass OrderIn(BaseModel):\n    sku: str = Field(min_length=1, max_length=40)\n    quantity: int = Field(gt=0, le=500)\n\n@app.post("/orders", status_code=201)\nasync def create_order(payload: OrderIn, service=Depends(get_order_service)):\n    return await service.create(payload)',
    operations: [
      ['Path/query/body parameters', 'Define transport-level input contract; annotate constraints and defaults.', 'Validate at the boundary.'],
      ['Pydantic model', 'Validate, normalize and serialize structured data.', 'Use separate create, update and response schemas.'],
      ['Depends', 'Resolve authentication, service, repository or request-scoped dependency.', 'Understand dependency caching and scope.'],
      ['HTTPException', 'Return deliberate HTTP error status and detail.', 'Map domain errors centrally for consistency.'],
      ['Middleware', 'Wrap all request/response processing for tracing, correlation IDs or headers.', 'Keep middleware small; ordering matters.'],
      ['Lifespan', 'Create and close application-scoped clients/pools.', 'Do not create a new connection pool per request.'],
      ['BackgroundTasks', 'Run small in-process work after response.', 'Not durable; use a queue for critical work.'],
      ['response_model', 'Filter/validate response shape and generate OpenAPI schema.', 'Never return ORM objects blindly.']
    ],
    examples: [['Separate transport and business logic', 'class OrderService:\n    def __init__(self, repository):\n        self.repository = repository\n\n    async def create(self, payload):\n        # enforce domain rules here\n        return await self.repository.insert(payload.model_dump())', 'The service can be unit-tested without an ASGI server.']],
    production: 'Use routers by bounded context, Pydantic schemas at the API boundary, service/use-case layer for business rules, repository adapters for persistence, async sessions with clear transaction ownership, structured error mapping, OpenAPI contract tests and request correlation IDs.',
    pitfalls: ['async def does not make synchronous database/HTTP calls non-blocking.', 'Authentication is not authorization; check tenant and resource ownership on every access.', 'Do not share one AsyncSession across concurrent tasks.', 'Do not expose internal exception messages or ORM models as public contracts.', 'BackgroundTasks are not a durable job queue.', 'Avoid unbounded response lists; use pagination and stable ordering.'],
    tests: 'Test schema validation, status codes, authn/authz, tenant isolation, dependency overrides, transaction rollback, downstream timeouts, OpenAPI schema and concurrent request behavior.',
    questions: [['When should an endpoint be async?', 'When its call path uses non-blocking async I/O. If all dependencies are synchronous, a normal def endpoint may be more appropriate.'], ['What is dependency injection used for?', 'It supplies request-scoped or application-scoped collaborators such as authenticated principals, sessions and services, making lifecycle and testing explicit.'], ['How do you handle background work reliably?', 'Use a durable queue/worker for critical work, with idempotency, retries, status tracking and dead-letter handling.']]
  },
  {
    match: /microservice|distributed system|saga|outbox|cqrs|service discovery|circuit breaker/i,
    title: 'Microservices and distributed systems — architect reference',
    intro: 'A microservice is an independently deployable service aligned to a business capability and owning its data. Microservices introduce network failure, eventual consistency, deployment complexity and operational overhead. Split services only when independent ownership, scaling or release boundaries justify those costs.',
    mental: 'A local function call is usually fast and has one process failure boundary. A remote call can be delayed, duplicated, rejected, partially completed or have an unknown outcome. Design around explicit contracts, timeouts, idempotency, durable state and observable recovery.',
    syntax: 'Client → API Gateway → Order Service\n                         ↓\n                  Order Database\n                         ↓ outbox\n                    Event Broker\n                         ↓\n                 Inventory Service',
    operations: [
      ['Service boundary', 'Group behavior and data that change together; expose business capabilities, not CRUD wrappers.', 'Measure coupling and change frequency.'],
      ['Database per service', 'Each service owns writes to its data; other services use APIs/events.', 'Avoid shared-table coupling.'],
      ['Synchronous HTTP/gRPC', 'Use for immediate query/command response when caller needs the result.', 'Set deadlines, limits and fallback behavior.'],
      ['Asynchronous messaging', 'Publish facts/commands for decoupled processing.', 'Assume duplicate delivery and consumer lag.'],
      ['Saga', 'Coordinate a multi-service business transaction with local commits and compensating actions.', 'Compensation is a new business action, not a database rollback.'],
      ['Transactional outbox', 'Write business state and event record in one local DB transaction; relay later.', 'Relay may publish duplicates; consumers must deduplicate.'],
      ['Circuit breaker', 'Stop repeated calls to a failing dependency after threshold.', 'Closed, open and half-open states; pair with timeouts.'],
      ['Bulkhead', 'Isolate resource pools/concurrency limits between dependencies.', 'Prevents one slow dependency exhausting all capacity.'],
      ['Idempotency key', 'Identify retries of the same business command.', 'Persist key, request identity and outcome atomically.']
    ],
    examples: [['Order creation flow', '1. Order Service stores PENDING order and OrderCreated outbox row in one transaction.\n2. Relay publishes OrderCreated.\n3. Inventory Service reserves stock idempotently.\n4. InventoryReserved or InventoryRejected is emitted.\n5. Order Service moves to CONFIRMED or REJECTED.', 'Each step is independently committed. Recovery and compensation are explicit.']],
    production: 'Define ownership and API/event contracts first. Add correlation/causation IDs, deadlines, idempotency, schema compatibility, retry budgets, dead-letter/replay procedures, distributed tracing and operational runbooks. Prefer a modular monolith until independent deployment or scaling is a real requirement.',
    pitfalls: ['A shared database makes service boundaries nominal rather than real.', 'Retrying non-idempotent commands can create duplicate orders or charges.', 'A saga does not provide global ACID rollback.', 'Synchronous call chains multiply latency and reduce availability.', 'A circuit breaker without timeouts cannot protect against hung calls.', 'Eventual consistency must be reflected in API and user experience.'],
    tests: 'Test duplicate events, out-of-order events, consumer restart, broker outage, database commit/publish gap, timeout with unknown outcome, compensation failure, schema evolution and replay.',
    questions: [['When should you choose microservices?', 'When bounded contexts need independent ownership, deployment or scaling and the organization can operate distributed infrastructure. They are not automatically better than a modular monolith.'], ['Why use the outbox pattern?', 'It closes the dual-write gap between committing database state and publishing an event by persisting both in one local transaction.'], ['What is a saga?', 'A sequence of local transactions coordinated through events or an orchestrator, with compensating actions for business failure.']]
  },
  {
    match: /kafka|message broker|event.?driven|producer|consumer|dead.?letter|queue/i,
    title: 'Kafka and event-driven architecture',
    intro: 'Kafka is a distributed append-only event log. Topics are divided into partitions; records within one partition have an ordered offset sequence. Consumer groups divide partitions among consumers, enabling parallel processing while preserving per-partition order.',
    mental: 'A producer chooses a partition (often by key), the broker appends a record and assigns an offset, and a consumer reads records and tracks committed offsets. Delivery semantics depend on producer settings, offset commits, retries and the external side effect.',
    syntax: 'Event envelope:\n{\n  "event_id": "uuid",\n  "event_type": "OrderCreated",\n  "schema_version": 1,\n  "occurred_at": "2026-01-01T10:00:00Z",\n  "aggregate_id": "order-123",\n  "correlation_id": "request-456",\n  "data": {"total_minor": 12500}\n}',
    operations: [
      ['Topic', 'Named event stream split into partitions.', 'Choose retention and partition count intentionally.'],
      ['Partition key', 'Maps related records to a partition.', 'Same key preserves order within that partition.'],
      ['Offset', 'Position of a record in one partition.', 'Offsets are not global topic sequence numbers.'],
      ['Consumer group', 'Consumers share partitions in a group.', 'One partition is assigned to one consumer in a group at a time.'],
      ['Consumer lag', 'Difference between latest produced offset and committed/processed position.', 'Monitor by partition and age of oldest event.'],
      ['Acknowledgement/commit', 'Record progress after processing.', 'Commit after durable side effect to avoid loss; duplicate processing remains possible.'],
      ['Retry topic / DLQ', 'Isolate transient retries and poison messages.', 'Preserve original metadata and define replay policy.'],
      ['Schema evolution', 'Evolve event contracts compatibly.', 'Use schema registry or explicit compatibility tests.']
    ],
    examples: [['Idempotent consumer', 'async def handle(event, repository):\n    async with repository.transaction():\n        if await repository.event_seen(event["event_id"]):\n            return\n        await repository.apply_order_event(event)\n        await repository.mark_event_seen(event["event_id"])', 'The deduplication record and business update must commit atomically in the same database.']],
    production: 'Partition by aggregate ID when per-entity ordering matters. Keep event envelopes versioned, use an outbox publisher, commit offsets only after durable processing, make consumers idempotent, monitor lag and age, and document replay and DLQ ownership.',
    pitfalls: ['Kafka ordering is per partition, not global.', 'Committing offsets before side effects risks losing work.', 'Committing after side effects can cause duplicates after a crash.', 'Increasing partitions can change key-to-partition mapping.', 'A DLQ without replay ownership becomes a silent data graveyard.'],
    tests: 'Test duplicate delivery, consumer crash before/after DB commit, rebalance, poison messages, out-of-order business events, schema compatibility, lag alerting and replay.',
    questions: [['How does Kafka preserve order?', 'Within a partition. Records with the same key are typically routed to the same partition, preserving order for that key.'], ['At-least-once versus exactly-once?', 'At-least-once can redeliver; idempotent processing handles duplicates. Kafka transactions can provide exactly-once semantics within supported Kafka read-process-write flows, but arbitrary external database/API side effects still need coordination.'], ['Why use an outbox with Kafka?', 'To atomically persist business state and the event to be published, avoiding a database-plus-broker dual-write race.']]
  },
  {
    match: /postgres|sql|database index|indexing|transaction|acid|query plan|join|normalization/i,
    title: 'SQL and relational database engineering',
    intro: 'A relational database stores facts in relations and enforces integrity with types, keys, constraints and transactions. Query performance depends on cardinality, access paths, joins, sorting, data distribution, locks and I/O—not merely on SQL syntax.',
    mental: 'The optimizer estimates row counts and chooses a physical plan. An index is an additional data structure that trades storage and write work for faster access paths. A transaction groups changes under isolation and durability guarantees.',
    syntax: 'CREATE INDEX CONCURRENTLY ix_orders_customer_created\nON orders (customer_id, created_at DESC)\nINCLUDE (status, total_minor);\n\nEXPLAIN (ANALYZE, BUFFERS)\nSELECT status, total_minor\nFROM orders\nWHERE customer_id = 42\nORDER BY created_at DESC\nLIMIT 20;',
    operations: [
      ['B-tree index', 'General-purpose ordered index for equality, ranges and ordering.', 'Supports many WHERE and ORDER BY patterns.'],
      ['Composite index', 'Index over multiple columns; leading column order matters.', 'Align with filters, joins and ordering.'],
      ['Partial index', 'Index only rows satisfying a predicate.', 'Useful for selective subsets such as active rows.'],
      ['INCLUDE columns', 'Store extra non-key columns for potential index-only scans.', 'Adds storage and write overhead.'],
      ['EXPLAIN ANALYZE', 'Execute and report actual plan timing/row counts.', 'Use representative data; it runs the query.'],
      ['BEGIN / COMMIT / ROLLBACK', 'Define transaction boundary.', 'Keep transactions short and predictable.'],
      ['Isolation level', 'Controls visibility and anomalies among concurrent transactions.', 'Know READ COMMITTED, REPEATABLE READ and SERIALIZABLE behavior.'],
      ['CTE / window function', 'Express reusable query stages and calculations over related rows.', 'Understand materialization/planning and partition/order semantics.']
    ],
    examples: [['Keyset pagination', 'SELECT id, created_at, status\nFROM orders\nWHERE customer_id = :customer_id\n  AND (created_at, id) < (:cursor_time, :cursor_id)\nORDER BY created_at DESC, id DESC\nLIMIT 50;', 'A stable composite cursor avoids large OFFSET scans and reduces page drift when new rows arrive.']],
    production: 'Model constraints in the database, use parameterized queries, inspect real plans, index actual access patterns, keep transactions short, size connection pools against database capacity, use keyset pagination for deep feeds and monitor slow queries, locks, deadlocks and replication lag.',
    pitfalls: ['An index can speed reads but slows writes and consumes disk.', 'A composite index is not interchangeable with indexes in any column order.', 'SELECT * increases I/O and couples APIs to schema.', 'Long transactions retain locks/old row versions and can harm vacuum.', 'OFFSET pagination gets slower at depth and can skip/duplicate rows under concurrent writes.', 'Application validation does not replace foreign keys and unique constraints.'],
    tests: 'Use realistic row counts and distributions. Test concurrent updates, deadlocks, transaction rollback, uniqueness races, query plans, pagination while inserting and migrations on production-like data.',
    questions: [['Why can a query ignore an index?', 'The optimizer may estimate a sequential scan is cheaper due to low selectivity, small table size, stale statistics, expression mismatch or type/collation differences.'], ['What is a covering index?', 'An index containing all columns needed by a query, potentially allowing an index-only scan when visibility conditions permit.'], ['What is the N+1 query problem?', 'Fetching a collection and then issuing one additional query per row; solve with joins, eager loading or batched queries.']]
  },
  {
    match: /docker|container|image|dockerfile|compose|kubernetes/i,
    title: 'Docker and container engineering',
    intro: 'A container image is an immutable, layered filesystem plus metadata used to start isolated processes. A container is a running instance with namespaces, resource controls and an ephemeral writable layer.',
    mental: 'Build context is sent to the builder; Dockerfile instructions create cacheable layers; image is tagged and stored; runtime creates a container with configured command, network, mounts, environment and limits. Container filesystem changes disappear when the container is removed unless persisted in a volume or external service.',
    syntax: 'FROM python:3.12-slim\nWORKDIR /app\nENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY app ./app\nRUN useradd --create-home appuser\nUSER appuser\nEXPOSE 8000\nCMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]',
    operations: [
      ['FROM', 'Choose a minimal, maintained base image.', 'Pin versions/digests for reproducibility.'],
      ['WORKDIR', 'Set working directory for subsequent instructions.', 'Avoid relying on implicit current directory.'],
      ['COPY', 'Copy only required files from build context.', 'Use .dockerignore to exclude secrets, caches and VCS files.'],
      ['RUN', 'Execute build-time commands and create layers.', 'Combine related package install/cleanup to reduce layers.'],
      ['USER', 'Run process as non-root.', 'Create user and set ownership explicitly.'],
      ['CMD / ENTRYPOINT', 'Define container startup command and defaults.', 'Prefer exec-form to handle signals correctly.'],
      ['HEALTHCHECK', 'Define container health probe where appropriate.', 'Health is not a substitute for readiness design.'],
      ['Volumes', 'Persist or share data outside container writable layer.', 'Do not store critical state only inside container.']
    ],
    examples: [['Multi-stage build', 'FROM python:3.12-slim AS build\nWORKDIR /wheels\nCOPY requirements.txt .\nRUN pip wheel --no-cache-dir --wheel-dir /wheels -r requirements.txt\n\nFROM python:3.12-slim\nWORKDIR /app\nCOPY --from=build /wheels /wheels\nRUN pip install --no-cache /wheels/* && rm -rf /wheels\nCOPY app ./app\nCMD ["uvicorn", "app.main:app", "--host", "0.0.0.0"]', 'Build tools and caches stay out of the final runtime image.']],
    production: 'Use small pinned base images, multi-stage builds, non-root users, immutable tags, vulnerability scanning, .dockerignore, health/readiness probes, resource limits, graceful SIGTERM handling and external secret management. Keep databases and durable files outside the container.',
    pitfalls: ['COPY . . without .dockerignore can leak secrets and bloat images.', 'Running as root increases impact of a compromise.', 'latest tags make deployments non-reproducible.', 'A container is not a VM and should generally run one primary service process.', 'Persisting database files in the container layer loses data on replacement.'],
    tests: 'Build from a clean context, run as non-root, verify health endpoint, send SIGTERM and observe graceful shutdown, scan image, check package provenance and test with production-like environment variables.',
    questions: [['Image versus container?', 'An image is the immutable template; a container is a running instance with runtime configuration and a writable layer.'], ['Why multi-stage builds?', 'They keep compilers and build dependencies out of the final runtime image, reducing size and attack surface.'], ['Why use exec-form CMD?', 'It runs the process directly so it receives OS signals as PID 1 more predictably.']]
  },
  {
    match: /aws|lambda|s3|sqs|sns|step functions|api gateway|iam|cloudwatch/i,
    title: 'AWS backend engineering reference',
    intro: 'AWS services are building blocks; reliable architectures depend on identity, network boundaries, quotas, retries, observability and cost. Design around managed service guarantees rather than assuming all services behave like local function calls.',
    mental: 'A request enters through an edge/API service, is authenticated and authorized by IAM/resource policies, invokes compute, interacts with storage or messaging, and emits logs/metrics/traces. Every asynchronous boundary needs a retry, deduplication and failure destination strategy.',
    syntax: 'API Gateway → Lambda → RDS\n                 ↓\n                SQS → Worker Lambda\n                 ↓\n             DLQ / CloudWatch\n\nStep Functions can coordinate multi-step workflows and persist execution state.',
    operations: [
      ['IAM role and policy', 'Grant a workload only required actions on required resources.', 'Prefer role-based temporary credentials over embedded keys.'],
      ['Lambda', 'Run event-driven code with managed scaling.', 'Account for timeout, memory, concurrency, cold start and ephemeral /tmp.'],
      ['S3', 'Durable object storage with keys, metadata and lifecycle policies.', 'Use least-privilege bucket policies, encryption and versioning as required.'],
      ['SQS', 'Durable queue that decouples producers and consumers.', 'Visibility timeout, redrive policy, DLQ and idempotent consumers matter.'],
      ['SNS', 'Pub/sub fan-out to subscribers.', 'Subscription delivery and retry behavior differ by endpoint.'],
      ['Step Functions', 'Orchestrate stateful workflows and retries/branches.', 'Choose Standard versus Express based on workflow semantics and volume.'],
      ['RDS', 'Managed relational database.', 'Private networking, connection limits, backups, failover and pool sizing.'],
      ['CloudWatch', 'Logs, metrics, dashboards and alarms.', 'Alert on actionable symptoms, not just raw log volume.'],
      ['API Gateway', 'Managed API front door.', 'Configure auth, throttling, request validation and integration timeouts.']
    ],
    examples: [['SQS visibility timeout', '1. Consumer receives message; it becomes temporarily invisible.\n2. Consumer processes and commits durable state.\n3. Consumer deletes the message.\n4. If processing fails, message becomes visible after timeout and can be retried.', 'Set visibility timeout longer than expected processing but use heartbeat/extension for long jobs. DLQ after a bounded receive count.']],
    production: 'Use execution roles, private subnets where needed, VPC endpoints for private service access, idempotent SQS consumers, DLQs with alarms, Lambda reserved concurrency, RDS Proxy or controlled pools, S3 lifecycle/versioning, encrypted secrets, CloudWatch metrics and infrastructure as code.',
    pitfalls: ['Lambda concurrency can overwhelm a database connection limit.', 'A Lambda timeout does not roll back an external side effect.', 'SQS is at-least-once; duplicates are expected.', 'A DLQ without alerting and replay ownership hides failures.', 'Overly broad IAM policies increase blast radius.', 'Do not store durable state only in Lambda memory or /tmp.'],
    tests: 'Test duplicate event delivery, permission denial, throttling, timeout, cold start assumptions, DLQ redrive, RDS connection exhaustion, partial workflow failure and infrastructure drift.',
    questions: [['How do you process SQS messages safely?', 'Use idempotency keys, commit business state before deleting the message, set visibility timeout correctly, bound retries and route poison messages to a monitored DLQ.'], ['How do you protect RDS from Lambda concurrency?', 'Control reserved concurrency, reuse clients carefully, use RDS Proxy where suitable and size pools so aggregate connections remain within database capacity.'], ['Why IAM roles?', 'They provide short-lived credentials and scoped permissions without embedding long-lived access keys in code.']]
  },
  {
    match: /pytest|unit test|integration test|mock|fixture|testing/i,
    title: 'Python testing and quality engineering',
    intro: 'A useful test suite gives fast feedback at multiple levels: pure unit tests, database/API integration tests, contract tests and a small number of end-to-end tests. Test observable behavior and business invariants rather than implementation details.',
    mental: 'A test arranges state and collaborators, acts on a public interface, then asserts outcome and side effects. Fixtures control lifecycle; parametrization expands cases; fakes/mocks isolate boundaries but should not replace integration verification.',
    syntax: 'import pytest\n\n@pytest.mark.parametrize(("quantity", "expected"), [(1, 100), (3, 300)])\ndef test_total(quantity, expected):\n    assert calculate_total(100, quantity) == expected\n\ndef test_rejects_zero_quantity():\n    with pytest.raises(ValueError):\n        calculate_total(100, 0)',
    operations: [
      ['assert', 'Verify a behavior or invariant.', 'Prefer precise assertions that explain failure.'],
      ['fixture', 'Provide reusable setup/teardown with function/class/module/session scope.', 'Keep scope no broader than required.'],
      ['parametrize', 'Run one test against multiple input/output pairs.', 'Include boundaries and invalid cases.'],
      ['monkeypatch', 'Temporarily replace attributes/environment for a test.', 'Restore automatically after test.'],
      ['mock / AsyncMock', 'Verify calls and simulate dependency responses.', 'Avoid asserting private call sequences unnecessarily.'],
      ['tmp_path', 'Provide isolated temporary filesystem location.', 'Use for file processing tests.'],
      ['caplog', 'Capture log records.', 'Assert useful structured context without secrets.'],
      ['coverage', 'Measure executed lines/branches.', 'Coverage is a signal, not proof of correctness.']
    ],
    examples: [['Test an async service with a fake repository', 'class FakeOrders:\n    async def insert(self, data):\n        return {"id": "o-1", **data}\n\n@pytest.mark.asyncio\nasync def test_create_order():\n    service = OrderService(FakeOrders())\n    result = await service.create({"sku": "A", "quantity": 2})\n    assert result["id"] == "o-1"', 'A fake provides deterministic behavior without coupling the unit test to SQLAlchemy.']],
    production: 'Run lint/type checks and unit tests on every change, integration tests against real PostgreSQL in CI, contract tests for service boundaries, migration tests, security checks and a small end-to-end smoke suite after deployment. Make tests deterministic and isolate external dependencies.',
    pitfalls: ['Mocking the database everywhere can miss SQL, constraint and transaction behavior.', 'Tests that share mutable global state become order-dependent.', 'Sleep-based timing tests are flaky; use synchronization primitives or controlled clocks.', 'High line coverage can still miss important failure paths.', 'Do not assert implementation details that make refactoring painful.'],
    tests: 'For every use case test success, invalid input, not found, permission denied, dependency timeout, duplicate request, rollback and concurrency invariants.',
    questions: [['Unit versus integration test?', 'A unit test isolates one behavior with controlled collaborators. An integration test verifies real components work together, such as application plus PostgreSQL.'], ['When should you mock?', 'Mock external boundaries when deterministic isolation is valuable; retain integration tests to verify real contracts and persistence behavior.'], ['What is a fixture scope?', 'It controls how often setup is run and how long the resource is shared. Wider scopes improve speed but can leak state.']]
  },
  {
    match: /array|linked list|stack|queue|tree|graph|heap|binary search|sorting|dynamic programming|big.?o|complexity/i,
    title: 'Data structures and algorithms — engineering reference',
    intro: 'Choose a data structure based on the dominant operations: indexed access, membership, insertion, deletion, ordering, min/max retrieval or graph traversal. Analyze time and auxiliary space, including the cost of copying and recursion.',
    mental: 'Big-O describes asymptotic growth, not exact runtime. State the input size, identify dominant operations and distinguish average from worst case. Constants, cache locality, memory allocation and data distribution still matter in production.',
    syntax: 'from collections import deque\nqueue = deque(["job-1", "job-2"])\nqueue.append("job-3")\ncurrent = queue.popleft()\n\nseen = set()\nif current not in seen:\n    seen.add(current)',
    operations: [
      ['Dynamic array/list', 'Index O(1); append amortized O(1); insert/delete middle O(n); membership O(n).', 'Good locality and ordered storage.'],
      ['Hash map/set', 'Average lookup/insert/delete O(1); worst O(n).', 'Fast membership with extra memory.'],
      ['Linked list', 'Access/search O(n); insertion O(1) when node is known.', 'Poor locality; rarely preferable to built-in list/deque.'],
      ['Deque', 'Append/pop both ends O(1).', 'Use for queues and sliding windows.'],
      ['Heap', 'Peek min O(1); push/pop O(log n); build heap O(n).', 'Use for priority scheduling/top-k.'],
      ['Balanced search tree', 'Search/insert/delete O(log n).', 'Maintains sorted order; Python stdlib has no general tree map.'],
      ['BFS / DFS', 'O(V + E) with adjacency lists.', 'BFS finds shortest unweighted path; DFS supports traversal/cycle analysis.'],
      ['Sorting', 'Comparison sort typically O(n log n).', 'Python Timsort is stable and exploits existing runs.']
    ],
    examples: [['Top-k without sorting everything', 'import heapq\nvalues = [9, 1, 8, 3, 7, 2]\nprint(heapq.nlargest(3, values))', 'A heap-based approach is useful when k is much smaller than n.']],
    production: 'Use dict/set for lookup, deque for work queues, heapq for priorities, sorted/key-based ordering for reports and database indexes for persistent queries. Avoid implementing custom structures until profiling shows a real need.',
    pitfalls: ['Nested loops are not automatically O(n²) if the inner loop has a different bound; derive the actual count.', 'Sorting then scanning can be better than repeated nested lookup.', 'Recursive DFS can hit recursion limits on deep graphs; use an explicit stack.', 'Hash map O(1) is average, not a worst-case guarantee.', 'Measure memory as well as time.'],
    tests: 'Test empty/singleton input, duplicates, sorted/reverse-sorted data, negative values, disconnected graphs, cycles, deep trees, ties and large input boundaries.',
    questions: [['When is BFS better than DFS?', 'BFS finds shortest paths in unweighted graphs and explores by distance. DFS is useful for reachability, components, cycle detection and topological techniques.'], ['Why is heap construction O(n), not O(n log n)?', 'Bottom-up heapify performs little work for most nodes near the leaves; total work across levels sums to linear.'], ['What is auxiliary space?', 'Extra memory used by the algorithm beyond the input, including temporary structures and recursion stack.']]
  }
]

  {
    match: /\bstrings?\b|text processing|unicode|formatting/i,
    title: 'Python strings — complete method reference',
    intro: 'str is an immutable Unicode sequence. String operations create new strings; they do not modify the original. Indexing and slicing operate on code points, not user-perceived grapheme clusters or encoded byte positions.',
    mental: 'Text crosses multiple representations: Unicode text in Python, encoded bytes on the wire, and database collation/search semantics. Normalize and validate at system boundaries, and encode explicitly when producing bytes.',
    syntax: 'raw = "  sku-104, 3  "\nclean = raw.strip().lower()\nsku, quantity = clean.split(",")\nprint(sku, int(quantity))',
    operations: [
      ['lower() / upper() / casefold()', 'Return case-transformed text. casefold is designed for caseless matching.', 'O(n), creates a new string.'],
      ['strip([chars]) / lstrip / rstrip', 'Remove leading/trailing whitespace or any characters in the supplied set.', 'O(n). chars is a set of characters, not a substring.'],
      ['split(sep=None, maxsplit=-1)', 'Split into a list. None collapses whitespace; explicit separator preserves empty fields.', 'O(n) time and output memory.'],
      ['rsplit / splitlines', 'Split from right or at line boundaries.', 'O(n).'],
      ['join(iterable)', 'Join strings using this string as separator.', 'O(total output length); usually better than repeated +=.'],
      ['replace(old, new[, count])', 'Return a copy with occurrences replaced.', 'O(n + output).'],
      ['find / index / startswith / endswith', 'Search or test prefix/suffix; index raises ValueError when absent.', 'O(n) worst case.'],
      ['removeprefix / removesuffix', 'Remove an exact prefix or suffix if present.', 'O(n).'],
      ['partition / rpartition', 'Split into a three-tuple around the first/last separator.', 'O(n); useful for parsing one delimiter.'],
      ['format / f-string', 'Interpolate values with explicit formatting rules.', 'Formatting cost depends on values; avoid logging secrets.'],
      ['encode(encoding, errors)', 'Convert text to bytes using an explicit encoding.', 'O(n) time and output bytes allocation.']
    ],
    examples: [
      ['split and join', 'parts = "A, B, C".split(", ")\nnormalized = "|".join(part.strip().upper() for part in parts)\nprint(normalized)', 'Use join with a generator to build a final string without repeated concatenation.'],
      ['Unicode and byte length', 'name = "München"\nprint(len(name))\nprint(len(name.encode("utf-8")))', 'Character count and UTF-8 byte length differ; external payload limits may be byte-based.']
    ],
    production: 'Normalize identifiers, parse delimited files, build safe log messages, create deterministic cache keys and serialize payloads. Use csv/json libraries for structured formats instead of splitting manually when quoting and escaping rules exist.',
    pitfalls: ['Strings are immutable; methods return a new value.', 'strip("abc") removes any of those characters from both ends, not the exact substring "abc".', 'split(",") and split() have different whitespace/empty-field behavior.', 'Do not concatenate in a loop for large output; collect and join.', 'Do not assume len(str) equals display width or encoded byte length.'],
    tests: 'Test empty input, leading/trailing whitespace, repeated separators, empty fields, Unicode combining characters, malformed encodings and large input.',
    questions: [['Why is join preferred over repeated concatenation?', 'join computes and allocates the final result efficiently rather than repeatedly creating intermediate strings.'], ['strip versus removeprefix?', 'strip treats its argument as a set of characters; removeprefix removes one exact prefix.']]
  },
  {
    match: /sqlalchemy|orm|async session|database session|repository pattern/i,
    title: 'SQLAlchemy and ORM engineering',
    intro: 'SQLAlchemy maps Python objects to relational rows while retaining access to SQL expression construction. The ORM identity map, unit of work and session lifecycle are powerful, but they must be understood to avoid stale state, accidental queries and transaction leaks.',
    mental: 'A Session/AsyncSession is a unit-of-work and identity-map boundary, not a global connection. It tracks object changes and flushes SQL inside a transaction. Commit makes changes durable; rollback discards the current transaction. A session is not safe to share concurrently across tasks.',
    syntax: 'from sqlalchemy.ext.asyncio import async_sessionmaker\n\nSessionFactory = async_sessionmaker(engine, expire_on_commit=False)\n\nasync def create_order(data):\n    async with SessionFactory() as session:\n        async with session.begin():\n            order = Order(**data)\n            session.add(order)\n        return order',
    operations: [
      ['select(Model)', 'Build a typed SELECT statement.', 'Inspect generated SQL and plan.'],
      ['session.add(obj)', 'Attach a new/transient object to the unit of work.', 'SQL may execute on flush/commit, not add.'],
      ['flush()', 'Send pending SQL to DB without committing transaction.', 'Use when generated IDs are needed before commit.'],
      ['commit()', 'Flush and commit transaction.', 'Commit failure requires rollback/cleanup.'],
      ['rollback()', 'Roll back current transaction and expire/reset state as configured.', 'Use after transaction errors.'],
      ['refresh(obj)', 'Reload selected object state from database.', 'Can add a query round trip.'],
      ['selectinload / joinedload', 'Eager-load relationships to control query count.', 'Choose based on cardinality and row multiplication.'],
      ['scalars / execute', 'Execute statement and consume result objects.', 'Understand scalar versus row result shape.'],
      ['begin()', 'Create explicit transaction scope.', 'Keep transaction duration short.']
    ],
    examples: [
      ['Avoid N+1 queries', 'stmt = select(Order).options(selectinload(Order.items))\nresult = await session.execute(stmt)\norders = result.scalars().all()', 'Eager loading fetches related rows in a bounded number of queries instead of one query per order.'],
      ['Concurrent task sessions', 'async def process_one(order_id):\n    async with SessionFactory() as session:\n        order = await session.get(Order, order_id)\n        ...', 'Each concurrent task owns its own AsyncSession.']
    ],
    production: 'Create the engine and session factory once per application process; create one session per request or unit of work. Keep transaction ownership explicit in the service layer, use eager loading intentionally, configure pool size/timeouts, parameterize statements and test against real PostgreSQL.',
    pitfalls: ['Never share one AsyncSession among concurrent asyncio tasks.', 'A query can trigger lazy loading and hidden N+1 behavior.', 'Flush is not commit; a later rollback can still undo flushed work.', 'Long-lived sessions accumulate stale identity-map state.', 'Returning ORM objects after closing a session can trigger detached/lazy-load errors.'],
    tests: 'Test transaction rollback, unique/FK constraint errors, concurrent updates, eager loading query counts, session cleanup after exceptions and migration compatibility.',
    questions: [['Session versus connection?', 'A connection is a database communication resource. A Session is an ORM unit-of-work/identity-map abstraction that acquires connections as needed.'], ['Flush versus commit?', 'Flush sends pending SQL inside the current transaction; commit makes the transaction durable.'], ['Why one AsyncSession per task?', 'AsyncSession is mutable transactional state and is not safe for concurrent use by multiple tasks.']]
  },
  {
    match: /mongodb|document database|nosql|aggregation pipeline/i,
    title: 'MongoDB and document data modelling',
    intro: 'MongoDB stores BSON documents in collections. The document model supports nested structures and flexible schemas, but schema flexibility does not remove the need for deliberate validation, indexes, consistency and data lifecycle design.',
    mental: 'Model around access patterns. Embed data that is read and updated together within bounded size; reference data that grows independently, is shared broadly or needs separate lifecycle. Single-document writes are atomic; multi-document transactions have additional cost.',
    syntax: 'db.orders.createIndex({ customer_id: 1, created_at: -1 })\ndb.orders.find({ customer_id: "c-1" })\n  .sort({ created_at: -1 })\n  .limit(20)',
    operations: [
      ['find / findOne', 'Filter documents using query predicates.', 'Use projection to limit returned fields.'],
      ['insertOne / insertMany', 'Insert documents.', 'Validate schema and handle duplicate key errors.'],
      ['updateOne / updateMany', 'Apply atomic update operators to matching documents.', 'Use $set/$inc/$addToSet rather than read-modify-write when possible.'],
      ['replaceOne', 'Replace a full document.', 'Can accidentally remove fields added by newer code.'],
      ['deleteOne / deleteMany', 'Remove matching documents.', 'Use safeguards for broad filters.'],
      ['aggregate', 'Run staged transformations and joins.', 'Place selective $match early and inspect explain.'],
      ['createIndex', 'Build index for query/sort patterns.', 'Every index adds write and storage cost.'],
      ['explain', 'Inspect winning query plan and examined documents.', 'Compare docsExamined to nReturned.']
    ],
    examples: [
      ['Atomic inventory decrement', 'db.inventory.updateOne(\n  { sku: "A", available: { $gte: 2 } },\n  { $inc: { available: -2 } }\n)', 'The filter and update are evaluated atomically for the matched document; inspect matchedCount to know whether reservation succeeded.']
    ],
    production: 'Document the schema even when the database is flexible. Add schema validation, compound indexes matching real filters/sorts, bounded embedded arrays, unique constraints where needed, TTL indexes for expiring data and explain-plan monitoring. Use change streams or messaging for integration with explicit resume/replay handling.',
    pitfalls: ['Unbounded arrays can cause document growth and performance problems.', 'Flexible schema can create inconsistent field types across records.', 'An index that helps reads may hurt write throughput.', 'Multi-document workflows are not automatically atomic.', 'Avoid storing credentials or secrets in documents without encryption and access controls.'],
    tests: 'Test duplicate keys, missing/null fields, mixed schema versions, concurrent atomic updates, aggregation edge cases, index usage and migration/backfill behavior.',
    questions: [['Embed versus reference?', 'Embed when data is bounded and read/updated together. Reference when data grows independently, is shared or has a separate lifecycle.'], ['Are MongoDB updates atomic?', 'A single-document write is atomic. Multi-document transactions are available but carry additional coordination cost.']]
  },
  {
    match: /redis|caching|cache invalidation|ttl|distributed cache/i,
    title: 'Redis and caching patterns',
    intro: 'Redis is an in-memory data structure server commonly used for caching, counters, ephemeral coordination and queues/streams. Cache correctness depends on key design, TTL, invalidation, serialization and stampede control.',
    mental: 'A cache is a performance layer, not the source of truth unless explicitly designed as one. Every cache entry needs an owner, key, freshness policy, invalidation rule and behavior when Redis is unavailable.',
    syntax: 'SET product:SKU-1 "{...json...}" EX 300\nGET product:SKU-1\nDEL product:SKU-1\nINCR rate:user:42',
    operations: [
      ['GET / SET', 'Read/write string values; SET supports expiry and conditional modes.', 'O(1) average for simple values.'],
      ['MGET / MSET', 'Read/write multiple keys in one round trip.', 'Reduces network overhead.'],
      ['EXPIRE / TTL', 'Set/read key lifetime.', 'Choose TTL from freshness and load requirements.'],
      ['HSET / HGETALL', 'Store/read hash fields.', 'Avoid unbounded hashes.'],
      ['LPUSH / RPOP', 'List operations often used for simple queues.', 'For durable messaging, use a dedicated broker.'],
      ['SADD / SISMEMBER', 'Set insertion and membership.', 'Average O(1).'],
      ['ZADD / ZRANGE', 'Sorted set with score ordering.', 'Useful for rankings and time-based indexes.'],
      ['SET NX PX', 'Conditional write with expiry, often used in lock patterns.', 'Distributed locks need fencing/lease reasoning.']
    ],
    examples: [
      ['Cache-aside flow', 'value = await cache.get(key)\nif value is None:\n    value = await repository.load(id)\n    await cache.set(key, serialize(value), ttl=300)', 'On writes, update the database first and invalidate/update the cache according to a documented consistency policy.']
    ],
    production: 'Use cache-aside for read-heavy data, include tenant and version in keys, set TTLs with jitter, prevent stampedes with single-flight/locks, bound memory with an eviction policy, monitor hit ratio/latency/evictions and define graceful fallback when Redis is unavailable.',
    pitfalls: ['Cache invalidation is a consistency decision, not merely DEL.', 'A hot key can overload one shard/instance.', 'A cache stampede can send a burst to the database after expiry.', 'Never rely on volatile cache as the only copy of business-critical state.', 'Avoid unbounded key cardinality and PII in key names.'],
    tests: 'Test cache miss/hit, stale data, invalidation after write, Redis outage, concurrent misses, TTL expiry and serialization version changes.',
    questions: [['What is cache-aside?', 'The application checks cache first, loads from source on miss, then populates cache. Writes update the source and invalidate/update the cache.'], ['How do you prevent cache stampede?', 'Use TTL jitter, request coalescing/single-flight, stale-while-revalidate or controlled locks, and protect the origin with concurrency limits.']]
  },
  {
    match: /authentication|authorization|jwt|oauth|security|owasp|rbac|tenant isolation/i,
    title: 'Backend security, authentication and authorization',
    intro: 'Security is a system property across identity, authorization, input validation, secrets, transport, storage, logging and dependency management. Authentication proves an identity; authorization decides what that identity may do to a specific resource.',
    mental: 'Treat every request as untrusted. Establish identity from a verified credential, load the relevant tenant/resource context, authorize the action against ownership and policy, validate input, then execute the operation. Never trust a user-supplied role or tenant ID without server-side verification.',
    syntax: 'principal = verify_access_token(token)\nresource = await repository.get(order_id)\nif resource.tenant_id != principal.tenant_id:\n    raise NotFound()  # avoid leaking cross-tenant existence\nrequire_permission(principal, "orders:read")',
    operations: [
      ['Password hashing', 'Use Argon2id/bcrypt/scrypt with per-password salt.', 'Never encrypt passwords for later recovery.'],
      ['JWT validation', 'Verify signature, allowed algorithm, issuer, audience, expiry and not-before.', 'Decode is not verification.'],
      ['OAuth2/OIDC', 'Use authorization code with PKCE for user-facing clients; validate scopes and token audience.', 'Do not treat ID token as API access token.'],
      ['RBAC', 'Map roles to permissions and permissions to actions.', 'Avoid hard-coded role checks scattered through routes.'],
      ['ABAC', 'Evaluate subject, resource, action and environment attributes.', 'Useful for tenant/resource ownership policies.'],
      ['CSRF/CORS', 'Protect cookie-authenticated state changes; configure explicit origins.', 'CORS is not authentication.'],
      ['Secret management', 'Use a managed secret store and rotation process.', 'Do not commit secrets or bake them into images.'],
      ['Parameterized SQL', 'Pass values as parameters, not string concatenation.', 'Also validate business semantics.']
    ],
    examples: [
      ['Tenant-scoped query', 'stmt = select(Order).where(\n    Order.id == order_id,\n    Order.tenant_id == principal.tenant_id\n)', 'Enforce tenant scope in the data access query, not only in a frontend filter.']
    ],
    production: 'Centralize token verification and policy checks, enforce tenant scope in repositories, use least privilege for users and service identities, rotate secrets, encrypt transport/storage, rate-limit sensitive endpoints, redact logs and run dependency/container scans.',
    pitfalls: ['JWT decoding without signature/claim validation is not authentication.', 'A valid user can still access another tenant resource if ownership is not checked.', 'CORS does not stop non-browser clients.', 'Do not log access tokens, passwords, API keys or sensitive payloads.', 'Long-lived tokens increase impact of theft; design revocation/rotation.'],
    tests: 'Test expired/forged/wrong-audience tokens, missing scopes, cross-tenant IDs, privilege escalation, mass assignment, injection payloads, rate limits and secret redaction.',
    questions: [['Authentication versus authorization?', 'Authentication establishes who the caller is. Authorization decides whether that caller may perform an action on a resource.'], ['What must be validated in a JWT?', 'Signature and allowed algorithm, issuer, audience, expiry/not-before and application-specific claims/scopes.'], ['Why enforce tenant filters in the repository?', 'It makes data isolation part of the query boundary and reduces the chance a route forgets an ownership check.']]
  },
  {
    match: /system design|scalability|availability|reliability|load balancing|rate limit|capacity planning/i,
    title: 'System design and production architecture',
    intro: 'System design is a process for turning requirements and constraints into a system with explicit data ownership, APIs, scaling strategy, failure behavior, security and operational targets. Begin with requirements and estimates—not a list of fashionable technologies.',
    mental: 'A design is a set of trade-offs. State the workload, consistency needs, latency target, availability target, data retention, security boundary and team constraints. Then choose the simplest architecture that meets them and identify bottlenecks and failure domains.',
    syntax: 'Client → CDN / Load Balancer → API layer\n                           ↓\n                    Stateless services\n                     ↙          ↘\n              Cache             Database\n                ↓                  ↓\n            Event broker ← Transactional outbox\n                ↓\n           Async workers',
    operations: [
      ['Requirements', 'Separate functional and non-functional requirements.', 'Quantify latency, availability, throughput, retention and RPO/RTO.'],
      ['Capacity estimate', 'Estimate peak requests/sec, payload sizes, storage growth and concurrency.', 'Use assumptions and safety margin; validate with load tests.'],
      ['Stateless compute', 'Keep request-serving instances replaceable.', 'Persist sessions/workflow state externally.'],
      ['Load balancing', 'Distribute traffic and remove unhealthy instances.', 'Understand health checks and connection draining.'],
      ['Caching', 'Reduce repeated reads and protect origin systems.', 'Define freshness and invalidation.'],
      ['Partitioning/sharding', 'Distribute data or workload by key.', 'Choose key to avoid hotspots and cross-partition transactions.'],
      ['Resilience', 'Timeouts, retries, circuit breakers, bulkheads and graceful degradation.', 'Retries need budgets and idempotency.'],
      ['Observability', 'Metrics, structured logs and traces tied by correlation IDs.', 'Measure user-visible SLOs and error budgets.']
    ],
    examples: [
      ['Design a job ingestion platform', '1. API validates and stores a job request.\n2. Outbox publishes JobSubmitted.\n3. Queue buffers bursts.\n4. Workers claim jobs with leases/idempotency.\n5. Results are persisted with status transitions.\n6. API exposes polling or webhooks.\n7. Metrics track queue age, failure rate and end-to-end latency.', 'Separate acceptance from execution so the API remains responsive during ingestion spikes.']],
    production: 'Write an architecture decision record, draw request and data flows, identify single points of failure, calculate rough capacity, define SLOs, specify timeout/retry budgets, plan schema evolution, secure service identities and produce dashboards/runbooks before launch.',
    pitfalls: ['Designing for hypothetical scale before measuring current constraints.', 'Ignoring hot keys, fan-out and database connection limits.', 'Using retries without idempotency or a retry budget.', 'Failing to define consistency and user-visible pending states.', 'No RPO/RTO or tested recovery plan.'],
    tests: 'Run load, soak and failover tests; simulate dependency latency, queue backlog, database failover, worker crashes, duplicate messages and partial network partitions.',
    questions: [['How do you approach a system design interview?', 'Clarify requirements, estimate load, define APIs/data model, sketch high-level components, deep-dive bottlenecks/failures/security, then state trade-offs and operational metrics.'], ['What is an SLO?', 'A measurable target for service reliability over a time window, such as a percentage of requests meeting a latency threshold.'], ['How do you scale a stateless API?', 'Add instances behind a load balancer, externalize state, tune connection pools, cache safe reads and scale dependencies based on measured bottlenecks.']]
  },
  {
    match: /pickl|serializ/i,
    title: 'Python pickling and serialization — interview reference',
    intro: 'Pickling converts a Python object graph into a byte stream. Unpickling reconstructs the object graph. This guide covers the four APIs, protocols, custom classes, multiprocessing, alternatives and the security boundary interviewers expect you to understand.',
    mental: 'Pickle is Python object serialization, not simply text conversion. The stream records opcodes and references needed to reconstruct supported objects. It can preserve shared references and recursive object graphs. The pickle format is Python-specific; compatibility depends on protocol version, Python implementation/version and the availability of referenced classes and functions.',
    syntax: 'import pickle\\n\\nrecord = {\"id\": 101, \"name\": \"Asha\"}\\npayload = pickle.dumps(record, protocol=pickle.HIGHEST_PROTOCOL)\\nrestored = pickle.loads(payload)\\n\\nwith open(\"record.pkl\", \"wb\") as file:\\n    pickle.dump(record, file)\\nwith open(\"record.pkl\", \"rb\") as file:\\n    loaded = pickle.load(file)',
    operations: [
      ['pickle.dump(obj, file)', 'Serialize obj and write the byte stream to a binary file-like object.', 'Use a file opened with wb.'],
      ['pickle.dumps(obj)', 'Serialize obj and return bytes in memory.', 'Useful when an API/library expects bytes or for controlled IPC.'],
      ['pickle.load(file)', 'Read a pickle stream from a binary file-like object and reconstruct the object.', 'Use a file opened with rb; only load trusted content.'],
      ['pickle.loads(data)', 'Reconstruct an object from a bytes-like pickle stream.', 'Never pass untrusted network or user-supplied bytes.'],
      ['protocol', 'Selects the pickle format capabilities and compatibility level.', 'pickle.HIGHEST_PROTOCOL selects the highest protocol supported by the running interpreter.'],
      ['__getstate__ / __setstate__', 'Customize which instance state is saved and how it is restored.', 'Avoid serializing transient resources such as open sockets or database connections.']
    ],
    examples: [
      ['Bytes round-trip', 'import pickle\\nvalue = {\"items\": [1, 2, 3], \"active\": True}\\nblob = pickle.dumps(value)\\ncopy = pickle.loads(blob)\\nassert copy == value\\nprint(type(blob))  # <class \\'bytes\\'>', 'dumps returns bytes; loads reconstructs the original Python value.'],
      ['File round-trip', 'import pickle\\nsettings = {\"retries\": 3, \"timeout\": 10}\\nwith open(\"settings.pkl\", \"wb\") as f:\\n    pickle.dump(settings, f)\\nwith open(\"settings.pkl\", \"rb\") as f:\\n    restored = pickle.load(f)', 'dump/load work with binary file-like objects. The file extension is convention, not a requirement.'],
      ['Custom class', 'class Employee:\\n    def __init__(self, name, salary):\\n        self.name = name\\n        self.salary = salary\\n\\n# Define Employee at module scope, then pickle.dump(employee, file)', 'The class definition must be importable when unpickling. Moving or renaming the module/class can break old pickle files.'],
      ['Multiprocessing boundary', 'from multiprocessing import Pool\\n\\ndef square(value):\\n    return value * value\\n\\nif __name__ == \"__main__\":\\n    with Pool(4) as pool:\\n        print(pool.map(square, [1, 2, 3, 4]))', 'Multiprocessing commonly serializes task arguments and results. Under spawn, module-level functions and the main guard are especially important.']
    ],
    production: 'Use pickle only inside a trusted Python environment when Python object fidelity is useful, such as controlled local persistence, caches or multiprocessing. Do not use it as a public API format, long-term cross-language contract or untrusted upload format. For durable storage, version the data model, record the protocol/runtime assumptions, test restore compatibility and plan migrations. Prefer JSON for interoperable API payloads and explicit schemas for long-lived contracts.',
    pitfalls: [
      'Unpickling untrusted bytes can execute arbitrary code. Treat every pickle file as executable input and load only from trusted, integrity-protected sources.',
      'A class may fail to unpickle after its module path or class name changes.',
      'Lambdas, nested functions, generators, open file handles, sockets, locks and live database connections are generally not picklable with the standard module.',
      'Pickle is Python-specific and is not a safe interchange format between unrelated services or languages.',
      'A successful pickle round-trip does not guarantee compatibility across future application versions.',
      'Pickle protocol compatibility and Python object compatibility are separate concerns; test both.'
    ],
    tests: 'Test round-trips for supported built-in types and custom classes; empty and nested structures; shared references/cycles where relevant; old-version fixtures; missing/renamed class modules; corrupted/truncated bytes; and rejection of untrusted inputs at the application boundary. Never test malicious payloads by loading them in a production interpreter.',
    questions: [
      ['What is pickling and unpickling?', 'Pickling serializes a Python object graph into a byte stream. Unpickling reconstructs Python objects from that stream.'],
      ['What is the difference between dump and dumps?', 'dump(obj, file) writes the pickle stream to a binary file-like object. dumps(obj) returns the serialized bytes in memory.'],
      ['What is the difference between load and loads?', 'load(file) reads from a binary file-like object. loads(data) reads from bytes or another supported bytes-like object.'],
      ['Why must pickle files be opened in binary mode?', 'Pickle produces and consumes bytes, so use wb when writing and rb when reading.'],
      ['Is pickle secure?', 'No. Unpickling untrusted data can execute arbitrary code. Only load data from trusted, integrity-protected sources.'],
      ['Pickle vs JSON?', 'Pickle supports many Python-specific object types and object graphs but is Python-specific and unsafe for untrusted input. JSON is text-based, interoperable and better suited to APIs, but supports a smaller set of native data types.'],
      ['Can custom class instances be pickled?', 'Usually yes, when the class is importable at unpickling time. The module and qualified class name must remain resolvable; instance state can be customized with supported state hooks.'],
      ['Why does multiprocessing use pickle?', 'Process boundaries have separate memory spaces. Arguments and results often need serialization so they can be transferred between parent and worker processes.'],
      ['Why might a lambda or nested function fail to pickle?', 'The standard pickle module generally serializes functions by qualified module reference, not by capturing their code and closure. Lambdas and local functions usually do not have a stable importable reference.'],
      ['What is a pickle protocol?', 'A version of the pickle binary format that defines available opcodes and serialization capabilities. Choose a protocol compatible with the Python runtimes that must read the data.'],
      ['How would you safely persist objects long term?', 'Prefer a versioned schema such as JSON or a database model for durable contracts. If pickle is required, restrict access, verify integrity, pin compatibility expectations and test migrations and restores.']
    ]
  },
const fallback = {
  title: 'Advanced engineering study guide',
  intro: 'Master this subject by moving from its contract to its internal model, operational behavior and trade-offs. The original lesson gives the first explanation; this guide adds a repeatable method for studying the concept deeply.',
  mental: 'Identify the abstraction, the state it owns, the guarantees it offers and the failure boundaries around it. Then trace one realistic request through the complete lifecycle.',
  syntax: '# Start with the smallest valid example\n# Add validation, failure handling and observability\n# Measure behavior with realistic data and load',
  operations: [
    ['Contract', 'Document valid inputs, outputs, errors, defaults and compatibility guarantees.', 'Make invalid states explicit.'],
    ['Lifecycle', 'Trace construction, execution, state transitions, cleanup and shutdown.', 'Look for resource leaks and hidden shared state.'],
    ['Complexity', 'Estimate time, memory, network round trips and storage growth.', 'Include worst-case and high-cardinality behavior.'],
    ['Concurrency', 'Identify races, locks, ordering assumptions and duplicate execution.', 'Test simultaneous requests and retries.'],
    ['Security', 'Validate trust boundaries, permissions, secrets and data exposure.', 'Apply least privilege and safe defaults.'],
    ['Operations', 'Define metrics, logs, alerts, recovery and ownership.', 'A feature is incomplete without a runbook.']
  ],
  examples: [
    ['Trace the lifecycle', 'Input → validation → domain rule → dependency call → durable state change → response/event → telemetry', 'For every arrow, write down what can fail and how the system recovers.']
  ],
  production: 'Translate the concept into a real use case. Define ownership, contracts, data flow, security, timeout/retry policy, observability and a rollback/recovery plan. Prefer explicit boundaries and small independently testable units.',
  pitfalls: ['Learning syntax without understanding lifecycle and guarantees.', 'Ignoring worst-case input size, concurrency and resource limits.', 'Testing only successful execution.', 'Assuming retries are safe without idempotency.', 'Failing to define operational ownership and recovery.'],
  tests: 'Create a test matrix for valid input, invalid input, empty/boundary values, duplicate execution, concurrency, dependency timeout, partial failure, recovery and security permissions.',
  questions: [['Explain the concept and its guarantees.', 'State what it does, what it does not guarantee and the assumptions required for correct use.'], ['How would you use it in a production Python backend?', 'Identify the use case, boundary, owner, dependencies, validation, failure handling, telemetry and tests.'], ['How would you debug a production issue?', 'Reproduce with correlation IDs and representative inputs; inspect logs, metrics, traces and dependency health; isolate the failing boundary; mitigate safely; then add a regression test.']]
}

function resolveReference(name) {
  const normalized = (name || '').toLowerCase()
  return references.find(item => item.match.test(normalized)) || fallback
}

export default function DeepLessonContent({ lesson }) {
  const reference = resolveReference(lesson?.name)
  return <section className="deep-reference" id="lesson-deep-reference">
    <div className="deep-reference-heading">
      <span className="knowledge-section-label">EXTENDED TECHNICAL REFERENCE · BEGINNER TO ADVANCED</span>
      <h3>{reference.title}</h3>
      <p>{reference.intro}</p>
    </div>
    <div className="deep-reference-block">
      <h4>1. Mental model and internal behaviour</h4>
      <p>{reference.mental}</p>
    </div>
    <div className="deep-reference-block">
      <h4>2. Syntax and canonical shape</h4>
      <pre className="knowledge-code"><code>{reference.syntax}</code></pre>
    </div>
    <div className="deep-reference-block">
      <h4>3. Operations, APIs and complexity</h4>
      <div className="deep-operations">
        {reference.operations.map(([name, behavior, cost]) => <article key={name}>
          <strong>{name}</strong><p>{behavior}</p><small>{cost}</small>
        </article>)}
      </div>
    </div>
    <div className="deep-reference-block">
      <h4>4. Worked examples and reasoning</h4>
      {reference.examples.map(([title, code, explanation]) => <article className="deep-example" key={title}>
        <h5>{title}</h5><pre className="knowledge-code"><code>{code}</code></pre><p>{explanation}</p>
      </article>)}
    </div>
    <div className="deep-reference-block">
      <h4>5. Real-world production application</h4>
      <p>{reference.production}</p>
    </div>
    <div className="deep-reference-block">
      <h4>6. Common mistakes and design warnings</h4>
      <ul>{reference.pitfalls.map(item => <li key={item}>{item}</li>)}</ul>
    </div>
    <div className="deep-reference-block">
      <h4>7. Testing and verification checklist</h4>
      <p>{reference.tests}</p>
    </div>
    <div className="deep-reference-block">
      <h4>8. Interview questions with expected answers</h4>
      <div className="knowledge-qa">{reference.questions.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
    </div>
  </section>
}
