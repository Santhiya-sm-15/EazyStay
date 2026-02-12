from langchain.tools import tool
from app.stayra.src.database import facility_collection

@tool
def facility() -> str:
    """Use this tool to query facility information of the hotel"""

    results = list(facility_collection.find())
    if not results:
        return "No results found"
    return "\n".join(str(doc) for doc in results)