from contextlib import closing
from sqlite3 import connect

import pytest

from engine.ordering_agent import create_order, format_kitchen_ticket


def test_dine_in_ticket_shows_table_quantities_and_paid_total() -> None:
    ticket = format_kitchen_ticket(
        "T01", "A03", "dine_in",
        [{"title": "拌面", "qty": 2, "line_cents": 3610}],
        "少辣", 2810, "12:30",
    )
    assert "[堂食 · A03]" in ticket
    assert "拌面  ×2  (¥36.10)" in ticket
    assert "口味备注：少辣" in ticket
    assert "实付合计：¥28.10" in ticket


def test_takeout_omits_table_and_empty_note() -> None:
    ticket = format_kitchen_ticket(
        "T02", "A03", "takeout",
        [{"title": "卤蛋", "qty": 1, "line_cents": 300}],
        "", 300, "12:30",
    )
    assert "[打包带走]" in ticket
    assert "A03" not in ticket
    assert "口味备注" not in ticket


def test_zero_quantity_is_rejected_before_pricing() -> None:
    with closing(connect(":memory:")) as conn, pytest.raises(ValueError, match="^INVALID_QTY:"):
        create_order(conn, [{"code": "TXJ-01", "qty": 0}])
