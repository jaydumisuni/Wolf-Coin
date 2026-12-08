from pathlib import Path
import os, sqlite3, sys, tempfile, shutil

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'backend-runtime'))
from wolf_app.store import ApplicationStore

tmp=Path(tempfile.mkdtemp(prefix='wolf-v2-v4-'))
db=tmp/'application.sqlite3'
try:
    con=sqlite3.connect(db)
    con.executescript("""
    CREATE TABLE app_meta(key TEXT PRIMARY KEY,value TEXT NOT NULL);
    INSERT INTO app_meta VALUES('schema','2');
    CREATE TABLE app_accounts(
      domain TEXT NOT NULL,account_id TEXT NOT NULL,platform_id TEXT NOT NULL,
      currency TEXT NOT NULL,display_name TEXT NOT NULL,registered_at TEXT NOT NULL,
      PRIMARY KEY(domain,account_id));
    CREATE TABLE app_sessions(
      domain TEXT NOT NULL,account_id TEXT NOT NULL,state TEXT NOT NULL,
      session_ref TEXT,changed_at TEXT NOT NULL,device_id TEXT,
      PRIMARY KEY(domain,account_id));
    CREATE TABLE app_transactions(
      domain TEXT NOT NULL,account_id TEXT NOT NULL,transaction_id TEXT NOT NULL,
      kind TEXT NOT NULL,amount TEXT NOT NULL,status TEXT NOT NULL,
      occurred_at TEXT NOT NULL,source_observation_id TEXT NOT NULL,
      PRIMARY KEY(domain,account_id,transaction_id));
    INSERT INTO app_accounts VALUES(
      'sports','legacy_acc','site_legacy','ZMW','Legacy','2026-12-01T00:00:00+00:00');
    INSERT INTO app_sessions VALUES(
      'sports','legacy_acc','ACTIVE','legacy_session','2026-12-01T00:00:00+00:00','legacy_device');
    INSERT INTO app_transactions VALUES(
      'sports','legacy_acc','BET:LEGACY123','BET','1','PENDING',
      '2026-12-01T00:01:00+00:00','obs_legacy');
    """)
    con.commit();con.close()

    store=ApplicationStore(db)
    con=sqlite3.connect(db)
    schema=con.execute("SELECT value FROM app_meta WHERE key='schema'").fetchone()[0]
    cols=[r[1] for r in con.execute("PRAGMA table_info(app_transactions)").fetchall()]
    row=con.execute("SELECT transaction_id,status,details_json FROM app_transactions").fetchone()
    audits=con.execute("SELECT event_kind,event_json FROM app_audit ORDER BY seq").fetchall()
    con.close()
    assert schema=='6',schema
    assert 'details_json' in cols,cols
    assert row==('BET:LEGACY123','PENDING','{}'),row
    assert any(kind=='schema.migrate' and '"from":2' in payload and '"to":3' in payload for kind,payload in audits),audits
    assert any(kind=='schema.migrate' and '"from":3' in payload and '"to":4' in payload for kind,payload in audits),audits
    detail=store._account_detail(('sports','legacy_acc'))
    assert detail['transactions'][0]['details']=={}
    assert detail['transaction_summary']['pending_bet_count']==1
    assert detail['transaction_summary']['pending_stake']=='1'
    print('WOLF_BACKEND_SCHEMA_V2_TO_V4_PASS')
finally:
    shutil.rmtree(tmp,ignore_errors=True)
