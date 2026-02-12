from langchain.tools import tool
from app.stayra.src.database import about_collection

@tool
def about() -> str:
    """Use this tool to query about hotel information"""

    results = list(about_collection.find())
    if not results:
        return "No results found"
    return "\n".join(str(doc) for doc in results)