"""The harness, with every step sent to Langfuse: traced.py "a question" """
import functools
import sys

import harness
from langfuse import get_client, observe
from langfuse.openai import OpenAI

# Langfuse has its own copy of the OpenAI client that records each model call with its tokens and its time.
harness.OpenAI = OpenAI


def traced(name, tool):
    function, *rest = tool
    return (observe(name=name, as_type="tool")(functools.wraps(function)(function)), *rest)


@observe(name="harness run")
def main(question):
    return harness.run(question, tools={name: traced(name, tool) for name, tool in harness.TOOLS.items()})


print(main(sys.argv[1]))
get_client().flush()  # the program ends now, so send what is still waiting
