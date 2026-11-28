#!/usr/bin/env python3

"""SQLite-backed transaction API for Northstar Operations Dashboard."""

from __future__ import annotations

import csv
import datetime as dt
import json
import os
import sqlite3

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse


# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

ROOT = Path(__file__).resolve().parent

DB = ROOT / "transactions.sqlite3"

SOURCE = ROOT.parent / "DATA" / "transactions_96.csv"

PORT = int(os.getenv("PORT", "8765"))

FIELDS = (
    "transaction_id",
    "date",
    "customer_id",
    "product",
    "category",
    "channel",
    "status",
    "amount_inr",
    "payment_method",
    "region",
)

ALLOWED_STATUS = {"Paid", "Pending", "Failed"}

ALLOWED_CHANNEL = {
    "Online",
    "Partner",
    "Reseller",
    "Direct",
}


# --------------------------------------------------
# DATABASE CONNECTION
# --------------------------------------------------

def connect():
    connection = sqlite3.connect(DB, timeout=10)
    connection.row_factory = sqlite3.Row
    return connection


# --------------------------------------------------
# DATABASE INITIALIZATION
# --------------------------------------------------

def init_db():

    with connect() as connection:

        connection.execute("""
            CREATE TABLE IF NOT EXISTS transactions (
                transaction_id TEXT PRIMARY KEY,
                date TEXT NOT NULL,
                customer_id TEXT NOT NULL,
                product TEXT NOT NULL,
                category TEXT NOT NULL,
                channel TEXT NOT NULL,
                status TEXT NOT NULL,
                amount_inr REAL NOT NULL,
                payment_method TEXT NOT NULL,
                region TEXT NOT NULL
            )
        """)

        count = connection.execute(
            "SELECT COUNT(*) FROM transactions"
        ).fetchone()[0]

        if count == 0:

            if not SOURCE.exists():
                raise FileNotFoundError(
                    f"Transaction CSV not found: {SOURCE}"
                )

            with SOURCE.open(
                newline="",
                encoding="utf-8"
            ) as file:

                reader = csv.DictReader(file)

                for row in reader:

                    values = [
                        float(row[key])
                        if key == "amount_inr"
                        else row[key]
                        for key in FIELDS
                    ]

                    connection.execute(
                        """
                        INSERT INTO transactions
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        values
                    )


# --------------------------------------------------
# FETCH TRANSACTIONS
# --------------------------------------------------

def all_rows():

    with connect() as connection:

        rows = connection.execute("""
            SELECT *
            FROM transactions
            ORDER BY date DESC, transaction_id DESC
        """).fetchall()

        return [dict(row) for row in rows]


# --------------------------------------------------
# CALCULATE DASHBOARD METRICS
# --------------------------------------------------

def calculate(rows):

    paid = [
        row for row in rows
        if row["status"] == "Paid"
    ]

    revenue = sum(
        row["amount_inr"]
        for row in paid
    )

    total = len(rows)

    return {
        "gross_revenue_inr": round(revenue, 2),

        "transactions": total,

        "average_paid_order_inr": round(
            revenue / len(paid), 2
        ) if paid else 0,

        "payment_success_rate_pct": round(
            100 * len(paid) / total, 1
        ) if total else 0,

        "paid_orders": len(paid),

        "pending_orders": sum(
            row["status"] == "Pending"
            for row in rows
        ),

        "failed_orders": sum(
            row["status"] == "Failed"
            for row in rows
        )
    }


# --------------------------------------------------
# API REQUEST HANDLER
# --------------------------------------------------

class Handler(BaseHTTPRequestHandler):

    # JSON RESPONSE

    def send_json(self, code, data):

        response = json.dumps(
            data,
            ensure_ascii=False
        ).encode("utf-8")

        self.send_response(code)

        self.send_header(
            "Content-Type",
            "application/json; charset=utf-8"
        )

        self.send_header(
            "Cache-Control",
            "no-store"
        )

        self.send_header(
            "Access-Control-Allow-Origin",
            "*"
        )

        self.send_header(
            "Access-Control-Allow-Methods",
            "GET, POST, OPTIONS"
        )

        self.send_header(
            "Access-Control-Allow-Headers",
            "Content-Type"
        )

        self.send_header(
            "Content-Length",
            str(len(response))
        )

        self.end_headers()

        if code != 204:
            self.wfile.write(response)

    # CORS PREFLIGHT

    def do_OPTIONS(self):

        self.send_json(204, {})

    # GET REQUESTS

    def do_GET(self):

        path = urlparse(self.path).path

        if path == "/health":

            return self.send_json(
                200,
                {
                    "status": "ok",
                    "service": "northstar-sales-api"
                }
            )

        if path == "/api/transactions":

            rows = all_rows()

            return self.send_json(
                200,
                {
                    "transactions": rows,
                    "count": len(rows),
                    "updated_at": dt.datetime.now(
                        dt.timezone.utc
                    ).isoformat()
                }
            )

        if path == "/api/metrics":

            return self.send_json(
                200,
                calculate(all_rows())
            )

        return self.send_json(
            404,
            {
                "error": "Unknown endpoint"
            }
        )

    # POST REQUESTS

    def do_POST(self):

        path = urlparse(self.path).path

        if path != "/api/transactions":

            return self.send_json(
                404,
                {
                    "error": "Unknown endpoint"
                }
            )

        try:

            length = int(
                self.headers.get(
                    "Content-Length",
                    "0"
                )
            )

            if length < 2 or length > 20000:

                return self.send_json(
                    413,
                    {
                        "error": "Invalid body size"
                    }
                )

            value = json.loads(
                self.rfile.read(length)
            )

            if not isinstance(value, dict):

                raise ValueError(
                    "Invalid transaction data"
                )

            for key in FIELDS:

                if (
                    key not in value
                    or value[key] is None
                    or value[key] == ""
                ):

                    raise ValueError(
                        f"Missing field: {key}"
                    )

            if value["status"] not in ALLOWED_STATUS:

                raise ValueError(
                    "Invalid transaction status"
                )

            if value["channel"] not in ALLOWED_CHANNEL:

                raise ValueError(
                    "Invalid transaction channel"
                )

            amount = value["amount_inr"]

            if (
                not isinstance(amount, (int, float))
                or isinstance(amount, bool)
                or amount < 0
            ):

                raise ValueError(
                    "Invalid transaction amount"
                )

            dt.date.fromisoformat(
                value["date"]
            )

            with connect() as connection:

                connection.execute(
                    """
                    INSERT INTO transactions
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    [
                        value[key]
                        for key in FIELDS
                    ]
                )

            return self.send_json(
                201,
                {
                    "accepted": True,
                    "transaction_id": value["transaction_id"]
                }
            )

        except sqlite3.IntegrityError:

            return self.send_json(
                409,
                {
                    "error": "Duplicate transaction ID"
                }
            )

        except (
            ValueError,
            KeyError,
            TypeError,
            json.JSONDecodeError
        ) as error:

            return self.send_json(
                422,
                {
                    "error": str(error)
                }
            )

    # DISABLE DEFAULT LOGGING

    def log_message(self, format, *args):

        pass


# --------------------------------------------------
# START SERVER
# --------------------------------------------------

if __name__ == "__main__":

    init_db()

    print(
        f"Northstar API running on port {PORT}",
        flush=True
    )

    server = ThreadingHTTPServer(
        ("0.0.0.0", PORT),
        Handler
    )

    server.serve_forever()