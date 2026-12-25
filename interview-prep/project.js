const checkoutDemo = String.raw`"""Run with Python 3.11 or newer. Uses a fresh in-memory database."""
import sqlite3

SCENARIO = "replay"
UNITS = 2
db = sqlite3.connect(":memory:")
db.executescript("""
    CREATE TABLE stock (sku TEXT PRIMARY KEY, qty INTEGER CHECK(qty >= 0));
    INSERT INTO stock VALUES ('A', 3);
    CREATE TABLE orders (
        id INTEGER PRIMARY KEY, buyer TEXT NOT NULL, request_key TEXT NOT NULL,
        units INTEGER NOT NULL, UNIQUE(buyer, request_key)
    );
    CREATE TABLE outbox (order_id INTEGER PRIMARY KEY, sent INTEGER DEFAULT 0);
    CREATE TABLE receipts (order_id INTEGER PRIMARY KEY);
""")

def checkout(buyer, key, units, fail=False):
    if type(units) is not int or units < 1:
        return "Rejected invalid quantity"
    # Begin before reading so competing writers cannot both claim a new key.
    with db:
        db.execute("BEGIN IMMEDIATE")
        previous = db.execute(
            "SELECT id, units FROM orders WHERE buyer=? AND request_key=?",
            (buyer, key)
        ).fetchone()
        if previous:
            if previous[1] != units:
                return "Conflict: same key, different quantity"
            return f"Replay: existing order {previous[0]}"

        changed = db.execute(
            "UPDATE stock SET qty=qty-? WHERE sku='A' AND qty>=?",
            (units, units)
        ).rowcount
        if not changed:
            return "Rejected: insufficient stock"
        if fail:
            raise RuntimeError("Simulated failure after stock update")

        order_id = db.execute(
            "INSERT INTO orders(buyer,request_key,units) VALUES(?,?,?)",
            (buyer, key, units)
        ).lastrowid
        db.execute("INSERT INTO outbox(order_id) VALUES(?)", (order_id,))
    return f"Created order {order_id}"

def deliver(order_id):
    # A database receipt is the effect. External mail needs its own retry policy.
    with db:
        created = db.execute(
            "INSERT INTO receipts VALUES(?) ON CONFLICT(order_id) DO NOTHING",
            (order_id,)
        ).rowcount
    print("Created receipt" if created else "Ignored duplicate", order_id)

def report():
    print("Stock remaining:", db.execute("SELECT qty FROM stock").fetchone()[0])
    for table in ("orders", "outbox", "receipts"):
        print(table, db.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0])

try:
    print(checkout("buyer-A", "K1", UNITS, SCENARIO == "rollback"))
    if SCENARIO == "replay":
        print(checkout("buyer-A", "K1", UNITS))
    elif SCENARIO == "conflict":
        print(checkout("buyer-A", "K1", UNITS+1))
    elif SCENARIO == "stock":
        print(checkout("buyer-B", "K2", 2))
except RuntimeError as error:
    print(error, "— rolled back")

for (event,) in db.execute("SELECT order_id FROM outbox WHERE sent=0").fetchall():
    deliver(event)
    if SCENARIO == "redelivery":
        deliver(event)
    with db:
        db.execute("UPDATE outbox SET sent=1 WHERE order_id=?", (event,))

report()
db.close()
`
const scenarios = {
 replay:['Retry after a lost response','A buyer sends the same order twice. The second call should find the original result.','With two units requested, stock falls from three to one. Both calls refer to order 1.'],
 conflict:['Reuse a key with different data','The caller increases the requested quantity and reuses the first request key.','The first order stands. The changed request is rejected before another stock update.'],
 stock:['Two buyers, limited stock','Buyer A reserves the quantity below. Buyer B then asks for two units. This simulates sequential claims on the same stock.','Try one unit and then two. The second buyer succeeds only when at least two units remain.'],
 rollback:['Failure inside the transaction','The service fails immediately after decrementing stock, before inserting the order.','The transaction restores all three units. There should be no order, pending event or receipt.'],
 redelivery:['Duplicate event delivery','A relay retries an event after the first receipt was saved but before the relay recorded success.','The second insert sees the same order ID. Two delivery attempts create a single receipt.']
}
function projectCode(){
 return checkoutDemo.replace('SCENARIO = "replay"','SCENARIO = "'+$('scenario').value+'"').replace('UNITS = 2','UNITS = '+$('units').value)
}
function updateProject(){
 stop()
 const [,description,expect]=scenarios[$('scenario').value]
 $('scenarioInfo').textContent=description
 $('expected').textContent=expect
 $('projectCode').textContent=projectCode()
 $('output').textContent='Ready · Fresh database with three units'
 $('prediction').open=false
}
function project(){
 const steps=[['Validate','Conditions and input types','Conditionals'],['Reserve','Prevent overselling','Atomic conditional'],['Commit','Save changes together','Transactions and ACID'],['Publish','Record an event','Transactional outbox'],['Consume','Handle duplicates','Inbox and deduplication']]
 return crumb('learn','Learn')+title('Checkout project','Follow one order from request validation to a durable receipt.')+
 '<div class="flow">'+steps.map(([name,sub,prefix],i)=>link('lesson/'+lessons.find(x=>x.name.startsWith(prefix)).id,icon(['shield','cube','db','layers','check'][i],22)+'<div><b>'+name+'</b><small>'+sub+'</small></div>','flowStep')).join('')+'</div>'+
 '<div class="split"><div class="stack">'+wrap(head('Run a scenario',badge('Python + SQLite'))+
 '<div class="settingsGrid"><label>Scenario<select id="scenario">'+Object.entries(scenarios).map(([k,v])=>'<option value="'+k+'">'+v[0]+'</option>').join('')+'</select></label><label>Buyer A quantity<select id="units"><option>1</option><option selected>2</option><option>3</option></select></label></div><p id="scenarioInfo">'+scenarios.replay[1]+'</p>'+
 controls('simulate','Run checkout','Fresh database with three units')+
 '<details id="prediction"><summary>What to expect</summary><p id="expected">'+scenarios.replay[2]+'</p></details>')+
 wrap(head('Project code',btn('save-project','Save .py','secondary'))+'<pre class="source" id="projectCode">'+esc(checkoutDemo)+'</pre>')+'</div><aside>'+
 wrap(head('How it works')+'<p>One product starts with three units. A database transaction saves stock, the order and an event together. A local relay reads the event and creates a receipt.</p><p>Each run starts from scratch. The program uses SQLite inside your browser. It makes no purchases or external service calls.</p>')+
 wrap(head('Taking it to production')+'<p>Put checkout behind an authenticated API, use a shared database and run the relay separately. Keep the same request key when retrying. For external email, check the provider’s deduplication guarantees.</p>'+['FastAPI','Kafka','AWS','Pytest'].map((s,i)=>link('lesson/'+firstLesson([9,20,22,25][i]),s+icon('next',16),'spaceRow between')).join(''))+'</aside></div>'
}
