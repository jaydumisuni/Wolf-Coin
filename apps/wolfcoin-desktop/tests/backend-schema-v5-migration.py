from pathlib import Path
import sqlite3, sys, tempfile, shutil

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'backend-runtime'))
from wolf_app.store import ApplicationStore

tmp=Path(tempfile.mkdtemp(prefix='wolf-v4-v5-'))
db=tmp/'application.sqlite3'
try:
    con=sqlite3.connect(db)
    con.executescript("""
    CREATE TABLE app_meta(key TEXT PRIMARY KEY,value TEXT NOT NULL);
    INSERT INTO app_meta VALUES('schema','4');
    INSERT INTO app_meta VALUES('active_learning_generation','0');
    CREATE TABLE app_accounts(
      domain TEXT NOT NULL,account_id TEXT NOT NULL,platform_id TEXT NOT NULL,
      currency TEXT NOT NULL,display_name TEXT NOT NULL,registered_at TEXT NOT NULL,
      PRIMARY KEY(domain,account_id));
    CREATE TABLE app_decisions(
      domain TEXT NOT NULL,account_id TEXT NOT NULL,decision_id TEXT NOT NULL,
      observation_id TEXT NOT NULL,instrument TEXT NOT NULL,action_kind TEXT NOT NULL,
      proposed_amount TEXT NOT NULL,status TEXT NOT NULL,result_ref TEXT,recorded_at TEXT NOT NULL,
      PRIMARY KEY(domain,account_id,decision_id));
    INSERT INTO app_accounts VALUES(
      'sports','legacy_shadow_acc','site_legacy','ZMW','Legacy','2026-12-06T08:00:00+00:00');
    INSERT INTO app_decisions VALUES(
      'sports','legacy_shadow_acc','decision_old','obs_old','instrument_old','PLACE_BET',
      '1','PLATFORM_RECONCILED','BET:OLD','2026-12-06T08:02:00+00:00');
    """)
    con.commit();con.close()

    ApplicationStore(db)
    con=sqlite3.connect(db)
    schema=con.execute("SELECT value FROM app_meta WHERE key='schema'").fetchone()[0]
    cols=[r[1] for r in con.execute("PRAGMA table_info(app_decisions)").fetchall()]
    old=con.execute("SELECT decision_id,status,execution_mode FROM app_decisions").fetchone()
    tables={r[0] for r in con.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()}
    migrations=con.execute("SELECT event_kind,event_json FROM app_audit WHERE event_kind='schema.migrate'").fetchall()
    con.close()

    assert schema=='6',schema
    assert 'execution_mode' in cols,cols
    assert old==('decision_old','PLATFORM_RECONCILED','LIVE'),old
    assert 'app_shadow_outcomes' in tables,tables
    assert any('"from":4' in payload and '"to":5' in payload and '"same_decision_ledger":true' in payload
               for _,payload in migrations),migrations
    print('WOLF_BACKEND_SCHEMA_V4_TO_V5_PASS')
finally:
    shutil.rmtree(tmp,ignore_errors=True)
