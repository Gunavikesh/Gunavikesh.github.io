const labs=String.raw`Two sum|Arrays|0|Return indices of two distinct numbers that add up to target, or an empty list if no pair exists. Return the first pair completed in a left-to-right scan.|two_sum(nums, target)|([2,7,11,15],9)==[0,1];([3,3],6)==[0,1];([1],2)==[]
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen.setdefault(x, i)
    return []
# Test before inserting so one index cannot be reused. O(n) average time and space.
@
Reverse a number|Numbers|0|Reverse decimal digits, retaining the sign and dropping leading zeros. Use arithmetic only.|reverse(n)|(120)==21;(-301)==-103;(0)==0
    x, result = abs(n), 0
    while x:
        x, digit = divmod(x, 10)
        result = result * 10 + digit
    return -result if n < 0 else result
@
First unique character|Strings|0|Return the first character that occurs exactly once, or None.|unique(s)|("swiss")=="w";("aabb")==None;("")==None
    from collections import Counter
    counts = Counter(s)
    return next((c for c in s if counts[c] == 1), None)
@
Memoized Fibonacci|Recursion|1|Compute the nth Fibonacci number using cached recursion for n between 0 and 200. Start with 0 and 1.|fib(n)|(0)==0;(10)==55;(40)==102334155
    from functools import cache
    @cache
    def f(i):
        return i if i < 2 else f(i-1) + f(i-2)
    return f(n)
@
Lazy batches|Generators|1|Yield lists of at most size items without reading the entire iterable. Size is positive. Return a generator.|batches(items, size)|([1,2,3],2).__next__()==[1,2];([9],4).__next__()==[9];(iter(range(6)),3).__next__()==[0,1,2]
    from itertools import islice
    it = iter(items)
    while chunk := list(islice(it, size)):
        yield chunk
@
Flatten nested lists|Recursion|1|Flatten lists of arbitrarily nested integers in left-to-right order without changing the input.|flatten(xs)|([1,[2,[3]],4])==[1,2,3,4];([[],[5]])==[5];([])==[]
    stack, out = list(reversed(xs)), []
    while stack:
        x = stack.pop()
        if isinstance(x, list):
            stack.extend(reversed(x))
        else:
            out.append(x)
    return out
@
Concurrent squares|Asyncio|1|Use asyncio.run in a synchronous wrapper to collect concurrent square computations in input order. Each coroutine should yield control once.|squares(nums)|([3,2])==[9,4];([])==[];([-2])==[4]
    import asyncio
    async def square(x):
        await asyncio.sleep(0)
        return x*x
    async def collect():
        return await asyncio.gather(*(square(x) for x in nums))
    return asyncio.run(collect())
@
Bounded work queue|Scheduling|2|Given task durations in arrival order, assign each to the next free worker. Return the finishing time of the final outstanding job. There is at least one worker.|makespan(times, workers)|([3,1,2,5],2)==8;([],3)==0;([2,2],1)==4
    import heapq
    free = [0] * workers
    for t in times:
        heapq.heapreplace(free, free[0] + t)
    return max(free)
@
Cache decorator|Decorators|1|Write a decorator for a pure function of one hashable argument that reuses previous results. Use a private dictionary in a closure.|memo(fn)|(abs)(-4)==4;(str)(5)=="5";(len)("abc")==3
    from functools import wraps
    cache = {}
    @wraps(fn)
    def wrapped(x):
        if x not in cache:
            cache[x] = fn(x)
        return cache[x]
    return wrapped
# For long-lived processes, bound the cache or use functools.lru_cache.
@
Streaming CSV totals|File handling|1|Parse CSV text with a header name,amount. Return summed integer amounts grouped by name. Support quoted names containing commas.|csv_totals(text)|("name,amount\na,1\na,2")=={"a":3};("name,amount\n")=={};('name,amount\n"a,b",5')=={"a,b":5}
    import csv, io
    result = {}
    for row in csv.DictReader(io.StringIO(text)):
        name = row['name']
        result[name] = result.get(name, 0) + int(row['amount'])
    return result
@
Longest unique substring|Sliding window|1|Return the length of the longest contiguous substring without repeating characters.|longest(s)|("abcabcbb")==3;("abba")==2;("")==0
    left = best = 0
    last = {}
    for i, c in enumerate(s):
        left = max(left, last.get(c, -1) + 1)
        last[c] = i
        best = max(best, i - left + 1)
    return best
# Each character enters once. O(n) time, O(distinct characters) space.
@
First insertion point|Binary search|0|Return the first position where x can be inserted in a sorted list. Implement binary search.|lower(nums, x)|([1,3,3,5],3)==1;([],1)==0;([1,2],4)==2
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < x:
            lo = mid + 1
        else:
            hi = mid
    return lo
@
Valid brackets|Stack|0|Check whether a string of round, square and curly brackets is properly nested.|valid(s)|("([])")==True;("([)]")==False;("]")==False;("")==True
    stack = []
    pair = {')':'(', ']':'[', '}':'{'}
    for c in s:
        if c in pair:
            if not stack or stack.pop() != pair[c]:
                return False
        else:
            stack.append(c)
    return not stack
@
Linked list cycle|Pointers|1|A list gives the next index for each node starting at 0. A link of -1 ends the list. Detect a reachable cycle with O(1) additional space.|cycle(links)|([1,2,1])==True;([1,-1])==False;([])==False
    if not links:
        return False
    slow = fast = 0
    while fast != -1 and links[fast] != -1:
        slow = links[slow]
        fast = links[links[fast]]
        if slow == fast:
            return True
    return False
@
Shortest route|Graphs|1|Find the minimum edge count in an unweighted directed graph given as an adjacency dictionary. Return -1 if unreachable.|distance(graph, a, b)|({1:[2,3],2:[3]},1,3)==1;({},1,2)==-1;({},2,2)==0
    from collections import deque
    q, seen = deque([(a, 0)]), {a}
    while q:
        v, d = q.popleft()
        if v == b:
            return d
        for w in graph.get(v, []):
            if w not in seen:
                seen.add(w)
                q.append((w, d + 1))
    return -1
@
Validate a BST|Trees|2|A node is (value, left, right) or None. Check all descendant bounds. Reject duplicate keys.|bst(root)|((2,(1,None,None),(3,None,None)))==True;((2,None,(4,(1,None,None),None)))==False;(None)==True
    def check(node, lo, hi):
        if node is None:
            return True
        v, left, right = node
        return lo < v < hi and check(left, lo, v) and check(right, v, hi)
    return check(root, float('-inf'), float('inf'))
@
Minimum coins|Dynamic programming|1|Return the fewest positive denomination coins needed to make amount, with unlimited supply. Return -1 when impossible.|coins(values, amount)|([1,3,4],6)==2;([2],3)==-1;([],0)==0
    dp = [0] + [amount + 1] * amount
    for total in range(1, amount+1):
        for v in values:
            if v <= total:
                dp[total] = min(dp[total], 1 + dp[total-v])
    return dp[-1] if dp[-1] <= amount else -1
@
Edit distance|Dynamic programming|2|Count the fewest single-character inserts, deletes and substitutions needed to turn a into b. Keep only two rows.|edits(a, b)|("kitten","sitting")==3;("","abc")==3;("egg","egg")==0
    if len(b) > len(a):
        a, b = b, a
    row = list(range(len(b)+1))
    for i, x in enumerate(a, 1):
        prev, row = row, [i]
        for j, y in enumerate(b, 1):
            row.append(min(row[-1]+1, prev[j]+1, prev[j-1]+(x != y)))
    return row[-1]
@
Validate a request|API contracts|0|Accept a dict with a nonblank string name and a positive integer quantity. Reject booleans as quantities.|accept(body)|({"name":"x","qty":1})==True;({"name":"x","qty":True})==False;({})==False
    name, qty = body.get('name'), body.get('qty')
    return isinstance(name, str) and bool(name.strip()) and type(qty) is int and qty > 0
@
URL parameters|REST|0|Return query parameters as a dictionary of lists, keeping repeated keys and blanks. Input excludes the question mark.|params(query)|("x=1&x=2")=={"x":["1","2"]};("a=")=={"a":[""]};("q=a+b")=={"q":["a b"]}
    from urllib.parse import parse_qs
    return parse_qs(query, keep_blank_values=True)
@
Cursor page|Pagination|1|Rows are ascending (timestamp, id) pairs. Return at most n rows strictly after the given pair. Seek in logarithmic time.|page(rows, cursor, n)|([(1,1),(1,2),(2,1)],(1,1),1)==[(1,2)];([],(0,0),5)==[];([(2,3)],(2,3),1)==[]
    from bisect import bisect_right
    i = bisect_right(rows, cursor)
    return rows[i:i+n]
@
Idempotent requests|API design|1|For each (key, payload) return new, replay or conflict. Keep the original payload on conflict.|requests(events)|([(1,"x"),(1,"x"),(1,"y")])==["new","replay","conflict"];([])==[];([(2,None)])==["new"]
    seen, out = {}, []
    for k, value in events:
        out.append('new' if k not in seen else 'replay' if seen[k] == value else 'conflict')
        seen.setdefault(k, value)
    return out
# In production, enforce uniqueness atomically in a durable store.
@
Left join totals|SQL modelling|0|Compute the line total for every order including those with no lines. Each line is (order_id, amount). Ignore unrelated lines.|totals(orders, lines)|([1,2],[(1,3),(1,2)])=={1:5,2:0};([],[(1,2)])=={};([5],[])=={5:0}
    out = dict.fromkeys(orders, 0)
    for k, value in lines:
        if k in out:
            out[k] += value
    return out
# SQL equivalent uses LEFT JOIN, GROUP BY and COALESCE(SUM(amount), 0).
@
Second salary|SQL ranking|0|Return the second highest distinct salary, or None. Avoid sorting the full input.|second(values)|([4,4,3,1])==3;([1])==None;([-2,-1])==-2
    import heapq
    top = heapq.nlargest(2, set(values))
    return top[1] if len(top) == 2 else None
@
Dense ranks|Window functions|1|Return descending dense ranks in original input order, assigning ties the same rank.|ranks(values)|([40,20,40,10])==[1,2,1,3];([])==[];([8,8])==[1,1]
    rank = {x:i for i,x in enumerate(sorted(set(values),reverse=True),1)}
    return [rank[x] for x in values]
@
Latest event|Grouping|1|Rows are (account, time, id). Return each account’s newest event id, breaking ties with the highest id.|latest(rows)|([("a",1,3),("a",1,5)])=={"a":5};([])=={};([(1,3,1),(1,1,9)])=={1:1}
    best = {}
    for k, t, i in rows:
        best[k] = max((t,i), best.get(k,(t,i)))
    return {k:v[1] for k,v in best.items()}
@
Ledger reconciliation|Transactions|1|Entries are (transfer_id, signed_cents). Return sorted IDs whose entries fail to balance.|unbalanced(entries)|([(1,-2),(1,2),(2,3)])==[2];([])==[];([(4,1),(2,1)])==[2,4]
    from collections import defaultdict
    net = defaultdict(int)
    for k, delta in entries:
        net[k] += delta
    return sorted(k for k,v in net.items() if v != 0)
@
Detect a deadlock|Directed graphs|2|Given (waiting, holding) dependency edges, detect a directed cycle anywhere in the wait graph.|deadlock(edges)|([(1,2),(2,1)])==True;([(1,2),(2,3)])==False;([(1,1)])==True
    from graphlib import TopologicalSorter, CycleError
    g = TopologicalSorter()
    for a,b in edges:
        g.add(a,b)
    try:
        list(g.static_order())
        return False
    except CycleError:
        return True
@
Nested fields|MongoDB|0|Read a dotted path through nested dictionaries. Return None for a missing field or invalid intermediate object.|lookup(doc, path)|({"a":{"b":3}},"a.b")==3;({},"a.b")==None;({"a":1},"a.b")==None
    for k in path.split('.'):
        if not isinstance(doc, dict):
            return None
        doc = doc.get(k)
    return doc
@
Unwind tags|Aggregation|0|Count all tag occurrences across documents. Skip missing tag arrays.|tags(docs)|([{"tags":["a","b"]},{"tags":["a"]}])=={"a":2,"b":1};([{}])=={};([])=={}
    from collections import Counter
    return dict(Counter(t for doc in docs for t in doc.get('tags', [])))
@
LRU cache|Design|2|Given capacity and a sequence of keys, return total misses. Access refreshes recency. Support zero capacity.|misses(capacity, keys)|(2,[1,2,1,3,2])==4;(0,[1,1])==2;(1,[1,1])==1
    from collections import OrderedDict
    cache, count = OrderedDict(), 0
    for k in keys:
        if k not in cache:
            count += 1
        cache[k] = True
        cache.move_to_end(k)
        if len(cache) > capacity:
            cache.popitem(last=False)
    return count
@
Consistent hash ring|Sharding|1|Choose the first sorted node position greater than or equal to each key hash. Wrap around. Nodes are nonempty.|route(nodes, keys)|([10,20],[5,20,21])==[10,20,10];([5],[7])==[5];([1],[])==[]
    from bisect import bisect_left
    return [nodes[bisect_left(nodes,k) % len(nodes)] for k in keys]
@
Service dependencies|Topological sort|1|Given a dictionary of service to prerequisites, return a valid startup order for a chain. Return an empty list for cycles.|startup(deps)|({"api":["db"],"db":[]})==["db","api"];({"a":["b"],"b":["a"]})==[];({})==[]
    from graphlib import TopologicalSorter, CycleError
    try:
        return list(TopologicalSorter(deps).static_order())
    except CycleError:
        return []
@
Group anagrams|Hashing|1|Group lowercase words by anagram signature. Preserve the first appearance of each group and the order within it.|group(words)|(["tea","bat","eat"])==[["tea","eat"],["bat"]];([])==[];(["a","a"])==[["a","a"]]
    groups = {}
    for word in words:
        key = ''.join(sorted(word))
        groups.setdefault(key, []).append(word)
    return list(groups.values())
@
Backoff schedule|Retries|0|Return n delays starting at base, doubling until capped at cap. Exclude jitter for this exercise.|backoff(n, base, cap)|(4,2,5)==[2,4,5,5];(0,1,2)==[];(2,9,3)==[3,3]
    result = []
    for _ in range(n):
        result.append(min(base, cap))
        base = min(base * 2, cap)
    return result
@
Open a circuit|Resilience|1|For a list of booleans where True means success, return the first index that completes k consecutive failures, or -1. k is positive.|trip(results, k)|([False,True,False,False],2)==3;([],2)==-1;([True,False],1)==1
    failures = 0
    for i, ok in enumerate(results):
        failures = 0 if ok else failures+1
        if failures >= k:
            return i
    return -1
@
Merge maintenance windows|Intervals|1|Merge overlapping or touching [start,end] windows in sorted order. Preserve the input.|merge(windows)|([[4,6],[1,4],[8,9]])==[[1,6],[8,9]];([])==[];([[1,9],[2,3]])==[[1,9]]
    out = []
    for a,b in sorted(windows):
        if out and a <= out[-1][1]:
            out[-1][1] = max(out[-1][1], b)
        else:
            out.append([a,b])
    return out
@
Lowest latency route|Dijkstra|2|Edges are (source, destination, nonnegative cost). Find the minimum directed cost from a to b or -1. Nodes are integers.|cost(edges, a, b)|([(1,2,5),(1,3,1),(3,2,2)],1,2)==3;([],1,2)==-1;([],1,1)==0
    import heapq
    graph = {}
    for u,v,w in edges:
        graph.setdefault(u, []).append((v,w))
    queue, done = [(0,a)], set()
    while queue:
        d,u = heapq.heappop(queue)
        if u in done:
            continue
        if u == b:
            return d
        done.add(u)
        for v,w in graph.get(u, []):
            if v not in done:
                heapq.heappush(queue, (d+w,v))
    return -1
@
Sliding rate limiter|Queues|2|Allow at most k accepted requests in (now-span, now]. Return decisions for ascending timestamps. span is positive.|allow(times, k, span)|([0,1,2,5],2,5)==[True,True,False,True];([1],0,2)==[False];([],1,1)==[]
    from collections import deque
    q, result = deque(), []
    for t in times:
        while q and q[0] <= t-span:
            q.popleft()
        ok = len(q) < k
        result.append(ok)
        if ok:
            q.append(t)
    return result
@
Short URL codes|Encoding|1|Encode a nonnegative integer using base 62 with digits, lowercase then uppercase letters.|encode(n)|(0)=="0";(62)=="10";(61)=="Z"
    import string
    chars = string.digits + string.ascii_letters
    out = []
    while n:
        n,r = divmod(n,62)
        out.append(chars[r])
    return ''.join(reversed(out)) or '0'
@
Commit watermark|Kafka|1|Return the next unprocessed offset starting at base, even when completions arrive out of order.|offset(base, done)|(3,[5,3])==4;(0,[1,0,2])==3;(9,[])==9
    ready = set(done)
    while base in ready:
        base += 1
    return base
@
Partition lag|Streaming|0|Given per-partition end offsets and next offsets to consume, return total nonnegative lag. Missing positions start at zero.|lag(ends, positions)|({0:10,1:4},{0:6})==8;({0:2},{0:5})==0;({},{})==0
    return sum(max(0, end-positions.get(p,0)) for p,end in ends.items())
@
Deduplicate events|Streaming|0|Keep the first record for each id in original order. Records are (id, value) pairs.|dedup(records)|([(1,"a"),(1,"b")])==[(1,"a")];([])==[];([(2,0),(1,0)])==[(2,0),(1,0)]
    seen = {}
    for pair in records:
        seen.setdefault(pair[0], pair)
    return list(seen.values())
@
Merge sorted logs|Heap|2|Merge any number of sorted timestamp lists, retaining duplicates. Use a heap rather than re-sorting.|logs(streams)|([[1,3],[1,2],[]])==[1,1,2,3];([])==[];([[2]])==[2]
    import heapq
    return list(heapq.merge(*streams))
# O(n log k) for k streams, with O(k) state besides output.
@
S3 object prefixes|Strings|0|Group object keys by the text preceding the first slash. Use an empty prefix for root files. Count objects.|prefixes(keys)|(["a/x","a/y","b/z"])=={"a":2,"b":1};(["x"])=={"":1};([])=={}
    from collections import Counter
    return dict(Counter(k.split('/',1)[0] if '/' in k else '' for k in keys))
@
Plan upload parts|Arithmetic|0|Split a byte count into inclusive [start,end] ranges of at most size bytes. size is positive.|parts(total, size)|(7,3)==[[0,2],[3,5],[6,6]];(0,2)==[];(4,4)==[[0,3]]
    return [[i,min(i+size,total)-1] for i in range(0,total,size)]
@
Peak concurrency|Sweep line|2|Find the maximum concurrent tasks across nonempty half-open intervals [start,end). End events come first in ties.|peak(jobs)|([(1,3),(2,4),(3,5)])==2;([])==0;([(0,1),(1,2)])==1
    events = [(t,delta) for a,b in jobs for t,delta in [(a,1),(b,-1)]]
    active = best = 0
    for _, delta in sorted(events):
        active += delta
        best = max(best, active)
    return best
@
Partial batch failures|SQS|0|Build the Lambda partial batch response from (message_id, success) tuples.|failures(items)|([("a",False),("b",True)])=={"batchItemFailures":[{"itemIdentifier":"a"}]};([])=={"batchItemFailures":[]};([("a",True)])=={"batchItemFailures":[]}
    return {"batchItemFailures":[{"itemIdentifier":k} for k,ok in items if not ok]}
@
Layer cache|Docker|0|Count reusable steps in the identical prefix of two ordered build signatures. Stop at the first change.|reuse(old, new)|([1,2,3],[1,4,3])==1;([],[])==0;([1,2],[1])==1
    count = 0
    for a,b in zip(old,new):
        if a != b:
            break
        count += 1
    return count
@
Pack a worker|Knapsack|2|Each job has a positive memory cost and a nonnegative value. Return maximum value within capacity. Each job may run once.|pack(jobs, capacity)|([(1,2),(3,6),(4,7)],4)==8;([],5)==0;([(1,3)],2)==3
    dp = [0]*(capacity+1)
    for cost,value in jobs:
        for i in range(capacity,cost-1,-1):
            dp[i] = max(dp[i],dp[i-cost]+value)
    return dp[-1]
@
Test combinations|Automation|0|Return the Cartesian product of a list of parameter lists as tuples in input order.|cases(groups)|([[1,2],[3]])==[(1,3),(2,3)];([[]])==[];([])==[()]
    from itertools import product
    return list(product(*groups))
@
Flaky tests|Sets|0|Given (name, passed) results, list in sorted order the tests with both a pass and a failure.|flaky(results)|([("a",True),("a",False)])==["a"];([])==[];([("a",True)])==[]
    passed = {k for k,v in results if v}
    failed = {k for k,v in results if not v}
    return sorted(passed & failed)
@
Scope check|Sets|0|Return True if all required scopes are present among the user’s grants. Match exact names.|permits(grants, required)|(["read"],["read","write"])==False;([],[])==True;(["read","write"],["read"])==True
    return set(required).issubset(grants)
@
Mask log fields|Recursion|1|Replace values under keys password and token, ignoring case, with ***. Traverse nested dicts and lists without mutating the input.|redact(obj)|({"Token":"x"})=={"Token":"***"};([{"password":"x"}])==[{"password":"***"}];({"id":1})=={"id":1}
    if isinstance(obj, list):
        return [redact(v) for v in obj]
    if isinstance(obj, dict):
        return {k:'***' if k.lower() in ('token','password') else redact(v) for k,v in obj.items()}
    return obj
# A teaching subset. Prefer an explicit allowlist of safe log fields.
@
Nearest-rank percentile|Metrics|1|Compute percentile p in (0,100] with nearest rank. Return None for empty samples.|percentile(samples, p)|([1,9,2,5],50)==2;([],99)==None;([3,7],99)==7
    import math
    if samples:
        return sorted(samples)[math.ceil(len(samples)*p/100)-1]
@
Top error codes|Heap|1|Return k most frequent error codes, highest count first. Ties keep first appearance.|top(codes, k)|([500,503,503],2)==[503,500];([],3)==[];([502,503],1)==[502]
    from collections import Counter
    return [c for c,_ in Counter(codes).most_common(k)]
@
Missing sequence ranges|Recovery|1|Return inclusive gaps between sorted unique sequence numbers without enumerating every missing value.|gaps(ids)|([1,4,5,8])==[[2,3],[6,7]];([])==[];([1,2])==[]
    return [[a+1,b-1] for a,b in zip(ids,ids[1:]) if b-a > 1]
@
Rolling maximum|Monotonic deque|2|Return the maximum of every full window of length k in linear time. k is positive.|maxima(xs, k)|([1,3,-1,-3,5,3,6,7],3)==[3,3,5,5,6,7];([],1)==[];([1,1],2)==[1]
    from collections import deque
    q, out = deque(), []
    for i,x in enumerate(xs):
        while q and q[0] <= i-k:
            q.popleft()
        while q and xs[q[-1]] <= x:
            q.pop()
        q.append(i)
        if i >= k-1:
            out.append(xs[q[0]])
    return out
@
Maximum compatible meetings|Greedy|1|Choose the largest number of non-overlapping positive-length meetings. Touching endpoints are allowed.|schedule(slots)|([(1,5),(1,2),(2,4)])==2;([])==0;([(1,3),(2,4)])==1
    end, count = float('-inf'), 0
    for a,b in sorted(slots,key=lambda s:s[1]):
        if a >= end:
            end, count = b, count+1
    return count
@
Median of two sorted arrays|Binary search|2|Return the median of two sorted arrays in logarithmic time without merging. At least one is nonempty.|median(a, b)|([1,3],[2])==2;([1,2],[3,4])==2.5;([],[0])==0;([2,2],[2])==2
    if len(a) > len(b):
        return median(b,a)
    m,n = len(a),len(b)
    lo,hi = 0,m
    inf = float('inf')
    while lo <= hi:
        i = (lo+hi)//2
        j = (m+n+1)//2-i
        x,y = a[i-1] if i else -inf, a[i] if i<m else inf
        u,v = b[j-1] if j else -inf, b[j] if j<n else inf
        if x > v:
            hi = i-1
        elif u > y:
            lo = i+1
        else:
            left = max(x,u)
            return left if (m+n)%2 else (left+min(y,v))/2
@
Reverse a string|Strings|0|Reverse the input string without using reversed().|reverse_text(s)|("Python")=="nohtyP";("")=="";("a b")=="b a"
    return s[::-1]
@
Factorial|Recursion|0|Compute n factorial for integers from 0 to 100 without math.factorial.|factorial(n)|(0)==1;(1)==1;(5)==120
    return 1 if n < 2 else n * factorial(n-1)
@
Prime check|Numbers|0|Check whether an integer is prime. Stop at the square root.|prime(n)|(2)==True;(49)==False;(-1)==False;(97)==True
    from math import isqrt
    return n > 1 and all(n % d for d in range(2,isqrt(n)+1))
@
Round-robin tasks|Queues|1|Return the completion order of tasks using a one-unit time slice per turn. Each duration is a positive integer. Identify tasks by zero-based position.|round_robin(times)|([3,1,2])==[1,2,0];([])==[];([2,2])==[0,1]
    from collections import deque
    q, out = deque(enumerate(times)), []
    while q:
        i,t = q.popleft()
        if t == 1:
            out.append(i)
        else:
            q.append((i,t-1))
    return out
@
Balanced context|Context managers|1|Use a context manager to append open, then work and finally close to a fresh list. Simulate a ValueError after work if fail is True and append caught only after cleanup.|trace(fail)|(False)==["open","work","close"];(True)==["open","work","close","caught"]
    from contextlib import contextmanager
    result = []
    @contextmanager
    def resource():
        result.append('open')
        try:
            yield
        finally:
            result.append('close')
    try:
        with resource():
            result.append('work')
            if fail:
                raise ValueError()
    except ValueError:
        result.append('caught')
    return result
@
Palindrome check|Two pointers|0|Ignore case, spaces and punctuation. Determine whether the remaining alphanumeric characters read the same in reverse.|palindrome(s)|("Race car!")==True;("Python")==False;("")==True
    text = ''.join(c for c in s.casefold() if c.isalnum())
    return text == text[::-1]
@
Reverse a linked list|Pointers|1|Each node is a mutable [value,next_node] pair. Reverse links in place and return the new head. None ends the list.|reverse_nodes(head)|([1,[2,None]])==[2,[1,None]];(None)==None;([0,None])==[0,None]
    prev = None
    while head:
        nxt = head[1]
        head[1] = prev
        prev,head = head,nxt
    return prev
@
Number of islands|Flood fill|1|Count four-connected groups of ones in a rectangular grid of zeros and ones. Preserve the input grid.|islands(grid)|([[1,0],[0,1]])==2;([[1,1],[1,0]])==1;([])==0
    land = {(i,j) for i,row in enumerate(grid) for j,x in enumerate(row) if x}
    count = 0
    while land:
        count += 1
        stack = [land.pop()]
        while stack:
            i,j = stack.pop()
            for pos in [(i-1,j),(i+1,j),(i,j-1),(i,j+1)]:
                if pos in land:
                    land.remove(pos)
                    stack.append(pos)
    return count
@
Longest increasing subsequence|Dynamic programming|2|Return the length of the longest strictly increasing subsequence in O(n log n).|lis(nums)|([10,9,2,5,3,7,101,18])==4;([7,7])==1;([])==0
    from bisect import bisect_left
    tails = []
    for x in nums:
        i = bisect_left(tails,x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)
@
Merge patch|REST|1|Apply a flat object patch. A null value removes the property. Return a new object.|patch(obj, changes)|({"x":1},{"x":None})=={};({},{"x":2})=={"x":2};({"x":1},{})=={"x":1}
    result = obj.copy()
    for key,value in changes.items():
        if value is None:
            result.pop(key,None)
        else:
            result[key] = value
    return result
@
Validate API versions|Sorting|1|Return the highest dotted numeric version, or None if empty. All versions have three integer parts.|newest(versions)|(["1.10.0","1.9.0"])=="1.10.0";([])==None;(["2.0.0","1.9.1"])=="2.0.0"
    return max(versions,key=lambda s:tuple(map(int,s.split('.'))),default=None)
@
SQL customers without orders|SQL query|0|Return a SQL string listing id from customers(id) with no orders in orders(customer_id), sorted by id. The evaluator includes nulls.|no_orders()|() != ""
    return """SELECT c.id
              FROM customers AS c
              WHERE NOT EXISTS (
                  SELECT 1 FROM orders AS o WHERE o.customer_id = c.id
              )
              ORDER BY c.id"""
@
SQL top salaries per team|SQL query|2|Return a SQL string listing (team, salary) for the two highest distinct salaries per team in staff(team, salary). Order by team ascending then salary descending.|top_salaries()|() != ""
    return """WITH ranked AS (
              SELECT team, salary,
                     DENSE_RANK() OVER (PARTITION BY team ORDER BY salary DESC) AS r
              FROM staff
            )
            SELECT DISTINCT team, salary FROM ranked
            WHERE r <= 2 ORDER BY team, salary DESC"""
@
SQL running balance|SQL query|1|Return a SQL string computing (account, id, balance) from ledger(account,id,delta). Use cumulative delta in unique id order for each account. Order by account then id.|balance_sql()|() != ""
    return """SELECT account, id, SUM(delta) OVER (
                PARTITION BY account ORDER BY id
                ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
              ) AS balance
              FROM ledger ORDER BY account, id"""
@
Invert an index|NoSQL|1|Map each word to a sorted list of document ids that contain it. Split on whitespace and compare lowercase tokens.|index_docs(docs)|({2:"Hi hi",1:"HI"})=={"hi":[1,2]};({})=={};({0:"a b"})=={"a":[0],"b":[0]}
    result = {}
    for key in sorted(docs):
        for word in set(docs[key].lower().split()):
            result.setdefault(word,[]).append(key)
    return result
@
TTL cache reads|Caching|0|A map contains key to (value, expiry_time). Return a value only if present and strictly before expiry, otherwise None.|read(cache, key, now)|({"a":(0,5)},"a",4)==0;({"a":(1,5)},"a",5)==None;({},"b",1)==None
    if key in cache:
        value,expiry = cache[key]
        if now < expiry:
            return value
@
Service blast radius|Graph traversal|1|Each key maps to services it calls. Given a failed service, return all affected callers transitively, sorted, excluding the failed service.|affected(deps, failed)|({"a":["b"],"b":["c"]},"c")==["a","b"];({},"x")==[];({"a":["b"],"b":["a"]},"a")==["b"]
    reverse = {}
    for caller, targets in deps.items():
        for target in targets:
            reverse.setdefault(target,[]).append(caller)
    found, pending = {failed}, [failed]
    while pending:
        for caller in reverse.get(pending.pop(),[]):
            if caller not in found:
                found.add(caller)
                pending.append(caller)
    return sorted(found-{failed})
@
Saga rollback|Stacks|0|Given (name, success) steps, return compensations for successful steps in reverse order upon the first failure. A fully successful run needs none.|undo(steps)|([("a",True),("b",False)])==["a"];([("a",True)])==[];([])==[]
    actions = []
    for name,ok in steps:
        if not ok:
            return actions[::-1]
        actions.append(name)
    return []
@
Quorum overlap|Sets|0|Return the sorted node identifiers common to all supplied replica response lists. An empty input has no common nodes.|common(groups)|([[1,2],[2,3]])==[2];([])==[];([[2,1,1]])==[1,2]
    return sorted(set.intersection(*map(set,groups))) if groups else []
@
Token bucket|Simulation|1|Start with capacity tokens at time 0. Refill at rate per second up to capacity. Consume one token for each accepted request. Return accepted count for ascending times.|bucket(times, capacity, rate)|([0,0,0,1],2,1)==3;([0,2,4],1,0)==1;([],1,1)==0
    tokens, last, accepted = capacity, 0, 0
    for t in times:
        tokens = min(capacity,tokens+(t-last)*rate)
        last = t
        if tokens >= 1:
            accepted += 1
            tokens -= 1
    return accepted
@
Assign partitions|Kafka|0|Round-robin n partitions across m positive worker slots. Return a list of assigned partitions per worker.|assign(n, m)|(5,2)==[[0,2,4],[1,3]];(1,2)==[[0],[]];(0,1)==[[]]
    return [list(range(i,n,m)) for i in range(m)]
@
Rebuild a projection|Event sourcing|1|Fold (event_id, account, delta) events into account balances. Ignore repeats of a previously seen event id.|project(events)|([(1,"a",2),(1,"a",2)])=={"a":2};([])=={};([(1,2,3),(2,2,-1)])=={2:2}
    seen, result = set(), {}
    for eid,key,delta in events:
        if eid not in seen:
            result[key] = result.get(key,0)+delta
            seen.add(eid)
    return result
@
Object version cleanup|AWS|1|For each object retain the highest numeric version. Return the sorted list of all older (key,version) pairs. Input pairs are unique.|old_versions(items)|([("a",1),("a",3)])==[("a",1)];([])==[];([("b",1)])==[]
    latest = {}
    for k,v in items:
        latest[k] = max(latest.get(k,v),v)
    return sorted((k,v) for k,v in items if v < latest[k])
@
Scale out|Capacity|0|Each worker handles per jobs per minute. Find the fewest workers to clear backlog jobs in minutes with steady incoming arrivals per minute. per and minutes are positive.|workers(backlog, incoming, per, minutes)|(10,2,4,2)==2;(0,0,5,5)==0;(1,0,1,10)==1
    total = backlog + incoming * minutes
    capacity = per * minutes
    return (total + capacity - 1) // capacity
@
Parse memory limits|Parsing|0|Convert integer limits with suffix Mi or Gi to bytes using binary units. Inputs are valid.|memory(limit)|("1Gi")==1073741824;("2Mi")==2097152;("0Mi")==0
    return int(limit[:-2]) * {'Mi':2**20,'Gi':2**30}[limit[-2:]]
@
Minimum test cover|Backtracking|2|Each test covers a set of features. Return the fewest tests covering all target features or -1. There are at most 15 tests.|cover(tests, target)|([{1},{2},{1,2}],{1,2})==1;([],set())==0;([{2}],{1})==-1
    from itertools import combinations
    for size in range(len(tests)+1):
        for group in combinations(tests,size):
            if target <= set().union(*group):
                return size
    return -1
@
Tenant isolation|Authorization|0|Filter (tenant, record_id) pairs for an exact tenant. Return ids in input order. A missing tenant grants no access.|visible(rows, tenant)|([(1,2),(2,3)],1)==[2];([(None,5)],None)==[];([],3)==[]
    return [v for t,v in rows if tenant is not None and t == tenant]
@
Longest outage|Sequences|0|A 1 indicates an outage and 0 indicates healthy. Return the longest continuous run of 1s.|outage(seq)|([1,1,0,1])==2;([])==0;([0,0])==0
    current = best = 0
    for x in seq:
        current = current+1 if x else 0
        best = max(best,current)
    return best
@
First faulty release|Binary search|0|A nondecreasing boolean array flags a regression that persists across builds. Find the first bad index or -1 in logarithmic time.|faulty(bad)|([False,True,True])==1;([False])==-1;([True])==0
    from bisect import bisect_left
    i = bisect_left(bad,True)
    return i if i < len(bad) else -1
@
Trapping rain water|Two pointers|2|Given nonnegative elevation heights of unit width, compute trapped water in linear time and constant extra space.|water(h)|( [4,2,0,3,2,5])==9;([])==0;([1,2,3])==0
    i,j = 0,len(h)-1
    left = right = total = 0
    while i < j:
        if h[i] < h[j]:
            left = max(left,h[i])
            total += left-h[i]
            i += 1
        else:
            right = max(right,h[j])
            total += right-h[j]
            j -= 1
    return total
@
Armstrong number|Numbers|0|Return whether a nonnegative integer equals the sum of its digits raised to the number of digits.|armstrong(n)|(153)==True;(10)==False;(0)==True
    digits = str(n)
    return sum(int(d)**len(digits) for d in digits) == n
@
Run-length encoding|Strings|0|Return consecutive runs as (character, count) pairs. Keep nonadjacent runs separate.|runs(s)|("aaaba")==[("a",3),("b",1),("a",1)];("")==[];("z")==[("z",1)]
    from itertools import groupby
    return [(key,sum(1 for _ in group)) for key,group in groupby(s)]
@
Rotate an array|Arrays|0|Return a new list rotated right by k positions. Negative k rotates left.|rotate(xs,k)|([1,2,3],4)==[3,1,2];([],-1)==[];([1,2,3],-1)==[2,3,1]
    if not xs:
        return []
    k %= len(xs)
    return xs[-k:] + xs[:-k]
@
Maximum subarray|Kadane’s algorithm|1|Find the largest sum of a nonempty contiguous subarray. The input is nonempty.|maximum(xs)|([-2,1,-3,4,-1,2,1])==6;([-5,-1])==-1;([0])==0
    best = current = xs[0]
    for i in range(1,len(xs)):
        current = max(xs[i],current+xs[i])
        best = max(best,current)
    return best
@
Three sum|Two pointers|1|Return unique sorted triplets summing to zero in lexicographic order. Preserve input.|three(nums)|([-1,0,1,2,-1,-4])==[[-1,-1,2],[-1,0,1]];([0,0,0,0])==[[0,0,0]];([])==[]
    a = sorted(nums)
    out = []
    for i,x in enumerate(a):
        if i and x == a[i-1]:
            continue
        l,r = i+1,len(a)-1
        while l < r:
            total = x+a[l]+a[r]
            if total == 0:
                out.append([x,a[l],a[r]])
                l += 1
                while l < r and a[l] == a[l-1]:
                    l += 1
            elif total < 0:
                l += 1
            else:
                r -= 1
    return out
@
Product except self|Prefix products|1|For every index return the product of all other entries without division. Handle zeros.|products(nums)|([1,2,3,4])==[24,12,8,6];([2,0,7])==[0,14,0];([0,0])==[0,0]
    out = [1]*len(nums)
    prefix = suffix = 1
    for i,v in enumerate(nums):
        out[i] = prefix
        prefix *= v
    for i in range(len(nums)-1,-1,-1):
        out[i] *= suffix
        suffix *= nums[i]
    return out
@
Binary tree diameter|DFS|2|Nodes are (value,left,right) or None. Count edges on the longest path between any two nodes.|diameter(tree)|((1,(2,None,None),(3,None,None)))==2;(None)==0;((0,None,(1,None,None)))==1
    best = 0
    def depth(node):
        nonlocal best
        if node is None:
            return 0
        l,r = depth(node[1]),depth(node[2])
        best = max(best,l+r)
        return 1+max(l,r)
    depth(tree)
    return best
@
Word break|Dynamic programming|1|Can a string be segmented into dictionary words? Words may be reused.|segment(s,words)|("applepie",["apple","pie"])==True;("abc",["ab"])==False;("",[])==True
    ok = [True]+[False]*len(s)
    for end in range(1,len(s)+1):
        ok[end] = any(w and len(w)<=end and ok[end-len(w)] and s.startswith(w,end-len(w)) for w in words)
    return ok[-1]
@
Find redundant connections|Union-find|2|For undirected edges between integer nodes, return in input order the edges that connect already connected vertices.|redundant(edges)|([(1,2),(2,3),(3,1)])==[(3,1)];([])==[];([(4,4)])==[(4,4)]
    parent = {}
    def root(x):
        parent.setdefault(x,x)
        while x != parent[x]:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    result = []
    for x,y in edges:
        a,b = root(x),root(y)
        if a == b:
            result.append((x,y))
        else:
            parent[a] = b
    return result
@
Minimum covering window|Sliding window|2|Return the first shortest substring covering every character of target with multiplicity. Return an empty string when impossible or target is empty.|window(s,target)|("ADOBECODEBANC","ABC")=="BANC";("a","aa")=="";("aaab","aab")=="aab";("a","")==""
    from collections import Counter
    if not target:
        return ''
    need = Counter(target)
    missing,left = len(target),0
    best = (0,len(s)+1)
    for end,c in enumerate(s,1):
        if need[c] > 0:
            missing -= 1
        need[c] -= 1
        while missing == 0:
            if end-left < best[1]-best[0]:
                best = (left,end)
            x = s[left]
            need[x] += 1
            missing += need[x] > 0
            left += 1
    return s[best[0]:best[1]] if best[1] <= len(s) else ''`.split('\n@\n').map((block,id)=>{
 const [title,...rest]=block.split('\n')
 const [name,tag,l,task,sig,tests]=title.split('|')
 const starter='def '+sig+':\n'
 return {id,d:id<60?id>>1:id<90?id-60:[0,1,5,5,5,5,7,8,7,5][id-90],name,tag,l:+l,task,sig,starter:starter+'    pass',code:starter+rest.join('\n'),tests:tests.split(';').map(x=>'assert '+sig.split('(')[0]+x)}
})
const sqlExercises = [
  ['customers(id)', 'orders(customer_id)', 'no_orders', [
    ['INSERT INTO customers VALUES (3),(1),(2).INSERT INTO orders VALUES (2),(NULL)', '[(1,), (3,)]'],
    ['INSERT INTO customers VALUES (1).INSERT INTO orders VALUES (1),(1)', '[]']
  ]],
  ['staff(team,salary)', '', 'top_salaries', [
    ['INSERT INTO staff VALUES (1,10),(1,40),(1,40),(1,20),(2,5)', '[(1,40),(1,20),(2,5)]'],
    ['INSERT INTO staff VALUES (1,50),(2,40),(1,30),(2,60)', '[(1,50),(1,30),(2,60),(2,40)]']
  ]],
  ['ledger(account,id,delta)', '', 'balance_sql', [
    ['INSERT INTO ledger VALUES (2,2,-5),(1,1,10),(2,1,12)', '[(1,1,10),(2,1,12),(2,2,7)]'],
    ['INSERT INTO ledger VALUES (1,3,3),(1,1,-6),(1,2,1)', '[(1,1,-6),(1,2,-5),(1,3,-2)]']
  ]]
]
sqlExercises.forEach(([table,extra,fn,cases],i)=>{
  let x=labs[71+i]
  const schema='CREATE TABLE '+table+';'+(extra?'CREATE TABLE '+extra+';':'')
  x.setup='import sqlite3\ndef query(data):\n    db = sqlite3.connect(":memory:")\n    try:\n        db.executescript("'+schema+'" + data)\n        return db.execute('+fn+'()).fetchall()\n    finally:\n        db.close()\n'
  x.tests=cases.map(([data,expected])=>'assert query("'+data.replace('.INSERT',';INSERT')+'") == '+expected).concat(['assert query("") == []'])
})
