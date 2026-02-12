from langchain.tools import tool
from app.stayra.src.database import terms_and_conditions_collection

@tool 
def get_terms_conditions() -> str:
    """Use this tool to query about terms and conditions"""

    results = list(terms_and_conditions_collection.find())
    if not results:
        return "No results found"
    return "\n".join(str(doc) for doc in results)