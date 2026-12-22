"""Facts about customers in Qdrant. Every read and every write names one customer."""
import uuid

import requests
from qdrant_client import QdrantClient, models

FACTS = "facts"
db = QdrantClient("http://localhost:6333")


def embed(text, kind):
    reply = requests.post("http://localhost:11434/api/embed", json={"model": "nomic-embed-text", "input": f"search_{kind}: {text}"}, timeout=120)
    reply.raise_for_status()
    return reply.json()["embeddings"][0]


def remember(customer, fact):
    if not db.collection_exists(FACTS):
        db.create_collection(FACTS, vectors_config=models.VectorParams(size=768, distance=models.Distance.COSINE))
    db.upsert(FACTS, [models.PointStruct(id=str(uuid.uuid4()), vector=embed(fact, "document"), payload={"customer": customer, "fact": fact})])
    return f"stored: {fact}"


def recall(customer, question):
    if not db.collection_exists(FACTS):
        return "nothing is known about this customer"
    # The wall between customers is this filter. The model cannot talk its way around it.
    only_this_customer = models.Filter(must=[models.FieldCondition(key="customer", match=models.MatchValue(value=customer))])
    found = db.query_points(FACTS, query=embed(question, "query"), query_filter=only_this_customer, limit=3).points
    return "\n".join(point.payload["fact"] for point in found) or "nothing is known about this customer"
