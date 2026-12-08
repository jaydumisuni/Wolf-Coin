from pathlib import Path
import sqlite3, sys, tempfile, shutil

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'backend-runtime'))
from wolf_app.store import ApplicationStore

tmp=Path(tempfile.mkdtemp(prefix='wolf-v5-v6-'))
db=tmp/'application.sqlite3'
try:
    con=sqlite3.connect(db)
    con.executescript("""
    CREATE TABLE app_meta(key TEXT PRIMARY KEY,value TEXT NOT NULL);
    INSERT INTO app_meta VALUES('schema','5');
    INSERT INTO app_meta VALUES('active_learning_generation','0');
    CREATE TABLE app_accounts(
      domain TEXT NOT NULL,account_id TEXT NOT NULL,platform_id TEXT NOT NULL,
      currency TEXT NOT NULL,display_name TEXT NOT NULL,registered_at TEXT NOT NULL,
      PRIMARY KEY(domain,account_id));
    CREATE TABLE app_decisions(
      domain TEXT NOT NULL,account_id TEXT NOT NULL,decision_id TEXT NOT NULL,
      observation_id TEXT NOT NULL,instrument TEXT NOT NULL,action_kind TEXT NOT NULL,
      proposed_amount TEXT NOT NULL,status TEXT NOT NULL,result_ref TEXT,recorded_at TEXT NOT NULL,
      execution_mode TEXT NOT NULL DEFAULT 'LIVE',
      PRIMARY KEY(domain,account_id,decision_id));
    INSERT INTO app_accounts VALUES(
      'sports','legacy_auth_acc','site_legacy','ZMW','Legacy Auth','2026-12-08T08:00:00+00:00');
    """)
    con.commit();con.close()

    ApplicationStore(db)
    con=sqlite3.connect(db)
    schema=con.execute("SELECT value FROM app_meta WHERE key='schema'").fetchone()[0]
    tables={r[0] for r in con.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()}
    migrations=con.execute("SELECT event_json FROM app_audit WHERE event_kind='schema.migrate'").fetchall()
    con.close()

    assert schema=='6',schema
    assert 'app_live_authorizations' in tables,tables
    assert any('"from":5' in payload and '"to":6' in payload and
               '"sports_live_proceed_authorization_added":true' in payload and
               '"trading_path_changed":false' in payload
               for (payload,) in migrations),migrations
    print('WOLF_BACKEND_SCHEMA_V5_TO_V6_PASS')
finally:
    shutil.rmtree(tmp,ignore_errors=True)
