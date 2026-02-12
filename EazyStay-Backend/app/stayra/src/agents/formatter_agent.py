from langchain_groq import ChatGroq
from app.stayra.src.state import AgentState, ExtractedData
from langchain_core.messages import SystemMessage, AIMessage
from datetime import date

llm = ChatGroq(
    model="llama-3.1-8b-instant",
    temperature=0,
)

def formatter(state: AgentState):
    """Agent which formats parameters from query"""

    print("Formatter...")

    try:
        prompt = SystemMessage(
            content=
            f"""
            You are Stayra, an EazyStay Hotel booking Assistant. 
            Your job is to only extract the available data from user query.
            NEVER assume data on your own. Assumption must be avoided strictly.
            Get data only from query. Don't hallucinate.
            Data should never be on your own. Strictly prohibited.

            Rules:
            1. If dates mentioned:
                - Extract checkin and checkout
            2. If only room numbers mentioned:
                - Always return selected_rooms as a LIST of integers.
                - Even for a single room number (e.g., for sample only if specified: [9] not "[9]")
                - IMPORTANT: Don't assume numbers on your own. Only select if user provided.

            Format:
            - Format the dates like yyyy-mm-dd.
            - If date not specified fully, use current dates.
            - Today date is {date.today().isoformat()}.
            - If only checkin date provided, keep the same for checkout date.
            - If rooms numbers specified, categorize as list of integers.
            - MUST return the data in format not as string.

            Query: {state['query']}
            """
        )
        response = llm.with_structured_output(ExtractedData).invoke([prompt])
        state['formatted_data'].setdefault('query', '')
        state['formatted_data']['query'] += state['query']
        data = response.model_dump(exclude_none=True)
        return {
            "format_needed": False,
            "formatted_data": {
                **state['formatted_data'],
                **data
            }
        }
    except Exception as err:
        return {
            "messages": AIMessage(content="Something went wrong. Check your input."),
            "format_needed": False,
            "next_node": "response"
        }