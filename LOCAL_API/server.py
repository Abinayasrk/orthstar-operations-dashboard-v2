#!/usr/bin/env python3
"""Local SQLite-backed transaction API for dashboard integration."""
from __future__ import annotations
import csv
import datetime as dt
import json
import os
import sqlite3
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
DB = ROOT / 'transactions.sqlite3'
SOURCE = ROOT.parent / 'DATA' / 'transactions_96.csv'
FIELDS = ('transaction_id','date','customer_id','product','category','channel','status','amount_inr','payment_method','region')
ALLOWED_STATUS = {'Paid','Pending','Failed'}
ALLOWED_CHANNEL = {'Online','Partner','Reseller','Direct'}

def connect():
    c=sqlite3.connect(DB,timeout=10)
    c.row_factory=sqlite3.Row
    return c

def init_db():
    with connect() as c:
        c.execute("CREATE TABLE IF NOT EXISTS transactions(transaction_id TEXT PRIMARY KEY,date TEXT NOT NULL,customer_id TEXT NOT NULL,product TEXT NOT NULL,category TEXT NOT NULL,channel TEXT NOT NULL,status TEXT NOT NULL,amount_inr REAL NOT NULL,payment_method TEXT NOT NULL,region TEXT NOT NULL)")
        if c.execute('SELECT COUNT(*) FROM transactions').fetchone()[0]==0:
            with SOURCE.open(newline='',encoding='utf-8') as f:
                for x in csv.DictReader(f):
                    c.execute('INSERT INTO transactions VALUES (?,?,?,?,?,?,?,?,?,?)',[float(x[k]) if k=='amount_inr' else x[k] for k in FIELDS])

def all_rows():
    with connect() as c:
        return [dict(x) for x in c.execute('SELECT * FROM transactions ORDER BY date DESC,transaction_id DESC')]

def calculate(rows):
    paid=[r for r in rows if r['status']=='Paid']; revenue=sum(x['amount_inr'] for x in paid)
    return dict(gross_revenue_inr=round(revenue,2),transactions=len(rows),average_paid_order_inr=round(revenue/len(paid),2) if paid else 0,payment_success_rate_pct=round(100*len(paid)/len(rows),1) if rows else 0,paid_orders=len(paid),pending_orders=sum(r['status']=='Pending' for r in rows),failed_orders=sum(r['status']=='Failed' for r in rows))

class Handler(BaseHTTPRequestHandler):
    def do_OPTIONS(self):self.send_json(204,{})
    def send_json(self,code,obj):
        blob=json.dumps(obj,ensure_ascii=False).encode('utf-8')
        self.send_response(code);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Cache-Control','no-store')
        self.send_header('Access-Control-Allow-Origin','*');self.send_header('Access-Control-Allow-Methods','GET, POST, OPTIONS');self.send_header('Access-Control-Allow-Headers','Content-Type')
        self.send_header('Content-Length',str(len(blob)));self.end_headers();self.wfile.write(blob)
    def do_GET(self):
        path=urlparse(self.path).path
        if path=='/health':return self.send_json(200,{'status':'ok','service':'northstar-sales-api'})
        if path=='/api/transactions':
            rows=all_rows();return self.send_json(200,{'transactions':rows,'count':len(rows),'updated_at':dt.datetime.now(dt.timezone.utc).isoformat()})
        if path=='/api/metrics':return self.send_json(200,calculate(all_rows()))
        return self.send_json(404,{'error':'Unknown endpoint'})
    def do_POST(self):
        if urlparse(self.path).path!='/api/transactions':return self.send_json(404,{'error':'Unknown endpoint'})
        try:
            length=int(self.headers.get('Content-Length','0'))
            if length<2 or length>20000:return self.send_json(413,{'error':'Invalid body size'})
            value=json.loads(self.rfile.read(length))
            if not isinstance(value,dict) or any(k not in value or value[k] is None or value[k]=='' for k in FIELDS):raise ValueError('Missing fields')
            if value['status'] not in ALLOWED_STATUS or value['channel'] not in ALLOWED_CHANNEL:raise ValueError('Invalid status/channel')
            if not isinstance(value['amount_inr'],(int,float)) or isinstance(value['amount_inr'],bool) or value['amount_inr']<0:raise ValueError('Invalid amount')
            dt.date.fromisoformat(value['date'])
            with connect() as c:c.execute('INSERT INTO transactions VALUES (?,?,?,?,?,?,?,?,?,?)',[value[k] for k in FIELDS])
            return self.send_json(201,{'accepted':True,'transaction_id':value['transaction_id']})
        except sqlite3.IntegrityError:return self.send_json(409,{'error':'Duplicate transaction ID'})
        except (ValueError,KeyError,TypeError,json.JSONDecodeError) as e:return self.send_json(422,{'error':str(e)})
    def log_message(self,format,*args):pass

if __name__=='__main__':
    init_db()
    port=int(os.getenv('PORT','8765'))
    print(f'Northstar local API: http://127.0.0.1:{port}',flush=True)
    ThreadingHTTPServer(('127.0.0.1',port),Handler).serve_forever()
