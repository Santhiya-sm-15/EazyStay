from langchain.tools import tool
from app.stayra.src.database import contact_collection

@tool
def contact() -> str:
    """Use this tool to query contact information of the hotel"""

    results = list(contact_collection.find())
    if not results:
        return "No results found"
    return "\n".join(str(doc) for doc in results)