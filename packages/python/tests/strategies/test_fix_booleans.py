from output_guard.strategies.fix_booleans import fix_booleans


def test_true_replaced() -> None:
    assert fix_booleans('{"a": True}') == '{"a": true}'


def test_false_replaced() -> None:
    assert fix_booleans('{"a": False}') == '{"a": false}'


def test_none_replaced() -> None:
    assert fix_booleans('{"a": None}') == '{"a": null}'


def test_all_in_one() -> None:
    assert fix_booleans('[True, False, None]') == '[true, false, null]'


def test_string_quote_boundary() -> None:
    # Python literals inside string values are data, not literals: left untouched.
    assert fix_booleans('{"label": "True"}') == '{"label": "True"}'
    assert fix_booleans('{"msg": "x True y", "ok": True}') == '{"msg": "x True y", "ok": true}'


def test_camelcase_passthrough() -> None:
    assert fix_booleans('{"a": "TrueValue"}') == '{"a": "TrueValue"}'


def test_lowercase_passthrough() -> None:
    assert fix_booleans('{"a": true}') == '{"a": true}'


def test_negative_word_boundary() -> None:
    assert fix_booleans('TrueAndFalse') == 'TrueAndFalse'


def test_multiple_occurrences() -> None:
    assert fix_booleans('True True True') == 'true true true'


def test_passthrough_no_python() -> None:
    assert fix_booleans('{"a": 1}') == '{"a": 1}'
