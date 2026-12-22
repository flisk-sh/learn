"""Two Parcel Desk tools over the Model Context Protocol. Add --http to serve them on http://localhost:8000/mcp."""
import sys

from mcp.server.mcpserver import MCPServer

PARCELS = {"P1": "out for delivery", "P2": "delivered on Monday"}
CLAIMS = [{"id": "C1", "parcel": "P2", "reason": "box crushed", "amount": 40}]

mcp = MCPServer("parcel-desk")


@mcp.tool()
def lookup_parcel(parcel_id: str) -> str:
    """Say where a parcel is. The id looks like P1."""
    status = PARCELS.get(parcel_id)
    return f"{parcel_id} is {status}." if status else f"No parcel with the id {parcel_id} was found. Check the id and try again."


@mcp.tool()
def list_claims(parcel_id: str = "") -> list[dict]:
    """List the open claims, or only those for one parcel."""
    return [c for c in CLAIMS if parcel_id in ("", c["parcel"])]


if __name__ == "__main__":
    mcp.run(transport="streamable-http" if "--http" in sys.argv else "stdio")
