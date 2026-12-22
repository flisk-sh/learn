# The rules that must hold whatever the model says, checked with a model that only asks for tools.
uv run --no-build --with openai python - <<'PY'
import types
import harness

def call(name, arguments):
    return {"role": "assistant", "tool_calls": [{"id": "1", "type": "function", "function": {"name": name, "arguments": arguments}}]}

def model(message):
    reply = types.SimpleNamespace(usage=types.SimpleNamespace(total_tokens=900), choices=[types.SimpleNamespace(message=types.SimpleNamespace(model_dump=lambda exclude_none: message))])
    return lambda **_: types.SimpleNamespace(chat=types.SimpleNamespace(completions=types.SimpleNamespace(create=lambda **_: reply)))

harness.OpenAI = model(call("list_dir", '{"path": "."}'))
assert "budget of 2000 tokens" in harness.run("x", max_tokens=2000)
assert "limit of 3 turns" in harness.run("x", max_turns=3)
harness.OpenAI = model(call("write_file", '{"path": "no.txt", "text": "x"}'))
harness.run("x", confirm=lambda question: False)
assert not harness.Path("no.txt").exists()
harness.run("x", confirm=lambda question: True)
assert harness.Path("no.txt").exists()
assert "not allowed" in harness.run_tool(harness.TOOLS, "read_file", '{"path": "../secret"}', None)
PY
