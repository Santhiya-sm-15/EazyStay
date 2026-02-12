from langchain.tools import tool
from app.stayra.src.database import cancellation_policies_collection

@tool
def get_cancellation_policies() -> str:
    """Use this tool to query about cancellation or refund policies"""

    results = list(cancellation_policies_collection.find())
    if not results:
        return "No results found"
    return "\n".join(str(doc) for doc in results)