from pathlib import Path
import sqlite3, sys, tempfile, shutil, json

ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'backend-runtime'))
from wolf_app.store import ApplicationStore

tmp=Path(tempfile.mkdtemp(prefix='wolf-v3-v4-'))
db=tmp/'application.sqlite3'
try:
    con=sqlite3.connect(db)
    con.executescript("""
    CREATE TABLE app_meta(key TEXT PRIMARY KEY,value TEXT NOT NULL);
    INSERT INTO app_meta VALUES('schema','3');
    CREATE TABLE app_accounts(
      domain TEXT NOT NULL,account_id TEXT NOT NULL,platform_id TEXT NOT NULL,
      currency TEXT NOT NULL,display_name TEXT NOT NULL,registered_at TEXT NOT NULL,
      PRIMARY KEY(domain,account_id));
    CREATE TABLE app_sessions(
      domain TEXT NOT NULL,account_id TEXT NOT NULL,state TEXT NOT NULL,
      session_ref TEXT,changed_at TEXT NOT NULL,device_id TEXT,
      PRIMARY KEY(domain,account_id));
    CREATE TABLE app_observations(
      domain TEXT NOT NULL,account_id TEXT NOT NULL,observation_id TEXT NOT NULL,
      session_ref TEXT NOT NULL,observed_at TEXT NOT NULL,source TEXT NOT NULL,
      origin TEXT NOT NULL,evidence_sha256 TEXT NOT NULL,fields_json TEXT NOT NULL,
      payload_digest TEXT NOT NULL,PRIMARY KEY(domain,account_id,observation_id));
    CREATE TABLE app_transactions(
      domain TEXT NOT NULL,account_id TEXT NOT NULL,transaction_id TEXT NOT NULL,
      kind TEXT NOT NULL,amount TEXT NOT NULL,status TEXT NOT NULL,
      occurred_at TEXT NOT NULL,source_observation_id TEXT NOT NULL,
      details_json TEXT NOT NULL DEFAULT '{}',
      PRIMARY KEY(domain,account_id,transaction_id));
    CREATE TABLE app_decisions(
      domain TEXT NOT NULL,account_id TEXT NOT NULL,decision_id TEXT NOT NULL,
      observation_id TEXT NOT NULL,instrument TEXT NOT NULL,action_kind TEXT NOT NULL,
      proposed_amount TEXT NOT NULL,status TEXT NOT NULL,result_ref TEXT,recorded_at TEXT NOT NULL,
      PRIMARY KEY(domain,account_id,decision_id));
    CREATE TABLE app_sync_jobs(
      domain TEXT NOT NULL,account_id TEXT NOT NULL,job_id TEXT NOT NULL,
      reason TEXT NOT NULL,status TEXT NOT NULL,created_at TEXT NOT NULL,
      claimed_session_tag TEXT,result_observation_id TEXT,claimed_at TEXT,
      PRIMARY KEY(domain,account_id,job_id));
    CREATE TABLE app_audit(
      seq INTEGER PRIMARY KEY AUTOINCREMENT,event_id TEXT NOT NULL UNIQUE,
      event_kind TEXT NOT NULL,event_json TEXT NOT NULL,previous_sha256 TEXT NOT NULL,
      record_sha256 TEXT NOT NULL,happened_at TEXT NOT NULL);
    CREATE TABLE app_requests(
      request_id TEXT PRIMARY KEY,input_sha256 TEXT NOT NULL,response_json TEXT NOT NULL);

    INSERT INTO app_accounts VALUES(
      'sports','realish_acc','site_realish','ZMW','Realish','2026-12-06T08:00:00+00:00');
    INSERT INTO app_sessions VALUES(
      'sports','realish_acc','ACTIVE','session_hash','2026-12-06T08:00:00+00:00','wolf_desktop');
    INSERT INTO app_observations VALUES(
      'sports','realish_acc','obs_realish','session_hash','2026-12-06T08:01:00+00:00',
      'DOM','sports.example.invalid','aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      '{"cash_balance":"10","pending_bets":"0"}','bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb');
    INSERT INTO app_transactions VALUES(
      'sports','realish_acc','BET:OLD123','BET','1','PENDING','2026-12-06T08:01:00+00:00',
      'obs_realish','{"provider_ref":"OLD123"}');
    """)
    con.commit();con.close()

    ApplicationStore(db)
    con=sqlite3.connect(db)
    schema=con.execute("SELECT value FROM app_meta WHERE key='schema'").fetchone()[0]
    active=con.execute("SELECT value FROM app_meta WHERE key='active_learning_generation'").fetchone()[0]
    tables={r[0] for r in con.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()}
    account=con.execute("SELECT account_id,display_name,currency FROM app_accounts").fetchone()
    obs=con.execute("SELECT observation_id,fields_json FROM app_observations").fetchone()
    tx=con.execute("SELECT transaction_id,status,details_json FROM app_transactions").fetchone()
    migrations=con.execute("SELECT event_kind,event_json FROM app_audit WHERE event_kind='schema.migrate'").fetchall()
    baseline=con.execute("SELECT generation,status,candidate_ids_json FROM app_learning_generations WHERE generation=0").fetchone()
    con.close()

    required={'app_capabilities','app_decision_capsules','app_decision_outcomes',
              'app_learning_candidates','app_learning_challenges','app_learning_generations',
              'app_idea_memory','app_model_candidates'}
    assert schema=='4',schema
    assert active=='0',active
    assert required<=tables,(required-tables)
    assert account==('realish_acc','Realish','ZMW'),account
    assert obs==('obs_realish','{"cash_balance":"10","pending_bets":"0"}'),obs
    assert tx==('BET:OLD123','PENDING','{"provider_ref":"OLD123"}'),tx
    assert baseline==(0,'BASELINE','[]'),baseline
    assert any('"from":3' in payload and '"to":4' in payload for _,payload in migrations),migrations
    print('WOLF_BACKEND_SCHEMA_V3_TO_V4_PASS')
finally:
    shutil.rmtree(tmp,ignore_errors=True)
